// Archivo: public/js/empezar_step11.js
// Paso 11 Finalización: MP acreditado vs Transferencia 24hs con confetti universal y reloj en vivo (< 180L)

window.TucuEmpezarStep11 = (function () {
  const TUCU_WA_PHONE = '5493814132154';
  const TTL_MS = 24 * 60 * 60 * 1000;
  let cdTimer = null;
  const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  function resolveTransferExpiry(st) {
    const slug = String(st?.slug || 'reserva').trim() || 'reserva';
    const key = `tucu_transfer_exp_${slug}`;
    let exp = Number(st?.transferExpiresAt) || 0;
    if (!exp) {
      try { exp = Number(localStorage.getItem(key)) || 0; } catch {}
    }
    if (!exp) exp = Date.now() + TTL_MS;
    if (st) st.transferExpiresAt = exp;
    try { localStorage.setItem(key, String(exp)); } catch {}
    return exp;
  }

  function formatCountdown(ms) {
    const sec = Math.max(0, Math.floor(ms / 1000));
    const h = String(Math.floor(sec / 3600)).padStart(2, '0');
    const m = String(Math.floor((sec % 3600) / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `⏱ ${h}:${m}:${s}`;
  }

  function stopCountdown() {
    if (cdTimer) { clearInterval(cdTimer); cdTimer = null; }
  }

  function startCountdown(st) {
    stopCountdown();
    const exp = resolveTransferExpiry(st);
    const paint = () => {
      const el = document.getElementById('emp-transfer-countdown');
      if (!el) return stopCountdown();
      const rem = exp - Date.now();
      el.textContent = formatCountdown(rem);
      if (rem <= 0) stopCountdown();
    };
    paint();
    cdTimer = setInterval(paint, 1000);
    window.addEventListener('pagehide', stopCountdown, { once: true });
  }

  function launchConfetti(accentHex = '#EA580C') {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const canvas = document.getElementById('emp-confetti-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    canvas.width = window.innerWidth; canvas.height = window.innerHeight;
    const colors = [accentHex || '#EA580C', '#F97316', '#FBBF24', '#10B981', '#292524'];
    const parts = Array.from({ length: 68 }, () => ({
      x: Math.random() * canvas.width, y: -20 - Math.random() * 140, w: 6 + Math.random() * 6, h: 4 + Math.random() * 5,
      vx: (Math.random() - 0.5) * 3.4, vy: 2.6 + Math.random() * 3.8, rot: Math.random() * Math.PI * 2, vr: (Math.random() - 0.5) * 0.16,
      color: colors[Math.floor(Math.random() * colors.length)]
    }));
    const start = performance.now();
    function tick(now) {
      if (now - start > 2600) { ctx.clearRect(0, 0, canvas.width, canvas.height); return; }
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      parts.forEach((p) => { p.x += p.vx; p.y += p.vy; p.rot += p.vr; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.color; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); ctx.restore(); });
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  function buildWhatsAppHref(st, planName, isPaid) {
    const lines = [
      isPaid
        ? `¡Hola Tucu Red! Acabo de activar *${st.comercio || 'mi negocio'}* en el ${planName}.`
        : `¡Hola Tucu Red! Acabo de reservar *${st.comercio || 'mi negocio'}* en el ${planName}.`,
      `Link elegido: https://${st.slug}.tucured.com.ar`,
      isPaid ? 'Pago procesado por Mercado Pago.' : 'Te envío mi comprobante de transferencia ($4.999 al Alias tucured).',
      st.asistenciaCarga === 'whatsapp_email' ? 'También te paso mi lista de servicios y precios.' : ''
    ].filter(Boolean);
    return `https://wa.me/${TUCU_WA_PHONE}?text=${encodeURIComponent(lines.join('\n'))}`;
  }

  function render(st, activarHref) {
    const S = window.TucuEmpezarState;
    const plan = S.getPlanMeta(st.plan, st.rubro);
    const url = `https://${st.slug}.tucured.com.ar`;
    const isPaid = Boolean(st.paidViaMp || st.paymentStatus === 'paid');
    const waHref = buildWhatsAppHref(st, plan.name, isPaid);
    const relSlugHref = st.slug ? `/activar.html?s=${encodeURIComponent(String(st.slug).trim())}` : '/activar.html';
    const shortHref = (typeof activarHref === 'string' && activarHref.startsWith('/')) ? activarHref : relSlugHref;
    const biz = String(st.comercio || '').trim();
    const exp = !isPaid ? resolveTransferExpiry(st) : 0;

    const badge = isPaid
      ? '<span id="emp-p11-badge" class="inline-block px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[11px] font-bold text-emerald-700">Pago acreditado · Alta confirmada</span>'
      : '<span id="emp-p11-badge" class="inline-block px-3 py-1 rounded-full bg-amber-50 border border-amber-300 text-[11px] font-bold text-amber-800">Reserva pendiente · 24 hs</span>';

    const heading = isPaid ? '¡Tu App ya está en marcha!' : '¡Tu diseño y link están reservados!';
    const subtitle = isPaid
      ? (biz ? `Tu espacio para <strong>${esc(biz)}</strong> quedó activo en <strong>${esc(plan.name)}</strong>.` : `Tu espacio quedó activo en <strong>${esc(plan.name)}</strong>.`)
      : (biz ? `Guardamos el diseño y tu link para <strong>${esc(biz)}</strong> en <strong>${esc(plan.name)}</strong>.` : `Guardamos tu diseño y link en <strong>${esc(plan.name)}</strong>.`);

    const linkBox = isPaid ? `
      <div class="p-3.5 rounded-2xl bg-[#F1EBE3] border border-[#E2D8CB] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
        <div class="min-w-0">
          <span class="block text-[10px] font-bold uppercase tracking-wider text-stone-500">Tu link de reservas</span>
          <strong id="emp-success-domain" class="block text-xs sm:text-sm font-extrabold text-emerald-700 break-all tabular-nums">${esc(url)}</strong>
        </div>
        <button type="button" id="btn-emp-copy-link" class="wg-btn-secondary px-3 py-2 rounded-xl text-xs font-bold shrink-0 cursor-pointer self-start sm:self-center">
          <span id="emp-copy-link-label">Copiar mi link</span>
        </button>
      </div>` : `
      <div class="p-3.5 rounded-2xl bg-[#F1EBE3]/80 border border-[#E2D8CB]">
        <span class="block text-[10px] font-bold uppercase tracking-wider text-stone-500">TU LINK RESERVADO (se activa al confirmar el pago)</span>
        <strong id="emp-success-domain" class="block text-xs sm:text-sm font-bold text-stone-600 break-all tabular-nums mt-0.5">${esc(url)}</strong>
      </div>`;

    const mpSteps = [
      'Recibimos tu diseño, portada exclusiva y pago acreditado.',
      'Dejamos tu link listo para recibir reservas.',
      st.asistenciaCarga === 'whatsapp_email' ? 'Podés mandarnos tu lista de precios por WhatsApp ahora.' : 'Podés sumar más detalles cuando quieras en la Ficha Rápida.'
    ];

    const bodyCard = !isPaid ? `
      <div id="emp-transfer-24h-box" class="p-4 rounded-2xl bg-amber-50/90 border border-amber-200 text-xs text-stone-800 space-y-3 leading-relaxed">
        <div class="flex items-center justify-between gap-2 flex-wrap">
          <p class="font-extrabold text-amber-900 uppercase tracking-wider text-[11px]">Cómo activar tu App en 2 pasos</p>
          <span id="emp-transfer-countdown" class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-[11px] font-extrabold text-amber-900 tabular-nums">${formatCountdown(exp - Date.now())}</span>
        </div>
        <div class="flex items-start gap-2.5">
          <span class="w-5 h-5 rounded-full bg-amber-200/80 text-amber-900 font-extrabold text-[11px] flex items-center justify-center shrink-0 mt-0.5">1</span>
          <div class="space-y-2 flex-1 min-w-0">
            <p class="font-bold text-stone-900">Transferí $4.999 dentro de las próximas 24 hs</p>
            <p class="text-stone-700">Alias: <strong class="tabular-nums text-stone-900">tucured</strong> · Titular: <strong>Leonardo Laricchiuta</strong></p>
            <button type="button" id="btn-emp-copy-alias" class="wg-btn-secondary px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer inline-flex items-center gap-1.5">
              <span id="emp-copy-alias-label" data-copy-label="1">Copiar Alias</span>
            </button>
          </div>
        </div>
        <div class="flex items-start gap-2.5">
          <span class="w-5 h-5 rounded-full bg-amber-200/80 text-amber-900 font-extrabold text-[11px] flex items-center justify-center shrink-0 mt-0.5">2</span>
          <div class="space-y-0.5 flex-1 min-w-0">
            <p class="font-bold text-stone-900">Reenviá el comprobante al WhatsApp que te acabamos de mandar</p>
            <p class="text-stone-700">No hace falta agendar ningún contacto: el chat de Tucu Red ya te llegó recién a tu WhatsApp.</p>
          </div>
        </div>
        <p class="text-[11px] text-amber-900/90 pt-1 border-t border-amber-200/80">Vencido el plazo de 24 hs sin acreditación, el link y la portada exclusiva vuelven a liberarse automáticamente.</p>
      </div>` : `
      <div class="p-4 rounded-2xl wg-option space-y-2">
        <p class="text-xs font-bold uppercase tracking-wider text-[#EA580C]">¿Qué pasa ahora?</p>
        <ol class="space-y-1.5 text-xs text-stone-700">${mpSteps.map((txt, idx) => `<li class="flex items-start gap-2"><span class="w-5 h-5 rounded-full bg-orange-100 text-[#EA580C] font-bold text-[11px] flex items-center justify-center shrink-0">${idx + 1}</span><span>${esc(txt)}</span></li>`).join('')}</ol>
      </div>`;

    const actionButtons = isPaid ? `
        <div class="flex flex-col gap-2.5">
          <a id="btn-goto-activar" href="${esc(shortHref)}" class="wg-btn-primary w-full py-3.5 px-5 rounded-2xl text-sm font-bold text-center block">Completar los datos de mi negocio →</a>
        </div>` : `
        <div class="flex flex-col sm:flex-row gap-2.5">
          <a id="btn-open-wa-now" href="${esc(waHref)}" target="_blank" rel="noopener noreferrer" class="wg-btn-emerald flex-1 py-3 px-4 rounded-2xl text-xs font-bold text-center">Enviar comprobante por WhatsApp</a>
          <a id="btn-goto-activar" href="${esc(shortHref)}" class="wg-btn-secondary flex-1 py-3 px-4 rounded-2xl text-xs font-bold text-center">Completar los datos de mi negocio →</a>
        </div>`;

    return `
      <canvas id="emp-confetti-canvas" class="fixed inset-0 pointer-events-none z-50"></canvas>
      <div id="emp-success-view" class="space-y-4 py-1">
        <div class="text-center space-y-1.5">${badge}<h2 class="text-2xl font-extrabold text-stone-900">${heading}</h2><p class="text-xs text-stone-600">${subtitle}</p></div>
        ${linkBox}
        ${bodyCard}
        ${actionButtons}
        <div class="text-center pt-1">
          <a id="btn-emp-back-home" href="/" class="inline-block text-xs font-bold text-stone-700 hover:text-[#EA580C] underline">Volver a tucured.ar</a>
        </div>
      </div>`;
  }

  return { render, launchConfetti, resolveTransferExpiry, startCountdown, stopCountdown };
})();
