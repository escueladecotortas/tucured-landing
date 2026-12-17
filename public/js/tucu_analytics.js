// Archivo: public/js/tucu_analytics.js
// Módulo centralizado GA4 sin PII para captación y onboarding de TucuRed (< 110L)

(function () {
  if (typeof window === 'undefined' || window.TucuAnalytics?.__initialized) return;

  const MEASUREMENT_ID = 'G-BBB4N4TG4S';
  const TENANT_SLUG = 'tucured';
  const LINKER_DOMAINS = ['tucured.ar', 'tucured.com.ar'];
  const ALLOWED_PARAMS = new Set(['rubro', 'plan', 'method', 'step', 'step_name', 'tenant_slug', 'site_surface']);

  function inferSiteSurface(pathname) {
    const p = String(pathname || '/').toLowerCase().replace(/\/+$/, '') || '/';
    if (p === '/empezar' || p === '/empezar.html') return 'wizard';
    if (p === '/activar' || p === '/activar.html') return 'activar';
    if (p === '/mi-espacio' || p === '/mi-espacio.html') return 'mi_espacio';
    if (p === '/terminos' || p === '/terminos.html') return 'legal';
    return 'landing';
  }

  const IS_LOCAL = ['localhost', '127.0.0.1', ''].includes(window.location.hostname);
  const surface = inferSiteSurface(window.location.pathname);
  const cleanLocation = window.location.origin + window.location.pathname;

  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () {
    window.dataLayer.push(arguments);
  };

  if (typeof document !== 'undefined' && document.head) {
    const existing = document.querySelector(`script[src*="googletagmanager.com/gtag/js?id=${MEASUREMENT_ID}"]`);
    if (!existing) {
      const s = document.createElement('script');
      s.async = true;
      s.src = `https://www.googletagmanager.com/gtag/js?id=${MEASUREMENT_ID}`;
      document.head.appendChild(s);
    }
  }

  window.gtag('js', new Date());
  window.gtag('set', 'linker', { domains: LINKER_DOMAINS });

  const cfg = {
    cookie_domain: 'auto',
    page_location: cleanLocation,
    tenant_slug: TENANT_SLUG,
    site_surface: surface
  };

  if (IS_LOCAL) {
    cfg.debug_mode = true;
    cfg.send_page_view = false;
    window.__TUCU_GA_DEBUG__ = window.__TUCU_GA_DEBUG__ || [];
    window.__TUCU_GA_DEBUG__.push({
      event: 'page_view',
      page_location: cleanLocation,
      tenant_slug: TENANT_SLUG,
      site_surface: surface,
      debug_mode: true
    });
  }

  window.gtag('config', MEASUREMENT_ID, cfg);

  function track(eventName, params = {}) {
    const name = String(eventName || '').trim();
    if (!name) return;

    const safe = {
      tenant_slug: TENANT_SLUG,
      site_surface: surface
    };

    if (params && typeof params === 'object') {
      for (const [key, val] of Object.entries(params)) {
        if (!ALLOWED_PARAMS.has(key)) continue;
        if (typeof val === 'string') {
          const clean = val.trim().slice(0, 64);
          if (clean) safe[key] = clean;
        } else if (typeof val === 'number' && Number.isFinite(val)) {
          safe[key] = val;
        } else if (typeof val === 'boolean') {
          safe[key] = val;
        }
      }
    }

    if (IS_LOCAL) {
      safe.debug_mode = true;
      window.__TUCU_GA_DEBUG__ = window.__TUCU_GA_DEBUG__ || [];
      window.__TUCU_GA_DEBUG__.push({ event: name, ...safe });
    }

    window.gtag('event', name, safe);
  }

  window.TucuAnalytics = {
    __initialized: true,
    MEASUREMENT_ID,
    track,
    getSurface: () => surface,
    getCleanLocation: () => cleanLocation
  };
})();
