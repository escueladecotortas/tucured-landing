// Archivo: netlify/functions/wa-activation.js
// BFF WhatsApp post-Activación: publicación instantánea (tenantReady) vs espera de acreditación (< 170L)

const IP_WINDOW_MS = 10 * 60 * 1000, IP_MAX_HITS = 4, PHONE_WINDOW_MS = 10 * 60 * 1000;
const FETCH_TIMEOUT_MS = 4000, RETRY_BACKOFF_MS = 2200, ALERT_DELAY_MS = 1000, FUNCTION_BUDGET_MS = 9000;
const ipHits = new Map(), phoneHits = new Map();
const PLAN_LABELS = { l1: 'Plan Turnos', l2: 'Plan Gestión', l3: 'Plan Equipos' };
const RUBRO_LABELS = { peluqueria: 'Peluquería y Barbería', estetica: 'Estética y Spa', deportes: 'Deportes y Canchas', salud: 'Salud y Consultorios', servicios: 'Servicios Profesionales' };

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const jsonRes = (statusCode, body) => ({ statusCode, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }, body: JSON.stringify(body) });

const getHeader = (headers = {}, name) => {
  const target = name.toLowerCase();
  for (const [k, v] of Object.entries(headers || {})) if (k.toLowerCase() === target) return String(v || '').trim();
  return '';
};

function isAllowedOrigin(headers) {
  const raw = getHeader(headers, 'origin') || getHeader(headers, 'referer');
  if (!raw) return false;
  try {
    const { origin } = new URL(raw);
    return origin === 'https://tucured.ar' || origin === 'https://www.tucured.ar' || /^https:\/\/[a-z0-9-]+\.netlify\.app$/i.test(origin) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin);
  } catch { return false; }
}

function normalizeArPhone(raw) {
  let d = String(raw || '').replace(/\D/g, '');
  if (d.startsWith('549')) d = d.slice(3); else if (d.startsWith('54')) d = d.slice(2);
  if (d.startsWith('0')) d = d.slice(1);
  if (d.length > 10) {
    if (d.slice(3, 5) === '15') d = d.slice(0, 3) + d.slice(5);
    else if (d.slice(2, 4) === '15') d = d.slice(0, 2) + d.slice(4);
    else if (d.slice(4, 6) === '15') d = d.slice(0, 4) + d.slice(6);
  }
  if (d.length !== 10) return '';
  const e164 = `549${d}`;
  return /^\d{12,15}$/.test(e164) ? e164 : '';
}

function checkRateLimits(ip, phone) {
  const now = Date.now(), prevIp = (ipHits.get(ip) || []).filter((ts) => now - ts < IP_WINDOW_MS);
  if (prevIp.length >= IP_MAX_HITS) return 'IP_RATE_LIMIT';
  const lastPhoneTs = phoneHits.get(phone) || 0;
  if (lastPhoneTs && now - lastPhoneTs < PHONE_WINDOW_MS) return 'PHONE_RATE_LIMIT';
  prevIp.push(now); ipHits.set(ip, prevIp); phoneHits.set(phone, now);
  return '';
}

