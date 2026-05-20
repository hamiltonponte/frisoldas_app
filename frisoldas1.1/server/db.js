import Database from 'better-sqlite3';
import bcrypt from 'bcryptjs';
import { randomUUID } from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

const dbPath = path.join(dataDir, 'frisoldas.db');
export const db = new Database(dbPath);

db.pragma('journal_mode = WAL');

const TABLES = [
  `CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    full_name TEXT,
    telefone TEXT,
    veiculo TEXT,
    role TEXT DEFAULT 'user',
    created_date TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS clientes (
    id TEXT PRIMARY KEY,
    nome TEXT NOT NULL,
    email TEXT,
    telefone TEXT,
    whatsapp TEXT,
    endereco TEXT,
    veiculo TEXT,
    placa TEXT,
    created_date TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS vendedores (
    id TEXT PRIMARY KEY,
    nome TEXT NOT NULL,
    foto_url TEXT,
    whatsapp TEXT NOT NULL,
    especialidade TEXT,
    atendimentos_pendentes REAL DEFAULT 0,
    tempo_medio_resposta REAL DEFAULT 5,
    ativo INTEGER DEFAULT 1,
    avaliacao REAL DEFAULT 5,
    created_date TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS promocoes (
    id TEXT PRIMARY KEY,
    titulo TEXT NOT NULL,
    descricao TEXT,
    codigo TEXT,
    preco_de REAL,
    preco_por REAL NOT NULL,
    imagem_url TEXT,
    categoria TEXT DEFAULT 'autopecas',
    ativa INTEGER DEFAULT 1,
    destaque INTEGER DEFAULT 0,
    created_date TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS curiosidades (
    id TEXT PRIMARY KEY,
    titulo TEXT NOT NULL,
    conteudo TEXT NOT NULL,
    tipo TEXT DEFAULT 'curiosidade',
    imagem_url TEXT,
    ativa INTEGER DEFAULT 1,
    created_date TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS atendimentos (
    id TEXT PRIMARY KEY,
    cliente_nome TEXT NOT NULL,
    cliente_telefone TEXT,
    cliente_email TEXT,
    cliente_endereco TEXT,
    vendedor_id TEXT,
    vendedor_nome TEXT,
    tipo TEXT DEFAULT 'orcamento',
    modalidade_entrega TEXT DEFAULT 'retirada',
    mensagem TEXT,
    itens_carrinho TEXT,
    fotos_urls TEXT,
    status TEXT DEFAULT 'pendente',
    visualizado_em TEXT,
    avaliado INTEGER DEFAULT 0,
    created_date TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS avaliacoes (
    id TEXT PRIMARY KEY,
    atendimento_id TEXT,
    vendedor_id TEXT NOT NULL,
    cliente_nome TEXT,
    nota REAL NOT NULL,
    comentario TEXT,
    tempo_resposta_minutos REAL,
    created_date TEXT NOT NULL
  )`,
];

TABLES.forEach((sql) => db.exec(sql));

const MIGRATIONS = [
  `CREATE TABLE IF NOT EXISTS categorias (
    id TEXT PRIMARY KEY,
    slug TEXT UNIQUE NOT NULL,
    label TEXT NOT NULL,
    path TEXT DEFAULT '/consultar',
    imagem_url TEXT,
    icon TEXT DEFAULT 'Wrench',
    color TEXT DEFAULT 'bg-blue-50 text-frisblue',
    ordem INTEGER DEFAULT 0,
    ativa INTEGER DEFAULT 1,
    created_date TEXT NOT NULL
  )`,
];
MIGRATIONS.forEach((sql) => db.exec(sql));

