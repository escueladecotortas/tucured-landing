// Archivo: js/components/funnel.js
// Orquestador del puente #funnel -> /empezar.html con selección reactiva de plan/rubro y soporte WebP (< 115L)

import { getFunnelMarkup } from './funnel_markup.js';
import { TUCU_RED_PHONE, WA_FALLBACK_URL, LEVEL_NAMES } from '../utils/whatsapp_link.js';

const EMPEZAR_SUPPORTED_RUBROS = new Set(['peluqueria', 'estetica', 'deportes', 'salud', 'servicios']);

const RUBRO_SHORT_LABELS = {
  peluqueria: 'Peluquería',
  estetica: 'Estética',
  deportes: 'Deportes',
  salud: 'Salud',
  servicios: 'Servicios'
};

// Normaliza el identificador de plan recibido desde Hero, Showroom o Precios
function normalizeLevel(raw) {
  const s = String(raw || '').toLowerCase().trim();
  if (s === 'l1' || s === '1') return 'l1';
  if (s === 'l2' || s === '2') return 'l2';
  if (s === 'l3' || s === '3') return 'l3';
  return '';
}

// Normaliza el rubro recibido desde el Showroom a las claves canónicas
function normalizeRubro(raw) {
  const s = String(raw || '').toLowerCase().trim();
  if (!s) return '';
  if (s === 'estetica' || s === 'peluqueria_estetica' || s.includes('estet')) return 'estetica';
  if (s === 'deportes' || s === 'deportes_clubes' || s.includes('deport') || s.includes('club')) return 'deportes';
  if (s === 'salud' || s === 'salud_consultorio' || s.includes('salud') || s.includes('medic')) return 'salud';
  if (s === 'servicios' || s.includes('servic') || s.includes('estud')) return 'servicios';
  if (s === 'peluqueria' || s === 'barberia' || s.includes('peluq') || s.includes('barber')) return 'peluqueria';
  return '';
}

// Construye la URL hacia /empezar.html omitiendo rubros fuera del catálogo del wizard
function buildLaunchHref(state) {
  const params = new URLSearchParams();
  if (state.plan) params.set('plan', state.plan);
  if (state.rubro && EMPEZAR_SUPPORTED_RUBROS.has(state.rubro)) {
    params.set('rubro', state.rubro);
  }
  const qs = params.toString();
  return qs ? `/empezar.html?${qs}` : '/empezar.html';
}

function buildSelectionLabel(state) {
  const planLabel = state.plan ? LEVEL_NAMES[state.plan] : '';
  const rubroLabel = state.rubro ? RUBRO_SHORT_LABELS[state.rubro] : '';
  if (planLabel && rubroLabel) return `${planLabel} · ${rubroLabel} seleccionado`;
  if (planLabel) return `${planLabel} seleccionado`;
  if (rubroLabel) return `Rubro ${rubroLabel} seleccionado`;
  return '';
}

function buildContextualWaUrl(state) {
  const planLabel = state.plan ? LEVEL_NAMES[state.plan] : '';
  const rubroLabel = state.rubro ? RUBRO_SHORT_LABELS[state.rubro] : '';
  if (!planLabel && !rubroLabel) return WA_FALLBACK_URL;

  const details = [planLabel, rubroLabel ? `rubro ${rubroLabel}` : ''].filter(Boolean).join(' · ');
  const msg = `¡Hola Tucu Red! Quiero activar mi App de turnos (${details}) con la promoción Mes Fundador de $4.999 para mi comercio.`;
  return `https://wa.me/${TUCU_RED_PHONE}?text=${encodeURIComponent(msg)}`;
}

function hydrateFunnelMascot() {
  const mount = document.getElementById('funnel-mascot-mount');
  if (!mount) return;
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const ua = navigator.userAgent || '';
  const isSafari = /iPad|iPhone|iPod/.test(ua) || /^((?!chrome|android|crios|fxios|edgios).)*safari/i.test(ua);
  const useImg = (src) => {
    mount.innerHTML = `<img id="funnel-mascot-img" class="tucu-funnel-mascot w-full h-full object-contain" src="${src}" alt="" aria-hidden="true" />`;
  };
  if (reduced) return useImg('/assets/mascot/mascot_poster.webp');
  if (isSafari) return useImg('/assets/mascot/idle.webp');
  const vid = document.getElementById('funnel-mascot-video');
  const p = vid?.play?.();
  if (p?.catch) p.catch(() => useImg('/assets/mascot/idle.webp'));
}

export function renderFunnel(containerId = 'app-funnel') {
  const container = document.getElementById(containerId);
  if (!container) return;

  if (window._funnelAbort) window._funnelAbort.abort();
  const abortCtrl = new AbortController();
  window._funnelAbort = abortCtrl;

  container.innerHTML = getFunnelMarkup();
  hydrateFunnelMascot();

  const state = { plan: '', rubro: '' };
  const launchBtn = document.getElementById('btn-funnel-launch');
  const waBtn = document.getElementById('btn-funnel-wa');
  const badgeEl = document.getElementById('funnel-selection-badge');
  const badgeTextEl = document.getElementById('funnel-selection-text');

  const syncSelectionUi = () => {
    if (launchBtn) launchBtn.setAttribute('href', buildLaunchHref(state));
    if (waBtn) waBtn.setAttribute('href', buildContextualWaUrl(state));
    const label = buildSelectionLabel(state);
    if (badgeTextEl) badgeTextEl.textContent = label;
    if (badgeEl) {
      badgeEl.classList.toggle('hidden', !label);
      badgeEl.classList.toggle('inline-flex', Boolean(label));
    }
  };

  window.addEventListener('tucured:level-selected', (e) => {
    const nextPlan = normalizeLevel(e.detail?.level ?? e.detail?.levelNumber);
    if (!nextPlan) return;
    state.plan = nextPlan;
    syncSelectionUi();
  }, { signal: abortCtrl.signal });

  window.addEventListener('tucured:rubro-selected', (e) => {
    const nextRubro = normalizeRubro(e.detail?.rubro);
    if (!nextRubro) return;
    state.rubro = nextRubro;
    syncSelectionUi();
  }, { signal: abortCtrl.signal });

  syncSelectionUi();
}
