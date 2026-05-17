const KEY = "frisoldas_cliente";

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
  } catch {}
}

export function clearClienteLocal() {
  try {
    localStorage.removeItem(KEY);
  } catch {}
}