const addColumn = (table, col, def) => {
  try { db.exec(`ALTER TABLE ${table} ADD COLUMN ${col} ${def}`); } catch { /* já existe */ }
};
addColumn('users', 'username', 'TEXT');
addColumn('users', 'google_id', 'TEXT');
addColumn('users', 'avatar_url', 'TEXT');
addColumn('atendimentos', 'respondido_em', 'TEXT');
addColumn('atendimentos', 'concluido_em', 'TEXT');
addColumn('atendimentos', 'codigo_ref', 'TEXT');
addColumn('atendimentos', 'encerramento_detectado_em', 'TEXT');
addColumn('atendimentos', 'avaliacao_enviada_em', 'TEXT');
addColumn('atendimentos', 'avaliacao_token', 'TEXT');
addColumn('atendimentos', 'avaliacao_obrigatoria', 'INTEGER DEFAULT 0');
addColumn('atendimentos', 'avaliacao_enviada', 'INTEGER DEFAULT 0');
addColumn('atendimentos', 'orcamento_valido_ate', 'TEXT');
addColumn('atendimentos', 'primeira_resposta_em', 'TEXT');
addColumn('vendedores', 'evolution_instance', 'TEXT');
addColumn('avaliacoes', 'encontrou_peca', 'TEXT');
addColumn('avaliacoes', 'rapidez', 'TEXT');
addColumn('avaliacoes', 'retornaria', 'TEXT');
addColumn('avaliacoes', 'problema', 'TEXT');
addColumn('atendimentos', 'veiculo_modelo', 'TEXT');
addColumn('atendimentos', 'veiculo_motorizacao', 'TEXT');
addColumn('atendimentos', 'veiculo_ano', 'TEXT');

db.exec(`CREATE TABLE IF NOT EXISTS mensagens_atendimento (
  id TEXT PRIMARY KEY,
  atendimento_id TEXT NOT NULL,
  autor TEXT NOT NULL,
  texto TEXT NOT NULL,
  tipo TEXT DEFAULT 'texto',
  data TEXT NOT NULL
)`);

function boolToInt(obj) {
  const out = { ...obj };
  for (const k of Object.keys(out)) {
    if (typeof out[k] === 'boolean') out[k] = out[k] ? 1 : 0;
  }
  return out;
}

function intToBool(row) {
  if (!row) return row;
  const out = { ...row };
  for (const k of ['ativo', 'ativa', 'destaque', 'avaliado', 'avaliacao_obrigatoria', 'avaliacao_enviada']) {
    // categorias usa 'ativa' também
    if (k in out && (out[k] === 0 || out[k] === 1)) out[k] = !!out[k];
  }
  if (out.itens_carrinho && typeof out.itens_carrinho === 'string') {
    try { out.itens_carrinho = JSON.parse(out.itens_carrinho); } catch { /* keep */ }
  }
  if (out.fotos_urls && typeof out.fotos_urls === 'string') {
    try { out.fotos_urls = JSON.parse(out.fotos_urls); } catch { /* keep */ }
  }
  return out;
}

export function rowToEntity(row) {
  return intToBool(row);
}

export function nowIso() {
  return new Date().toISOString();
}

export function createId() {
  return randomUUID();
}

const JSON_COLS = {
  atendimentos: ['itens_carrinho', 'fotos_urls'],
};

export function insertEntity(table, data) {
  const id = data.id || createId();
  const created_date = data.created_date || nowIso();
  let payload = { ...data, id, created_date };
  payload = boolToInt(payload);
  for (const col of JSON_COLS[table] || []) {
    if (payload[col] != null && typeof payload[col] !== 'string') {
      payload[col] = JSON.stringify(payload[col]);
    }
  }
  const keys = Object.keys(payload);
  const placeholders = keys.map(() => '?').join(', ');
  db.prepare(`INSERT INTO ${table} (${keys.join(', ')}) VALUES (${placeholders})`).run(...keys.map((k) => payload[k]));
  return rowToEntity(db.prepare(`SELECT * FROM ${table} WHERE id = ?`).get(id));
}

