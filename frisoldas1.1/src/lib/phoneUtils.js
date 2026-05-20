export function normalizePhone(value) {
  return (value || "").replace(/\D/g, "");
}
