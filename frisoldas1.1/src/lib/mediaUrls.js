/** Converte URL relativa de upload (/uploads/...) em link absoluto para o vendedor abrir. */
export function toAbsoluteMediaUrl(url) {
  if (!url) return "";
  if (/^https?:\/\//i.test(url)) return url;
  const base =
    import.meta.env.VITE_PUBLIC_URL ||
    import.meta.env.VITE_API_URL ||
    (typeof window !== "undefined" ? window.location.origin : "");
  const path = url.startsWith("/") ? url : `/${url}`;
  return `${String(base).replace(/\/$/, "")}${path}`;
}
