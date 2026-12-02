// Archivo: js/components/landing_lumi.js
// Motor liviano de Lumi libre: Hero intro pausado 2s en logo -> idle sin flash, 6 gestos y fallback (< 180L)

const CLIPS = {
  intro: { webm: '/assets/mascot/intro.webm', webp: '/assets/mascot/intro.webp', loop: false, duration: 4000 },
  idle: { webm: '/assets/mascot/idle.webm', webp: '/assets/mascot/idle.webp', loop: true, duration: 0 },
  thinking: { webm: '/assets/mascot/thinking.webm', webp: '/assets/mascot/thinking.webp', loop: true, duration: 0 },
  celebrate: { webm: '/assets/mascot/celebrate.webm', webp: '/assets/mascot/celebrate.webp', loop: false, duration: 2400 },
  wink: { webm: '/assets/mascot/wink.webm', webp: '/assets/mascot/wink.webp', loop: false, duration: 2100 },
  advisor: { webm: '/assets/mascot/advisor.webm', webp: '/assets/mascot/advisor.webp', loop: true, duration: 0 }
};
const RUBRO_LINES = {
  peluqueria: 'Así entran desde tu enlace de Instagram y eligen corte y horario en 2 pasos.',
  estetica: 'Portada propia, seña directa a tu alias y comprobante listo al instante.',
  deportes: 'Reservan cancha en segundos y el turno queda tomado al momento.',
  salud: 'Tus pacientes eligen consulta, dejan sus datos y reciben aviso automático.',
  servicios: 'Tu agenda ordenada desde el primer día, lista para compartir por WhatsApp.'
};
const LEVEL_CFG = {
  l1: { clip: 'advisor', next: null, line: 'Plan Turnos: catálogo, horarios partidos, feriados y señas en un solo lugar.' },
  l2: { clip: 'thinking', next: 'advisor', line: 'Plan Gestión: suma cartera de clientes, bloqueos puntuales e indicadores diarios.' },
  l3: { clip: 'wink', next: 'advisor', line: 'Plan Equipos: agenda por integrante o espacio y confirmación automática 2 hs antes.' }
};
const HERO_HOLD_MS = 2000;
let abortCtrl = null, io = null;
const slots = new Map();

function detectFormat() {
  if (typeof window === 'undefined' || window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) return 'poster';
  const ua = navigator.userAgent || '', isApple = /iPhone|iPad|iPod|Macintosh/i.test(ua) && !/Chrome|Chromium|Edg/i.test(ua);
  return (Boolean(document.createElement('video').canPlayType?.('video/webm; codecs="vp9"')) && !isApple) ? 'webm' : 'webp';
}

function bindErr(slot, el) {
  el.addEventListener('error', () => {
    if (slot.fmt !== 'webm') return;
    slot.fmt = 'webp'; slot.pool.forEach((n) => n.remove()); slot.pool.clear();
    playClip(slot, slot.currentClip, slot.nextClip);
  });
}

function createSlot(id, mountEl, lineEl, entryClip, restClip) {
  const fmt = detectFormat();
  const poster = mountEl.querySelector('[data-lumi-clip="poster"], img.wg-lumi-media') || Object.assign(document.createElement('img'), { src: '/assets/mascot/mascot_poster.webp', alt: '', className: 'wg-lumi-media' });
  if (!poster.dataset.lumiClip) poster.dataset.lumiClip = 'poster';
  if (!poster.parentElement) { poster.setAttribute('aria-hidden', 'true'); mountEl.appendChild(poster); }
  const slot = { id, mountEl, lineEl, entryClip, restClip, currentClip: entryClip, nextClip: restClip, visible: false, entered: false, pending: false, introDone: false, holdTimer: null, timer: null, pool: new Map(), poster, fmt, seq: 0 };
  const preIntro = mountEl.querySelector('video[data-lumi-clip="intro"]');
  if (preIntro) { if (fmt === 'webm') { preIntro.pause(); bindErr(slot, preIntro); slot.pool.set('intro', preIntro); } else preIntro.remove(); }
  slots.set(id, slot);
  return slot;
}

