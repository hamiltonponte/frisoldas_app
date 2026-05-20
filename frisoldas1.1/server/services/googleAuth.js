import { OAuth2Client } from 'google-auth-library';
import bcrypt from 'bcryptjs';
import { randomUUID } from 'crypto';
import { db, insertEntity, updateEntity, rowToEntity } from '../db.js';

const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || process.env.VITE_GOOGLE_CLIENT_ID || '';

let oauthClient = null;
function getClient() {
  if (!GOOGLE_CLIENT_ID) return null;
  if (!oauthClient) oauthClient = new OAuth2Client(GOOGLE_CLIENT_ID);
  return oauthClient;
}

export function isGoogleAuthEnabled() {
  return Boolean(GOOGLE_CLIENT_ID);
}

export function getGoogleClientId() {
  return GOOGLE_CLIENT_ID;
}

export async function verifyGoogleCredential(credential) {
  const client = getClient();
  if (!client) throw new Error('Login com Google não configurado no servidor');
  if (!credential) throw new Error('Token do Google ausente');

  const ticket = await client.verifyIdToken({
    idToken: credential,
    audience: GOOGLE_CLIENT_ID,
  });
  const payload = ticket.getPayload();
  if (!payload?.sub || !payload.email) {
    throw new Error('Não foi possível validar a conta Google');
  }
  return {
    googleId: payload.sub,
    email: payload.email.toLowerCase(),
    nome: payload.name || payload.email.split('@')[0],
    picture: payload.picture || '',
  };
}

function clienteToApp(row) {
  if (!row) return null;
  const e = rowToEntity(row);
  return {
    id: e.id,
    nome: e.nome,
    email: e.email || '',
    whatsapp: e.whatsapp || e.telefone || '',
    endereco: e.endereco || '',
    veiculo: e.veiculo || '',
    created_date: e.created_date,
  };
}

function needsWhatsApp(cliente) {
  const wa = (cliente?.whatsapp || '').replace(/\D/g, '');
  return wa.length < 10;
}

export function upsertGoogleUser({ googleId, email, nome, picture }) {
  let row = db.prepare('SELECT * FROM users WHERE google_id = ?').get(googleId);
  if (!row) {
    row = db.prepare('SELECT * FROM users WHERE LOWER(email) = ?').get(email);
  }

  if (row) {
    const patch = {};
    if (!row.google_id) patch.google_id = googleId;
    if (picture && !row.avatar_url) patch.avatar_url = picture;
    if (nome && !row.full_name) patch.full_name = nome;
    if (Object.keys(patch).length) {
      updateEntity('users', row.id, patch);
      row = db.prepare('SELECT * FROM users WHERE id = ?').get(row.id);
    }
  } else {
    row = insertEntity('users', {
      email,
      google_id: googleId,
      password_hash: bcrypt.hashSync(`oauth:${googleId}:${randomUUID()}`, 10),
      full_name: nome,
      avatar_url: picture || '',
      role: 'user',
    });
    row = db.prepare('SELECT * FROM users WHERE id = ?').get(row.id);
  }

  return rowToEntity(row);
}

export function upsertClienteGoogle({ email, nome, whatsapp }) {
  let row = db.prepare('SELECT * FROM clientes WHERE LOWER(email) = ?').get(email);
  const waDigits = (whatsapp || '').replace(/\D/g, '');

  if (row) {
    const patch = { nome: nome || row.nome };
    if (waDigits.length >= 10) {
      patch.whatsapp = whatsapp;
      patch.telefone = whatsapp;
    }
    updateEntity('clientes', row.id, patch);
    row = db.prepare('SELECT * FROM clientes WHERE id = ?').get(row.id);
  } else {
    row = insertEntity('clientes', {
      nome,
      email,
      whatsapp: waDigits.length >= 10 ? whatsapp : '',
      telefone: waDigits.length >= 10 ? whatsapp : '',
    });
    row = db.prepare('SELECT * FROM clientes WHERE id = ?').get(row.id);
  }

  return clienteToApp(row);
}

export async function loginWithGoogleCredential(credential, whatsapp) {
  const profile = await verifyGoogleCredential(credential);
  const user = upsertGoogleUser(profile);
  if (whatsapp) {
    updateEntity('users', user.id, { telefone: whatsapp });
  }
  const cliente = upsertClienteGoogle({
    email: profile.email,
    nome: profile.nome,
    whatsapp: whatsapp || user.telefone || '',
  });
  return {
    user,
    cliente,
    needsWhatsApp: needsWhatsApp(cliente),
  };
}

export function completeGoogleProfile(userId, whatsapp) {
  const waDigits = (whatsapp || '').replace(/\D/g, '');
  if (waDigits.length < 10) {
    throw new Error('Informe um WhatsApp válido com DDD');
  }

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
  if (!user) throw new Error('Usuário não encontrado');

  updateEntity('users', userId, { telefone: whatsapp });
  const cliente = upsertClienteGoogle({
    email: user.email,
    nome: user.full_name || user.email,
    whatsapp,
  });

  return {
    user: rowToEntity(db.prepare('SELECT * FROM users WHERE id = ?').get(userId)),
    cliente,
    needsWhatsApp: needsWhatsApp(cliente),
  };
}
