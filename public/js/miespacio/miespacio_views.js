// Archivo: public/js/miespacio/miespacio_views.js
// Vistas Warm Glass de /mi-espacio.html: Loading, Ingreso por WhatsApp y Hub 3 Hitos con Lumi Libre (< 170L)

window.TucuMiEspacioViews = (function () {
  const A = () => window.TucuMiEspacioApi;
  const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const TTL_MS = 24 * 60 * 60 * 1000;

  function renderLumiDock(subtitle, headline) {
    return `<div id="miespacio-lumi-dock" class="emp-lumi-free flex items-center gap-3 sm:gap-4 pb-3 border-b border-[#E2D8CB]/75">
      <div id="tucu-mascot-anchor" data-lumi-visual="dock" class="emp-lumi-visual w-[72px] h-[72px] sm:w-[86px] sm:h-[86px] shrink-0" aria-hidden="true"></div>
      <div class="min-w-0 flex-1 space-y-0.5">
        <span class="block text-[10px] font-bold uppercase tracking-[0.15em] text-[#EA580C]">${esc(subtitle)}</span>
        <p class="text-sm sm:text-base font-bold text-stone-900 leading-snug">${esc(headline)}</p>
      </div>
    </div>`;
  }

  function renderTracker(step1, step2State, step3State) {
    const s1 = typeof step1 === 'string' ? step1 : (step1 ? 'done' : 'active');
    const cls = (s) => s === 'done' ? 'me-step-done' : (s === 'active' || s === 'pending_pay' ? 'me-step-active' : '');
    const ico = (s, n) => s === 'done' ? '✓' : (s === 'pending_pay' ? '⏱' : String(n));
    const showSub = s1 === 'pending_pay';
    const items = [
      { n: 1, s: s1, lbl: 'Pago', sub: 'Pendiente' },
      { n: 2, s: step2State, lbl: 'Configuración', sub: 'Listo' },
      { n: 3, s: step3State, lbl: 'Publicación', sub: 'En espera' }
    ];
    return `<div id="me-tracker" class="grid grid-cols-3 gap-2 p-3.5 rounded-2xl bg-[#F1EBE3]/85 border border-[#E2D8CB]">
      ${items.map((it) => `<div data-step-num="${it.n}" data-step-state="${it.s}" class="flex flex-col items-center text-center gap-1">
        <span class="me-step-dot ${cls(it.s)}">${ico(it.s, it.n)}</span>
        <span class="text-[11px] font-bold text-stone-800">${it.n}. ${it.lbl}</span>
        ${showSub ? `<span class="text-[10px] font-semibold ${it.s === 'done' ? 'text-emerald-700' : (it.s === 'pending_pay' ? 'text-[#C2410C]' : 'text-stone-500')}">${it.sub}</span>` : ''}
      </div>`).join('')}
    </div>`;
  }

  function renderLoading() {
    const ld = window.TucuLumiWorkingLoader?.renderMarkup?.({ id: 'me-loading-lumi', message: 'Buscando tu espacio…' }) || '<p class="text-xs font-bold text-stone-700">Buscando tu espacio…</p>';
    return `<div class="py-8 flex justify-center">${ld}</div>`;
  }

  function renderLogin(feedbackHtml = '') {
    return `<div id="me-login-view" class="space-y-5">
      ${renderLumiDock('LUMI · ACCESO CLIENTES', 'Ingresá con el WhatsApp de tu negocio para ver tu estado')}
      <div class="space-y-1">
        <h1 class="me-title text-2xl font-extrabold text-stone-900 tracking-tight">Entrá a tu Espacio Tucu Red</h1>
        <p class="text-xs text-stone-600 leading-relaxed">Solo te pedimos el número con el que reservaste o configuraste tu local.</p>
      </div>
      <form id="me-login-form" class="space-y-3">
        <div>
          <label for="me-wa-input" class="block text-xs font-bold text-stone-800 mb-1">WhatsApp del negocio (10 dígitos)</label>
          <div class="flex items-center gap-2">
            <input id="me-wa-input" type="tel" inputmode="numeric" autocomplete="tel" placeholder="Ej: 3815554321" class="me-input tabular-nums" />
            <span id="me-wa-e164" class="text-xs font-bold text-stone-400 tabular-nums shrink-0">+549...</span>
          </div>
        </div>
        <button type="submit" id="btn-me-login" class="wg-btn-primary w-full py-3.5 px-5 rounded-2xl text-sm font-bold cursor-pointer">Ingresar a Mi Espacio</button>
      </form>
      <div id="me-login-feedback" class="space-y-2">${feedbackHtml}</div>
    </div>`;
  }

  function renderExpired(info) {
    return `<div id="me-expired-view" class="space-y-5 text-center">
      ${renderLumiDock('LUMI · RESERVA VENCIDA', `La ventana de 24 hs para ${info?.comercio || 'tu local'} ya finalizó`)}
      <div class="p-4 rounded-2xl bg-amber-50/90 border border-amber-200 text-xs text-stone-700 leading-relaxed">
        El plazo de reserva por transferencia venció, pero podés volver a elegir tu portada y link en menos de 2 minutos.
      </div>
      <a href="/empezar.html" class="wg-btn-primary block w-full py-3.5 px-5 rounded-2xl text-sm font-bold text-center">Iniciar nueva reserva →</a>
    </div>`;
  }

  function renderHub(info) {
    const a = A(), domainUrl = `https://${info.slug}.tucured.com.ar`;
    let tracker = '', body = '', headline = `¡Hola, ${info.comercio}!`;

    if (info.kind === 'transfer_pending') {
      const rem = Math.max(0, info.expMs - Date.now()), pct = Math.max(4, Math.min(100, Math.round((rem / TTL_MS) * 100)));
      const waMsg = `¡Hola Tucu Red! Te envío el comprobante de transferencia ($4.999 al Alias tucured) para *${info.comercio}* (${info.slug}.tucured.com.ar).`;
      const waUrl = `https://wa.me/${a.TUCU_WA_PHONE}?text=${encodeURIComponent(waMsg)}`;
      tracker = renderTracker(false, 'pending', 'pending');
      body = `<div id="me-state-transfer" class="space-y-4">
        <div class="p-4 rounded-2xl bg-amber-50/90 border border-amber-200 space-y-2.5 text-center">
          <span class="block text-[11px] font-extrabold uppercase tracking-wider text-amber-900">Reserva activa · Transferencia pendiente</span>
          <div id="me-countdown" class="text-3xl font-extrabold text-amber-950 tabular-nums">${a.formatCountdown(rem)}</div>
          <div class="me-reserve-track"><div id="me-reserve-fill" class="me-reserve-fill" style="width:${pct}%"></div></div>
        </div>
        <div class="p-4 rounded-2xl bg-white/85 border border-[#E2D8CB] space-y-2.5 text-xs text-stone-700">
          <div class="flex items-center justify-between gap-2"><span>Alias: <strong class="text-stone-900 text-sm">tucured</strong></span><button type="button" id="btn-me-copy-alias" class="wg-btn-secondary px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer">Copiar alias</button></div>
          <p>Titular: <strong class="text-stone-900">Leonardo Laricchiuta</strong> · Monto: <strong class="text-stone-900 tabular-nums">$4.999 ARS</strong></p>
        </div>
        <div class="space-y-2.5">
          <a id="btn-me-send-receipt" href="${esc(waUrl)}" target="_blank" rel="noopener noreferrer" class="wg-btn-emerald block w-full py-3.5 px-5 rounded-2xl text-sm font-bold text-center">Enviar comprobante por WhatsApp</a>
          <a id="btn-me-advance-act" href="/activar.html?s=${encodeURIComponent(info.slug)}" class="wg-btn-secondary block w-full py-3 px-4 rounded-2xl text-xs font-bold text-center">Adelantar mi configuración →</a>
        </div>
      </div>`;
    } else if (info.kind === 'transfer_pending_configured') {
      const rem = Math.max(0, info.expMs - Date.now()), pct = Math.max(4, Math.min(100, Math.round((rem / TTL_MS) * 100)));
      const amountTxt = `$${Number(info.amount || 4999).toLocaleString('es-AR')} ARS`;
      const waMsg = `¡Hola Tucu Red! Ya configuré mi app y te envío el comprobante de transferencia (${amountTxt} al Alias tucured) para *${info.comercio}* (${info.slug}.tucured.com.ar).`;
      const waUrl = `https://wa.me/${a.TUCU_WA_PHONE}?text=${encodeURIComponent(waMsg)}`;
      headline = '¡Configuración guardada! Falta confirmar tu transferencia';
      tracker = renderTracker('pending_pay', 'done', 'pending');
      body = `<div id="me-state-transfer-configured" class="space-y-4">
        <div class="p-4 rounded-2xl bg-amber-50/90 border border-amber-200 space-y-2.5 text-center">
          <span class="block text-[11px] font-extrabold uppercase tracking-wider text-amber-900">Pago pendiente · Reserva 24 hs</span>
          <div id="me-countdown" class="text-3xl font-extrabold text-amber-950 tabular-nums">${a.formatCountdown(rem)}</div>
          <div class="me-reserve-track"><div id="me-reserve-fill" class="me-reserve-fill" style="width:${pct}%"></div></div>
        </div>
        <div class="p-4 rounded-2xl bg-white/85 border border-[#E2D8CB] space-y-2.5 text-xs text-stone-700">
          <div class="flex items-center justify-between gap-2"><span>Alias: <strong class="text-stone-900 text-sm">tucured</strong></span><button type="button" id="btn-me-copy-alias" class="wg-btn-secondary px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer">Copiar alias</button></div>
          <p>Titular: <strong class="text-stone-900">Leonardo Laricchiuta</strong> · Monto: <strong class="text-stone-900 tabular-nums">${esc(amountTxt)}</strong></p>
        </div>
        <a id="btn-me-send-receipt" href="${esc(waUrl)}" target="_blank" rel="noopener noreferrer" class="wg-btn-emerald block w-full py-3.5 px-5 rounded-2xl text-sm font-bold text-center">Enviar comprobante por WhatsApp</a>
        <div class="p-3.5 rounded-2xl bg-[#F1EBE3]/80 border border-[#E2D8CB] text-xs text-stone-700 leading-relaxed">
          Se publica automáticamente apenas acreditemos tu transferencia (<strong>${esc(info.slug)}.tucured.com.ar</strong>).
        </div>
      </div>`;
    } else if (info.kind === 'paid_pending_activate') {
      headline = `¡Pago aprobado para ${info.comercio}!`;
      tracker = renderTracker(true, 'active', 'pending');
      body = `<div id="me-state-paid" class="space-y-4">
        <div class="p-4 rounded-2xl bg-emerald-50/90 border border-emerald-200 text-xs text-emerald-950 leading-relaxed">
          <strong class="block text-sm mb-1">Tu alta Mes Fundador ya está confirmada</strong>
          Solo falta elegir tu PIN de ingreso, reglas de seña y avisos automáticos por WhatsApp para publicar <strong>${esc(info.slug)}.tucured.com.ar</strong>.
        </div>
        <a id="btn-me-complete-act" href="/activar.html?s=${encodeURIComponent(info.slug)}" class="wg-btn-primary block w-full py-3.5 px-5 rounded-2xl text-sm font-bold text-center">Completar los últimos 3 pasos (35 seg) →</a>
      </div>`;
    } else if (info.kind === 'activating') {
      headline = `¡Todo listo con ${info.comercio}!`;
      tracker = renderTracker(true, 'done', 'active');
      body = `<div id="me-state-activating" class="space-y-4">
        <div class="p-4 rounded-2xl bg-white/85 border border-[#E2D8CB] space-y-2.5">
          <span class="block text-[10px] font-bold uppercase tracking-wider text-stone-500">Tu dirección reservada</span>
          <div class="flex items-center justify-between gap-2 flex-wrap">
            <strong class="text-sm font-extrabold text-stone-900 tabular-nums break-all">${esc(domainUrl)}</strong>
            <button type="button" id="btn-me-copy-url" data-copy-url="${esc(domainUrl)}" class="wg-btn-secondary px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer">Copiar mi dirección</button>
          </div>
        </div>
        <div class="p-4 rounded-2xl bg-emerald-50/90 border border-emerald-200 text-xs text-emerald-950 leading-relaxed">
          Recibimos toda tu configuración. Apenas quede publicado tu portal te avisamos por WhatsApp.
        </div>
      </div>`;
    } else {
      headline = `Tu espacio ${info.comercio} · Online`;
      tracker = '';
      body = `<div id="me-state-online" class="space-y-3">
        <div class="flex items-center justify-center">
          <span class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 border border-[#E2D8CB] text-xs font-extrabold text-stone-900 tabular-nums">
            <span class="w-2 h-2 rounded-full bg-emerald-500 shrink-0" aria-hidden="true"></span>
            <span>${esc(info.slug)}.tucured.com.ar</span>
          </span>
        </div>
        <div class="space-y-2.5">
          <a id="btn-me-open-admin" href="${esc(domainUrl)}/admin" target="_blank" rel="noopener noreferrer" class="wg-btn-primary block w-full py-3.5 px-5 rounded-2xl text-sm font-bold text-center">Entrar a mi Panel Admin</a>
          <a id="btn-me-open-turnero" href="${esc(domainUrl)}" target="_blank" rel="noopener noreferrer" class="wg-btn-emerald block w-full py-3.5 px-5 rounded-2xl text-sm font-bold text-center">Abrir mi Turnero</a>
          <button type="button" id="btn-me-copy-share" data-copy-url="${esc(domainUrl)}" class="wg-btn-secondary w-full py-3 px-4 rounded-2xl text-xs font-bold cursor-pointer">Copiar link para Instagram y WhatsApp</button>
        </div>
      </div>`;
    }

    return `<div id="me-hub-view" class="space-y-5">
      ${renderLumiDock('LUMI · MI ESPACIO TUCURED', headline)}
      ${tracker}
      ${body}
      <div class="pt-3 border-t border-[#E2D8CB]/75 text-center">
        <button type="button" id="btn-me-switch-account" class="text-xs font-semibold text-stone-500 hover:text-stone-900 underline cursor-pointer">¿Sos otro comercio? Cambiar de cuenta</button>
      </div>
    </div>`;
  }

  return { renderLoading, renderLogin, renderExpired, renderHub };
})();