function getMedia(slot, name) {
  if (slot.fmt === 'poster') return slot.poster;
  if (slot.pool.has(name)) return slot.pool.get(name);
  const cfg = CLIPS[name] || CLIPS.idle, el = document.createElement(slot.fmt === 'webm' ? 'video' : 'img');
  el.className = 'wg-lumi-media'; el.dataset.lumiClip = name; el.setAttribute('aria-hidden', 'true');
  if (slot.fmt === 'webm') {
    Object.assign(el, { src: cfg.webm, muted: true, playsInline: true, loop: cfg.loop, autoplay: false, preload: (name === 'intro' || name === 'idle') ? 'auto' : 'metadata' });
    el.setAttribute('muted', ''); el.setAttribute('playsinline', ''); bindErr(slot, el);
  } else { el.src = cfg.webp; el.alt = ''; el.decoding = 'async'; }
  slot.mountEl.appendChild(el); slot.pool.set(name, el);
  return el;
}

function activate(slot, target) {
  slot.mountEl.querySelectorAll('.wg-lumi-media').forEach((n) => {
    const on = n === target; n.classList.toggle('is-active', on);
    if (n.tagName === 'VIDEO' && !on) { n.onended = null; n.pause(); }
  });
}

function clearTimers(slot) {
  if (slot.holdTimer) { clearTimeout(slot.holdTimer); slot.holdTimer = null; }
  if (slot.timer) { clearTimeout(slot.timer); slot.timer = null; }
}

function pauseSlot(slot) {
  clearTimers(slot);
  slot.mountEl.querySelectorAll('video.wg-lumi-media').forEach((v) => { v.onended = null; v.pause(); });
}

const isInViewport = (el) => !el || typeof window === 'undefined' || ((r) => r.bottom > 0 && r.top < (window.innerHeight || 800))(el.getBoundingClientRect());

function revealOnReady(slot, el, seq, fallbackEl) {
  if (el.readyState >= 2 && el.videoWidth > 0) { activate(slot, el); return; }
  if (fallbackEl) activate(slot, fallbackEl);
  const show = () => { if (slot.seq === seq && slot.visible && slot.fmt === 'webm') activate(slot, el); };
  el.addEventListener('loadeddata', show, { once: true }); el.addEventListener('canplay', show, { once: true });
}

function startVideo(slot, el, target, followUp, cfg, seq) {
  const p = el.play?.();
  if (p?.catch) p.catch((e) => {
    if (e?.name !== 'AbortError' && slot.fmt === 'webm' && (e?.name === 'NotSupportedError' || el.error)) {
      slot.fmt = 'webp'; slot.pool.forEach((n) => n.remove()); slot.pool.clear(); playClip(slot, target, followUp);
    }
  });
  if (!followUp || cfg.loop) return;
  const done = () => { clearTimers(slot); el.onended = null; if (target === 'intro') slot.introDone = true; if (slot.seq === seq && slot.visible) playClip(slot, followUp, null); };
  el.onended = () => { if (slot.seq === seq && el.ended && el.currentTime > 0.25) done(); };
  const baseMs = (Number.isFinite(el.duration) && el.duration > 0 ? el.duration * 1000 : cfg.duration || 2400) + 400;
  slot.timer = setTimeout(done, target === 'intro' ? Math.max(baseMs, 6000) : Math.min(3200, baseMs));
}

