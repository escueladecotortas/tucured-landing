// Archivo: js/showcase_v11/showcase_carousel.js
// Selector de 5 rubros Warm Glass con flex-wrap centrado sin recortes en Mobile ni Desktop (< 60L)

function buildChipHtml(r, activeId) {
  const on = r.id === activeId;
  const cls = on
    ? 'wg-tab-active font-bold border'
    : 'wg-glass-pill font-semibold hover:border-[#FDBA74] hover:bg-[#FFF7ED]/70';
  return `<button type="button" id="showroom-rubro-btn-${r.id}" data-showroom-rubro="${r.id}" role="tab" aria-selected="${on}" class="${cls} whitespace-nowrap shrink-0 inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-full border text-xs sm:text-sm transition-all cursor-pointer"><span class="w-2 h-2 rounded-full shrink-0" style="background-color:${on ? '#FFFFFF' : r.accent}"></span><span>${r.shortLabel}</span></button>`;
}

export const ShowcaseCarousel = {
  _abort: null,
  _track: null,

  mount(hostEl, rubrosList, activeId, onSelect) {
    this.destroy();
    if (!hostEl) return;

    hostEl.innerHTML = `<div id="showroom-carousel-wrap" class="relative max-w-4xl mx-auto px-1">
      <div id="showroom-rubro-track" role="tablist" aria-label="Rubros disponibles" class="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5 py-1">
        ${rubrosList.map(r => buildChipHtml(r, activeId)).join('')}
      </div>
    </div>`;

    const track = hostEl.querySelector('#showroom-rubro-track');
    this._track = track;
    const ac = new AbortController();
    this._abort = ac;

    track?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-showroom-rubro]');
      if (!btn) return;
      onSelect?.(btn.getAttribute('data-showroom-rubro'));
    }, { signal: ac.signal });
  },

  pauseTemporarily() {},

  syncActive(activeId, rubrosMap) {
    if (!this._track) return;
    this._track.querySelectorAll('[data-showroom-rubro]').forEach((btn) => {
      const id = btn.getAttribute('data-showroom-rubro');
      const on = id === activeId;
      const accent = rubrosMap?.[id]?.accent || '#EA580C';
      const cls = on
        ? 'wg-tab-active font-bold border'
        : 'wg-glass-pill font-semibold hover:border-[#FDBA74] hover:bg-[#FFF7ED]/70';
      btn.setAttribute('aria-selected', String(on));
      btn.className = `${cls} whitespace-nowrap shrink-0 inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-full border text-xs sm:text-sm transition-all cursor-pointer`;
      const dot = btn.querySelector('span');
      if (dot) dot.style.backgroundColor = on ? '#FFFFFF' : accent;
    });
  },

  destroy() {
    if (this._abort) { this._abort.abort(); this._abort = null; }
    this._track = null;
  }
};
