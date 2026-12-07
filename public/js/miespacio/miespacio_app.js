// Archivo: public/js/miespacio/miespacio_app.js
// Orquestador /mi-espacio.html: auto-ingreso por semillita, login WhatsApp, reloj 24hs y Lumi Libre (< 120L)

(function () {
  const A = () => window.TucuMiEspacioApi;
  const V = () => window.TucuMiEspacioViews;
  const TTL_MS = 24 * 60 * 60 * 1000;
  let cdTimer = null;
  let currentInfo = null;

  function stopTimer() {
    if (cdTimer) { clearInterval(cdTimer); cdTimer = null; }
  }

  function setLumiClip(clip) {
    window.TucuMascotStage?.mountLayer?.();
    window.TucuMascotStage?.setClip?.(clip, {
      anchor: 'header',
      onEnded: clip === 'celebrate' ? () => window.TucuMascotStage?.setClip?.('idle', { anchor: 'header' }) : null
    });
  }

  function bindCopyBtn(id, successText) {
    const btn = document.getElementById(id);
    if (!btn) return;
    const orig = btn.textContent;
    btn.addEventListener('click', async () => {
      const txt = btn.dataset.copyUrl || 'tucured';
      await A().copyText(txt);
      btn.textContent = successText;
      setTimeout(() => { if (document.body.contains(btn)) btn.textContent = orig; }, 2200);
    });
  }

  function startCountdownIfNeeded(info) {
    stopTimer();
    if (info.kind !== 'transfer_pending' && info.kind !== 'transfer_pending_configured') return;
    cdTimer = setInterval(() => {
      const rem = info.expMs - Date.now();
      const el = document.getElementById('me-countdown');
      if (!el) return stopTimer();
      if (rem <= 0) {
        stopTimer();
        A().clearSeed();
        const mount = document.getElementById('miespacio-mount');
        if (mount) { mount.innerHTML = V().renderExpired(info); setLumiClip('idle'); }
        return;
      }
      el.textContent = A().formatCountdown(rem);
      const fill = document.getElementById('me-reserve-fill');
      if (fill) fill.style.width = `${Math.max(4, Math.min(100, Math.round((rem / TTL_MS) * 100)))}%`;
    }, 1000);
  }

  function showLogin(feedbackHtml = '') {
    stopTimer();
    currentInfo = null;
    const mount = document.getElementById('miespacio-mount');
    if (!mount) return;
    mount.innerHTML = V().renderLogin(feedbackHtml);
    setLumiClip('idle');

    const inp = document.getElementById('me-wa-input'), badge = document.getElementById('me-wa-e164');
    const fb = document.getElementById('me-login-feedback'), btn = document.getElementById('btn-me-login');
    inp?.addEventListener('input', () => {
      const info = A().formatArPhone(inp.value);
      if (badge) { badge.textContent = info.e164 || '+549...'; badge.className = `text-xs font-bold tabular-nums shrink-0 ${info.e164 ? 'text-emerald-700' : 'text-stone-400'}`; }
    });

    document.getElementById('me-login-form')?.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const phone = A().formatArPhone(inp?.value || '');
      if (!phone.e164) {
        if (fb) fb.innerHTML = '<p class="text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">Ingresá 10 dígitos sin 0 ni 15 (ej. 3815554321).</p>';
        return;
      }
      if (btn) { btn.disabled = true; btn.textContent = 'Buscando…'; }
      const { status, data } = await A().lookupByWhatsapp(phone.e164);
      if (btn) { btn.disabled = false; btn.textContent = 'Ingresar a Mi Espacio'; }
      if (status === 429) {
        if (fb) fb.innerHTML = '<p class="text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">Hiciste varias consultas seguidas. Esperá un minuto y volvé a intentar.</p>';
        return;
      }
      if (data?.found) {
        A().saveSeed({ slug: data.slug, comercio: data.comercio });
        return renderStatusData(data);
      }
      if (fb) fb.innerHTML = '<div class="p-3.5 rounded-2xl bg-white/90 border border-[#E2D8CB] text-xs text-stone-700 space-y-2"><p>Todavía no encontramos una reserva asociada a ese número. Verificá los dígitos o creá tu App ahora.</p><a href="/empezar.html" class="wg-btn-primary block w-full py-2.5 px-4 rounded-xl font-bold text-center">Crear mi App en 2 minutos →</a></div>';
    });
  }

  function renderStatusData(data) {
    const mount = document.getElementById('miespacio-mount');
    if (!mount) return;
    const info = A().classifyStatus(data);
    if (info.kind === 'transfer_expired') {
      A().clearSeed();
      mount.innerHTML = V().renderExpired(info);
      return setLumiClip('idle');
    }
    if (info.kind === 'none') {
      A().clearSeed();
      return showLogin();
    }
    currentInfo = info;
    mount.innerHTML = V().renderHub(info);
    setLumiClip(info.kind === 'online' || info.kind === 'paid_pending_activate' ? 'celebrate' : 'idle');
    bindCopyBtn('btn-me-copy-alias', 'Copiado ✓');
    bindCopyBtn('btn-me-copy-url', '¡Copiado!');
    bindCopyBtn('btn-me-copy-share', '¡Link copiado!');
    startCountdownIfNeeded(info);
    document.getElementById('btn-me-switch-account')?.addEventListener('click', () => {
      A().clearSeed();
      showLogin();
    });
  }

  async function init() {
    document.getElementById('me-back-web')?.addEventListener('click', () => {
      try { sessionStorage.setItem(A().WELCOME_DISMISS_KEY, '1'); } catch {}
    });
    window.TucuMiEspacioApp = { refresh: init, showLogin, renderStatusData, getInfo: () => currentInfo };
    const mount = document.getElementById('miespacio-mount');
    const seed = A().readSeed();
    if (!seed?.slug) return showLogin();
    if (mount) mount.innerHTML = V().renderLoading();
    const data = await A().fetchStatus(seed.slug);
    if (!data) return showLogin();
    renderStatusData(data);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
