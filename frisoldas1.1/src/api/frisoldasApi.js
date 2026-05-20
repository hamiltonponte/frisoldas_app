const TOKEN_KEY = 'frisoldas_auth_token';
const ADMIN_TOKEN_KEY = 'frisoldas_admin_token';

const API_BASE = import.meta.env.VITE_API_URL || '';

export function getToken() {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

export function getAdminToken() {
  try {
    return localStorage.getItem(ADMIN_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setAdminToken(token) {
  if (token) {
    localStorage.setItem(ADMIN_TOKEN_KEY, token);
  } else {
    localStorage.removeItem(ADMIN_TOKEN_KEY);
  }
}

/** JWT do cliente (app). Painel admin usa chave separada (ADMIN_TOKEN_KEY). */
function getPublicToken() {
  return getToken();
}

async function adminRequest(path, options = {}) {
  const token = getAdminToken();
  const opts = {
    method: options.method || 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  };
  if (token) opts.headers.Authorization = `Bearer ${token}`;
  if (options.body !== undefined) opts.body = JSON.stringify(options.body);
  const res = await fetch(`${API_BASE}${path}`, opts);
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.message || friendlyHttpError(res.status, res.statusText));
    err.status = res.status;
    throw err;
  }
  return data;
}

function friendlyHttpError(status, statusText) {
  if (status === 404) return 'Serviço não encontrado. Reinicie com npm run dev na pasta frisoldas1.1.';
  return statusText;
}

async function request(path, { method = 'GET', body, headers = {}, isForm = false, useAdmin = false } = {}) {
  const token = useAdmin ? getAdminToken() : getPublicToken();
  const opts = {
    method,
    headers: {
      ...(isForm ? {} : { 'Content-Type': 'application/json' }),
      ...headers,
    },
  };
  if (token) opts.headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) {
    opts.body = isForm ? body : JSON.stringify(body);
  }
  const res = await fetch(`${API_BASE}${path}`, opts);
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.message || friendlyHttpError(res.status, res.statusText));
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

const TABLE_PATH = {
  Vendedor: 'vendedores',
  Promocao: 'promocoes',
  Curiosidade: 'curiosidades',
  Atendimento: 'atendimentos',
  Avaliacao: 'avaliacoes',
  Cliente: 'clientes',
  Categoria: 'categorias',
};

function createEntityApi(name) {
  const base = `/api/${TABLE_PATH[name]}`;
  const isPublicCreate = name === 'Atendimento' || name === 'Avaliacao';
  const isPublicPatch = name === 'Atendimento' || name === 'Vendedor';

  return {
    async filter(criteria = {}, sort = '-created_date', limit = 100) {
      const params = new URLSearchParams({ sort, limit: String(limit) });
      Object.entries(criteria).forEach(([k, v]) => {
        if (v === undefined || v === null) return;
        if (typeof v === 'boolean') params.set(k, v ? '1' : '0');
        else params.set(k, String(v));
      });
      params.set('_', String(Date.now()));
      return request(`${base}?${params}`, { useAdmin: false });
    },
    async list(sort = '-created_date', limit = 100) {
      return this.filter({}, sort, limit);
    },
    async create(data) {
      if (name === 'Cliente') {
        return request('/api/clientes', { method: 'POST', body: data });
      }
      if (name === 'Atendimento') {
        return request('/api/atendimentos/public', { method: 'POST', body: data });
      }
      if (name === 'Avaliacao') {
        return request('/api/avaliacoes/public', { method: 'POST', body: data });
      }
      return request(base, { method: 'POST', body: data, useAdmin: true });
    },
    async update(id, data) {
      if (name === 'Vendedor' && !getAdminToken()) {
        return request(`${base}/${id}/public`, { method: 'PATCH', body: data });
      }
      if (name === 'Atendimento' && !getAdminToken()) {
        return request(`${base}/${id}/public`, { method: 'PATCH', body: data });
      }
      return request(`${base}/${id}`, { method: 'PATCH', body: data, useAdmin: true });
    },
    async delete(id) {
      return request(`${base}/${id}`, { method: 'DELETE', useAdmin: true });
    },
  };
}

export const api = {
  entities: {
    Vendedor: createEntityApi('Vendedor'),
    Promocao: createEntityApi('Promocao'),
    Curiosidade: createEntityApi('Curiosidade'),
    Atendimento: createEntityApi('Atendimento'),
    Avaliacao: createEntityApi('Avaliacao'),
    Cliente: createEntityApi('Cliente'),
    Categoria: createEntityApi('Categoria'),
  },
  admin: {
    async login(username, password) {
      const { token, user } = await request('/api/auth/admin/login', {
        method: 'POST',
        body: { username, password },
      });
      setAdminToken(token);
      return user;
    },
    logout() {
      setAdminToken(null);
      setToken(null);
    },
    async me() {
      return adminRequest('/api/auth/me');
    },
    async dashboard() {
      return adminRequest('/api/admin/dashboard');
    },
    async listClientes(limit = 500) {
      return adminRequest(`/api/admin/clientes?limit=${limit}`);
    },
    async updateAtendimentoStatus(id, status) {
      return adminRequest(`/api/admin/atendimentos/${id}/status`, {
        method: 'PATCH',
        body: { status },
      });
    },
    async updateMe(data) {
      return adminRequest('/api/admin/me', { method: 'PATCH', body: data });
    },
    async listUsers() {
      return adminRequest('/api/admin/users');
    },
    async createUser(data) {
      return adminRequest('/api/admin/users', { method: 'POST', body: data });
    },
    async updateUser(id, data) {
      return adminRequest(`/api/admin/users/${id}`, { method: 'PATCH', body: data });
    },
    async deleteUser(id) {
      return adminRequest(`/api/admin/users/${id}`, { method: 'DELETE' });
    },
  },
  auth: {
    async me() {
      const token = getToken();
      if (!token) throw Object.assign(new Error('Não autenticado'), { status: 401 });
      return request('/api/auth/me');
    },
    async login(email, password, username) {
      const { token, user } = await request('/api/auth/login', {
        method: 'POST',
        body: { email, password, username: username || email },
      });
      setToken(token);
      return user;
    },
    async register(payload) {
      const { token, user } = await request('/api/auth/register', {
        method: 'POST',
        body: payload,
      });
      setToken(token);
      return user;
    },
    async updateMe(data) {
      return request('/api/auth/me', { method: 'PATCH', body: data });
    },
    logout(redirectTo) {
      setToken(null);
      if (redirectTo) window.location.href = redirectTo;
    },
    redirectToLogin() {
      window.location.href = '/minha-conta?login=1';
    },
  },
  cliente: {
    async marcarAvaliacaoRetorno(whatsapp, atendimentoId) {
      return request('/api/clientes/me/marcar-avaliacao', {
        method: 'POST',
        body: { whatsapp, atendimento_id: atendimentoId },
      });
    },
    async avaliacaoPendente(whatsapp) {
      const q = new URLSearchParams({ whatsapp });
      return request(`/api/clientes/me/avaliacao-pendente?${q}`);
    },
    async listAtendimentos(whatsapp) {
      const q = new URLSearchParams({ whatsapp });
      return request(`/api/clientes/me/atendimentos?${q}`);
    },
    async listMensagens(atendimentoId, whatsapp) {
      const q = new URLSearchParams({ whatsapp });
      return request(`/api/clientes/me/atendimentos/${atendimentoId}/mensagens?${q}`);
    },
    async submitAvaliacao(token, data) {
      return request(`/api/avaliar/${token}`, { method: 'POST', body: data });
    },
    async getAvaliacaoInfo(token) {
      return request(`/api/avaliar/${token}`);
    },
  },
  vendedores: {
    async disponibilidade() {
      return request('/api/vendedores/disponibilidade');
    },
  },
  integrations: {
    Core: {
      async UploadFile({ file }) {
        const form = new FormData();
        form.append('file', file);
        return request('/api/integrations/upload', { method: 'POST', body: form, isForm: true });
      },
      async TranscribeAudio({ audio_url, text }) {
        return request('/api/integrations/transcribe', {
          method: 'POST',
          body: { audio_url, text },
        });
      },
      async InvokeLLM({ prompt, text }) {
        const res = await request('/api/integrations/organize', {
          method: 'POST',
          body: { prompt, text },
        });
        return res.result || res.text || '';
      },
    },
  },
};

/** Alias compatível com imports antigos durante migração */
export const frisoldas = api;
