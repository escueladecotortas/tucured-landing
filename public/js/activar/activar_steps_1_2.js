// Archivo: public/js/activar/activar_steps_1_2.js
// Renderizadores Paso 1 (Cabecera fija de marca + PIN visible + Email opcional) y Paso 2 (Señas, Medios, WA local) (< 145L)

window.TucuActivarSteps12 = (function () {
  const D = () => window.TucuActivarData;
  const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  const ARROW = '<svg class="w-4 h-4 text-stone-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M6 8l4 4 4-4"/></svg>';

  function renderStep1(st) {
    const d = D();
    const rubroLbl = d.RUBROS.find((r) => r.id === st.rubro)?.label || st.rubro;
    const planLbl = d.LEVELS.find((l) => l.id === st.plan)?.label || 'Plan Gestión';
    const solid = Boolean(st.logoSolid || (st.logoBg && st.logoBg.toUpperCase() !== '#FFFFFF'));
    const logoThumb = st.logoUrl
      ? `<img src="${esc(st.logoUrl)}" data-logo-bg="${esc(st.logoBg || '#FFFFFF')}" style="background-color:${esc(st.logoBg || '#FFFFFF')}" alt="Logo" class="w-12 h-12 rounded-xl border shrink-0 ${solid ? 'object-cover p-0 border-stone-900/15' : 'object-contain p-1 border-stone-200'}" />`
      : `<div class="w-12 h-12 rounded-xl bg-orange-100 text-[#EA580C] font-extrabold text-sm flex items-center justify-center shrink-0">${esc((st.comercio || 'TR').slice(0, 2).toUpperCase())}</div>`;

    return `<div class="space-y-4">
      <div><h1 class="act-title text-xl sm:text-2xl font-extrabold text-stone-900 tracking-tight">Creá tu acceso al Panel</h1><p class="text-xs text-stone-600 mt-1">Tu marca y tus datos ya quedaron listos. Definí tu PIN de ingreso.</p></div>
      <div id="act-summary-card" class="p-3.5 sm:p-4 rounded-2xl bg-[#F1EBE3]/85 border border-[#E2D8CB] space-y-2.5">
        <div class="flex items-center gap-3 min-w-0">
          ${logoThumb}
          <div class="min-w-0">
            <strong class="block text-sm font-extrabold text-stone-900 truncate">${esc(st.comercio || 'Tu negocio')}</strong>
            <span class="block text-[11px] font-semibold text-[#EA580C] truncate">${esc(planLbl)} · ${esc(rubroLbl)}</span>
          </div>
        </div>
        <div class="flex flex-wrap gap-1.5 text-[11px] text-stone-700">
          ${st.slug ? `<span class="px-2.5 py-0.5 rounded-full bg-white border border-[#E2D8CB] tabular-nums font-semibold">${esc(st.slug)}.tucured.com.ar</span>` : ''}
          <span class="px-2.5 py-0.5 rounded-full bg-white border border-[#E2D8CB]">${esc(st.localidad)}${st.direccion ? ` · ${esc(st.direccion)}` : ''}</span>
        </div>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
        <div>
          <label for="act-admin-pin" class="block text-xs font-bold text-stone-800 mb-1">Creá tu PIN de acceso (4 dígitos) *</label>
          <div class="relative flex items-center">
            <input id="act-admin-pin" type="${st.showPin ? 'text' : 'password'}" inputmode="numeric" maxlength="4" autocomplete="off" class="act-input pr-16 tabular-nums font-bold tracking-widest" placeholder="Ej: 4829" value="${esc(st.adminPin)}" />
            <button type="button" id="btn-toggle-pin" class="absolute right-2.5 z-10 px-2 py-1 rounded-lg text-[11px] font-bold text-stone-600 hover:text-stone-900 cursor-pointer">${st.showPin ? 'Ocultar' : 'Ver'}</button>
          </div>
          <p class="text-[11px] text-stone-500 mt-1">Elegí 4 números que recuerdes fácil para entrar a tu Panel de Administración.</p>
        </div>
        <div>
          <label for="act-email" class="block text-xs font-bold text-stone-800 mb-1">Email del local (opcional)</label>
          <input id="act-email" type="email" class="act-input" placeholder="contacto@tulocal.com" value="${esc(st.email)}" />
          <p class="text-[11px] text-stone-500 mt-1">Solo si querés recibir resúmenes o avisos por correo.</p>
        </div>
      </div>
    </div>`;
  }

  function renderStep2(st) {
    const d = D(), isNoSena = st.senaMode === 'sin_sena';
    const inhInfo = d.formatE164Ar(st.inheritedWhatsapp || '');
    const hasInheritedWa = Boolean(inhInfo.e164);
    const showAltInput = !hasInheritedWa || Boolean(st.useOtherWhatsapp);
    const activeWaInfo = d.formatE164Ar(showAltInput ? (hasInheritedWa ? st.altWhatsapp : st.whatsapp) : st.inheritedWhatsapp);

    const pmChips = d.PAYMENT_METHODS.map((pm) => {
      const on = (st.paymentMethods || []).includes(pm);
      return `<button type="button" data-act-pm="${esc(pm)}" aria-pressed="${on}" class="px-3 py-2 rounded-xl text-xs font-bold cursor-pointer inline-flex items-center gap-1.5 ${on ? 'wg-option-active' : 'wg-option'}"><span>${on ? '✓' : '+'}</span><span>${esc(pm)}</span></button>`;
    }).join('');

    const waSelector = hasInheritedWa ? `<div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
      <button type="button" data-act-wa-choice="same" aria-pressed="${!st.useOtherWhatsapp}" class="p-3 rounded-2xl text-left cursor-pointer ${!st.useOtherWhatsapp ? 'wg-option-active' : 'wg-option'}">
        <strong class="block text-xs font-extrabold text-stone-900">Usar este número para el negocio</strong>
        <span class="block text-[11px] font-bold text-emerald-700 tabular-nums mt-0.5">${esc(inhInfo.e164)}</span>
      </button>
      <button type="button" data-act-wa-choice="other" aria-pressed="${Boolean(st.useOtherWhatsapp)}" class="p-3 rounded-2xl text-left cursor-pointer ${st.useOtherWhatsapp ? 'wg-option-active' : 'wg-option'}">
        <strong class="block text-xs font-extrabold text-stone-900">Usar otro número distinto solo para el local</strong>
        <span class="block text-[11px] text-stone-600 mt-0.5">Cargar una línea exclusiva de atención</span>
      </button>
    </div>` : '';

    const waInput = showAltInput ? `<div class="flex items-center gap-2">
      <input id="act-whatsapp" type="tel" class="act-input tabular-nums" placeholder="Ej: 3815554321" value="${esc(hasInheritedWa ? st.altWhatsapp : st.whatsapp)}" />
      <span id="act-wa-e164" class="text-[11px] tabular-nums font-bold shrink-0 ${activeWaInfo.e164 ? 'text-emerald-700' : 'text-stone-400'}">${activeWaInfo.e164 || '+549...'}</span>
    </div>` : '';

    const modeCard = (id, title, sub, badgeTxt) => {
      const on = id === 'central' ? st.waRemindersMode !== 'manual' : st.waRemindersMode === 'manual';
      return `<button type="button" data-act-wa-mode="${id}" aria-pressed="${on}" class="w-full p-3.5 rounded-2xl text-left cursor-pointer space-y-1 ${on ? 'wg-option-active' : 'wg-option'}">
        <div class="flex items-center justify-between gap-2"><strong class="text-xs sm:text-sm font-extrabold text-stone-900">${esc(title)}</strong>${badgeTxt ? `<span class="px-2 py-0.5 rounded-full bg-orange-100 text-[#C2410C] text-[10px] font-extrabold">${esc(badgeTxt)}</span>` : ''}</div>
        <p class="text-[11.5px] text-stone-600 leading-snug">${esc(sub)}</p>
      </button>`;
    };

    return `<div class="space-y-4">
      <div><h2 class="act-title text-xl sm:text-2xl font-extrabold text-stone-900 tracking-tight">Cobros, Señas y WhatsApp del local</h2><p class="text-xs text-stone-600 mt-1">Definí tus reglas de cobro, tu WhatsApp de atención al cliente y los avisos automáticos.</p></div>
      <div class="space-y-3">
        <div><label for="act-sena-mode" class="block text-xs font-bold text-stone-800 mb-1">Modalidad de seña</label><div class="relative"><select id="act-sena-mode" class="act-select"><option value="porcentaje" ${st.senaMode === 'porcentaje' ? 'selected' : ''}>Porcentaje (%)</option><option value="fijo" ${st.senaMode === 'fijo' ? 'selected' : ''}>Monto fijo ($)</option><option value="sin_sena" ${isNoSena ? 'selected' : ''}>Sin seña — confirmación directa</option></select>${ARROW}</div></div>
        ${!isNoSena ? `<div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <div><label for="act-sena-val" class="block text-xs font-bold mb-1">Valor de seña *</label><input id="act-sena-val" type="number" min="1" class="act-input tabular-nums" value="${esc(st.senaVal)}" /></div>
          <div><label for="act-alias" class="block text-xs font-bold mb-1">Alias para recibir señas *</label><input id="act-alias" type="text" inputmode="url" autocapitalize="none" autocorrect="off" spellcheck="false" autocomplete="off" enterkeyhint="done" class="act-input" placeholder="Ej: milocal.mp" value="${esc(st.alias)}" /></div>
          <div><label for="act-cbu" class="block text-xs font-bold mb-1">CBU / CVU (opcional)</label><input id="act-cbu" type="text" maxlength="22" class="act-input tabular-nums" placeholder="22 dígitos" value="${esc(st.cbu)}" /></div>
        </div>` : ''}
      </div>
      <div class="space-y-1.5"><span class="block text-xs font-bold text-stone-800">Medios de pago aceptados *</span><div class="flex flex-wrap gap-2">${pmChips}</div></div>
      <div class="space-y-2">
        <span class="block text-xs font-bold text-stone-800">WhatsApp oficial del local *</span>
        ${waSelector}
        ${waInput}
        <p class="text-[11px] text-stone-500 leading-snug">Tus clientes te escribirán directo a este número con un toque desde tu portada y desde cada comprobante. No tenés que vincular tu celular ni escanear ningún QR.</p>
      </div>
      <div class="space-y-2">
        <span class="block text-xs font-bold text-stone-800">Avisos y recordatorios automáticos por WhatsApp</span>
        <div class="grid grid-cols-1 gap-2.5">
          ${modeCard('central', 'Avisos automáticos desde la central oficial de Tucu Red', 'Enviamos confirmaciones y recordatorios 24 hs y 2 hs antes con el nombre de tu negocio y enlace directo a tu WhatsApp, sin vincular tu celular ni arriesgar tu línea.', 'Recomendado')}
          ${modeCard('manual', 'Solo aviso manual desde el panel', 'Desactivá los envíos automáticos y enviá los avisos manualmente en un toque cuando quieras.', '')}
        </div>
        <p class="text-[11px] text-stone-600 pt-0.5"><a id="act-wa-terms-link" href="/terminos.html#whatsapp" target="_blank" rel="noopener" class="font-semibold text-[#EA580C] hover:underline">Ver condiciones de uso de WhatsApp en Términos y Condiciones</a></p>
      </div>
    </div>`;
  }

  return { renderStep1, renderStep2 };
})();