export function buildActivationMessages(data = {}, phone = '') {
  const comercio = String(data.comercio || data.nombre || '').trim();
  const slug = String(data.slug || '').trim().toLowerCase().replace(/[^a-z0-9-]/g, '');
  const nombreTitular = String(data.nombre_titular || data.nombreTitular || '').trim() || 'Hola';
  const titular = `${nombreTitular} ${String(data.apellido_titular || data.apellidoTitular || '').trim()}`.trim();
  const planLbl = PLAN_LABELS[data.plan] || PLAN_LABELS.l2;
  const rubroLbl = RUBRO_LABELS[data.rubro] || String(data.rubro || 'Comercio');
  const isManual = data.waRemindersMode === 'manual';
  const remCopy = isManual ? 'Solo aviso manual en un toque desde tu panel.' : 'Avisos automáticos 24 hs y 2 hs antes desde la central oficial de Tucu Red (con tu nombre y enlace directo a tu WhatsApp).';
  const tenantReady = Boolean(data.tenantReady);
  const isPendingTransfer = !tenantReady && String(data.paymentStatus || data.payment_status || '').trim().toLowerCase() === 'pending_transfer';
  const rawPortal = data.portalUrl ? String(data.portalUrl).trim().replace(/\/+$/, '') : '';
  const portalUrl = rawPortal || (slug ? `https://${slug}.tucured.com.ar` : 'tu link propio en .tucured.com.ar');

  const merchantMsg = tenantReady ? [
    `🎉 ¡Felicitaciones ${nombreTitular}! La app de *${comercio}* (${planLbl}) ya está *online* y lista para recibir turnos.`,
    `• Turnero para compartir con tus clientes: ${portalUrl}\n• Tu Panel Admin (ingresás con tu PIN de 4 dígitos): ${portalUrl}/admin`,
    `• Recordatorios: ${remCopy}\n• También podés ver accesos rápidos en https://tucured.ar/mi-espacio.html`
  ].join('\n\n') : [
    `¡Listo ${nombreTitular}! 🙌 Recibimos la configuración completa de *${comercio}* (${planLbl}).`,
    `• Tu PIN de acceso al Panel Admin ya quedó reservado.`,
    `• Modalidad elegida: ${remCopy}`,
    isPendingTransfer
      ? `Tu configuración y tu PIN ya quedaron guardados. Apenas nos envíes el comprobante de tu transferencia al alias tucured y la acreditemos, publicamos ${portalUrl} al instante y te avisamos por acá.`
      : `Ya estamos dejando preparada tu app en ${portalUrl}. Apenas quede publicada te avisamos por este chat.`
  ].join('\n\n');

  const senaInfo = data.modalidad_sena === 'sin_sena' ? 'Sin seña' : `${data.valor_sena || ''} (${data.modalidad_sena || 'porcentaje'}) · Alias: ${data.alias_pago || '-'}`;
  const srvCount = Number(data.servicesCount || 0), stCount = Number(data.staffCount || 0), resCount = Number(data.resourcesCount || 0);
  const header = tenantReady ? `🚀 *Portal Auto-Publicado Online*` : `✅ *Ficha Completa — Listo para Activar Portal*`;
  const alertMsg = [
    header,
    `• Comercio: *${comercio}*`,
    `• Titular: ${titular}`,
    `• Email: ${String(data.email || '').trim()}`,
    `• Rubro: ${rubroLbl}`,
    `• Plan: ${planLbl}`,
    slug ? `• Slug: ${slug} (${portalUrl})` : '',
    `• PIN Admin: Sí (${data.admin_pin ? '4 dígitos cargado' : 'configurado'})`,
    `• Seña y Alias: ${senaInfo}`,
    `• Medios de pago: ${String(data.medios_pago || '-')}`,
    `• Recordatorios: ${isManual ? 'Manual' : 'Automático'}`,
    `• Servicios cargados: ${srvCount}${data.plan === 'l3' ? ` · Equipo: ${stCount} / Espacios: ${resCount}` : ''}`,
    `• Chat directo: https://wa.me/${phone}`
  ].filter(Boolean).join('\n');

  return { merchantMsg, alertMsg, portalUrl, tenantReady };
}

