import dotenv from 'dotenv';
import express from 'express';
import cors from 'cors';
import multer from 'multer';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import {
  db,
  insertEntity,
  updateEntity,
  deleteEntity,
  listEntities,
  rowToEntity,
  countPanelAdmins,
  isLoginTaken,
  MAX_PANEL_ADMINS,
} from './db.js';
import {
  prepareAtendimentoPayload,
  processEvolutionWebhook,
  getVendedorDisponibilidade,
  listAtendimentosCliente,
  getAvaliacaoPendente,
  listMensagensAtendimento,
  submitAvaliacaoPorToken,
  getAtendimentoByToken,
  simularEncerramento,
  insertMensagem,
  marcarAvaliacaoAoRetornarApp,
} from './services/atendimentoWorkflow.js';
import { clienteIdFromPhone } from './lib/clienteId.js';

const MIN_PASSWORD_LEN = 6;

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '.env') });
dotenv.config({ path: path.join(__dirname, '..', '.env') });

const PORT = Number(process.env.PORT) || 3001;
const JWT_SECRET = process.env.JWT_SECRET || 'frisoldas-dev-secret-altere-em-producao';
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

const app = express();
app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use('/uploads', express.static(uploadsDir));

const storage = multer.diskStorage({
  destination: uploadsDir,
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname) || '';
    cb(null, `${Date.now()}-${Math.random().toString(36).slice(2)}${ext}`);
  },
});
const upload = multer({ storage, limits: { fileSize: 15 * 1024 * 1024 } });

const TABLE_MAP = {
  Vendedor: 'vendedores',
  Promocao: 'promocoes',
  Curiosidade: 'curiosidades',
  Atendimento: 'atendimentos',
  Avaliacao: 'avaliacoes',
  Cliente: 'clientes',
  Categoria: 'categorias',
};

function authOptional(req, _res, next) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    req.user = null;
    return next();
  }
  try {
    req.user = jwt.verify(header.slice(7), JWT_SECRET);
  } catch {
    req.user = null;
  }
  next();
}

function authRequired(req, res, next) {
  authOptional(req, res, () => {
    if (!req.user) return res.status(401).json({ message: 'Não autenticado' });
    next();
  });
}

function adminRequired(req, res, next) {
  authRequired(req, res, () => {
    if (req.user.role !== 'admin') return res.status(403).json({ message: 'Acesso restrito a administradores' });
    next();
  });
}

function entityRoutes(entityName) {
  const table = TABLE_MAP[entityName];
  const router = express.Router();

  router.get('/', authOptional, (req, res) => {
    const filters = { ...req.query };
    delete filters.sort;
    delete filters.limit;
    delete filters._;
    const sort = req.query.sort || '-created_date';
    const limit = Math.min(Number(req.query.limit) || 100, 200);
    const isAdmin = req.user?.role === 'admin';
    const rows = listEntities(table, { sort, limit, filters, admin: isAdmin });
    res.json(rows);
  });

  router.get('/:id', authOptional, (req, res) => {
    const row = db.prepare(`SELECT * FROM ${table} WHERE id = ?`).get(req.params.id);
    if (!row) return res.status(404).json({ message: 'Não encontrado' });
    if (table === 'vendedores' && !row.ativo && req.user?.role !== 'admin') {
      return res.status(404).json({ message: 'Não encontrado' });
    }
    res.json(rowToEntity(row));
  });

  router.post('/', (req, res, next) => {
    if (entityName === 'Cliente') return next();
    if (entityName === 'Atendimento' || entityName === 'Avaliacao') return next();
    return adminRequired(req, res, next);
  }, (req, res) => {
    try {
      const created = insertEntity(table, req.body);
      res.status(201).json(created);
    } catch (e) {
      res.status(400).json({ message: e.message });
    }
  });

  router.patch('/:id', adminRequired, (req, res) => {
    try {
      const updated = updateEntity(table, req.params.id, req.body);
      if (!updated) return res.status(404).json({ message: 'Não encontrado' });
      res.json(updated);
    } catch (e) {
      res.status(400).json({ message: e.message });
    }
  });

  router.delete('/:id', adminRequired, (req, res) => {
    deleteEntity(table, req.params.id);
    res.status(204).end();
  });

  return router;
}

