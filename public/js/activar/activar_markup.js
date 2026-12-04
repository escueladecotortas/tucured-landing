// Archivo: public/js/activar/activar_markup.js
// Orquestador visual Warm Glass de /activar.html: Lumi Libre, barra de progreso 3 pasos y confetti (< 95L)

window.TucuActivarMarkup = (function () {
  const LUMI_COPY = {
    1: { clip: 'idle', line: 'Elegí tu PIN de 4 dígitos para entrar a tu Panel de Administración.' },
    2: { clip: 'advisor', line: 'Configurá tus reglas de seña, los medios de pago que aceptás y el WhatsApp de tu local.' },
    3: { clip: 'wink', line: 'Último paso: revisá tus ajustes finales y confirmamos la activación de tu App.' },
    done: { clip: 'celebrate', line: '¡Excelente! Ya recibimos toda la configuración para activar tu portal.' }
  };

  function renderChrome(st) {
    const done = Boolean(st.submitted);
    const step = done ? 3 : Math.max(1, Math.min(3, Number(st.step) || 1));
    const copy = LUMI_COPY[done ? 'done' : step] || LUMI_COPY[1];
    const pill = document.getElementById('act-header-step-pill');
    if (pill) pill.textContent = done ? 'Configuración lista' : `Paso ${step} de 3`;

    const lumiHost = document.getElementById('activar-lumi-mount');
    if (lumiHost && !document.getElementById('activar-lumi-dock')) {
      lumiHost.innerHTML = `<div id="activar-lumi-dock" class="emp-lumi-free px-1 py-1 flex items-center gap-3 sm:gap-4">
        <div id="tucu-mascot-anchor" data-lumi-visual="dock" class="emp-lumi-visual w-[72px] h-[72px] sm:w-[88px] sm:h-[88px] shrink-0" aria-hidden="true"></div>
        <div class="min-w-0 flex-1 space-y-1">
          <span class="block text-[11px] font-bold uppercase tracking-[0.14em] text-[#EA580C]">LUMI · PUESTA EN MARCHA</span>
          <p id="activar-lumi-line" class="text-sm sm:text-[15px] font-medium text-stone-800 leading-snug"></p>
        </div>
      </div>`;
      window.TucuMascotStage?.mountLayer?.();
    }
    const lineEl = document.getElementById('activar-lumi-line');
    if (lineEl) lineEl.textContent = copy.line;
    window.TucuMascotStage?.setClip?.(copy.clip, {
      anchor: 'header',
      onEnded: copy.clip === 'wink' || copy.clip === 'celebrate' ? () => window.TucuMascotStage?.setClip?.('idle', { anchor: 'header' }) : null
    });

    const progHost = document.getElementById('activar-progress-mount');
    if (progHost) {
      const pct = done ? 100 : (step === 1 ? 33 : (step === 2 ? 66 : 100));
      progHost.innerHTML = `<div class="space-y-1.5">
        <div class="flex items-center justify-between text-[11px] font-bold text-stone-600 tabular-nums"><span>${done ? '3 de 3 pasos completados' : `Paso ${step} de 3`}</span><span>${pct}%</span></div>
        <div class="act-progress-track"><div class="act-progress-fill" style="width:${pct}%"></div></div>
      </div>`;
    }
  }

  function renderFooterNav(st) {
    if (st.submitted) return '';
    if (st.step === 3 && st.submitting) {
      const ld = window.TucuLumiWorkingLoader?.renderMarkup?.({ id: 'act-submit-loader', message: 'Guardando tu configuración…', compact: true }) || '';
      return `<div class="pt-4 space-y-2.5">${ld}<button type="button" id="btn-activar-submit" disabled aria-busy="true" class="wg-btn-primary w-full py-3.5 px-5 rounded-2xl text-xs sm:text-sm font-bold">Guardando…</button></div>`;
    }
    const nextBtn = st.step < 3
      ? '<button type="button" id="btn-act-next" class="wg-btn-primary flex-1 py-3 px-4 rounded-2xl text-xs sm:text-sm font-bold cursor-pointer">Continuar →</button>'
      : '<button type="button" id="btn-activar-submit" class="wg-btn-primary flex-1 py-3.5 px-5 rounded-2xl text-xs sm:text-sm font-bold cursor-pointer">Finalizar configuración de mi App</button>';
    return `<div class="flex flex-wrap gap-2.5 pt-4">
      ${st.step > 1 ? '<button type="button" id="btn-act-prev" class="wg-btn-secondary w-24 py-3 rounded-2xl text-xs font-bold cursor-pointer">Atrás</button>' : ''}
      ${nextBtn}
    </div>`;
  }

  function launchConfetti() {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const cv = document.getElementById('act-confetti-canvas'), ctx = cv?.getContext?.('2d');
    if (!cv || !ctx) return;
    cv.width = window.innerWidth; cv.height = window.innerHeight;
    const cols = ['#EA580C', '#F97316', '#FBBF24', '#10B981', '#292524'];
    const parts = Array.from({ length: 64 }, () => ({
      x: Math.random() * cv.width, y: -20 - Math.random() * 120, w: 6 + Math.random() * 6, h: 4 + Math.random() * 4,
      vx: (Math.random() - 0.5) * 3.2, vy: 2.5 + Math.random() * 3.6, rot: Math.random() * 6.2, vr: (Math.random() - 0.5) * 0.15, color: cols[Math.floor(Math.random() * cols.length)]
    }));
    const t0 = performance.now();
    const tick = (now) => {
      if (now - t0 > 2400) { ctx.clearRect(0, 0, cv.width, cv.height); return; }
      ctx.clearRect(0, 0, cv.width, cv.height);
      parts.forEach((p) => { p.x += p.vx; p.y += p.vy; p.rot += p.vr; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.color; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); ctx.restore(); });
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  return { renderChrome, renderFooterNav, launchConfetti };
})();
