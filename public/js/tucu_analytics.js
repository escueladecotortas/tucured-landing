// Archivo: public/js/tucu_analytics.js
// Módulo centralizado GA4 + Meta Pixel sin PII para captación y onboarding de TucuRed (< 160L)

(function () {
  if (typeof window === 'undefined' || window.TucuAnalytics?.__initialized) return;

  const MEASUREMENT_ID = 'G-BBB4N4TG4S';
  const META_PIXEL_ID = '1526964959393670';
  const TENANT_SLUG = 'tucured';
  const LINKER_DOMAINS = ['tucured.ar', 'tucured.com.ar'];
  const ALLOWED_PARAMS = new Set([
    'rubro', 'plan', 'method', 'step', 'step_name', 'tenant_slug', 'site_surface',
    'action', 'level', 'cover_id', 'cover_mode', 'value', 'currency'
  ]);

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

  function initMetaPixel(pixelId) {
    const id = String(pixelId || '').trim();
    if (!id) return false;
    if (typeof window.fbq !== 'function') {
      const n = function () {
        if (n.callMethod) n.callMethod.apply(n, arguments);
        else n.queue.push(arguments);
      };
      if (!window._fbq) window._fbq = n;
      n.push = n;
      n.loaded = true;
      n.version = '2.0';
      n.queue = [];
      window.fbq = n;
    }
    if (typeof document !== 'undefined' && document.head) {
      const existing = document.querySelector('script[src*="connect.facebook.net/en_US/fbevents.js"]');
      if (!existing) {
        const s = document.createElement('script');
        s.async = true;
        s.src = 'https://connect.facebook.net/en_US/fbevents.js';
        document.head.appendChild(s);
      }
    }
    window.fbq('init', id);
    window.fbq('track', 'PageView');
    return true;
  }

  initMetaPixel(META_PIXEL_ID);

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

    if (typeof window.fbq === 'function') {
      window.fbq('trackCustom', name, safe);
      if (name === 'activation_paid') {
        window.fbq('track', 'Purchase', {
          value: typeof safe.value === 'number' ? safe.value : 4999,
          currency: typeof safe.currency === 'string' ? safe.currency : 'ARS',
          content_name: safe.plan || 'mes_fundador',
          content_category: safe.rubro || 'tucured'
        });
      }
    }
  }

  window.tucuTrack = track;

  window.TucuAnalytics = {
    __initialized: true,
    MEASUREMENT_ID,
    META_PIXEL_ID,
    track,
    initMetaPixel,
    getSurface: () => surface,
    getCleanLocation: () => cleanLocation
  };
})();
