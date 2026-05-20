import { readFileSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { randomBytes } from 'crypto';
import {
  db,
  insertEntity,
  updateEntity,
  rowToEntity,
  nowIso,
} from '../db.js';
import { phonesMatch } from '../lib/phone.js';
import {
  sendWhatsAppText,
  getAvaliacaoLink,
  instanceNameForVendedor,
  extractWebhookMessage,
} from './evolutionService.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const AVALIACAO_DELAY_MS = Number(process.env.AVALIACAO_DELAY_MS) || 2 * 60 * 1000;

const timers = new Map();

let frasesEncerramento = [];
try {
  frasesEncerramento = JSON.parse(
    readFileSync(path.join(__dirname, '../config/frases-encerramento.json'), 'utf8')
  );
} catch {
  frasesEncerramento = ['precisa de mais alguma coisa', 'posso finalizar', 'e so isso'];
}

function normalizeText(t) {
  return (t || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\w\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function generateCodigoRef() {
  return randomBytes(3).toString('hex').toUpperCase();
}

export function generateAvaliacaoToken() {
  return randomBytes(16).toString('hex');
}

export function isFraseEncerramento(text) {
  const n = normalizeText(text);
  if (!n) return false;
  return frasesEncerramento.some((f) => n.includes(normalizeText(f)));
}

export function orcamentoValidoAte(fromIso) {
  const d = new Date(fromIso || Date.now());
  d.setDate(d.getDate() + 5);
  return d.toISOString();
}

export function prepareAtendimentoPayload(body) {
  const codigo_ref = body.codigo_ref || generateCodigoRef();
  const created = nowIso();
  const tipo = body.tipo || 'orcamento';
  const status = body.status || 'pendente';
  const veiculoResumo = [body.veiculo_modelo, body.veiculo_motorizacao, body.veiculo_ano]
    .filter(Boolean)
    .join(' · ');
  return {
    ...body,
    codigo_ref,
    status,
    cliente_telefone: body.cliente_telefone || body.cliente_whatsapp || '',
    cliente_email: body.cliente_email || '',
    veiculo_modelo: body.veiculo_modelo || '',
    veiculo_motorizacao: body.veiculo_motorizacao || '',
    veiculo_ano: body.veiculo_ano || '',
    avaliacao_obrigatoria: body.avaliacao_obrigatoria ?? 0,
    avaliacao_enviada: 0,
    avaliacao_token: body.avaliacao_token || null,
    orcamento_valido_ate: orcamentoValidoAte(created),
    created_date: body.created_date || created,
    mensagem: body.mensagem || veiculoResumo,
  };
}

export function findAtendimentoByCodigo(text) {
  const match = String(text || '').match(/#AT-([A-Z0-9]+)/i);
  if (!match) return null;
  const codigo = match[1].toUpperCase();
  const row = db.prepare('SELECT * FROM atendimentos WHERE UPPER(codigo_ref) = ? LIMIT 1').get(codigo);
  return row ? rowToEntity(row) : null;
}

export function findOpenAtendimento(clientePhone, vendedorId) {
  const rows = db
    .prepare(
      `SELECT * FROM atendimentos
       WHERE vendedor_id = ?
       AND status NOT IN ('concluido', 'cancelado')
       ORDER BY created_date DESC
       LIMIT 20`
    )
    .all(vendedorId)
    .map(rowToEntity);

  return rows.find((a) => phonesMatch(a.cliente_telefone, clientePhone)) || null;
}

export function resolveAtendimentoForMessage({ text, phone, vendedorId }) {
  const byCode = findAtendimentoByCodigo(text);
  if (byCode && byCode.vendedor_id === vendedorId) return byCode;
  return findOpenAtendimento(phone, vendedorId);
}

export function findVendedorByInstance(instanceName) {
  if (!instanceName) return null;
  const all = db.prepare('SELECT * FROM vendedores WHERE ativo = 1').all();
  for (const row of all) {
    const v = rowToEntity(row);
    if (instanceNameForVendedor(v) === instanceName) return v;
    if (v.evolution_instance === instanceName) return v;
  }
  const digits = String(instanceName).replace(/\D/g, '');
  if (digits) {
    const row = all.find((r) => (r.whatsapp || '').replace(/\D/g, '') === digits.slice(-11) || (r.whatsapp || '').replace(/\D/g, '') === digits);
    if (row) return rowToEntity(row);
  }
  return null;
}

export function insertMensagem(atendimentoId, autor, texto, tipo = 'texto') {
  if (!atendimentoId || !texto?.trim()) return null;
  return insertEntity('mensagens_atendimento', {
    atendimento_id: atendimentoId,
    autor,
    texto: texto.trim(),
    tipo,
    data: nowIso(),
  });
}

function clearTimer(atendimentoId) {
  const t = timers.get(atendimentoId);
  if (t) clearTimeout(t);
  timers.delete(atendimentoId);
}

export function scheduleAvaliacao(atendimentoId) {
  clearTimer(atendimentoId);
  const timeout = setTimeout(() => {
    timers.delete(atendimentoId);
    dispatchAvaliacaoObrigatoria(atendimentoId).catch((e) =>
      console.error('[atendimento] dispatch avaliação:', e.message)
    );
  }, AVALIACAO_DELAY_MS);
  timers.set(atendimentoId, timeout);
}

export async function dispatchAvaliacaoObrigatoria(atendimentoId) {
  const row = db.prepare('SELECT * FROM atendimentos WHERE id = ?').get(atendimentoId);
  if (!row) return;
  const at = rowToEntity(row);
  if (at.status === 'concluido' || at.avaliado) return;
  if (at.status !== 'aguardando_avaliacao') return;

  const token = at.avaliacao_token || generateAvaliacaoToken();
  const now = nowIso();
  updateEntity('atendimentos', atendimentoId, {
    status: 'avaliacao_pendente',
    avaliacao_obrigatoria: 1,
    avaliacao_token: token,
    avaliacao_enviada_em: now,
    avaliacao_enviada: 1,
  });

  const vendedor = db.prepare('SELECT * FROM vendedores WHERE id = ?').get(at.vendedor_id);
  const link = getAvaliacaoLink(token);
  const msg =
    `Olá 😊\n\n` +
    `Seu atendimento na Frisoldas foi finalizado.\n\n` +
    `Sua avaliação é muito importante para mantermos um ótimo atendimento.\n\n` +
    `Avalie agora no app (obrigatório para continuar):\n${link}\n\n` +
    `Ou abra o app Frisoldas na tela inicial.`;

  if (vendedor && at.cliente_telefone) {
    try {
      await sendWhatsAppText(instanceNameForVendedor(rowToEntity(vendedor)), at.cliente_telefone, msg);
    } catch (e) {
      console.error('[evolution] envio avaliação:', e.message);
    }
  }
}

export function onVendedorMessage(atendimento, text) {
  insertMensagem(atendimento.id, 'vendedor', text);
  const patch = { status: 'em_andamento' };
  if (!atendimento.primeira_resposta_em) patch.primeira_resposta_em = nowIso();
  updateEntity('atendimentos', atendimento.id, patch);

  if (isFraseEncerramento(text)) {
    updateEntity('atendimentos', atendimento.id, {
      status: 'aguardando_avaliacao',
      encerramento_detectado_em: nowIso(),
    });
    scheduleAvaliacao(atendimento.id);
  }
}

export function onClienteMessage(atendimento, text) {
  insertMensagem(atendimento.id, 'cliente', text);

  if (['aguardando_avaliacao', 'avaliacao_pendente'].includes(atendimento.status)) {
    clearTimer(atendimento.id);
    updateEntity('atendimentos', atendimento.id, {
      status: 'em_andamento',
      encerramento_detectado_em: null,
      avaliacao_obrigatoria: 0,
    });
    return;
  }

  if (atendimento.status === 'pendente') {
    updateEntity('atendimentos', atendimento.id, { status: 'em_andamento' });
  }
}

export async function processEvolutionWebhook(body) {
  const msg = extractWebhookMessage(body);
  if (!msg.phone || !msg.text) return { ok: true, ignored: true };

  const vendedor = findVendedorByInstance(msg.instance);
  if (!vendedor) return { ok: true, ignored: 'vendedor' };

  const atendimento = resolveAtendimentoForMessage({
    text: msg.text,
    phone: msg.phone,
    vendedorId: vendedor.id,
  });

  if (!atendimento) return { ok: true, ignored: 'sem_atendimento_app' };

  const fresh = rowToEntity(db.prepare('SELECT * FROM atendimentos WHERE id = ?').get(atendimento.id));

  if (msg.autor === 'vendedor') onVendedorMessage(fresh, msg.text);
  else onClienteMessage(fresh, msg.text);

  return { ok: true, atendimento_id: atendimento.id };
}

export function getVendedorDisponibilidade(vendedorId) {
  const emAtendimento = db
    .prepare(
      `SELECT COUNT(*) as n FROM atendimentos
       WHERE vendedor_id = ? AND status = 'em_andamento'`
    )
    .get(vendedorId).n;

  const fila = db
    .prepare(
      `SELECT COUNT(*) as n FROM atendimentos
       WHERE vendedor_id = ? AND status = 'pendente'`
    )
    .get(vendedorId).n;

  return {
    em_atendimento: emAtendimento > 0,
    fila,
  };
}

export function listAtendimentosCliente(whatsapp) {
  const rows = db
    .prepare('SELECT * FROM atendimentos ORDER BY created_date DESC LIMIT 300')
    .all()
    .map(rowToEntity);
  return rows.filter((a) => phonesMatch(a.cliente_telefone, whatsapp));
}

export function getAvaliacaoPendente(whatsapp) {
  const rows = listAtendimentosCliente(whatsapp);
  return (
    rows.find(
      (a) =>
        (a.avaliacao_obrigatoria || a.status === 'avaliacao_pendente') &&
        !a.avaliado &&
        a.status !== 'concluido'
    ) || null
  );
}

/** Quando o cliente volta ao app após o WhatsApp, libera avaliação do último atendimento. */
export function marcarAvaliacaoAoRetornarApp(atendimentoId, whatsapp) {
  const at = rowToEntity(db.prepare('SELECT * FROM atendimentos WHERE id = ?').get(atendimentoId));
  if (!at || !phonesMatch(at.cliente_telefone, whatsapp)) return null;
  if (at.avaliado || at.status === 'concluido') return at;

  const token = at.avaliacao_token || generateAvaliacaoToken();
  return updateEntity('atendimentos', at.id, {
    status: 'avaliacao_pendente',
    avaliacao_obrigatoria: 1,
    avaliacao_token: token,
  });
}

export function listMensagensAtendimento(atendimentoId, whatsapp) {
  const at = rowToEntity(db.prepare('SELECT * FROM atendimentos WHERE id = ?').get(atendimentoId));
  if (!at || !phonesMatch(at.cliente_telefone, whatsapp)) return null;
  return db
    .prepare('SELECT * FROM mensagens_atendimento WHERE atendimento_id = ? ORDER BY data ASC')
    .all(atendimentoId)
    .map(rowToEntity);
}

export function submitAvaliacaoPorToken(token, data) {
  const row = db.prepare('SELECT * FROM atendimentos WHERE avaliacao_token = ?').get(token);
  if (!row) return { error: 'Token inválido', status: 404 };
  const at = rowToEntity(row);
  if (at.avaliado || at.status === 'concluido') return { error: 'Avaliação já enviada', status: 409 };

  const nota = Number(data.nota ?? data.rating);
  if (!nota || nota < 1 || nota > 5) return { error: 'Nota obrigatória (1-5)', status: 400 };

  const avaliacao = insertEntity('avaliacoes', {
    atendimento_id: at.id,
    vendedor_id: at.vendedor_id,
    cliente_nome: at.cliente_nome,
    nota,
    comentario: data.comentario || data.comment || '',
    encontrou_peca: data.encontrou_peca ?? data.foundPart,
    rapidez: data.rapidez ?? data.fastService,
    retornaria: data.retornaria ?? data.wouldReturn,
    problema: data.problema || data.problem || '',
  });

  updateEntity('atendimentos', at.id, {
    status: 'concluido',
    concluido_em: nowIso(),
    avaliado: 1,
    avaliacao_obrigatoria: 0,
  });

  const avs = db.prepare('SELECT nota FROM avaliacoes WHERE vendedor_id = ?').all(at.vendedor_id);
  if (avs.length && at.vendedor_id) {
    const media = avs.reduce((s, a) => s + (a.nota || 0), 0) / avs.length;
    updateEntity('vendedores', at.vendedor_id, { avaliacao: Math.round(media * 10) / 10 });
  }

  const pendentes = Math.max(
    0,
    (db.prepare('SELECT atendimentos_pendentes FROM vendedores WHERE id = ?').get(at.vendedor_id)
      ?.atendimentos_pendentes || 1) - 1
  );
  updateEntity('vendedores', at.vendedor_id, { atendimentos_pendentes: pendentes });

  return { avaliacao, atendimento: rowToEntity(db.prepare('SELECT * FROM atendimentos WHERE id = ?').get(at.id)) };
}

export function getAtendimentoByToken(token) {
  const row = db.prepare('SELECT * FROM atendimentos WHERE avaliacao_token = ?').get(token);
  if (!row) return null;
  const at = rowToEntity(row);
  if (at.avaliado || at.status === 'concluido') return { ...at, alreadyRated: true };
  return at;
}

/** Simula encerramento (dev/teste sem Evolution) */
export function simularEncerramento(atendimentoId) {
  const at = rowToEntity(db.prepare('SELECT * FROM atendimentos WHERE id = ?').get(atendimentoId));
  if (!at) return null;
  onVendedorMessage(at, 'Precisa de mais alguma coisa?');
  return rowToEntity(db.prepare('SELECT * FROM atendimentos WHERE id = ?').get(atendimentoId));
}
