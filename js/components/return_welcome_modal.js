// Archivo: js/components/return_welcome_modal.js
// Modal de Bienvenida Warm Glass en tucured.ar (Lumi Libre, personalización navbar y control ?ver=web) (< 185L)

import { personalizeNavbarForClient } from './navbar.js';

export const SEED_KEY = 'tucu_client_seed_v1';
export const WELCOME_DISMISS_KEY = 'tucu_welcome_dismissed_v1';
const MODAL_ID = 'tucu-welcome-modal';
const DEFAULT_ENGINE = 'https://engine.tucured.com.ar';
let cdTimer = null;

export const resolveEngineUrl = () => {
  if (typeof window !== 'undefined' && window.TUCU_ENGINE_URL) return String(window.TUCU_ENGINE_URL).replace(/\/$/, '');
  const host = typeof window !== 'undefined' ? window.location.hostname : '';
  return ['localhost', '127.0.0.1', ''].includes(host) ? 'http://127.0.0.1:5006' : DEFAULT_ENGINE;
};

const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function readClientSeed() {
  try {
    const raw = JSON.parse(localStorage.getItem(SEED_KEY) || 'null');
    const slug = String(raw?.slug || '').trim().toLowerCase().replace(/[^a-z0-9-]/g, '');
    return slug.length >= 3 ? { slug, comercio: String(raw?.comercio || '').trim(), updatedAt: raw?.updatedAt || '' } : null;
  } catch { return null; }
}

