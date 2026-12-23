// Archivo: js/showcase_v11/showcase_controller.js
// Orquestador reactivo Showroom V2 (iframes vivos en Mobile + Desktop con lazy IntersectionObserver < 140L)

import { ShowcaseState, RUBRO_ORDER, RUBROS, preloadShowcaseAssets } from './showcase_state.js';
import { ShowcaseCarousel } from './showcase_carousel.js';
import { ShowcaseMobileModal } from './showcase_modal_mobile.js';
import { renderClientSectionShell, renderClientEditorialCard } from './showcase_v2_ui.js';
import { renderAdminSectionShell, renderAdminSelectorMarkup, renderAdminValueCard } from './showcase_admin_ui.js';

export const ShowcaseController = {
  _mounted: false, _subscribed: false, _abort: null, _observer: null,
  _lastClientUrl: '', _lastAdminUrl: '', _clientHydrated: false, _adminHydrated: false,

  init() {
    if (this._abort) this._abort.abort();
    if (this._observer) { this._observer.disconnect(); this._observer = null; }
    const ac = new AbortController();
    this._abort = ac;
    preloadShowcaseAssets();

    if (!this._subscribed) {
      ShowcaseState.subscribe(() => this.sync());
      this._subscribed = true;
    }

    const root = document.getElementById('showroom-v2-root');
    if (root) {
      root.innerHTML = renderClientSectionShell(ShowcaseState) + renderAdminSectionShell(ShowcaseState);
      this._mounted = true;
      this._lastClientUrl = ''; this._lastAdminUrl = '';
      this._clientHydrated = false; this._adminHydrated = false;
      ShowcaseCarousel.mount(document.getElementById('showroom-carousel-host'), RUBRO_ORDER.map(k => RUBROS[k]), ShowcaseState.currentRubro, (r) => this.selectRubro(r));
      this._bindDomEvents(root, ac.signal);
      this._setupLazyObservers();
    }

    window.ShowcaseState = ShowcaseState;
    window.ShowcaseCore = this;

    window.addEventListener('tucured:sync-showroom', (e) => {
      if (e.detail?.rubro) {
        this._clientHydrated = true; ShowcaseState.setRubro(e.detail.rubro);
        window.dispatchEvent(new CustomEvent('tucu:lumi:rubro', { detail: { rubro: ShowcaseState.currentRubro } }));
      }
      if (e.detail?.level) {
        this._adminHydrated = true; ShowcaseState.setLevel(e.detail.level);
        window.dispatchEvent(new CustomEvent('tucu:lumi:level', { detail: { level: ShowcaseState.currentLevel } }));
      }
    }, { signal: ac.signal });

    this.sync();
    return this;
  },

  _setupLazyObservers() {
    const clientViewer = document.getElementById('showroom-client-desktop-viewer');
    const adminViewer = document.getElementById('showroom-admin-desktop-viewer');
    if (typeof IntersectionObserver === 'undefined') {
      this._clientHydrated = true;
      this._adminHydrated = true;
      return;
    }
    this._observer = new IntersectionObserver((entries) => {
      let changed = false;
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        if (entry.target === clientViewer && !this._clientHydrated) {
          this._clientHydrated = true; changed = true; this._observer?.unobserve(clientViewer);
        }
        if (entry.target === adminViewer && !this._adminHydrated) {
          this._adminHydrated = true; changed = true; this._observer?.unobserve(adminViewer);
        }
      });
      if (changed) this.sync();
    }, { rootMargin: '250px 0px' });

    if (clientViewer) this._observer.observe(clientViewer);
    if (adminViewer) this._observer.observe(adminViewer);
  },

  _bindDomEvents(root, signal) {
    root.addEventListener('click', (e) => {
      const lvlBtn = e.target.closest('[data-showroom-level]');
      if (lvlBtn) { this.selectLevel(lvlBtn.getAttribute('data-showroom-level')); return; }

      const openBtn = e.target.closest('[data-open-fullscreen]');
      if (openBtn) { this.openMobileModal(openBtn.getAttribute('data-open-fullscreen')); return; }
    }, { signal });

    document.getElementById('showroom-client-iframe')?.addEventListener('load', () => {
      if (this._lastClientUrl) document.getElementById('showroom-client-desktop-loader')?.classList.add('hidden');
    }, { signal });
    document.getElementById('showroom-admin-iframe')?.addEventListener('load', () => {
      if (this._lastAdminUrl) document.getElementById('showroom-admin-desktop-loader')?.classList.add('hidden');
    }, { signal });
  },

  _syncIframe(iframeId, loaderId, nextUrl, cacheKey) {
    const iframe = document.getElementById(iframeId);
    if (!iframe || nextUrl === this[cacheKey]) return;
    this[cacheKey] = nextUrl;
    document.getElementById(loaderId)?.classList.remove('hidden');
    iframe.src = nextUrl;
  },

  sync() {
    if (!this._mounted) return;
    ShowcaseCarousel.syncActive(ShowcaseState.currentRubro, RUBROS);

    const setH = (id, html) => { const el = document.getElementById(id); if (el) el.innerHTML = html; };
    setH('showroom-client-editorial-host', renderClientEditorialCard(ShowcaseState));
    setH('showroom-admin-selector-host', renderAdminSelectorMarkup(ShowcaseState));
    setH('showroom-admin-value-host', renderAdminValueCard(ShowcaseState));

    const lblEl = document.getElementById('btn-open-admin-fullscreen-label');
    if (lblEl) lblEl.textContent = `Probar Panel ${ShowcaseState.getCurrentLevel().shortLabel} en pantalla completa`;

    if (this._clientHydrated) {
      this._syncIframe('showroom-client-iframe', 'showroom-client-desktop-loader', ShowcaseState.getClientDemoUrl(), '_lastClientUrl');
    }
    if (this._adminHydrated) {
      this._syncIframe('showroom-admin-iframe', 'showroom-admin-desktop-loader', ShowcaseState.getAdminDemoUrl(), '_lastAdminUrl');
    }
    if (ShowcaseMobileModal.isOpen()) ShowcaseMobileModal.sync(ShowcaseState);
  },

  selectRubro(rubro) {
    const prev = ShowcaseState.currentRubro;
    this._clientHydrated = true;
    ShowcaseState.setRubro(rubro);
    if (ShowcaseState.currentRubro !== prev) {
      window.tucuTrack?.('showroom_interact', { action: 'rubro', rubro: ShowcaseState.currentRubro, level: ShowcaseState.currentLevel });
    }
    window.dispatchEvent(new CustomEvent('tucu:lumi:rubro', { detail: { rubro: ShowcaseState.currentRubro } }));
  },
  selectLevel(level) {
    const prev = ShowcaseState.currentLevel;
    this._adminHydrated = true;
    ShowcaseState.setLevel(level);
    if (ShowcaseState.currentLevel !== prev) {
      window.tucuTrack?.('showroom_interact', { action: 'level', level: ShowcaseState.currentLevel, rubro: ShowcaseState.currentRubro });
    }
    window.dispatchEvent(new CustomEvent('tucu:lumi:level', { detail: { level: ShowcaseState.currentLevel } }));
  },
  setViewMode(mode) { ShowcaseState.setViewMode(mode); },
  getState() { return ShowcaseState; },

  openMobileModal(mode = 'client') {
    const normalized = mode === 'admin' ? 'admin' : 'client';
    ShowcaseState.setViewMode(normalized);
    ShowcaseState.setMobileModal(true);
    window.tucuTrack?.('showroom_interact', { action: normalized === 'admin' ? 'modal_admin' : 'modal_client', rubro: ShowcaseState.currentRubro, level: ShowcaseState.currentLevel });
    ShowcaseMobileModal.open(ShowcaseState, {
      onClose: () => this.closeMobileModal(),
      onMode: (m) => this.setViewMode(m)
    });
  },

  closeMobileModal() {
    ShowcaseMobileModal.close();
    ShowcaseState.setMobileModal(false);
  }
};
