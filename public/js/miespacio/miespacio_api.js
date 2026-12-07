// Archivo: public/js/miespacio/miespacio_api.js
// Cliente API (/status + /lookup), semillita tucu_client_seed_v1 y clasificación de estado (< 120L)

window.TucuMiEspacioApi = (function () {
  const SEED_KEY = 'tucu_client_seed_v1';
  const WELCOME_DISMISS_KEY = 'tucu_welcome_dismissed_v1';
  const TUCU_WA_PHONE = '5493814132154';
  const DEFAULT_ENGINE = 'https://engine.tucured.com.ar';

  const isLocalHost = () => typeof window !== 'undefined' && ['localhost', '127.0.0.1', ''].includes(window.location.hostname);
  const resolveEngine = () => (window.TUCU_ENGINE_URL ? String(window.TUCU_ENGINE_URL).replace(/\/$/, '') : (isLocalHost() ? 'http://127.0.0.1:5006' : DEFAULT_ENGINE));

  function readSeed() {
    try {
      const raw = JSON.parse(localStorage.getItem(SEED_KEY) || 'null');
      const slug = String(raw?.slug || '').trim().toLowerCase().replace(/[^a-z0-9-]/g, '');
      return slug.length >= 3 ? { slug, comercio: String(raw?.comercio || '').trim(), updatedAt: raw?.updatedAt || '' } : null;
    } catch { return null; }
  }

  function saveSeed(data = {}) {
    const slug = String(data.slug || '').trim().toLowerCase().replace(/[^a-z0-9-]/g, '');
    if (slug.length < 3) return null;
    const entry = { slug, comercio: String(data.comercio || '').trim(), updatedAt: new Date().toISOString() };
    try { localStorage.setItem(SEED_KEY, JSON.stringify(entry)); } catch {}
    return entry;
  }

  function clearSeed() {
    try { localStorage.removeItem(SEED_KEY); } catch {}
  }

  function formatArPhone(raw) {
    let d = String(raw || '').replace(/\D/g, '');
    if (d.startsWith('549')) d = d.slice(3); else if (d.startsWith('54')) d = d.slice(2);
    if (d.startsWith('0')) d = d.slice(1);
    if (d.length > 10) {
      if (d.slice(3, 5) === '15') d = d.slice(0, 3) + d.slice(5);
      else if (d.slice(2, 4) === '15') d = d.slice(0, 2) + d.slice(4);
    }
    const digits10 = d.slice(0, 10);
    return { digits10, e164: digits10.length === 10 ? `+549${digits10}` : '' };
  }

  function parseExpiryMs(raw) {
    if (typeof raw === 'number' && Number.isFinite(raw)) return raw;
    if (typeof raw === 'string' && raw.trim()) {
      if (/^\d+$/.test(raw.trim())) return Number(raw.trim());
      const t = Date.parse(raw.trim());
      return Number.isFinite(t) ? t : 0;
    }
    return 0;
  }

  function formatCountdown(ms) {
    const sec = Math.max(0, Math.floor(ms / 1000));
    const h = String(Math.floor(sec / 3600)).padStart(2, '0');
    const m = String(Math.floor((sec % 3600) / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `⏱ ${h}:${m}:${s}`;
  }

  function classifyStatus(st = {}, nowMs = Date.now()) {
    if (!st || st.found === false || !st.slug) return { kind: 'none' };
    const base = { slug: st.slug, comercio: st.comercio || st.slug, plan: st.plan || 'l2' };
    const configDone = Boolean(st.activationCompleted || st.configCompleted);
    const isLive = Boolean(st.tenantReady || st.isLive);
    const isPaid = st.paymentStatus === 'paid' || st.paymentStatus === 'approved';
    const pm = String(st.paymentMethod || '').toLowerCase();
    const isPendingTransfer = st.paymentStatus === 'pending_transfer' || (!isPaid && (pm === 'transfer' || pm === 'transferencia'));
    if (isPendingTransfer) {
      const expMs = parseExpiryMs(st.transferExpiresAt);
      if (!expMs && !configDone) return { kind: 'none' };
      if (expMs && expMs <= nowMs) return { ...base, kind: 'transfer_expired', expMs, configDone };
      const kind = configDone ? 'transfer_pending_configured' : 'transfer_pending';
      return { ...base, kind, expMs: expMs || (nowMs + 24 * 60 * 60 * 1000), configDone, amount: Number(st.transferAmount || st.amount) || 4999 };
    }
    if (configDone) return { ...base, kind: isLive ? 'online' : 'activating' };
    if (isPaid) return { ...base, kind: 'paid_pending_activate' };
    return { kind: 'none' };
  }

  async function fetchStatus(slug) {
    const clean = String(slug || '').trim().toLowerCase().replace(/[^a-z0-9-]/g, '');
    if (clean.length < 3) return null;
    const ctrl = new AbortController(), timer = setTimeout(() => ctrl.abort(), 4500);
    try {
      const res = await fetch(`${resolveEngine()}/api/portal/activations/${encodeURIComponent(clean)}/status`, { signal: ctrl.signal });
      if (!res.ok) return null;
      return await res.json().catch(() => null);
    } catch { return null; } finally { clearTimeout(timer); }
  }

  async function lookupByWhatsapp(e164) {
    const ctrl = new AbortController(), timer = setTimeout(() => ctrl.abort(), 5000);
    try {
      const res = await fetch(`${resolveEngine()}/api/portal/activations/lookup`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ctrl.signal,
        body: JSON.stringify({ whatsapp: e164 })
      });
      const data = await res.json().catch(() => ({}));
      return { status: res.status, data };
    } catch { return { status: 0, data: {} }; } finally { clearTimeout(timer); }
  }

  async function copyText(txt) {
    try { if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(txt); return true; } } catch {}
    try {
      const tmp = document.createElement('textarea'); tmp.value = txt; tmp.style.position = 'fixed'; tmp.style.opacity = '0';
      document.body.appendChild(tmp); tmp.select(); document.execCommand('copy'); document.body.removeChild(tmp);
      return true;
    } catch { return false; }
  }

  return {
    SEED_KEY, WELCOME_DISMISS_KEY, TUCU_WA_PHONE,
    resolveEngine, readSeed, saveSeed, clearSeed, formatArPhone, formatCountdown,
    classifyStatus, fetchStatus, lookupByWhatsapp, copyText
  };
})();