export function updateEntity(table, id, data) {
  let payload = { ...data };
  delete payload.id;
  delete payload.created_date;
  payload = boolToInt(payload);
  for (const col of JSON_COLS[table] || []) {
    if (payload[col] != null && typeof payload[col] !== 'string') {
      payload[col] = JSON.stringify(payload[col]);
    }
  }
  const keys = Object.keys(payload);
  if (keys.length === 0) return rowToEntity(db.prepare(`SELECT * FROM ${table} WHERE id = ?`).get(id));
  const sets = keys.map((k) => `${k} = ?`).join(', ');
  db.prepare(`UPDATE ${table} SET ${sets} WHERE id = ?`).run(...keys.map((k) => payload[k]), id);
  return rowToEntity(db.prepare(`SELECT * FROM ${table} WHERE id = ?`).get(id));
}

export function deleteEntity(table, id) {
  db.prepare(`DELETE FROM ${table} WHERE id = ?`).run(id);
}

export function listEntities(table, { sort = '-created_date', limit = 100, filters = {}, admin = false } = {}) {
  const where = [];
  const params = [];
  const BOOL_COLS = new Set(['ativo', 'ativa', 'destaque', 'avaliado', 'avaliacao_obrigatoria', 'avaliacao_enviada']);

  for (const [key, val] of Object.entries(filters)) {
    if (val === undefined || val === null) continue;
    const col = key;
    const isBool =
      typeof val === 'boolean' ||
      (BOOL_COLS.has(col) && (val === 'true' || val === 'false' || val === '1' || val === '0'));
    if (isBool) {
      const truthy = val === true || val === 'true' || val === '1' || val === 1;
      where.push(`${col} = ?`);
      params.push(truthy ? 1 : 0);
    } else {
      where.push(`${col} = ?`);
      params.push(val);
    }
  }
  if (table === 'vendedores' && !admin) {
    where.push('ativo = 1');
  }
  if (table === 'categorias' && !admin) {
    where.push('ativa = 1');
  }
  if ((table === 'promocoes' || table === 'curiosidades') && !admin) {
    where.push('ativa = 1');
  }
  let sql = `SELECT * FROM ${table}`;
  if (where.length) sql += ` WHERE ${where.join(' AND ')}`;
  const desc = sort.startsWith('-');
  const field = desc ? sort.slice(1) : sort;
  sql += ` ORDER BY ${field} ${desc ? 'DESC' : 'ASC'}`;
  sql += ` LIMIT ?`;
  params.push(limit);
  return db.prepare(sql).all(...params).map(rowToEntity);
}

export function seedIfEmpty() {
  const count = db.prepare('SELECT COUNT(*) as c FROM vendedores').get().c;
  if (count > 0) return;

  const adminEmail = process.env.ADMIN_EMAIL || 'admin@frisoldas.com.br';
  const adminPass = process.env.ADMIN_PASSWORD || 'admin123';
  const hash = bcrypt.hashSync(adminPass, 10);
  insertEntity('users', {
    email: adminEmail,
    username: process.env.ADMIN_USERNAME || 'admin',
    password_hash: hash,
    full_name: 'Administrador Frisoldas',
    telefone: '552225244000',
    role: 'admin',
  });

  const cats = [
    { slug: 'autopecas', label: 'Autopeças', path: '/consultar', icon: 'Wrench', color: 'bg-blue-50 text-frisblue', ordem: 1 },
    { slug: 'pintura', label: 'Tintas', path: '/pintura', icon: 'Paintbrush', color: 'bg-purple-50 text-purple-700', ordem: 2 },
    { slug: 'lanternagem', label: 'Lanternagem', path: '/consultar', icon: 'Car', color: 'bg-green-50 text-green-700', ordem: 3 },
    { slug: 'baterias', label: 'Baterias', path: '/consultar', icon: 'Zap', color: 'bg-yellow-50 text-yellow-700', ordem: 4 },
  ];
  cats.forEach((c) => insertEntity('categorias', { ...c, ativa: true }));

  insertEntity('vendedores', {
    nome: 'Equipe Frisoldas',
    whatsapp: '552225244000',
    especialidade: 'Autopeças e tintas',
    ativo: true,
    atendimentos_pendentes: 0,
    tempo_medio_resposta: 5,
    avaliacao: 5,
  });

  insertEntity('promocoes', {
    titulo: 'Kit Revisão',
    descricao: 'Filtro de óleo + filtro de ar com condição especial',
    preco_de: 89.9,
    preco_por: 69.9,
    categoria: 'autopecas',
    ativa: true,
    destaque: true,
  });

  insertEntity('curiosidades', {
    titulo: 'Você sabia?',
    conteudo: 'Trocar o óleo regularmente aumenta em até 50% a vida útil do motor do seu veículo.',
    tipo: 'curiosidade',
    ativa: true,
  });

  console.log('[frisoldas] Banco inicializado com dados de exemplo.');
  const adminUser = process.env.ADMIN_USERNAME || 'admin';
  console.log(`[frisoldas] Admin painel: usuário "${adminUser}" / senha em ADMIN_PASSWORD (padrão: admin123)`);
}

