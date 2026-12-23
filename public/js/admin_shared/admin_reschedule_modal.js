// Archivo: public/js/admin_shared/admin_reschedule_modal.js
// Modal Warm Studio de Reprogramación Admin L1/L2/L3 (Zero-Alert, disponibilidad real) — Ley < 200L

window.AdminRescheduleModal = (function () {
  const ERROR_TEXT = {
    SLOT_OVERLAP: 'Ese horario se superpone con otro turno activo.',
    SLOT_BLOCKED: 'Ese horario está bloqueado manualmente.',
    OUTSIDE_BUSINESS_HOURS: 'El horario elegido está fuera de tu jornada de atención.',
    DATE_CLOSED_HOLIDAY: 'La fecha seleccionada está cerrada por feriado.',
    DATE_CLOSED_VACATION: 'La fecha seleccionada corresponde a vacaciones.',
    DAY_CLOSED: 'El comercio no atiende ese día de la semana.',
    BOOKING_NOT_RESCHEDULABLE: 'Este turno ya no puede reprogramarse.',
    UNAUTHORIZED: 'Tu sesión venció. Volvé a ingresar tu PIN.'
  };
  const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const toMin = (hhmm) => { const m = String(hhmm || '').match(/^(\d{1,2}):(\d{2})$/); return m ? parseInt(m[1], 10) * 60 + parseInt(m[2], 10) : null; };
  const fmtHHMM = (mins) => `${String(Math.floor(mins / 60)).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')}`;
  const localToday = () => (window.AdminShell?.localTodayStr ? window.AdminShell.localTodayStr(0) : new Date().toISOString().slice(0, 10));

  function buildSlotsFromSchedule(dayCfg, stepMin) {
    if (!dayCfg || dayCfg.enabled === false) return [];
    const step = Math.max(15, Number(stepMin) || 30);
    const ranges = [[dayCfg.open || '09:00', dayCfg.close || '18:00']];
    if (dayCfg.isSplit && dayCfg.open2 && dayCfg.close2) ranges.push([dayCfg.open2, dayCfg.close2]);
    const out = [];
    ranges.forEach(([s, e]) => {
      const st = toMin(s), en = toMin(e);
      if (st === null || en === null || en <= st) return;
      for (let t = st; t + step <= en; t += step) out.push(fmtHHMM(t));
    });
    return out;
  }

  function readSchedule(level, slug) {
    try {
      const raw = (slug && localStorage.getItem(`tucu_${level}_schedule_${slug}`)) || localStorage.getItem('tucu_schedule');
      return raw ? JSON.parse(raw) : null;
    } catch (_) { return null; }
  }

  function computeAvailableSlots({ level, slug, dateStr, booking, localBookings, av }) {
    if (av?.closed) {
      const msg = av.closedReason === 'holiday' ? ERROR_TEXT.DATE_CLOSED_HOLIDAY : (av.closedReason === 'vacation' ? ERROR_TEXT.DATE_CLOSED_VACATION : ERROR_TEXT.DAY_CLOSED);
      return { slots: [], closedReason: msg };
    }
    const dur = Math.max(15, Number(booking?.duration) || 30);
    const sch = readSchedule(level, slug);
    const dow = new Date(`${dateStr}T12:00:00Z`).getUTCDay();
    const dayCfg = sch ? (sch[String(dow)] ?? sch[dow]) : { enabled: dow !== 0, open: '09:00', close: '18:00' };
    if (dayCfg && dayCfg.enabled === false) return { slots: [], closedReason: ERROR_TEXT.DAY_CLOSED };
    const base = buildSlotsFromSchedule(dayCfg || { enabled: true, open: '09:00', close: '18:00' }, dur);
    const future = new Set(window.AdminShell?.filterFutureSlots ? window.AdminShell.filterFutureSlots(base, dateStr) : base);
    const curDate = String(booking?.date || booking?.dateStr || '').slice(0, 10), curTime = String(booking?.time || '');
    const occSource = Array.isArray(av?.occupied) ? av.occupied : (localBookings || []).filter((b) => b && !b.deletedAt && b.id !== booking.id && !['CANCELLED', 'CANCELADO'].includes(String(b.status || '').toUpperCase()));
    const occDay = occSource.filter((o) => String(o.date || o.dateStr || '').slice(0, 10) === dateStr && (level !== 'l3' || !booking?.staffId || !o.staffId || o.staffId === booking.staffId));
    const blocked = Array.isArray(av?.blockedSlots) ? av.blockedSlots : [];

    const slots = base.filter((t) => {
      if (!future.has(t)) return false;
      const st = toMin(t), en = st + dur;
      const isSelfSlot = dateStr === curDate && t === curTime;
      if (!isSelfSlot && occDay.some((o) => { const os = toMin(o.time); return os !== null && st < os + Math.max(5, Number(o.duration) || 30) && os < en; })) return false;
      if (blocked.some((b) => {
        if (!b || b.deletedAt) return false;
        if (typeof b === 'string') { const m = toMin(b); return m !== null && m >= st && m < en; }
        if (b.date && String(b.date).slice(0, 10) !== dateStr) return false;
        const bs = toMin(b.time || b.start), be = b.end ? toMin(b.end) : (bs !== null ? bs + 30 : null);
        return bs !== null && be !== null && st < be && bs < en;
      })) return false;
      return true;
    });
    return { slots, closedReason: slots.length ? '' : 'No quedan horarios libres para esta fecha.' };
  }

  function open({ booking, level = 'l1', slug = '', localBookings = [], onConfirm }) {
    document.getElementById('tucuRescheduleModal')?.remove();
    const today = localToday(), initDate = (booking?.date || booking?.dateStr || today);
    const safeDate = initDate >= today ? initDate.slice(0, 10) : today;
    const clientName = esc(booking?.clientName || booking?.client || 'Cliente');
    const srvName = esc(booking?.serviceName || booking?.service || 'Turno');
    const wrap = document.createElement('div');
    wrap.id = 'tucuRescheduleModal';
    wrap.className = 'fixed inset-0 z-[75] bg-stone-900/75 backdrop-blur-sm flex items-center justify-center p-4';
    wrap.innerHTML = `<div class="w-full max-w-sm rounded-2xl border border-[#D5CEC2] dark:border-stone-800 bg-white dark:bg-[#181B22] p-5 space-y-4 shadow-2xl text-xs">
      <div class="flex items-center justify-between border-b border-stone-100 dark:border-stone-800 pb-2.5">
        <div class="min-w-0"><h3 class="font-bold text-sm text-stone-900 dark:text-stone-100 font-title truncate">Reprogramar Turno</h3><p class="text-[11px] text-stone-500 dark:text-stone-400 truncate">${clientName} · ${srvName}</p></div>
        <button type="button" id="rs-close" class="text-stone-400 hover:text-stone-700 cursor-pointer shrink-0"><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg></button>
      </div>
      <div class="p-2.5 rounded-xl bg-stone-50 dark:bg-stone-900 border border-[#D5CEC2] dark:border-stone-800 text-[11px] text-stone-600 dark:text-stone-300">Horario actual: <strong class="tabular-nums text-stone-900 dark:text-stone-100">${esc(initDate.slice(0, 10))} · ${esc(booking?.time || '--:--')} hs</strong></div>
      <div class="grid grid-cols-2 gap-2.5">
        <div><label for="rs-date" class="block text-[10px] uppercase font-bold text-stone-400 mb-1">Nueva Fecha</label><input type="date" id="rs-date" min="${today}" value="${safeDate}" class="w-full p-2 rounded-xl bg-stone-50 dark:bg-stone-950 border border-[#D5CEC2] dark:border-stone-800 text-stone-900 dark:text-stone-100 outline-none tabular-nums"></div>
        <div><label for="rs-time" class="block text-[10px] uppercase font-bold text-stone-400 mb-1">Nuevo Horario</label><select id="rs-time" class="w-full p-2 rounded-xl bg-stone-50 dark:bg-stone-950 border border-[#D5CEC2] dark:border-stone-800 text-stone-900 dark:text-stone-100 outline-none tabular-nums"></select></div>
      </div>
      <div id="rs-error" class="hidden p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-[11px] font-semibold"></div>
      <div class="flex gap-2 pt-1">
        <button type="button" id="rs-cancel" class="w-1/2 py-2.5 rounded-xl admin-glass-btn font-semibold cursor-pointer">Cancelar</button>
        <button type="button" id="rs-confirm" class="w-1/2 py-2.5 rounded-xl admin-glass-primary font-bold cursor-pointer disabled:opacity-50">Confirmar Cambio</button>
      </div>
    </div>`;
    document.body.appendChild(wrap);

    const dEl = wrap.querySelector('#rs-date'), tEl = wrap.querySelector('#rs-time');
    const errEl = wrap.querySelector('#rs-error'), okBtn = wrap.querySelector('#rs-confirm');
    const close = () => wrap.remove();
    const showError = (code) => {
      if (!code) { errEl.classList.add('hidden'); errEl.textContent = ''; return; }
      errEl.textContent = ERROR_TEXT[code] || String(code);
      errEl.classList.remove('hidden');
    };

    async function refreshSlots() {
      const dateStr = dEl.value || today;
      showError('');
      okBtn.disabled = true;
      tEl.innerHTML = '<option value="">Cargando...</option>';
      const av = slug && window.AdminRemoteSync?.fetchAvailability ? await window.AdminRemoteSync.fetchAvailability(slug, dateStr) : null;
      const { slots, closedReason } = computeAvailableSlots({ level, slug, dateStr, booking, localBookings, av });
      if (closedReason || !slots.length) {
        tEl.innerHTML = '<option value="">Sin horarios</option>';
        showError(closedReason || 'No quedan horarios libres para esta fecha.');
        okBtn.disabled = true;
        return;
      }
      tEl.innerHTML = slots.map((t) => `<option value="${t}">${t} hs</option>`).join('');
      const pref = slots.find((t) => !(dateStr === initDate.slice(0, 10) && t === booking?.time)) || slots[0];
      tEl.value = pref;
      okBtn.disabled = false;
    }

    wrap.querySelector('#rs-close').onclick = close;
    wrap.querySelector('#rs-cancel').onclick = close;
    wrap.addEventListener('click', (e) => { if (e.target === wrap) close(); });
    dEl.addEventListener('change', () => { if (dEl.value < today) dEl.value = today; refreshSlots(); });
    okBtn.addEventListener('click', async () => {
      const date = dEl.value, time = tEl.value;
      if (!date || !time) return showError('Seleccioná fecha y horario válidos.');
      showError('');
      okBtn.disabled = true;
      okBtn.textContent = 'Guardando...';
      try {
        const res = await onConfirm({ date, time });
        if (res && res.ok === false) {
          showError(res.error || 'No se pudo reprogramar el turno.');
          okBtn.disabled = false;
          okBtn.textContent = 'Confirmar Cambio';
          return;
        }
        close();
      } catch (err) {
        showError(err?.message || 'Error al reprogramar el turno.');
        okBtn.disabled = false;
        okBtn.textContent = 'Confirmar Cambio';
      }
    });
    refreshSlots();
  }

  function run({ booking, level = 'l1', slug = '', localBookings = [], isDemo = false, onDone }) {
    if (!booking) return;
    open({
      booking, level, slug: isDemo ? '' : slug, localBookings,
      onConfirm: async ({ date, time }) => {
        let waSent = false;
        if (!isDemo && slug && window.AdminRemoteSync?.rescheduleBooking) {
          const res = await window.AdminRemoteSync.rescheduleBooking(slug, booking.id, { date, time });
          if (!res?.ok) return { ok: false, error: res?.data?.error || 'RESCHEDULE_FAILED' };
          waSent = Boolean(res.data?.whatsappSent);
        }
        booking.rescheduledFrom = { date: booking.date || booking.dateStr || '', time: booking.time || '' };
        booking.date = date; booking.dateStr = date; booking.day = level === 'l1' && date === localToday() ? 'Hoy' : date; booking.time = time;
        onDone?.(waSent, booking);
        return { ok: true };
      }
    });
  }

  return { open, run };
})();