async function sendGatewayText(baseUrl, apiKey, phone, message, target, deadline) {
  const backoffMs = Math.max(0, Number(process.env.WA_RETRY_BACKOFF_MS ?? RETRY_BACKOFF_MS));
  for (let attempt = 1; attempt <= 2; attempt++) {
    const remaining = deadline - Date.now();
    if (remaining <= 500) { console.warn('[WA_ACTIVATION_GW]', JSON.stringify({ target, attempt, status: 0, reason: 'BUDGET_EXHAUSTED', durationMs: 0 })); return false; }
    const ctrl = new AbortController(), timeoutMs = Math.min(FETCH_TIMEOUT_MS, Math.max(500, remaining - 200));
    const timer = setTimeout(() => ctrl.abort(), timeoutMs), t0 = Date.now();
    let status = 0, reason = '', transient = false;
    try {
      const res = await fetch(`${baseUrl}/api/wa/send`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-api-key': apiKey }, body: JSON.stringify({ phone, message }), signal: ctrl.signal });
      if (res.ok) return true;
      status = res.status; transient = status === 503 || status === 504; reason = transient ? 'TRANSIENT_HTTP' : 'NON_RETRYABLE_HTTP';
    } catch (err) {
      transient = true; reason = err?.name === 'AbortError' ? 'ABORT_TIMEOUT' : 'NETWORK_ERROR';
    } finally { clearTimeout(timer); }
    console.warn('[WA_ACTIVATION_GW]', JSON.stringify({ target, attempt, status, reason, durationMs: Date.now() - t0 }));
    if (attempt === 1 && transient && deadline - Date.now() > backoffMs + 1800) { if (backoffMs > 0) await sleep(backoffMs); continue; }
    return false;
  }
  return false;
}

export function __resetRateLimits() { ipHits.clear(); phoneHits.clear(); }

export async function handler(event) {
  const deadline = Date.now() + FUNCTION_BUDGET_MS;
  if (event?.httpMethod !== 'POST') return jsonRes(405, { ok: false, sent: false, fallback: true, reason: 'METHOD_NOT_ALLOWED' });
  if (!isAllowedOrigin(event.headers)) return jsonRes(403, { ok: false, sent: false, fallback: true, reason: 'FORBIDDEN_ORIGIN' });

  let data;
  try { data = JSON.parse(event.body || '{}'); } catch { return jsonRes(400, { ok: false, sent: false, fallback: true, reason: 'INVALID_JSON' }); }
  const comercio = String(data.comercio || data.nombre || '').trim(), phone = normalizeArPhone(data.whatsapp_local || data.whatsapp);
  if (!comercio || !phone) return jsonRes(400, { ok: false, sent: false, fallback: true, reason: 'INVALID_PAYLOAD' });

  const apiKey = String(process.env.WA_GATEWAY_API_KEY || '').trim();
  if (!apiKey) return jsonRes(503, { ok: false, sent: false, fallback: true, reason: 'GATEWAY_NOT_CONFIGURED' });

  const ip = getHeader(event.headers, 'x-nf-client-connection-ip') || getHeader(event.headers, 'x-forwarded-for').split(',')[0].trim() || 'unknown';
  const limitErr = checkRateLimits(ip, phone);
  if (limitErr) return jsonRes(429, { ok: false, sent: false, fallback: true, reason: limitErr });

  const baseUrl = String(process.env.WA_GATEWAY_URL || 'https://api.tucured.com.ar').replace(/\/+$/, '');
  const { merchantMsg, alertMsg } = buildActivationMessages(data, phone);
  const sent = await sendGatewayText(baseUrl, apiKey, phone, merchantMsg, 'merchant_activation', deadline);
  if (!sent) { phoneHits.delete(phone); return jsonRes(503, { ok: false, sent: false, fallback: true, reason: 'GATEWAY_UNAVAILABLE' }); }

  let alertSent = false;
  const leoPhone = String(process.env.LEO_ALERT_PHONE || '').replace(/\D/g, '');
  if (leoPhone && /^\d{12,15}$/.test(leoPhone) && leoPhone !== phone) {
    const delayMs = Math.max(0, Number(process.env.WA_ALERT_DELAY_MS ?? ALERT_DELAY_MS));
    if (delayMs > 0 && deadline - Date.now() > delayMs + 1500) await sleep(delayMs);
    alertSent = await sendGatewayText(baseUrl, apiKey, leoPhone, alertMsg, 'leo_activation_alert', deadline);
  }
  return jsonRes(200, { ok: true, sent: true, alertSent });
}
