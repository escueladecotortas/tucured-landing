// Archivo: public/js/activar/activar_steps_3_4.js
// Renderizadores Paso 3 (Seña por servicio sin horarios, L3 Equipos, Resumen Final Editable) y Éxito limpio (< 165L)

window.TucuActivarSteps34 = (function () {
  const D = () => window.TucuActivarData;
  const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

  function renderSenaServices(st) {
    if (st.senaMode === 'sin_sena') return '';
    if (st.sendServicesByWa) {
      return `<div id="act-services-wa-note" class="p-3.5 rounded-2xl bg-white/80 border border-[#E2D8CB] text-xs text-stone-700 leading-relaxed">
        Recibiremos tu lista de servicios por WhatsApp y los cargaremos con la seña configurada.
      </div>`;
    }
    if (!(st.servicios || []).length) return '';
    const rows = st.servicios.map((sv, idx) => {
      const meta = [sv.noPrice ? 'Sin precio' : `$${Number(sv.price || 0).toLocaleString('es-AR')}`, sv.noTime ? 'Sin duración' : `${sv.duration || 30} min`].join(' · ');
      return `<label class="flex items-center justify-between gap-3 p-3 rounded-2xl bg-white/85 border border-[#E2D8CB] cursor-pointer">
        <div class="min-w-0"><strong class="block text-xs font-bold text-stone-900 truncate">${esc(sv.name || 'Servicio')}</strong><span class="block text-[11px] text-stone-500 tabular-nums">${esc(meta)}</span></div>
        <span class="inline-flex items-center gap-1.5 text-xs font-bold text-stone-800 shrink-0"><input type="checkbox" data-act-srv-sena="${idx}" class="w-4 h-4 accent-[#EA580C] rounded" ${sv.sena !== false ? 'checked' : ''} /><span>Seña</span></span>
      </label>`;
    }).join('');
    return `<div id="act-sena-services-box" class="space-y-2">
      <div class="flex items-center justify-between gap-2"><span class="text-xs font-extrabold text-stone-800">¿Qué servicios requieren seña?</span><span class="text-[11px] text-stone-500">${st.servicios.length} heredados</span></div>
      <div class="space-y-2">${rows}</div>
    </div>`;
  }

  function renderL3Section(st) {
    if (st.plan !== 'l3') return '';
    const cfg = D().RUBRO_SPACE_CONFIG[st.rubro] || D().RUBRO_SPACE_CONFIG.servicios;
    const staffHtml = (st.staff || []).map((m, i) => `<div class="act-staff-row p-3 rounded-2xl bg-white/80 border border-[#E2D8CB] space-y-2" data-st-idx="${i}">
      <div class="flex items-center gap-2"><input type="text" data-act-st-name="${i}" class="act-input flex-1 min-w-0" placeholder="Nombre del integrante *" value="${esc(m.name || '')}" /><button type="button" data-act-st-del="${i}" class="act-del-btn" aria-label="Quitar integrante">&times;</button></div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2"><input type="text" data-act-st-spec="${i}" class="act-input text-xs" placeholder="Especialidad (ej: Color, Barba)" value="${esc(m.spec || '')}" /><select data-act-st-sched="${i}" class="act-select text-xs"><option value="Horario general del local" ${m.sched !== 'Horario propio a coordinar' ? 'selected' : ''}>Horario general del local</option><option value="Horario propio a coordinar" ${m.sched === 'Horario propio a coordinar' ? 'selected' : ''}>Horario propio a coordinar</option></select></div>
    </div>`).join('');
    const resHtml = (st.resources || []).map((r, i) => `<div class="act-res-row flex items-center gap-2" data-res-idx="${i}">
      <input type="text" data-act-res-name="${i}" class="act-input flex-1 min-w-0" placeholder="${esc(cfg.singular)} ${i + 1}" value="${esc(r)}" />
      <button type="button" data-act-res-del="${i}" class="act-del-btn" aria-label="Quitar espacio">&times;</button>
    </div>`).join('');
    return `<div id="act-l3-config" class="space-y-4 p-3.5 rounded-2xl bg-white/70 border border-[#E2D8CB]">
      <div class="space-y-2">
        <div class="flex items-center justify-between gap-2 flex-wrap"><span class="text-xs font-extrabold text-stone-800">Profesionales / Integrantes del equipo</span><button type="button" id="btn-add-staff" class="px-3 py-1.5 rounded-xl bg-orange-50 hover:bg-orange-100 border border-orange-200 text-[#EA580C] text-xs font-bold cursor-pointer">+ Agregar integrante</button></div>
        <div id="act-staff-list" class="space-y-2">${staffHtml}</div>
      </div>
      <div class="space-y-2 pt-2 border-t border-[#E2D8CB]/80">
        <div class="flex items-center justify-between gap-2 flex-wrap"><span class="text-xs font-extrabold text-stone-800">Espacios físicos (${esc(cfg.plural)} · opcional)</span><button type="button" id="btn-add-resource" class="px-3 py-1.5 rounded-xl bg-white hover:bg-[#F1EBE3] border border-[#E2D8CB] text-stone-800 text-xs font-bold cursor-pointer">+ Sumar ${esc(cfg.singular)}</button></div>
        <div id="act-res-list" class="space-y-2">${resHtml || '<p class="text-[11px] text-stone-500">Podés sumar consultorios, gabinetes, sillones o canchas si trabajan por espacio físico.</p>'}</div>
      </div>
    </div>`;
  }

  function summaryRow(lbl, val, stepTarget) {
    const btn = stepTarget ? `<button type="button" data-act-jump-step="${stepTarget}" class="text-[11px] font-bold text-[#EA580C] hover:underline shrink-0 cursor-pointer pt-1">Modificar</button>` : '';
    return `<div class="flex items-start justify-between gap-2 py-2 border-b border-[#E2D8CB]/70 last:border-b-0">
      <div class="min-w-0"><span class="block text-[10px] font-bold uppercase tracking-wider text-stone-500">${esc(lbl)}</span><strong class="block text-xs text-stone-900 break-words">${esc(val)}</strong></div>
      ${btn}
    </div>`;
  }

  function renderStep3(st) {
    const d = D(), planLbl = d.LEVELS.find((l) => l.id === st.plan)?.label || 'Plan Gestión';
    const rawWa = st.useOtherWhatsapp ? st.altWhatsapp : (st.inheritedWhatsapp || st.whatsapp);
    const waE164 = d.formatE164Ar(rawWa).e164 || '+549...';
    const senaTxt = st.senaMode === 'sin_sena'
      ? 'Sin seña — confirmación directa'
      : `${st.senaMode === 'fijo' ? `$${st.senaVal}` : `${st.senaVal}%`} · Alias: ${st.alias || '-'}`;
    const remTxt = st.waRemindersMode === 'manual' ? 'Aviso manual de respaldo' : 'Recordatorios automáticos por WhatsApp';
    const accTxt = `PIN de 4 dígitos configurado${st.email?.trim() ? ` · ${st.email.trim()}` : ' · Sin email opcional'}`;

    const summaryHtml = `<div id="act-final-summary" class="rounded-2xl bg-[#F1EBE3] border border-[#E2D8CB] px-4 py-2">
      ${summaryRow('Acceso al Panel', accTxt, 1)}
      ${summaryRow('Seña y cobro', senaTxt, 2)}
      ${summaryRow('Medios de pago', (st.paymentMethods || []).join(', ') || '-', 2)}
      ${summaryRow('WhatsApp del local y recordatorios', `${waE164} · ${remTxt}`, 2)}
      ${summaryRow('Plan y negocio', `${planLbl} · ${st.comercio || 'Tu local'}`, 0)}
    </div>`;

    return `<div class="space-y-4">
      <div><h2 class="act-title text-xl sm:text-2xl font-extrabold text-stone-900 tracking-tight">Últimos ajustes y confirmación</h2><p class="text-xs text-stone-600 mt-1">Revisá tu configuración final antes de enviarla.</p></div>
      ${renderSenaServices(st)}
      ${renderL3Section(st)}
      ${summaryHtml}
      <div id="act-lumi-honest-note" class="p-3.5 rounded-2xl bg-[#ECFDF5] border border-[#10B981]/50 text-xs text-emerald-900 leading-relaxed">
        Todo listo para activar tu <strong>${esc(planLbl)}</strong>. Apenas ingreses a tu Panel de Administración vas a poder ajustar horarios, servicios, cartera de clientes, bloqueos o vacaciones cuando quieras.
      </div>
    </div>`;
  }

  function renderSuccess(st) {
    const d = D(), planLbl = d.LEVELS.find((l) => l.id === st.plan)?.label || 'Plan Gestión';
    const remChip = st.waRemindersMode === 'manual' ? 'Aviso manual de respaldo' : 'Recordatorios por WhatsApp';
    const supportUrl = d.buildSupportWhatsAppUrl ? d.buildSupportWhatsAppUrl(st) : `https://wa.me/${d.TUCU_RED_PHONE}`;
    const baseUrl = (st.portalUrl ? String(st.portalUrl).trim().replace(/\/+$/, '') : '') || (st.slug ? `https://${String(st.slug).trim().toLowerCase()}.tucured.com.ar` : '');
    const isOnline = Boolean(st.tenantReady && baseUrl);
    const titleTxt = isOnline ? `¡Listo! La app de ${esc(st.comercio || 'tu local')} ya está online` : `¡Listo! Ya recibimos toda la configuración de ${esc(st.comercio || 'tu local')}`;
    const statusBox = isOnline
      ? `<div id="act-online-pin-note" class="p-3.5 rounded-2xl bg-[#ECFDF5] border border-[#10B981] text-xs font-bold text-emerald-900">✓ Tu portal ya está publicado. Ingresá a tu Panel Admin con el PIN de 4 dígitos que acabás de crear.</div>`
      : `<div id="act-wa-auto-ok" class="p-3.5 rounded-2xl bg-[#ECFDF5] border border-[#10B981] text-xs font-bold text-emerald-900">✓ Guardamos tus credenciales y configuración. Te avisamos por WhatsApp apenas tu portal esté en línea.</div>`;
    const actionsHtml = isOnline
      ? `<a id="btn-activar-open-turnero" href="${esc(baseUrl)}" target="_blank" rel="noopener noreferrer" class="wg-btn-primary block w-full py-3.5 px-6 rounded-2xl text-xs sm:text-sm font-bold text-center">Abrir mi Turnero</a>
         <a id="btn-activar-open-admin" href="${esc(baseUrl)}/admin" target="_blank" rel="noopener noreferrer" class="wg-btn-emerald block w-full py-3.5 px-6 rounded-2xl text-xs sm:text-sm font-bold text-center">Entrar a mi Panel Admin</a>
         <a id="btn-activar-goto-miespacio" href="/mi-espacio.html" class="wg-btn-secondary block w-full py-3 px-6 rounded-2xl text-xs font-bold text-center">Ir a Mi Espacio →</a>`
      : `<a id="btn-activar-goto-miespacio" href="/mi-espacio.html" class="wg-btn-primary block w-full py-3.5 px-6 rounded-2xl text-xs sm:text-sm font-bold text-center">Ir a Mi Espacio →</a>`;

    return `<canvas id="act-confetti-canvas" class="fixed inset-0 w-full h-full pointer-events-none z-50"></canvas>
      <div id="act-success-view" class="space-y-4 text-center py-2">
        <div class="w-14 h-14 mx-auto rounded-full bg-[#ECFDF5] border-2 border-[#10B981] text-emerald-700 flex items-center justify-center text-2xl font-extrabold">✓</div>
        <h2 class="act-title text-2xl font-extrabold text-stone-900">${titleTxt}</h2>
        <div class="flex flex-wrap justify-center gap-1.5 text-[11px] text-stone-700">
          <span class="px-2.5 py-1 rounded-full bg-[#F1EBE3] border border-[#E2D8CB] font-bold">${esc(planLbl)}</span>
          ${st.slug ? `<span class="px-2.5 py-1 rounded-full bg-[#F1EBE3] border border-[#E2D8CB] tabular-nums font-bold">${esc(st.slug)}.tucured.com.ar</span>` : ''}
          <span class="px-2.5 py-1 rounded-full bg-[#F1EBE3] border border-[#E2D8CB] font-semibold">${esc(remChip)}</span>
        </div>
        ${statusBox}
        <div class="pt-1 space-y-2.5">
          ${actionsHtml}
          <a href="/?ver=web" class="inline-block text-xs font-bold text-stone-700 hover:text-[#EA580C] underline">Volver a tucured.ar</a>
          <p class="text-[11px] text-stone-500"><a id="act-support-wa-link" href="${esc(supportUrl)}" target="_blank" rel="noopener noreferrer" class="hover:text-stone-800 underline">¿Tenés alguna consulta? Escribinos por WhatsApp</a></p>
        </div>
      </div>`;
  }

  return { renderStep3, renderSuccess };
})();
