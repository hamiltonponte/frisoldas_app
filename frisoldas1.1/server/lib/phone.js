export function normalizePhone(value) {
  return (value || '').replace(/\D/g, '');
}

export function phonesMatch(a, b) {
  const pa = normalizePhone(a);
  const pb = normalizePhone(b);
  if (!pa || !pb) return false;
  if (pa === pb) return true;
  const sa = pa.length >= 10 ? pa.slice(-11) : pa;
  const sb = pb.length >= 10 ? pb.slice(-11) : pb;
  return sa === sb || pa.endsWith(pb) || pb.endsWith(pa);
}
