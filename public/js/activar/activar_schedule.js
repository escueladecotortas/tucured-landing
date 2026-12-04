// Archivo: public/js/activar/activar_schedule.js
// Horarios en acordeón compacto Mobile-Friendly (7 días colapsados por defecto + Sábados diferenciado) (< 170L)

window.TucuActivarSchedule = (function () {
  const DAYS_META = [
    { key: 'Lun', label: 'Lunes' }, { key: 'Mar', label: 'Martes' }, { key: 'Mié', label: 'Miércoles' },
    { key: 'Jue', label: 'Jueves' }, { key: 'Vie', label: 'Viernes' }, { key: 'Sáb', label: 'Sábado' }, { key: 'Dom', label: 'Domingo' }
  ];
  const INTERVALS = [15, 20, 30, 45, 60];
  const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

  function createDaysFromPrefill(sched = {}) {
    const mode = sched.mode === 'partido' ? 'partido' : 'corrido';
    const dStr = String(sched.days || 'Lunes a sábado');
    const isSatDiff = Boolean(sched.satEnabled || dStr === 'lun_vie_sab_diff');
    const openSat = dStr !== 'Lunes a viernes', openSun = dStr === 'Todos los días' || dStr === 'Martes a domingo', openMon = dStr !== 'Martes a domingo';
    return DAYS_META.map((d) => {
      const isSat = d.key === 'Sáb', isSun = d.key === 'Dom', isMon = d.key === 'Lun';
      const open = isSun ? openSun : (isSat ? openSat : (isMon ? openMon : true));
      if (isSat && isSatDiff) {
        return { ...d, open: true, mode: 'corrido', mFrom: sched.satOpen || '09:00', mTo: sched.satClose || '13:00', tFrom: '17:00', tTo: '21:00', expanded: false };
      }
      return {
        ...d, open, mode,
        mFrom: sched.open1 || '09:00', mTo: sched.close1 || (mode === 'partido' ? '13:00' : '20:00'),
        tFrom: sched.open2 || '17:00', tTo: sched.close2 || '21:00', expanded: false
      };
    });
  }

  function daySummary(d) {
    if (!d.open) return 'Cerrado';
    return d.mode === 'partido' ? `${d.mFrom}–${d.mTo} y ${d.tFrom}–${d.tTo}` : `${d.mFrom}–${d.mTo}`;
  }

  function renderSchedule(days, intervalo = '30') {
    const rows = (days || []).map((d, i) => {
      const summary = daySummary(d);
      const editor = d.expanded && d.open ? `<div class="pt-3 mt-2.5 border-t border-[#E2D8CB]/70 space-y-2.5">
        <div class="flex items-center justify-between gap-2 flex-wrap">
          <div class="inline-flex p-1 rounded-xl wg-pill gap-1">
            <button type="button" data-act-day-mode="${i}:corrido" class="px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${d.mode !== 'partido' ? 'wg-option-active' : 'text-stone-600'}">Corrido</button>
            <button type="button" data-act-day-mode="${i}:partido" class="px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${d.mode === 'partido' ? 'wg-option-active' : 'text-stone-600'}">Partido</button>
          </div>
          ${d.key === 'Lun' ? '<button type="button" id="btn-copy-mon-fri" class="px-2.5 py-1 rounded-xl bg-orange-50 hover:bg-orange-100 border border-orange-200 text-[#EA580C] text-[11px] font-bold cursor-pointer">Copiar Lunes a Mar–Vie</button>' : ''}
        </div>
        <div class="grid grid-cols-2 gap-2">
          <div><label class="block text-[10px] font-bold text-stone-500 mb-0.5">${d.mode === 'partido' ? 'Mañana desde' : 'Desde'}</label><input type="time" data-act-day-time="${i}:mFrom" value="${esc(d.mFrom)}" class="act-input tabular-nums text-xs py-1.5" /></div>
          <div><label class="block text-[10px] font-bold text-stone-500 mb-0.5">${d.mode === 'partido' ? 'Mañana hasta' : 'Hasta'}</label><input type="time" data-act-day-time="${i}:mTo" value="${esc(d.mTo)}" class="act-input tabular-nums text-xs py-1.5" /></div>
        </div>
        ${d.mode === 'partido' ? `<div class="grid grid-cols-2 gap-2">
          <div><label class="block text-[10px] font-bold text-stone-500 mb-0.5">Tarde desde</label><input type="time" data-act-day-time="${i}:tFrom" value="${esc(d.tFrom)}" class="act-input tabular-nums text-xs py-1.5" /></div>
          <div><label class="block text-[10px] font-bold text-stone-500 mb-0.5">Tarde hasta</label><input type="time" data-act-day-time="${i}:tTo" value="${esc(d.tTo)}" class="act-input tabular-nums text-xs py-1.5" /></div>
        </div>` : ''}
      </div>` : '';

      return `<div class="act-day-item px-3.5 py-2.5" data-day-key="${d.key}" data-expanded="${d.expanded && d.open ? '1' : '0'}">
        <div class="flex items-center justify-between gap-2">
          <label class="inline-flex items-center gap-2 cursor-pointer shrink-0">
            <input type="checkbox" data-act-day-open="${i}" class="w-4 h-4 accent-[#EA580C] rounded cursor-pointer" ${d.open ? 'checked' : ''} />
            <span class="text-xs sm:text-sm font-bold text-stone-900 w-20">${d.label}</span>
          </label>
          <div class="flex items-center gap-2 min-w-0">
            <span class="text-[11px] font-semibold tabular-nums truncate ${d.open ? 'text-stone-700' : 'text-stone-400'}">${esc(summary)}</span>
            ${d.open ? `<button type="button" data-act-day-expand="${i}" class="px-2.5 py-1 rounded-lg bg-[#F1EBE3] hover:bg-orange-50 text-[11px] font-bold text-stone-800 shrink-0 cursor-pointer">${d.expanded ? 'Listo' : 'Editar'}</button>` : ''}
          </div>
        </div>
        ${editor}
      </div>`;
    }).join('');

    return `<div id="act-schedule-box" class="space-y-2.5">
      <div class="flex items-center justify-between gap-2 flex-wrap">
        <span class="text-xs font-extrabold text-stone-800">Horarios por día (tocá Editar para ajustar)</span>
        <button type="button" id="btn-copy-mon-fri-top" class="text-[11px] font-bold text-[#EA580C] hover:underline cursor-pointer">Copiar Lunes a Mar–Vie</button>
      </div>
      <div class="space-y-2">${rows}</div>
      <div class="pt-2 border-t border-[#E2D8CB]/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <label for="act-intervalo" class="text-xs font-bold text-stone-800">Duración base del turno</label>
        <div class="relative w-full sm:w-44">
          <select id="act-intervalo" class="act-select text-xs font-bold">${INTERVALS.map((m) => `<option value="${m}" ${String(intervalo) === String(m) ? 'selected' : ''}>Cada ${m} min</option>`).join('')}</select>
          <svg class="w-4 h-4 text-stone-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M6 8l4 4 4-4"/></svg>
        </div>
      </div>
    </div>`;
  }

  function serializeSchedule(days, intervalo = '30') {
    const openDays = (days || []).filter((d) => d.open);
    if (!openDays.length) return { valid: false, err: 'Dejá al menos un día abierto en los horarios del local.' };
    for (const d of openDays) {
      if ((d.mFrom || '09:00') >= (d.mTo || '18:00')) return { valid: false, err: `En ${d.label}, la hora Hasta debe ser posterior a Desde.` };
      if (d.mode === 'partido' && ((d.tFrom || '17:00') < (d.mTo || '13:00') || (d.tFrom || '17:00') >= (d.tTo || '21:00'))) {
        return { valid: false, err: `Revisá las franjas del turno tarde en ${d.label}.` };
      }
    }
    const text = (days || []).map((d) => `${d.key}: ${daySummary(d)}`).join('\n');
    return { valid: true, openCount: openDays.length, text, intervalo: String(intervalo || '30'), days };
  }

  return { createDaysFromPrefill, renderSchedule, serializeSchedule, DAYS_META, INTERVALS };
})();
