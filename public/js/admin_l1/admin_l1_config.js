// Archivo: public/js/admin_l1/admin_l1_config.js
// Configuración L1: 3 Pestañas Unificadas, Horarios Compartidos, Feriados & Canal Oficial WA (< 170L)

(function (global) {
  let scheduleCtrl = null;
  let schedule = global.TucuWeeklySchedule?.loadSchedule?.('tucu_schedule') || {};
  let configData = {
    requireDeposit: true, depositType: 'percentage', depositValue: 50,
    alias: '', cbu: '0000003100011004801122', waNumber: '5493810000000',
    reminders: { h24: true, h2: true }, coords: '',
    template: 'Hola {{cliente}}, tu turno en {{comercio}} quedó agendado para el {{fecha}} a las {{hora}} hs.'
  };
  const configTabs = ['identidad', 'agenda', 'wa'];

  function switchConfigTab(target) {
    configTabs.forEach(t => {
      const btn = document.getElementById('tab-btn-' + t), sec = document.getElementById('config-content-' + t), isAct = t === target;
      if (btn) { btn.className = isAct ? 'config-tab-btn tucu-chip is-active' : 'config-tab-btn tucu-chip'; btn.setAttribute('aria-selected', String(isAct)); }
      if (sec) sec.classList.toggle('hidden', !isAct);
    });
  }

  function showSaveToast(msg = 'Cambios guardados') {
    const toast = document.getElementById('saveToast'); if (!toast) return;
    const sp = toast.querySelector('span'); if (sp) sp.textContent = msg;
    toast.classList.remove('hidden'); setTimeout(() => toast.classList.add('hidden'), 2200);
  }

  function loadLocal() {
    schedule = global.TucuWeeklySchedule?.loadSchedule?.('tucu_schedule') || schedule;
    try { configData = { ...configData, ...JSON.parse(localStorage.getItem('tucu_l1_cfg_ext') || '{}') }; } catch (_) {}
  }

  function mountSchedule() {
    scheduleCtrl = global.TucuWeeklySchedule?.mount?.({
      containerId: 'l1-weekly-schedule-container', storageKey: 'tucu_schedule', level: 'l1',
      onChange: (next, meta) => {
        schedule = next;
        saveConfig(meta?.action === 'cloneLunVie' ? 'Horarios de Lunes copiados a días hábiles' : 'Cambios guardados');
      }
    }) || scheduleCtrl;
    if (scheduleCtrl?.getSchedule) schedule = scheduleCtrl.getSchedule();
  }

  function renderHolidays() {
    if (global.AdminFeatures?.hasFeature?.('l1', 'holidays2026') === false) return;
    const r = localStorage.getItem('tucu_l1_rubro') || 'peluqueria';
    global.AdminHolidays?.renderMonthlyList?.('l1-holidays-container', 'l1', r, (_, blk) => {
      showSaveToast(blk ? 'Feriado bloqueado en agenda' : 'Feriado habilitado para atender');
    });
  }

  function populateInputs() {
    const v = (id) => document.getElementById(id), r = localStorage.getItem('tucu_l1_rubro') || 'peluqueria';
    const meta = global.AdminDemoSeed?.getRubroMeta?.(r), isDemo = Boolean(global.AdminDemoGuard?.isDemoEmbed?.());
    const pick = (kR, kGlob, cfgVal, metaVal) => localStorage.getItem(kR) || (!isDemo ? (localStorage.getItem(kGlob) || cfgVal) : '') || metaVal || '';
    if (v('cfg-biz-name')) v('cfg-biz-name').value = pick(`tucu_l1_biz_name_${r}`, 'tucu_l1_biz_name', '', meta?.bizName || 'Brava Barbería');
    if (v('cfg-biz-address')) v('cfg-biz-address').value = pick(`tucu_l1_address_${r}`, 'tucu_l1_address', '', meta?.address);
    if (v('cfg-biz-coords')) v('cfg-biz-coords').value = pick(`tucu_l1_coords_${r}`, 'tucu_l1_coords', configData.coords, meta?.coords);
    if (v('cfg-deposit-toggle')) v('cfg-deposit-toggle').checked = configData.requireDeposit !== false;
    if (v('cfg-deposit-type')) v('cfg-deposit-type').value = configData.depositType || 'percentage';
    if (v('cfg-deposit-value')) v('cfg-deposit-value').value = configData.depositValue || 50;
    if (v('inputAlias')) v('inputAlias').value = pick(`tucu_l1_alias_${r}`, 'tucu_l1_alias', configData.alias, meta?.alias);
    if (v('inputCbu')) v('inputCbu').value = pick(`tucu_l1_cbu_${r}`, 'tucu_l1_cbu', configData.cbu, meta?.cbu);
    if (v('chk-remind-24h')) v('chk-remind-24h').checked = configData.reminders?.h24 !== false;
    if (v('chk-remind-2h')) v('chk-remind-2h').checked = configData.reminders?.h2 !== false;
    global.AdminDemoGuard?.lockSensitiveFields?.(['cfg-biz-name', 'cfg-biz-address', 'cfg-biz-coords', 'inputAlias', 'inputCbu'], ['l1-identity-card-head', 'l1-bank-card-head']);
    updatePreview(); renderHolidays();
  }

  function saveConfig(toastMsg) {
    const v = (id) => document.getElementById(id), r = localStorage.getItem('tucu_l1_rubro') || 'peluqueria';
    const meta = global.AdminDemoSeed?.getRubroMeta?.(r), prevExt = global.AdminBookingEngine ? global.AdminBookingEngine.getConfig('l1') : {};
    const waTpls = global.AdminWaTemplates?.saveTemplates?.('l1') || {}, isLockedDemo = Boolean(global.AdminDemoGuard?.isDemoEmbed?.());
    schedule = scheduleCtrl?.getSchedule?.() || schedule;
    const bizName = isLockedDemo
      ? (localStorage.getItem(`tucu_l1_biz_name_${r}`) || meta?.bizName || 'Brava Barbería')
      : (v('cfg-biz-name')?.value.trim() || meta?.bizName || 'Brava Barbería');
    const address = isLockedDemo
      ? (localStorage.getItem(`tucu_l1_address_${r}`) || meta?.address || '')
      : (v('cfg-biz-address')?.value.trim() || meta?.address || '');
    const coords = isLockedDemo
      ? (localStorage.getItem(`tucu_l1_coords_${r}`) || meta?.coords || '')
      : (v('cfg-biz-coords')?.value.trim() || '');
    const alias = isLockedDemo
      ? (localStorage.getItem(`tucu_l1_alias_${r}`) || meta?.alias || '')
      : (v('inputAlias')?.value.trim() || meta?.alias || '');
    const cbu = isLockedDemo
      ? (localStorage.getItem(`tucu_l1_cbu_${r}`) || meta?.cbu || configData.cbu)
      : (v('inputCbu')?.value.trim().replace(/\D/g, '') || meta?.cbu || configData.cbu);
    configData = {
      ...prevExt, bizName, address, coords,
      requireDeposit: v('cfg-deposit-toggle')?.checked ?? true,
      depositType: v('cfg-deposit-type')?.value || 'percentage',
      depositValue: Math.max(0, parseInt(v('cfg-deposit-value')?.value, 10) || 0),
      alias, cbu,
      waNumber: global.AdminWaTemplates?.DEMO_WA_NUMBER || '5493810000000',
      reminders: { h24: v('chk-remind-24h')?.checked ?? true, h2: v('chk-remind-2h')?.checked ?? true },
      template: waTpls.t1a || configData.template, schedule
    };
    localStorage.setItem('tucu_schedule', JSON.stringify(schedule));
    if (global.AdminBookingEngine) global.AdminBookingEngine.saveConfig('l1', configData);
    else localStorage.setItem('tucu_l1_cfg_ext', JSON.stringify(configData));
    if (global.adminL1Pricing?.renderPricing) global.adminL1Pricing.renderPricing();
    if (!isLockedDemo) {
      localStorage.setItem('tucu_l1_biz_name', bizName); localStorage.setItem(`tucu_l1_biz_name_${r}`, bizName);
      localStorage.setItem('tucu_l1_address', address); localStorage.setItem(`tucu_l1_address_${r}`, address);
      localStorage.setItem('tucu_l1_coords', coords); localStorage.setItem(`tucu_l1_coords_${r}`, coords);
      if (v('brand-title')) v('brand-title').textContent = bizName;
      localStorage.setItem('tucu_l1_alias', configData.alias); localStorage.setItem(`tucu_l1_alias_${r}`, configData.alias);
      localStorage.setItem('tucu_l1_cbu', configData.cbu); localStorage.setItem(`tucu_l1_cbu_${r}`, configData.cbu);
    }
    const slug = localStorage.getItem('tucu_l1_slug') || 'demo-peluqueria';
    if (slug && !slug.startsWith('demo') && window.location.port !== '5174') {
      fetch(`/api/portal/${slug}/config`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(configData) }).catch(() => {});
    }
    updatePreview(); renderHolidays();
    showSaveToast(typeof toastMsg === 'string' && toastMsg ? toastMsg : 'Cambios guardados');
  }

  function updatePreview() {
    global.AdminWaTemplates?.renderPreview?.({ mountId: 'l1-wa-config-mount', level: 'l1', bizInputId: 'cfg-biz-name', addressInputId: 'cfg-biz-address', aliasInputId: 'inputAlias' });
  }

  function copyAlias() {
    const r = localStorage.getItem('tucu_l1_rubro') || 'peluqueria', meta = global.AdminDemoSeed?.getRubroMeta?.(r);
    const a = document.getElementById('inputAlias')?.value || meta?.alias || configData.alias;
    if (navigator.clipboard && a) navigator.clipboard.writeText(a).catch(() => {});
    showSaveToast('Alias copiado al portapapeles');
  }

  function openChannelModal() {
    const root = document.getElementById('dynamicModalRoot'); if (!root) return;
    const waDisp = global.AdminWaTemplates?.DEMO_WA_DISPLAY || '381 000-0000';
    root.innerHTML = `<div id="waChannelModal" class="fixed inset-0 z-50 bg-[#121110]/85 backdrop-blur-md flex items-center justify-center p-4"><div class="w-full max-w-sm rounded-2xl border border-[#E8E6DF] dark:border-[#2D2A28] bg-white dark:bg-[#1C1A19] p-6 shadow-2xl text-center space-y-4"><div class="flex items-center justify-between pb-2 border-b border-[#E8E6DF] dark:border-[#2D2A28]"><h3 class="text-sm font-bold text-[#1C1A17] dark:text-[#F5F3EF] flex items-center gap-2"><span class="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span><span>Canal Oficial de Avisos Tucu Red</span></h3><button type="button" onclick="adminL1Config.closeChannelModal()" aria-label="Cerrar" class="p-1 text-[#7A766E] hover:text-[#1C1A17] dark:hover:text-white cursor-pointer"><svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/></svg></button></div><div class="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-left space-y-2"><span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"><span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span><span>Central Activa · Envíos Automáticos</span></span><p class="text-xs text-[#1C1A17] dark:text-[#F5F3EF] leading-relaxed">Confirmaciones y recordatorios salen desde la <strong>central oficial de Tucu Red</strong> con el nombre de tu negocio y enlace directo a tu WhatsApp (<strong>${waDisp}</strong>).</p><p class="text-[11px] text-[#7A766E] dark:text-[#9E9A93]">No necesitás escanear códigos QR ni vincular tu celular.</p></div><button type="button" onclick="adminL1Config.closeChannelModal()" class="w-full py-2 rounded-xl text-xs font-bold admin-glass-primary">Entendido / Cerrar</button></div></div>`;
  }

  function closeChannelModal() { const root = document.getElementById('dynamicModalRoot'); if (root) root.innerHTML = ''; }

  function init() {
    loadLocal(); mountSchedule();
    global.AdminWaTemplates?.mount?.({ mountId: 'l1-wa-config-mount', level: 'l1', bizInputId: 'cfg-biz-name', addressInputId: 'cfg-biz-address', aliasInputId: 'inputAlias', onChange: saveConfig });
    populateInputs();
    if (global.AdminHolidays) global.AdminHolidays.loadHolidays().then(renderHolidays);
    if (global.AdminBookingEngine?.mountPaymentConfigPanel) {
      global.AdminBookingEngine.mountPaymentConfigPanel({
        mountId: 'l1-payment-methods-mount', level: 'l1', includeDepositRule: false,
        onChange: () => { configData = { ...configData, ...global.AdminBookingEngine.getConfig('l1') }; updatePreview(); },
        onResetDemo: () => { const slug = localStorage.getItem('tucu_l1_slug') || 'demo-peluqueria'; global.adminL1Agenda?.resetDemoBookings(slug); }
      });
    }
    ['cfg-biz-name', 'cfg-biz-address', 'cfg-biz-coords', 'cfg-deposit-toggle', 'cfg-deposit-type', 'cfg-deposit-value', 'inputAlias', 'inputCbu', 'chk-remind-24h', 'chk-remind-2h'].forEach(id => {
      const el = document.getElementById(id);
      if (el) { el.addEventListener('input', saveConfig); el.addEventListener('change', saveConfig); }
    });
    configTabs.forEach(t => document.getElementById('tab-btn-' + t)?.addEventListener('click', () => switchConfigTab(t)));
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else setTimeout(init, 50);
  }

  global.adminL1Config = {
    toggleDay: (d, en) => scheduleCtrl?.toggleDay(d, en), toggleSplit: (d) => scheduleCtrl?.toggleSplit(d),
    updateHour: (d, f, v) => scheduleCtrl?.updateHour(d, f, v), cloneLunVie: () => scheduleCtrl?.cloneLunVie(),
    getSchedule: () => scheduleCtrl?.getSchedule?.() || schedule, switchConfigTab, populateInputs, saveConfig,
    copyAlias, updatePreview, renderHolidays, openChannelModal, closeChannelModal, getConfigData: () => configData
  };
})(typeof window !== 'undefined' ? window : global);
