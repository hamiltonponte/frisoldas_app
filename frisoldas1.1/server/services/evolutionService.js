/**
 * Integração Evolution API (opcional — configure EVOLUTION_API_URL e EVOLUTION_API_KEY).
 */

const EVOLUTION_URL = (process.env.EVOLUTION_API_URL || '').replace(/\/$/, '');
const EVOLUTION_KEY = process.env.EVOLUTION_API_KEY || '';
const APP_PUBLIC_URL = (process.env.APP_PUBLIC_URL || 'http://localhost:5173').replace(/\/$/, '');

export function getAvaliacaoLink(token) {
  return `${APP_PUBLIC_URL}/avaliar/${token}`;
}

export function instanceNameForVendedor(vendedor) {
  if (vendedor?.evolution_instance) return vendedor.evolution_instance;
  const digits = (vendedor?.whatsapp || '').replace(/\D/g, '');
  return digits ? `vendedor_${digits}` : `vendedor_${vendedor?.id || 'default'}`;
}

export async function sendWhatsAppText(instanceName, phone, text) {
  if (!EVOLUTION_URL) {
    console.log('[evolution] (simulado) instância:', instanceName, 'para:', phone);
    console.log('[evolution]', text.slice(0, 200));
    return { simulated: true };
  }

  const number = phone.replace(/\D/g, '');
  const url = `${EVOLUTION_URL}/message/sendText/${encodeURIComponent(instanceName)}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: EVOLUTION_KEY,
    },
    body: JSON.stringify({ number, text }),
  });

  if (!res.ok) {
    const err = await res.text().catch(() => res.statusText);
    throw new Error(`Evolution API: ${err}`);
  }
  return res.json().catch(() => ({}));
}

export function extractWebhookMessage(body) {
  const data = body?.data || body;
  const key = data?.key || {};
  const message = data?.message || {};
  const fromMe = key.fromMe === true || data?.fromMe === true;
  const remoteJid = key.remoteJid || data?.remoteJid || '';
  const phone = remoteJid.replace(/@.*/, '').replace(/\D/g, '');

  let text =
    message.conversation ||
    message.extendedTextMessage?.text ||
    message?.text ||
    data?.body ||
    '';

  const instance = body?.instance || data?.instance || body?.instanceName;

  return {
    instance,
    phone,
    text: String(text || '').trim(),
    fromMe,
    autor: fromMe ? 'vendedor' : 'cliente',
  };
}
