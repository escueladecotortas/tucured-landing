// Archivo: js/landing_features_deck.js
// Controlador del Deck Stories mobile para Diferenciales (#certezas): 4500ms, swipe, pausa táctil e IO (< 160L)

const DURATION_MS = 4500;
let deckAbort = null;
let deckIo = null;
let rafId = 0;

export function initFeaturesDeck() {
  if (deckAbort) deckAbort.abort();
  if (deckIo) { deckIo.disconnect(); deckIo = null; }
  if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }

  const section = document.getElementById('certezas');
  const grid = document.getElementById('features-deck-grid');
  if (!section || !grid) return null;

  const cards = [...grid.querySelectorAll('[data-deck-card]')];
  const barBtns = [...section.querySelectorAll('[data-deck-bar]')];
  const fills = barBtns.map((b) => b.querySelector('.wg-deck-bar-fill'));
  const counterEl = section.querySelector('[data-deck-counter]');
  const statusEl = section.querySelector('[data-deck-status]');
  const prevBtn = section.querySelector('[data-deck-prev]');
  const nextBtn = section.querySelector('[data-deck-next]');
  if (!cards.length || !fills.length) return null;

  deckAbort = new AbortController();
  const sig = deckAbort.signal;
  const mqMobile = window.matchMedia?.('(max-width: 767px)');
  const mqReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)');

  const state = {
    index: 0,
    elapsed: 0,
    inView: false,
    holding: false,
    pausedByTap: false,
    lastTs: 0,
    dir: 'next'
  };

  let startX = 0, startY = 0, downAt = 0, tracking = false;

  const isMobile = () => (mqMobile ? mqMobile.matches : window.innerWidth < 768);
  const isReduced = () => Boolean(mqReduced?.matches);

  const syncStatus = () => {
    if (!statusEl) return;
    const paused = state.holding || state.pausedByTap;
    statusEl.classList.toggle('hidden', !paused);
    statusEl.setAttribute('aria-hidden', paused ? 'false' : 'true');
  };

  const syncBars = () => {
    const prog = Math.max(0, Math.min(1, state.elapsed / DURATION_MS));
    fills.forEach((fill, i) => {
      if (!fill) return;
      const scale = i < state.index ? 1 : (i === state.index ? prog : 0);
      fill.style.transform = `scaleX(${scale.toFixed(4)})`;
    });
  };

  const renderCard = (nextIdx, dir = 'next') => {
    const total = cards.length;
    state.index = ((nextIdx % total) + total) % total;
    state.elapsed = 0;
    state.dir = dir;
    grid.dataset.deckDir = dir;
    cards.forEach((card, i) => card.classList.toggle('is-deck-active', i === state.index));
    const accent = cards[state.index]?.dataset?.featureAccent || '#EA580C';
    section.style.setProperty('--deck-active-accent', accent);
    barBtns.forEach((btn, i) => btn.setAttribute('aria-pressed', i === state.index ? 'true' : 'false'));
    if (counterEl) counterEl.textContent = `${state.index + 1} / ${total}`;
    syncBars();
    syncStatus();
  };

  const goTo = (idx, dir = 'next', resume = true) => {
    if (resume) state.pausedByTap = false;
    renderCard(idx, dir);
  };
  const next = () => goTo(state.index + 1, 'next', true);
  const prev = () => goTo(state.index - 1, 'prev', true);

  const tick = (ts) => {
    if (!state.lastTs) state.lastTs = ts;
    const dt = Math.min(100, Math.max(0, ts - state.lastTs));
    state.lastTs = ts;

    if (isMobile() && state.inView && !document.hidden && !state.holding && !state.pausedByTap && !isReduced()) {
      state.elapsed += dt;
      if (state.elapsed >= DURATION_MS) {
        renderCard(state.index + 1, 'next');
      } else {
        syncBars();
      }
    }
    rafId = requestAnimationFrame(tick);
  };

  if (typeof IntersectionObserver !== 'undefined') {
    deckIo = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        state.inView = en.isIntersecting;
        if (!en.isIntersecting) { state.holding = false; syncStatus(); }
      });
    }, { threshold: 0.2 });
    deckIo.observe(section);
  } else {
    state.inView = true;
  }

  prevBtn?.addEventListener('click', prev, { signal: sig });
  nextBtn?.addEventListener('click', next, { signal: sig });
  barBtns.forEach((btn, i) => {
    btn.addEventListener('click', () => goTo(i, i >= state.index ? 'next' : 'prev', true), { signal: sig });
  });

  const onStart = (x, y) => {
    if (!isMobile()) return;
    tracking = true;
    startX = x; startY = y; downAt = Date.now();
    state.holding = true;
    syncStatus();
  };

  const onEnd = (x, y) => {
    if (!tracking) return;
    tracking = false;
    state.holding = false;
    if (!isMobile()) { syncStatus(); return; }
    const dx = x - startX;
    const dy = y - startY;
    const dt = Date.now() - downAt;
    if (Math.abs(dx) >= 36 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) next(); else prev();
      return;
    }
    if (dt < 260 && Math.hypot(dx, dy) < 14) {
      const rect = grid.getBoundingClientRect();
      const relX = rect.width > 0 ? (x - rect.left) / rect.width : 0.5;
      if (relX < 0.2) prev();
      else if (relX > 0.8) next();
      else state.pausedByTap = !state.pausedByTap;
    }
    syncStatus();
  };

  let pointerActive = false;
  grid.addEventListener('pointerdown', (e) => { pointerActive = true; onStart(e.clientX, e.clientY); }, { signal: sig });
  grid.addEventListener('pointerup', (e) => { pointerActive = false; onEnd(e.clientX, e.clientY); }, { signal: sig });
  grid.addEventListener('pointercancel', () => { pointerActive = false; tracking = false; state.holding = false; syncStatus(); }, { signal: sig });
  grid.addEventListener('touchstart', (e) => {
    if (pointerActive || !e.changedTouches?.[0]) return;
    onStart(e.changedTouches[0].clientX, e.changedTouches[0].clientY);
  }, { passive: true, signal: sig });
  grid.addEventListener('touchend', (e) => {
    if (pointerActive || !e.changedTouches?.[0]) return;
    onEnd(e.changedTouches[0].clientX, e.changedTouches[0].clientY);
  }, { passive: true, signal: sig });

  renderCard(0, 'next');
  rafId = requestAnimationFrame(tick);

  const api = { getState: () => ({ ...state, total: cards.length, mobile: isMobile() }), goTo, next, prev };
  if (typeof window !== 'undefined') window.TucuFeaturesDeck = api;
  return api;
}
