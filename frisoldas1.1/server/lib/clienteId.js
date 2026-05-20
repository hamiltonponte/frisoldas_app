/** ID estável do cliente: prefixo + 4 últimos dígitos + telefone completo (evita duplicata). */
export function digitsOnlyPhone(value) {
  return String(value || '').replace(/\D/g, '');
}

export function clienteIdFromPhone(whatsapp) {
  const d = digitsOnlyPhone(whatsapp);
  if (d.length < 10) throw new Error('WhatsApp inválido');
  const last4 = d.slice(-4);
  return `c${last4}_${d.slice(-11)}`;
}