function playClip(slot, clipName, followUp = null) {
  if (!slot?.mountEl) return;
  clearTimers(slot);
  const seq = ++slot.seq, target = CLIPS[clipName] ? clipName : 'idle', cfg = CLIPS[target];
  slot.currentClip = target; slot.nextClip = followUp; slot.mountEl.dataset.lumiClip = target;
  if (slot.fmt === 'poster') { activate(slot, slot.poster); return; }
  if (!slot.visible && isInViewport(slot.mountEl)) slot.visible = true;
  if (!slot.visible) { slot.pending = true; pauseSlot(slot); return; }
  slot.pending = false;
  const el = getMedia(slot, target);
  if (followUp && slot.fmt === 'webm') getMedia(slot, followUp);
  if (el.tagName === 'VIDEO') {
    el.onended = null;
    if (slot.id === 'hero' && target === 'intro' && !slot.introDone) {
      el.pause(); try { el.currentTime = 0; } catch (_) {}
      revealOnReady(slot, el, seq, null);
      slot.holdTimer = setTimeout(() => { slot.holdTimer = null; if (slot.seq === seq && slot.visible && slot.fmt === 'webm') { activate(slot, el); startVideo(slot, el, target, followUp, cfg, seq); } }, HERO_HOLD_MS);
      return;
    }
    revealOnReady(slot, el, seq, slot.poster);
    try { el.currentTime = 0; } catch (_) {}
    startVideo(slot, el, target, followUp, cfg, seq);
  } else {
    if (!cfg.loop) { el.src = ''; el.src = cfg.webp; }
    activate(slot, el);
    if (followUp && !cfg.loop) slot.timer = setTimeout(() => { if (target === 'intro') slot.introDone = true; if (slot.seq === seq && slot.visible) playClip(slot, followUp, null); }, target === 'intro' ? (cfg.duration || 4000) + HERO_HOLD_MS : (cfg.duration || 2400));
  }
}

export function initLandingLumi() {
  if (abortCtrl) abortCtrl.abort();
  if (io) { io.disconnect(); io = null; }
  slots.clear(); abortCtrl = new AbortController(); const sig = abortCtrl.signal;
  [['hero', 'hero-mascot-mount', null, 'intro', 'idle'], ['client', 'lumi-visual-client', 'lumi-line-client', 'advisor', 'advisor'], ['admin', 'lumi-visual-admin', 'lumi-line-admin', 'advisor', 'advisor'], ['pricing', 'lumi-visual-pricing', 'lumi-line-pricing', 'celebrate', 'idle']].forEach(([id, vId, lId, entry, rest]) => {
    const m = document.getElementById(vId); if (m) createSlot(id, m, lId ? document.getElementById(lId) : null, entry, rest);
  });
  if (typeof IntersectionObserver !== 'undefined') {
    io = new IntersectionObserver((entries) => entries.forEach((en) => {
      const slot = [...slots.values()].find((s) => s.mountEl === en.target); if (!slot) return;
      slot.visible = en.isIntersecting;
      if (!en.isIntersecting) { pauseSlot(slot); return; }
      const first = !slot.entered; slot.entered = true;
      if (first || slot.pending || (slot.id === 'hero' && !slot.introDone)) return playClip(slot, first ? slot.entryClip : slot.currentClip, slot.nextClip);
      if (!slot.timer && !slot.holdTimer) playClip(slot, CLIPS[slot.currentClip]?.loop ? slot.currentClip : slot.restClip, null);
    }), { threshold: 0.15 });
    slots.forEach((s) => io.observe(s.mountEl));
  } else slots.forEach((s) => { s.visible = true; s.entered = true; playClip(s, s.entryClip, s.nextClip); });
  window.addEventListener('tucu:lumi:rubro', (e) => { const s = slots.get('client'), r = String(e.detail?.rubro || 'peluqueria'); if (s) { if (s.lineEl && RUBRO_LINES[r]) s.lineEl.textContent = RUBRO_LINES[r]; s.entered = true; playClip(s, 'wink', 'advisor'); } }, { signal: sig });
  window.addEventListener('tucu:lumi:level', (e) => { const s = slots.get('admin'), cfg = LEVEL_CFG[String(e.detail?.level || 'l1')] || LEVEL_CFG.l1; if (s) { if (s.lineEl) s.lineEl.textContent = cfg.line; s.entered = true; playClip(s, cfg.clip, cfg.next); } }, { signal: sig });
  let lastCel = 0;
  const triggerCelebrate = () => { const s = slots.get('pricing'), now = Date.now(); if (s && now - lastCel >= 1500) { lastCel = now; s.entered = true; playClip(s, 'celebrate', 'idle'); } };
  window.addEventListener('tucu:lumi:celebrate', triggerCelebrate, { signal: sig });
  document.querySelectorAll('#precios [data-pricing-cta]').forEach((c) => { c.addEventListener('mouseenter', triggerCelebrate, { signal: sig }); c.addEventListener('focusin', triggerCelebrate, { signal: sig }); });
  if (typeof window !== 'undefined') window.TucuLandingLumi = { slots, playClip };
  return slots;
}
