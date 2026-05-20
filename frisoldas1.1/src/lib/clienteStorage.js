const KEY = "frisoldas_cliente";

export function isClienteCadastrado(cliente = getClienteLocal()) {
  if (!cliente) return false;
  const nome = (cliente.nome || "").trim();
  const email = (cliente.email || "").trim();
  const wa = (cliente.whatsapp || cliente.telefone || "").replace(/\D/g, "");
  return nome.length >= 2 && wa.length >= 10 && email.includes("@");
}

export function getClienteLocal() {
  try {
    const data = localStorage.getItem(KEY);
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
}

export function saveClienteLocal(cliente) {
  try {
    localStorage.setItem(KEY, JSON.stringify(cliente));
    window.dispatchEvent(new Event("cliente_updated"));
  } catch {}
}

export function updateClienteLocal(patch) {
  const current = getClienteLocal() || {};
  saveClienteLocal({ ...current, ...patch });
}

export function clearClienteLocal() {
  try {
    localStorage.removeItem(KEY);
  } catch {}
}