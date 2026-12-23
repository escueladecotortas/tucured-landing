// Archivo: public/js/empezar_checkout_ui.js
// Paso 10 Activación: 4 Estilos Visuales, mini-preview móvil, snapshot completo para /activar.html y T&C v1.3 (< 165L)

window.TucuEmpezarCheckoutUI = (function () {
  const PROMO_FIESTAS_CUTOFF_MS = Date.parse('2027-01-01T00:00:00-03:00');
  const getArtNowMs = () => {
    const raw = typeof window !== 'undefined' ? window.__TUCU_NOW_ISO__ : '';
    const parsed = raw ? Date.parse(String(raw)) : NaN;
    return Number.isFinite(parsed) ? parsed : Date.now();
  };
  const isFiestasPromoActive = () => getArtNowMs() < PROMO_FIESTAS_CUTOFF_MS;
  const CHECKOUT = {
    get pricePromo() { return isFiestasPromoActive() ? '$4.999 ARS (Fiestas + todo enero)' : '$4.999 ARS (primeros 30 días)'; },
    alias: 'tucured',
    titular: 'Leonardo Laricchiuta',
    mpUrl: 'https://mpago.la/2CTGHu2'
  };
  const STYLES = [
    { id: 'fullbleed', label: 'Fondo Completo' },
    { id: 'editorial', label: 'Lámina Editorial' },
    { id: 'poster', label: 'Póster Cristal' },
    { id: 'bento', label: 'Bento Boutique' }
  ];
  const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  function buildWizardSnapshot(st) {
    const S = window.TucuEmpezarState;
    const cover = window.TucuEmpezarCovers?.getCoverById?.(st.coverId) || window.TucuEmpezarCovers?.getDefaultCoverForRubro?.(st.rubro || 'peluqueria');
    const effAccent = S?.getEffectiveAccent?.(st);
    const dir = (st.direccion || '').trim(), ref = (st.pisoDepto || '').trim();
    const isSplit = st.horarioModalidad === 'partido', satEnabled = st.horarioDias === 'lun_vie_sab_diff';
    const open1 = st.open1 || '09:00', close1 = st.close1 || (isSplit ? '13:00' : '20:00');
    const open2 = isSplit ? (st.open2 || '17:00') : '', close2 = isSplit ? (st.close2 || '21:00') : '';
    const satOpen = satEnabled ? (st.satOpen || '09:00') : '', satClose = satEnabled ? (st.satClose || '13:00') : '';
    const summary = S?.buildScheduleSummary?.(st) || '';
    const sendServicesByWa = st.asistenciaCarga === 'whatsapp_email';
    const services = sendServicesByWa ? [] : (window.TucuEmpezarServicesStep?.cleanServices?.(st.servicios) || []);
    const nombreTit = (st.titularNombre || '').trim(), apellidoTit = (st.titularApellido || '').trim();
    const wa = S?.toE164Whatsapp?.(st.whatsapp) || (st.whatsapp || '').trim();
    const coverId = st.coverMode === 'custom' ? 'custom' : (st.coverMode === 'temp' ? st.coverId : (cover?.id || st.coverId || ''));
    const coverStyle = st.coverStyle || 'fullbleed', logoBg = st.logoBg || '#FFFFFF';

    return {
      slug: (st.slug || '').trim(), comercio: (st.comercio || '').trim(), nombre: nombreTit, apellido: apellidoTit,
      titularNombre: nombreTit, titularApellido: apellidoTit, titular_nombre: nombreTit, titular_apellido: apellidoTit,
      rubro: st.rubro || 'peluqueria', specialties: st.specialties || [], plan: st.plan || 'l2', level: st.plan || 'l2',
      localidad: (st.localidad || '').trim(), direccion: dir, direccionRef: ref, pisoDepto: ref, piso_depto: ref,
      whatsapp: wa, instagram: (st.instagram || '').trim(),
      logoBg, logo_bg: logoBg, logoSolid: Boolean(st.logoSolid), logo_solid: Boolean(st.logoSolid),
      coverId, cover_id: coverId, coverStyle, cover_style: coverStyle,
      bajada: (st.bajada || '').trim(), accent: effAccent?.bg || '#EA580C', accent_mode: st.accentMode || 'auto',
      sendServicesByWa, services, servicios: services, asistenciaCarga: st.asistenciaCarga || '', asistencia_carga: st.asistenciaCarga || '',
      schedule: { mode: isSplit ? 'partido' : 'corrido', days: st.horarioDias || 'Lunes a sábado', open1, close1, open2, close2, satEnabled, satOpen, satClose, summary },
      horario: isSplit ? 'cortado' : 'corrido', horario_dias: st.horarioDias || 'Lunes a sábado',
      open1, close1, open2, close2, sat_open: satOpen, sat_close: satClose, horario_resumen: summary,
      transfer_expires_at: st.transferExpiresAt || 0, payment_method: st.paymentMethod || 'transfer',
      terms_version: st.termsVersion || 'v1.4', terms_accepted_at: st.termsAcceptedAt || '',
      fromEmpezar: true, updatedAt: new Date().toISOString()
    };
  }

  function saveWizardSnapshot(st) {
    if (!st) return null;
    const snap = buildWizardSnapshot(st);
    try { localStorage.setItem('local_db_wizard', JSON.stringify(snap)); } catch {}
    return snap;
  }

  async function copyAlias(btnEl) {
    let copied = false;
    try { if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(CHECKOUT.alias); copied = true; } } catch {}
    if (!copied) {
      try {
        const tmp = document.createElement('textarea'); tmp.value = CHECKOUT.alias; tmp.style.position = 'fixed'; tmp.style.opacity = '0';
        document.body.appendChild(tmp); tmp.select(); document.execCommand('copy'); document.body.removeChild(tmp);
      } catch {}
    }
    const labelEl = btnEl?.querySelector?.('[data-copy-label]') || document.getElementById('emp-copy-alias-label');
    if (labelEl) { labelEl.textContent = '¡Alias copiado!'; setTimeout(() => { if (document.body.contains(labelEl)) labelEl.textContent = 'Copiar Alias'; }, 2200); }
  }

  function summaryRow(lbl, val, stepTarget) {
    return `<div class="flex items-start justify-between gap-2 py-1.5 border-b border-[#E2D8CB]/70 last:border-b-0">
      <div class="min-w-0"><span class="block text-[10px] font-bold uppercase tracking-wider text-stone-500">${esc(lbl)}</span><strong class="block text-xs text-stone-900 break-words">${esc(val)}</strong></div>
      <button type="button" data-emp-jump-step="${stepTarget}" class="text-[11px] font-bold text-[#EA580C] hover:underline shrink-0 cursor-pointer pt-1">Cambiar</button>
    </div>`;
  }

  function renderStep10(st, errHtml) {
    const S = window.TucuEmpezarState, plan = S.getPlanMeta(st.plan, st.rubro), rub = S.getRubroMeta(st.rubro || 'peluqueria');
    const cleanSrvs = window.TucuEmpezarServicesStep?.cleanServices?.(st.servicios) || [];
    const srvTxt = st.asistenciaCarga === 'whatsapp_email' ? 'Envío de lista por WhatsApp' : `${cleanSrvs.length} ${cleanSrvs.length === 1 ? 'servicio inicial' : 'servicios iniciales'}`;
    const addrTxt = `${st.direccion || ''}${st.pisoDepto?.trim() ? `, ${st.pisoDepto.trim()}` : ''}, ${st.localidad || ''}`;
    const covTxt = st.coverMode === 'custom' ? 'Foto propia' : (st.coverMode === 'temp' ? 'Portada temporal' : 'Portada exclusiva');
    const curStyle = st.coverStyle || 'fullbleed';
    const styleNames = { fullbleed: 'Fondo Completo', editorial: 'Lámina Editorial', poster: 'Póster Cristal', bento: 'Bento Boutique' };
    const isMp = st.paymentMethod === 'mp';

    const styleChips = STYLES.map((s) => `<button type="button" data-emp-cover-style="${s.id}" aria-pressed="${curStyle === s.id}" class="px-2.5 py-2.5 rounded-2xl text-[11px] sm:text-xs font-bold cursor-pointer ${curStyle === s.id ? 'wg-option-active' : 'wg-option'}">${esc(s.label)}</button>`).join('');
    const styleSection = `<div id="emp-step10-style-selector" class="p-3.5 rounded-2xl bg-white/80 border border-[#E2D8CB] space-y-2.5">
      <div class="flex items-center justify-between gap-2"><span class="text-xs font-extrabold text-stone-900">Estilo visual de tu portada</span><span class="text-[11px] font-semibold text-stone-500">1 toque para comparar</span></div>
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">${styleChips}</div>
      <div class="lg:hidden flex justify-center pt-1">
        <div class="emp-mini-phone-shell">
          <div id="emp-step10-mobile-style-preview" class="emp-mini-phone-canvas"></div>
        </div>
      </div>
    </div>`;

    const rows = [
      summaryRow('Negocio', st.comercio, 1),
      summaryRow('Link de reservas', `https://${st.slug}.tucured.com.ar`, 8),
      summaryRow('Plan elegido', plan.name, 8),
      summaryRow('Rubro y portada', `${rub.short}${st.specialties?.length ? ' · ' + st.specialties.join(', ') : ''} · ${covTxt} (${styleNames[curStyle] || 'Fondo Completo'})`, 3),
      summaryRow('Dirección', addrTxt, 6),
      summaryRow('Horarios', S.buildScheduleSummary(st), 6),
      summaryRow('Servicios', srvTxt, 7),
      summaryRow('Titular y WhatsApp', `${st.titularNombre} ${st.titularApellido} · +549 ${st.whatsapp}`, 9)
    ].join('');

    const transferCard = `
      <div id="emp-transfer-panel" class="p-4 rounded-2xl bg-[#FAF8F5] border border-[#E2D8CB] space-y-3">
        <div class="flex items-center justify-between gap-2"><span class="text-xs font-extrabold text-stone-900">Reservá tu diseño y link por 24 hs</span><span class="text-[11px] font-bold text-emerald-700">Reserva por 24 hs</span></div>
        <p class="text-xs text-stone-600 leading-relaxed">Al confirmar, guardamos tu portada exclusiva y tu link durante 24 horas y te enviamos un WhatsApp automático con el Alias <strong class="text-stone-900">${esc(CHECKOUT.alias)}</strong> para que puedas transferir desde tu billetera y mandarnos el comprobante directo en ese mismo chat.</p>
        <div class="space-y-1.5 pt-1">
          <button type="button" id="btn-empezar-submit" ${st.submitting ? 'disabled' : ''} class="wg-btn-emerald w-full py-3.5 px-4 rounded-2xl text-sm font-bold cursor-pointer">${st.submitting ? 'Confirmando reserva...' : 'Confirmar y reservar mi App'}</button>
        </div>
      </div>`;

    const mpPanel = `
      <div id="emp-mp-panel" class="p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#E2D8CB] space-y-2">
        <p class="text-[11px] font-semibold text-emerald-800">Último paso para completar tu reserva e iniciar la activación inmediata.</p>
        <p id="emp-mp-status" class="text-xs font-semibold text-[#C2410C] min-h-[1rem]"></p>
        <div id="emp-mp-brick-container" class="min-h-[240px]"></div>
      </div>`;

    return `<div class="space-y-4">
      <div><h2 class="text-xl sm:text-2xl font-extrabold tracking-tight text-stone-900">Activación Mes Fundador</h2><p class="text-xs text-stone-500 mt-1">Elegí el estilo de tu portada, revisá cada dato y completá tu reserva.</p></div>
      ${styleSection}
      <div class="rounded-2xl bg-[#F1EBE3] border border-[#E2D8CB] px-4 py-2">${rows}</div>
      <div class="p-3.5 rounded-2xl bg-orange-50/75 border border-orange-200 flex flex-wrap items-center justify-between gap-2 tabular-nums">
        <div><span class="block text-xs font-extrabold text-stone-900">Activación Mes Fundador</span><span class="block text-[11px] text-stone-600">${isFiestasPromoActive() ? 'Luego' : 'Desde el 2.° mes:'} ${esc(plan.regular)}</span></div>
        <span class="px-3 py-1 rounded-full bg-white border border-orange-200 text-xs font-extrabold text-[#C2410C]">${esc(CHECKOUT.pricePromo)}</span>
      </div>
      <label class="flex items-start gap-2.5 text-xs text-stone-700 cursor-pointer p-3 rounded-2xl wg-option">
        <input id="emp-terms" type="checkbox" ${st.termsAccepted ? 'checked' : ''} class="mt-0.5 w-4 h-4 rounded border-stone-300 accent-[#EA580C] cursor-pointer" />
        <span>Acepto los <button type="button" id="btn-open-terms-modal" class="underline font-bold text-stone-900 cursor-pointer">Términos y Condiciones</button> del servicio TucuRed.</span>
      </label>
      <div class="grid grid-cols-2 gap-2 p-1 rounded-2xl wg-pill">
        <button type="button" data-emp-pay-method="transfer" class="py-2 px-3 rounded-xl text-xs font-bold cursor-pointer ${!isMp ? 'wg-option-active' : 'text-stone-600'}">Transferencia</button>
        <button type="button" data-emp-pay-method="mp" class="py-2 px-3 rounded-xl text-xs font-bold cursor-pointer ${isMp ? 'wg-option-active' : 'text-stone-600'}">Mercado Pago</button>
      </div>
      ${isMp ? mpPanel : transferCard}
      ${errHtml}
      <div class="flex"><button type="button" id="btn-emp-prev" class="wg-btn-secondary w-full py-2.5 rounded-2xl text-xs font-bold cursor-pointer">Volver al paso anterior</button></div>
    </div>`;
  }

  window.TucuCheckoutAdapter = {
    mode: 'founder_checkout', alias: CHECKOUT.alias, mpPaymentUrl: CHECKOUT.mpUrl,
    async afterLeadAccepted({ state }) { return { ok: true, snapshot: saveWizardSnapshot(state) }; }
  };

  return { CHECKOUT, buildWizardSnapshot, saveWizardSnapshot, copyAlias, renderStep10 };
})();