export function clearClientSeed() {
  try { localStorage.removeItem(SEED_KEY); } catch {}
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

export function formatCountdown(ms) {
  const sec = Math.max(0, Math.floor(ms / 1000));
  const h = String(Math.floor(sec / 3600)).padStart(2, '0');
  const m = String(Math.floor((sec % 3600) / 60)).padStart(2, '0');
  const s = String(sec % 60).padStart(2, '0');
  return `⏱ ${h}:${m}:${s}`;
}

export function classifyStatus(st = {}, nowMs = Date.now()) {
  if (!st || st.found === false || !st.slug) return { kind: 'none' };
  const slug = st.slug, comercio = st.comercio || st.slug;
  const configDone = Boolean(st.activationCompleted || st.configCompleted);
  const isLive = Boolean(st.tenantReady || st.isLive);
  const isPaid = st.paymentStatus === 'paid' || st.paymentStatus === 'approved';
  const pm = String(st.paymentMethod || '').toLowerCase();
  const isPendingTransfer = st.paymentStatus === 'pending_transfer' || (!isPaid && !isLive && (pm === 'transfer' || pm === 'transferencia'));
  if (isPendingTransfer) {
    const expMs = parseExpiryMs(st.transferExpiresAt);
    if (!expMs && !configDone) return { kind: 'none' };
    if (expMs && expMs <= nowMs) return { kind: 'transfer_expired', slug, comercio, expMs };
    return { kind: 'transfer_pending', slug, comercio, expMs: expMs || (nowMs + 24 * 60 * 60 * 1000) };
  }
  if (isLive || configDone) return { kind: isLive ? 'online' : 'activating', slug, comercio };
  if (isPaid) return { kind: 'paid_pending_activate', slug, comercio };
  return { kind: 'none' };
}

function renderLumiVisual(clip) {
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const ua = navigator.userAgent || '';
  const isApple = /iPhone|iPad|iPod|Macintosh/i.test(ua) && !/Chrome|Chromium|Edg/i.test(ua);
  const free = 'background:transparent;border:0 none transparent;box-shadow:none;pointer-events:none;';
  const cls = 'w-24 h-24 sm:w-28 sm:h-28 object-contain pointer-events-none select-none';
  if (reduced) return `<img src="/assets/mascot/mascot_poster.webp" alt="" class="${cls}" style="${free}" />`;
  if (isApple) return `<img src="/assets/mascot/${clip}.webp" alt="" class="${cls}" style="${free}" />`;
  return `<video src="/assets/mascot/${clip}.webm" poster="/assets/mascot/mascot_poster.webp" autoplay ${clip === 'idle' ? 'loop' : ''} muted playsinline preload="auto" class="${cls}" style="${free}"></video>`;
}

function closeWelcomeModal(persistDismiss = false) {
  if (cdTimer) { clearInterval(cdTimer); cdTimer = null; }
  document.getElementById(MODAL_ID)?.remove();
  document.body.style.overflow = '';
  if (persistDismiss) { try { sessionStorage.setItem(WELCOME_DISMISS_KEY, '1'); } catch {} }
}

function renderStateBlock(info) {
  if (info.kind === 'transfer_pending') {
    return `<div class="p-4 rounded-2xl bg-amber-50/90 border border-amber-200 space-y-2 text-center">
      <span class="block text-[11px] font-extrabold uppercase tracking-wider text-amber-900">Reserva activa · 24 hs</span>
      <div id="welcome-countdown" class="text-2xl font-extrabold text-amber-950 tabular-nums">${formatCountdown(info.expMs - Date.now())}</div>
      <p class="text-xs text-stone-700">Tu link <strong>${esc(info.slug)}.tucured.com.ar</strong> y tu portada están reservados.</p>
    </div>`;
  }
  if (info.kind === 'paid_pending_activate') {
    return `<div class="p-4 rounded-2xl bg-emerald-50/90 border border-emerald-200 text-center space-y-1.5">
      <span class="inline-block px-3 py-1 rounded-full bg-emerald-100 border border-emerald-300 text-xs font-extrabold text-emerald-900">Pago confirmado · Solo faltan 3 pasos rápidos</span>
      <p class="text-xs text-emerald-950">Entrá a Mi Espacio para completar tu configuración en menos de un minuto.</p>
    </div>`;
  }
  if (info.kind === 'online') {
    return `<div id="welcome-online-pill" class="flex justify-center">
      <span class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#E2D8CB] text-xs font-extrabold text-stone-900 tabular-nums">
        <span class="w-2 h-2 rounded-full bg-emerald-500 shrink-0" aria-hidden="true"></span>
        <span>${esc(info.slug)}.tucured.com.ar</span>
      </span>
    </div>`;
  }
  return `<div class="p-4 rounded-2xl bg-[#F1EBE3]/90 border border-[#E2D8CB] space-y-3 text-center">
    <div class="grid grid-cols-3 gap-1.5 text-[11px] font-bold">
      <span class="py-1.5 px-2 rounded-xl bg-emerald-600 text-white">1. Pago ✓</span>
      <span class="py-1.5 px-2 rounded-xl bg-emerald-600 text-white">2. Ficha ✓</span>
      <span class="py-1.5 px-2 rounded-xl bg-[#EA580C] text-white">3. Publicando</span>
    </div>
    <p class="text-xs font-semibold text-stone-700">Configuración recibida · Publicación en curso</p>
    <span class="inline-block px-3 py-1 rounded-full bg-white border border-[#E2D8CB] text-xs font-extrabold text-stone-900 tabular-nums">${esc(info.slug)}.tucured.com.ar</span>
  </div>`;
}

function openWelcomeModal(info) {
  closeWelcomeModal(false);
  const clip = info.kind === 'online' || info.kind === 'paid_pending_activate' ? 'celebrate' : 'idle';
  const wrap = document.createElement('div');
  wrap.id = MODAL_ID;
  wrap.setAttribute('role', 'dialog');
  wrap.setAttribute('aria-modal', 'true');
  wrap.setAttribute('aria-labelledby', 'welcome-modal-title');
  wrap.className = 'fixed inset-0 z-[70] bg-[#292524]/55 backdrop-blur-sm p-4 flex items-center justify-center';
  wrap.innerHTML = `
    <div class="wg-glass-card bg-[#FAF8F5] w-full max-w-md rounded-3xl border border-[#E2D8CB] shadow-2xl p-6 space-y-4 text-center">
      <div id="welcome-lumi-visual" class="flex justify-center -mt-2" style="background:transparent;border:0 none transparent;box-shadow:none;pointer-events:none;">${renderLumiVisual(clip)}</div>
      <div class="space-y-1">
        <span class="block text-[10px] font-bold uppercase tracking-[0.16em] text-[#EA580C]">LUMI · TU PORTAL TUCURED</span>
        <h2 id="welcome-modal-title" class="font-headline text-2xl font-extrabold text-[#1C1917] tracking-tight">¡Hola de nuevo, ${esc(info.comercio)}!</h2>
      </div>
      ${renderStateBlock(info)}
      ${info.kind === 'online'
        ? `<div class="pt-1 space-y-2.5">
            <a id="btn-welcome-open-admin" href="https://${esc(info.slug)}.tucured.com.ar/admin" target="_blank" rel="noopener noreferrer" class="block w-full py-3.5 px-5 rounded-2xl wg-cta-primary text-sm font-bold text-center">Entrar a mi Panel Admin →</a>
            <a id="btn-welcome-open-turnero" href="https://${esc(info.slug)}.tucured.com.ar" target="_blank" rel="noopener noreferrer" class="block w-full py-3 px-5 rounded-2xl wg-cta-secondary text-sm font-bold text-center">Abrir mi Turnero</a>
            <div class="flex items-center justify-center gap-2.5 pt-1 text-xs font-semibold text-stone-600">
              <a id="btn-welcome-goto-space" href="/mi-espacio.html" class="hover:text-stone-900 underline underline-offset-2">Ir a Mi Espacio</a>
              <span class="text-stone-300" aria-hidden="true">·</span>
              <button type="button" id="btn-welcome-see-web" class="hover:text-stone-900 underline underline-offset-2 cursor-pointer">Ver la web de Tucu Red</button>
            </div>
          </div>`
        : `<div class="pt-1 space-y-3">
            <a id="btn-welcome-goto-space" href="/mi-espacio.html" class="block w-full py-3.5 px-5 rounded-2xl wg-cta-primary text-sm font-bold text-center">Ir a Mi Espacio →</a>
            <button type="button" id="btn-welcome-see-web" class="text-xs font-bold text-stone-600 hover:text-stone-900 underline cursor-pointer">Ver la web de Tucu Red</button>
          </div>`}
    </div>`;
  document.body.appendChild(wrap);
  document.body.style.overflow = 'hidden';

  document.getElementById('btn-welcome-see-web')?.addEventListener('click', () => closeWelcomeModal(true));
  wrap.addEventListener('click', (e) => { if (e.target === wrap) closeWelcomeModal(true); });

  if (info.kind === 'transfer_pending') {
    cdTimer = setInterval(() => {
      const rem = info.expMs - Date.now();
      const el = document.getElementById('welcome-countdown');
      if (!el) return closeWelcomeModal(false);
      if (rem <= 0) { clearClientSeed(); closeWelcomeModal(false); return; }
      el.textContent = formatCountdown(rem);
    }, 1000);
  }
}

export async function initReturnWelcome() {
  const params = new URLSearchParams(window.location.search);
  const verWeb = params.get('ver') === 'web';
  if (verWeb) { try { sessionStorage.setItem(WELCOME_DISMISS_KEY, '1'); } catch {} }

  const seed = readClientSeed();
  if (!seed?.slug) return;
  const ctrl = new AbortController(), timer = setTimeout(() => ctrl.abort(), 4500);
  try {
    const res = await fetch(`${resolveEngineUrl()}/api/portal/activations/${encodeURIComponent(seed.slug)}/status`, { signal: ctrl.signal });
    if (!res.ok) return;
    const data = await res.json().catch(() => null);
    const info = classifyStatus(data);
    if (info.kind === 'none' || info.kind === 'transfer_expired') { clearClientSeed(); return; }
    personalizeNavbarForClient(info.comercio);
    let dismissed = false;
    try { dismissed = sessionStorage.getItem(WELCOME_DISMISS_KEY) === '1'; } catch {}
    if (!verWeb && !dismissed) openWelcomeModal(info);
  } catch {} finally { clearTimeout(timer); }
}