function ensureAdminUsername() {
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@frisoldas.com.br';
  const adminUser = process.env.ADMIN_USERNAME || 'admin';
  const row = db.prepare('SELECT id, username FROM users WHERE role = ? LIMIT 1').get('admin');
  if (row && !row.username) {
    updateEntity('users', row.id, { username: adminUser });
  }
}

function seedCategoriasIfEmpty() {
  const c = db.prepare('SELECT COUNT(*) as n FROM categorias').get().n;
  if (c > 0) return;
  const cats = [
    { slug: 'autopecas', label: 'Autopeças', path: '/consultar', icon: 'Wrench', color: 'bg-blue-50 text-frisblue', ordem: 1 },
    { slug: 'pintura', label: 'Tintas', path: '/pintura', icon: 'Paintbrush', color: 'bg-purple-50 text-purple-700', ordem: 2 },
    { slug: 'lanternagem', label: 'Lanternagem', path: '/consultar', icon: 'Car', color: 'bg-green-50 text-green-700', ordem: 3 },
    { slug: 'baterias', label: 'Baterias', path: '/consultar', icon: 'Zap', color: 'bg-yellow-50 text-yellow-700', ordem: 4 },
  ];
  cats.forEach((cat) => insertEntity('categorias', { ...cat, ativa: true }));
}

export const MAX_PANEL_ADMINS = 6; // 1 principal + até 5 adicionais

export function countPanelAdmins() {
  return db.prepare("SELECT COUNT(*) as n FROM users WHERE role = 'admin'").get().n;
}

export function findUserByLogin(login) {
  const l = (login || '').trim().toLowerCase();
  return db.prepare(
    'SELECT * FROM users WHERE LOWER(username) = ? OR LOWER(email) = ?'
  ).get(l, l);
}

export function isLoginTaken(login, excludeId = null) {
  const l = (login || '').trim().toLowerCase();
  if (!l) return false;
  if (excludeId) {
    const row = db.prepare(
      'SELECT id FROM users WHERE (LOWER(username) = ? OR LOWER(email) = ?) AND id != ?'
    ).get(l, l, excludeId);
    return !!row;
  }
  const row = db.prepare(
    'SELECT id FROM users WHERE LOWER(username) = ? OR LOWER(email) = ?'
  ).get(l, l);
  return !!row;
}

function ensureDefaultAdmin() {
  const adminUser = process.env.ADMIN_USERNAME || 'admin';
  const adminPass = process.env.ADMIN_PASSWORD || 'admin123';
  const total = db.prepare("SELECT COUNT(*) as n FROM users WHERE role = 'admin'").get().n;
  if (total > 0) {
    ensureAdminUsername();
    return;
  }
  const hash = bcrypt.hashSync(adminPass, 10);
  insertEntity('users', {
    email: process.env.ADMIN_EMAIL || 'admin@frisoldas.com.br',
    username: adminUser,
    password_hash: hash,
    full_name: 'Administrador Frisoldas',
    role: 'admin',
  });
  console.log(`[frisoldas] Admin criado: usuário "${adminUser}" / senha padrão (ADMIN_PASSWORD)`);
}

seedIfEmpty();
ensureDefaultAdmin();
seedCategoriasIfEmpty();