// Cadastro público de clientes (modal do app) — ID estável pelo telefone
app.post('/api/clientes', (req, res) => {
  try {
    const { nome, email, whatsapp, endereco, veiculo, placa } = req.body;
    if (!nome?.trim() || !(whatsapp || req.body.telefone)) {
      return res.status(400).json({ message: 'Nome e WhatsApp são obrigatórios' });
    }
    if (!email?.trim()) {
      return res.status(400).json({ message: 'E-mail é obrigatório' });
    }
    const wa = whatsapp || req.body.telefone || '';
    const id = clienteIdFromPhone(wa);
    const existing = db.prepare('SELECT * FROM clientes WHERE id = ?').get(id);

    if (existing) {
      const updated = updateEntity('clientes', id, {
        nome: nome.trim(),
        email: email.trim().toLowerCase(),
        whatsapp: wa,
        telefone: wa,
        endereco,
        veiculo,
        placa,
      });
      return res.json(updated);
    }
    const created = insertEntity('clientes', {
      id,
      nome: nome.trim(),
      email: email.trim().toLowerCase(),
      telefone: wa,
      whatsapp: wa,
      endereco,
      veiculo,
      placa,
    });
    res.status(201).json(created);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

app.post('/api/clientes/me/marcar-avaliacao', (req, res) => {
  const whatsapp = req.body.whatsapp || req.query.whatsapp;
  const atendimentoId = req.body.atendimento_id;
  if (!whatsapp || !atendimentoId) {
    return res.status(400).json({ message: 'WhatsApp e atendimento_id obrigatórios' });
  }
  const updated = marcarAvaliacaoAoRetornarApp(atendimentoId, whatsapp);
  if (!updated) return res.status(404).json({ message: 'Atendimento não encontrado' });
  res.json(updated);
});

// Atendimentos: criação pública (consulta/carrinho)
app.post('/api/atendimentos/public', (req, res) => {
  try {
    const payload = prepareAtendimentoPayload(req.body);
    const created = insertEntity('atendimentos', payload);
    if (payload.mensagem) {
      insertMensagem(created.id, 'cliente', payload.mensagem);
    }
    res.status(201).json(created);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

app.get('/api/vendedores/disponibilidade', (_req, res) => {
  const vendedores = db.prepare('SELECT id FROM vendedores WHERE ativo = 1').all();
  const map = {};
  vendedores.forEach((v) => {
    map[v.id] = getVendedorDisponibilidade(v.id);
  });
  res.json(map);
});

app.get('/api/clientes/me/avaliacao-pendente', (req, res) => {
  const whatsapp = req.query.whatsapp || req.query.telefone;
  if (!whatsapp) return res.status(400).json({ message: 'WhatsApp obrigatório' });
  const pendente = getAvaliacaoPendente(whatsapp);
  res.json(pendente || null);
});

app.get('/api/clientes/me/atendimentos', (req, res) => {
  const whatsapp = req.query.whatsapp || req.query.telefone;
  if (!whatsapp) return res.status(400).json({ message: 'WhatsApp obrigatório' });
  res.json(listAtendimentosCliente(whatsapp));
});

app.get('/api/clientes/me/atendimentos/:id/mensagens', (req, res) => {
  const whatsapp = req.query.whatsapp || req.query.telefone;
  if (!whatsapp) return res.status(400).json({ message: 'WhatsApp obrigatório' });
  const msgs = listMensagensAtendimento(req.params.id, whatsapp);
  if (msgs === null) return res.status(404).json({ message: 'Atendimento não encontrado' });
  res.json(msgs);
});

app.get('/api/avaliar/:token', (req, res) => {
  const at = getAtendimentoByToken(req.params.token);
  if (!at) return res.status(404).json({ message: 'Link inválido ou expirado' });
  res.json({
    atendimento_id: at.id,
    vendedor_nome: at.vendedor_nome,
    cliente_nome: at.cliente_nome,
    alreadyRated: !!at.alreadyRated,
  });
});

app.post('/api/avaliar/:token', (req, res) => {
  const result = submitAvaliacaoPorToken(req.params.token, req.body);
  if (result.error) return res.status(result.status || 400).json({ message: result.error });
  res.status(201).json(result);
});

app.post('/api/webhooks/evolution', async (req, res) => {
  try {
    const out = await processEvolutionWebhook(req.body);
    res.json(out);
  } catch (e) {
    console.error('[webhook evolution]', e);
    res.status(500).json({ message: e.message });
  }
});

if (process.env.NODE_ENV !== 'production') {
  app.post('/api/dev/simular-encerramento/:id', (req, res) => {
    const at = simularEncerramento(req.params.id);
    if (!at) return res.status(404).json({ message: 'Não encontrado' });
    res.json(at);
  });
}

app.patch('/api/atendimentos/:id/public', authOptional, (req, res) => {
  try {
    const updated = updateEntity('atendimentos', req.params.id, req.body);
    res.json(updated);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

// Avaliações públicas
app.post('/api/avaliacoes/public', (req, res) => {
  try {
    const created = insertEntity('avaliacoes', req.body);
    res.status(201).json(created);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

// Vendedor: update contador pendente (público)
app.patch('/api/vendedores/:id/public', (req, res) => {
  try {
    const updated = updateEntity('vendedores', req.params.id, req.body);
    res.json(updated);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

Object.entries(TABLE_MAP).forEach(([name, table]) => {
  if (name === 'Cliente') return;
  if (name === 'Categoria') {
    app.use(`/api/${table}`, entityRoutes(name));
    return;
  }
  if (name === 'Atendimento' || name === 'Avaliacao') {
    app.use(`/api/${table}`, entityRoutes(name));
    return;
  }
  app.use(`/api/${table}`, entityRoutes(name));
});

// Auth
app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password, full_name, telefone, veiculo } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'E-mail e senha obrigatórios' });
    const exists = db.prepare('SELECT id FROM users WHERE email = ?').get(email.toLowerCase());
    if (exists) return res.status(409).json({ message: 'E-mail já cadastrado' });
    const user = insertEntity('users', {
      email: email.toLowerCase(),
      password_hash: await bcrypt.hash(password, 10),
      full_name: full_name || '',
      telefone: telefone || '',
      veiculo: veiculo || '',
      role: 'user',
    });
    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '30d' });
    res.status(201).json({ token, user: sanitizeUser(user) });
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password, username } = req.body;
  const login = (email || username || '').trim().toLowerCase();
  const row = db.prepare(
    'SELECT * FROM users WHERE LOWER(email) = ? OR LOWER(username) = ?'
  ).get(login, login);
  if (!row || !(await bcrypt.compare(password, row.password_hash))) {
    return res.status(401).json({ message: 'Usuário ou senha inválidos' });
  }
  const user = rowToEntity(row);
  const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '30d' });
  res.json({ token, user: sanitizeUser(user) });
});

// Login exclusivo do painel (somente role admin)
app.post('/api/auth/admin/login', async (req, res) => {
  const { username, password } = req.body;
  const login = (username || '').trim().toLowerCase();
  const row = db.prepare(
    'SELECT * FROM users WHERE (LOWER(username) = ? OR LOWER(email) = ?) AND role = ?'
  ).get(login, login, 'admin');
  if (!row || !(await bcrypt.compare(password, row.password_hash))) {
    return res.status(401).json({ message: 'Usuário ou senha inválidos' });
  }
  const user = rowToEntity(row);
  const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, user: sanitizeUser(user) });
});

function diffMinutes(start, end) {
  if (!start || !end) return null;
  const ms = new Date(end) - new Date(start);
  if (Number.isNaN(ms) || ms < 0) return null;
  return Math.round(ms / 60000);
}

app.get('/api/admin/clientes', adminRequired, (req, res) => {
  const limit = Math.min(Number(req.query.limit) || 500, 1000);
  res.json(listEntities('clientes', { sort: '-created_date', limit, admin: true }));
});

app.get('/api/admin/dashboard', adminRequired, (_req, res) => {
  const totalClientes = db.prepare('SELECT COUNT(*) as n FROM clientes').get().n;
  const totalAtendimentos = db.prepare('SELECT COUNT(*) as n FROM atendimentos').get().n;
  const pendentes = db
    .prepare(
      `SELECT COUNT(*) as n FROM atendimentos WHERE status IN ('pendente', 'em_andamento', 'aguardando_avaliacao', 'avaliacao_pendente')`
    )
    .get().n;

  const vendedores = db.prepare('SELECT * FROM vendedores ORDER BY nome').all().map(rowToEntity);
  const avaliacoes = db.prepare('SELECT * FROM avaliacoes ORDER BY created_date DESC').all().map(rowToEntity);
  const atendimentos = db.prepare('SELECT * FROM atendimentos ORDER BY created_date DESC LIMIT 500').all().map(rowToEntity);

  const ranking = vendedores.map((v) => {
    const ats = atendimentos.filter((a) => a.vendedor_id === v.id);
    const avs = avaliacoes.filter((a) => a.vendedor_id === v.id);
    const temposResposta = ats.map((a) => diffMinutes(a.created_date, a.visualizado_em)).filter((t) => t != null);
    const temposConclusao = ats.map((a) => diffMinutes(a.created_date, a.concluido_em || (a.status === 'concluido' ? a.respondido_em : null))).filter((t) => t != null);
    const mediaResposta = temposResposta.length ? Math.round(temposResposta.reduce((s, t) => s + t, 0) / temposResposta.length) : null;
    const mediaConclusao = temposConclusao.length ? Math.round(temposConclusao.reduce((s, t) => s + t, 0) / temposConclusao.length) : null;
    const notaMedia = avs.length ? Math.round((avs.reduce((s, a) => s + (a.nota || 0), 0) / avs.length) * 10) / 10 : v.avaliacao;

    return {
      id: v.id,
      nome: v.nome,
      whatsapp: v.whatsapp,
      ativo: v.ativo,
      totalAtendimentos: ats.length,
      pendentes: ats.filter((a) => a.status === 'pendente').length,
      mediaRespostaMin: mediaResposta,
      mediaConclusaoMin: mediaConclusao,
      avaliacao: notaMedia,
      avaliacoes: avs.slice(0, 20),
    };
  }).sort((a, b) => (b.avaliacao || 0) - (a.avaliacao || 0) || a.mediaRespostaMin - b.mediaRespostaMin);

  res.json({
    totalClientes,
    totalAtendimentos,
    pendentes,
    ranking,
    atendimentosRecentes: atendimentos.slice(0, 15),
  });
});

function validatePassword(password) {
  if (!password || String(password).length < MIN_PASSWORD_LEN) {
    return `Senha deve ter pelo menos ${MIN_PASSWORD_LEN} caracteres`;
  }
  return null;
}

function normalizeUsername(username) {
  return (username || '').trim().toLowerCase().replace(/\s+/g, '');
}

// Conta do administrador logado (trocar usuário/senha)
app.patch('/api/admin/me', adminRequired, async (req, res) => {
  try {
    const row = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
    if (!row || row.role !== 'admin') {
      return res.status(403).json({ message: 'Acesso restrito' });
    }
    const { username, password, current_password, full_name } = req.body;
    const changingCredentials = username !== undefined || password !== undefined;

    if (changingCredentials) {
      if (!current_password || !(await bcrypt.compare(current_password, row.password_hash))) {
        return res.status(401).json({ message: 'Senha atual incorreta' });
      }
    }

    const patch = {};
    if (full_name !== undefined) patch.full_name = String(full_name).trim();

    if (username !== undefined) {
      const newUsername = normalizeUsername(username);
      if (!newUsername) return res.status(400).json({ message: 'Usuário inválido' });
      if (isLoginTaken(newUsername, req.user.id)) {
        return res.status(409).json({ message: 'Este usuário já está em uso' });
      }
      patch.username = newUsername;
    }

    if (password !== undefined) {
      const pwdErr = validatePassword(password);
      if (pwdErr) return res.status(400).json({ message: pwdErr });
      patch.password_hash = await bcrypt.hash(password, 10);
    }

    if (Object.keys(patch).length === 0) {
      return res.json(sanitizeUser(rowToEntity(row)));
    }

    const updated = updateEntity('users', req.user.id, patch);
    res.json(sanitizeUser(updated));
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

// Gestão de usuários do painel (máx. 6 = 1 + 5 adicionais)
app.get('/api/admin/users', adminRequired, (_req, res) => {
  const rows = db
    .prepare("SELECT * FROM users WHERE role = 'admin' ORDER BY created_date ASC")
    .all()
    .map((r) => sanitizeUser(rowToEntity(r)));
  res.json({
    users: rows,
    total: rows.length,
    max: MAX_PANEL_ADMINS,
    slotsRemaining: Math.max(0, MAX_PANEL_ADMINS - rows.length),
  });
});

app.post('/api/admin/users', adminRequired, async (req, res) => {
  try {
    if (countPanelAdmins() >= MAX_PANEL_ADMINS) {
      return res.status(400).json({
        message: 'Limite atingido: máximo de 5 usuários adicionais (6 no total)',
      });
    }
    const { username, password, full_name } = req.body;
    const newUsername = normalizeUsername(username);
    if (!newUsername) return res.status(400).json({ message: 'Usuário obrigatório' });
    const pwdErr = validatePassword(password);
    if (pwdErr) return res.status(400).json({ message: pwdErr });
    if (isLoginTaken(newUsername)) {
      return res.status(409).json({ message: 'Este usuário já está em uso' });
    }

    const user = insertEntity('users', {
      email: `${newUsername}@painel.frisoldas`,
      username: newUsername,
      password_hash: await bcrypt.hash(password, 10),
      full_name: (full_name || newUsername).trim(),
      role: 'admin',
    });
    res.status(201).json(sanitizeUser(user));
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

app.patch('/api/admin/users/:id', adminRequired, async (req, res) => {
  try {
    const target = db.prepare("SELECT * FROM users WHERE id = ? AND role = 'admin'").get(req.params.id);
    if (!target) return res.status(404).json({ message: 'Usuário não encontrado' });

    const { username, password, full_name } = req.body;
    const patch = {};

    if (full_name !== undefined) patch.full_name = String(full_name).trim();

    if (username !== undefined) {
      const newUsername = normalizeUsername(username);
      if (!newUsername) return res.status(400).json({ message: 'Usuário inválido' });
      if (isLoginTaken(newUsername, target.id)) {
        return res.status(409).json({ message: 'Este usuário já está em uso' });
      }
      patch.username = newUsername;
    }

    if (password !== undefined) {
      const pwdErr = validatePassword(password);
      if (pwdErr) return res.status(400).json({ message: pwdErr });
      patch.password_hash = await bcrypt.hash(password, 10);
    }

    if (Object.keys(patch).length === 0) {
      return res.json(sanitizeUser(rowToEntity(target)));
    }

    const updated = updateEntity('users', target.id, patch);
    res.json(sanitizeUser(updated));
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

app.delete('/api/admin/users/:id', adminRequired, (req, res) => {
  if (req.params.id === req.user.id) {
    return res.status(400).json({ message: 'Você não pode excluir sua própria conta' });
  }
  const total = countPanelAdmins();
  if (total <= 1) {
    return res.status(400).json({ message: 'Deve existir pelo menos um administrador' });
  }
  const target = db.prepare("SELECT id FROM users WHERE id = ? AND role = 'admin'").get(req.params.id);
  if (!target) return res.status(404).json({ message: 'Usuário não encontrado' });
  deleteEntity('users', req.params.id);
  res.status(204).end();
});

app.patch('/api/admin/atendimentos/:id/status', adminRequired, (req, res) => {
  const { status } = req.body;
  const now = new Date().toISOString();
  const patch = { status };
  if (status === 'visualizado') patch.visualizado_em = now;
  if (status === 'respondido') patch.respondido_em = now;
  if (status === 'concluido') patch.concluido_em = now;
  try {
    const updated = updateEntity('atendimentos', req.params.id, patch);
    res.json(updated);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

app.get('/api/auth/me', authRequired, (req, res) => {
  const row = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
  if (!row) return res.status(404).json({ message: 'Usuário não encontrado' });
  res.json(sanitizeUser(rowToEntity(row)));
});

app.patch('/api/auth/me', authRequired, (req, res) => {
  const { telefone, veiculo, full_name } = req.body;
  const updated = updateEntity('users', req.user.id, {
    ...(telefone !== undefined && { telefone }),
    ...(veiculo !== undefined && { veiculo }),
    ...(full_name !== undefined && { full_name }),
  });
  res.json(sanitizeUser(updated));
});

function sanitizeUser(u) {
  if (!u) return null;
  const { password_hash, ...rest } = u;
  return rest;
}

// Integrações (substituem Base44 Core)
app.post('/api/integrations/upload', upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'Arquivo obrigatório' });
  const file_url = `/uploads/${req.file.filename}`;
  res.json({ file_url });
});

app.post('/api/integrations/transcribe', (req, res) => {
  const { audio_url, text } = req.body;
  if (text && String(text).trim()) return res.json({ text: String(text).trim() });
  res.json({
    text: '',
    message:
      'Use o botão Gravar Áudio no Chrome ou Edge (reconhecimento de voz no celular/navegador).',
    audio_url,
  });
});

app.post('/api/integrations/organize', (req, res) => {
  const raw = (req.body.text || req.body.prompt || '').replace(/^Organize.*?"([^"]*)".*$/s, '$1') || req.body.text || '';
  const source = req.body.prompt?.match(/"([^"]*)"/)?.[1] || raw;
  const lines = source.split(/[\n,;]+/).map((l) => l.trim()).filter(Boolean);
  const organized = lines.map((l, i) => `${i + 1}. ${l.replace(/^\d+\.\s*/, '')}`).join('\n');
  res.json({ result: organized, text: organized });
});

// Health
app.get('/api/health', (_req, res) => res.json({ ok: true, app: 'Frisoldas 1.1' }));

// 404 JSON para rotas de API inexistentes
app.use('/api', (_req, res) => {
  res.status(404).json({ message: 'Rota da API não encontrada. Reinicie o servidor (npm run dev).' });
});

// Produção: servir PWA (requer npm run build na pasta frisoldas1.1)
const distPath = path.join(__dirname, '..', 'dist');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  app.get(/^(?!\/api)(?!\/uploads).*/, (_req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
} else {
  console.warn('[frisoldas] Pasta dist/ não encontrada. Rode "npm run build" ou use "npm run dev" (porta 5173).');
}

app.listen(PORT, () => {
  console.log(`[frisoldas] API rodando em http://localhost:${PORT}`);
  if (fs.existsSync(distPath)) {
    console.log(`[frisoldas] App + painel: http://localhost:${PORT}/painel`);
  } else {
    console.log('[frisoldas] Desenvolvimento: http://localhost:5173/painel (npm run dev)');
  }
});
