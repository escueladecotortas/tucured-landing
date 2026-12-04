// Archivo: public/js/admin_shared/lumi_working_loader.js
// Loader bloqueante reusable con Lumi working.webm transparente (Lumi Libre + reduced-motion fallback) (< 90L)

window.TucuLumiWorkingLoader = (function () {
  const WEBM_SRC = '/assets/mascot/working.webm';
  const WEBP_SRC = '/assets/mascot/working.webp';
  const POSTER_SRC = '/assets/mascot/mascot_poster.webp';
  const FREE_STYLE = 'background:transparent;border:0 none transparent;box-shadow:none;filter:drop-shadow(0 6px 12px rgba(41,37,36,0.12))';

  const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  function detectFormat() {
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) return 'poster';
    const ua = navigator.userAgent || '';
    const isApple = /iPhone|iPad|iPod|Macintosh/i.test(ua) && !/Chrome|Chromium|Edg/i.test(ua);
    const v = document.createElement('video');
    return (Boolean(v.canPlayType && v.canPlayType('video/webm; codecs="vp9"')) && !isApple) ? 'webm' : 'webp';
  }

  function renderVisual(compact) {
    const fmt = detectFormat();
    const sizeCls = compact ? 'w-14 h-14' : 'w-20 h-20';
    const baseCls = `${sizeCls} shrink-0 object-contain pointer-events-none select-none`;
    if (fmt === 'poster') {
      return `<img src="${POSTER_SRC}" alt="" data-lumi-loader-media="poster" class="${baseCls}" style="${FREE_STYLE}" />`;
    }
    if (fmt === 'webp') {
      return `<img src="${WEBP_SRC}" alt="" data-lumi-loader-media="webp" class="${baseCls}" style="${FREE_STYLE}" />`;
    }
    return `<video src="${WEBM_SRC}" poster="${POSTER_SRC}" autoplay loop muted playsinline preload="auto" data-lumi-loader-media="webm" class="${baseCls}" style="${FREE_STYLE}"></video>`;
  }

  function renderMarkup(opts = {}) {
    const id = opts.id || 'tucu-lumi-working-loader';
    const message = opts.message || 'Procesando…';
    const compact = Boolean(opts.compact);
    const layoutCls = compact ? 'flex items-center gap-2.5 pt-1' : 'flex flex-col sm:flex-row items-center justify-center gap-3 py-1';
    const textCls = compact ? 'text-xs font-bold text-stone-700 leading-snug' : 'text-xs sm:text-sm font-bold text-stone-800 text-center sm:text-left leading-snug';
    return `<div id="${esc(id)}" data-lumi-working-loader="1" role="status" aria-live="polite" aria-busy="true" class="${layoutCls}">
      ${renderVisual(compact)}
      <span class="${textCls}">${esc(message)}</span>
    </div>`;
  }

  function mount(containerEl, opts = {}) {
    if (!containerEl) return null;
    containerEl.innerHTML = renderMarkup(opts);
    return containerEl.firstElementChild;
  }

  function unmount(containerEl) {
    if (!containerEl) return;
    const loader = containerEl.querySelector('[data-lumi-working-loader="1"]');
    if (loader) loader.remove();
  }

  return { WEBM_SRC, WEBP_SRC, POSTER_SRC, detectFormat, renderMarkup, mount, unmount };
})();
