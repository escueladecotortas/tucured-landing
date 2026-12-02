// Archivo: public/js/admin_l3/admin_core.js
// Orquestador Principal L3 (Admin · Equipos): Paleta Heredada, 5 Rubros & Recepción Web (< 155L)

window.AdminL3Core = (function () {
  const mk = (d, s = 'w-3.5 h-3.5 shrink-0') => `<svg class="${s}" fill="none" stroke="currentColor" viewBox="0 0 24 24">${d}</svg>`;
  const ICONS = {
    bolt: mk('<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"/>'),
    plus: mk('<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>'),
    users: mk('<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"/>'),
    space: mk('<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5"/>'),
    clock: mk('<circle cx="12" cy="12" r="9" stroke-width="2"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 7v5l3 2"/>'),
    tel: mk('<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/>'),
    edit: mk('<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>'),
    trash: mk('<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>'),
    close: mk('<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>', 'w-4 h-4 shrink-0'),
    cal: mk('<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>'),
    tag: mk('<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"/>'),
    lock: mk('<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/>'),
    check: mk('<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>'),
    list: mk('<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"/>'),
    grid: mk('<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 5a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1V5zm10 0a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1V5zM4 15a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1v-4zm10 0a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4z"/>')
  };

  const RUBRO_ALIASES = { peluqueria: 'barberia', barberia: 'barberia', estetica: 'peluqueria_estetica', peluqueria_estetica: 'peluqueria_estetica', salud: 'salud_consultorio', salud_consultorio: 'salud_consultorio', deportes: 'deportes_clubes', deportes_clubes: 'deportes_clubes', servicios: 'servicios' };
  const NORM_RUBRO = { barberia: 'peluqueria', peluqueria_estetica: 'estetica', salud_consultorio: 'salud', deportes_clubes: 'deportes', servicios: 'servicios' };
  const DEFAULT_PRESETS = window.AdminDemoCatalog?.L3_PRESETS || {};

  const todayStr = (window.AdminShell ? window.AdminShell.localTodayStr() : new Date().toISOString().split('T')[0]);
  const state = {
    rubro: 'barberia', activeTab: 'agenda', selectedDate: todayStr, dateRangeEnabled: false, dateFrom: todayStr, dateTo: todayStr, agendaViewTarget: 'staff',
    presets: DEFAULT_PRESETS, staff: [], resources: [], services: [], bookings: [], holidays: [], blocks: [], categories: [],
    config: { slotIntervalMinutes: 30, maxAdvanceDays: 14, maxActivePerUser: 2 },
    telemetry: { daemonStatus: 'ACTIVE', lastSweep: 'Hace 4 minutos', inspected: 18, confirmed: 16, released: 2, logs: [] }
  };

  const normStr = (s) => (window.AdminShell ? window.AdminShell.normStr(s) : String(s || '').toLowerCase());
  const svg = (k) => ICONS[k] || '';
  const getStorage = (k, f) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : f; } catch (_) { return f; } };
  const setStorage = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} };
  function playDingSound() { try { const ctx = new (window.AudioContext || window.webkitAudioContext)(), osc = ctx.createOscillator(), g = ctx.createGain(); osc.type = 'sine'; osc.frequency.setValueAtTime(650, ctx.currentTime); g.gain.setValueAtTime(0.2, ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.08); osc.connect(g); g.connect(ctx.destination); osc.start(); osc.stop(ctx.currentTime + 0.08); } catch (_) {} }

  function showToast(msg, type = 'success') {
    const toast = document.getElementById('toast-notification'), msgEl = document.getElementById('toast-message'), iconEl = document.getElementById('toast-icon');
    if (!toast) return;
    if (msgEl) msgEl.textContent = msg;
    if (iconEl) iconEl.innerHTML = type === 'success' ? ICONS.check : ICONS.bolt;
    toast.className = 'fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-2xl border shadow-xl text-xs font-semibold transition-all duration-300 pointer-events-auto bg-white dark:bg-stone-900 border-[#D5CEC2] dark:border-stone-800 tucu-primary-text';
    setTimeout(() => { toast.className = 'fixed bottom-6 right-6 z-50 transform translate-y-24 opacity-0 transition-all duration-300 pointer-events-none flex items-center gap-3 px-4 py-3 rounded-2xl bg-white dark:bg-stone-900 border border-[#D5CEC2] dark:border-stone-800 text-xs font-medium text-stone-800'; }, 3000);
  }

  function isTurneroActive() {
    const r = state.rubro, nr = NORM_RUBRO[r] || r;
    if (window.AdminDemoGuard) return window.AdminDemoGuard.isTurneroOpen('l3', nr);
    const v = localStorage.getItem(`tucu_l3_turnero_active_${r}`) ?? localStorage.getItem(`tucu_l3_turnero_active_${nr}`);
    return v === null ? localStorage.getItem('tucu_turnero_open') !== 'false' : v !== 'false';
  }
  function renderTurneroSwitch() {
    const act = isTurneroActive(), btn = document.getElementById('btnTurneroSwitchL3'), knob = document.getElementById('l3-reception-knob');
    const badge = document.getElementById('turneroStatusBadgeL3'), dot = document.getElementById('turneroStatusDotL3'), txt = document.getElementById('turneroStatusTextL3');
    window.AdminShell?.syncReceptionPill?.(act);
    if (btn) btn.style.backgroundColor = act ? 'var(--tucu-primary)' : '#8C8478';
    if (knob) knob.className = `w-4 h-4 bg-white rounded-full shadow-sm transform transition-transform duration-200 ${act ? 'translate-x-4' : 'translate-x-0'}`;
    if (dot) dot.className = `w-1.5 h-1.5 rounded-full ${act ? 'bg-emerald-600' : 'bg-stone-500'}`;
    if (badge) badge.className = `tucu-badge border ${act ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 border-emerald-200/80 dark:border-emerald-800/60' : 'bg-stone-100 text-stone-600 dark:bg-stone-800 dark:text-stone-400 border-stone-200 dark:border-stone-700'}`;
    if (txt) txt.textContent = act ? 'Recepción Abierta' : 'En Pausa';
  }
  function toggleTurneroActive() {
    const next = !isTurneroActive(), r = state.rubro, nr = NORM_RUBRO[r] || r;
    if (window.AdminDemoGuard) window.AdminDemoGuard.setTurneroOpen(nr, next);
    else { try { localStorage.setItem(`tucu_l3_turnero_active_${r}`, String(next)); localStorage.setItem(`tucu_l3_turnero_active_${nr}`, String(next)); localStorage.setItem('tucu_turnero_open', String(next)); } catch (_) {} }
    renderTurneroSwitch();
    showToast(next ? 'Recepción web abierta' : 'Recepción web pausada');
  }

  function toggleTheme() { if (window.AdminShell?.toggleTheme) return window.AdminShell.toggleTheme(); const d = document.documentElement.classList.toggle('dark'); try { localStorage.setItem('tucu_theme', d ? 'dark' : 'light'); } catch (_) {} updateThemeIcons(d); }
  function updateThemeIcons(isDark) { document.getElementById('icon-theme-sun')?.classList.toggle('hidden', !isDark); document.getElementById('icon-theme-moon')?.classList.toggle('hidden', isDark); }
  function initTheme() { const d = (localStorage.getItem('tucu_theme') || 'light') === 'dark'; document.documentElement.classList.toggle('dark', d); updateThemeIcons(d); }

  function syncRubroData() {
    const presets = window.AdminDemoCatalog?.L3_PRESETS || DEFAULT_PRESETS;
    state.presets = presets;
    const p = presets[state.rubro] || presets.barberia || {}, nr = NORM_RUBRO[state.rubro] || state.rubro;
    window.AdminThemeSync?.apply?.(nr, 'l3');
    state.staff = getStorage(`tucu_l3_staff_${state.rubro}`, p.staff || []);
    state.resources = getStorage(`tucu_l3_resources_${state.rubro}`, p.resources || []);
    state.services = [...getStorage(`tucu_l3_services_${state.rubro}`, p.services || [])].sort((a, b) => (Number(a.order) || 99) - (Number(b.order) || 99));
    state.holidays = getStorage('tucu_l3_holidays', []);
    state.blocks = getStorage(`tucu_l3_blocks_${state.rubro}`, []);
    const storedCats = getStorage(`tucu_l3_categories_${state.rubro}`, null);
    state.categories = Array.isArray(storedCats) && storedCats.length ? storedCats : (p.categories || []);
    state.config = getStorage(`tucu_l3_config_${state.rubro}`, { slotIntervalMinutes: 30, maxAdvanceDays: 14, maxActivePerUser: 2 });
    const eng = window.AdminBookingEngine, seed = window.AdminDemoSeed;
    const rawBks = getStorage('tucu_l3_bookings', []), partBks = getStorage(`tucu_l3_bookings_${state.rubro}`, []);
    let list = [...(Array.isArray(partBks) ? partBks : []), ...(Array.isArray(rawBks) ? rawBks : [])].filter((b, i, a) => b && a.findIndex(x => x.id === b.id) === i);
    if (!list.some(b => b.rubroId === state.rubro) && seed) list = [...list, ...seed.getL3Seed(eng?.getConfig('l3'), state.rubro)];
    state.bookings = eng ? list.map(b => eng.hydrateBooking(b, 'l3', b.price || 12000)) : list;
    state.telemetry = getStorage('tucu_l3_telemetry', state.telemetry);
    setStorage(`tucu_l3_staff_${state.rubro}`, state.staff); setStorage(`tucu_l3_resources_${state.rubro}`, state.resources);
    setStorage(`tucu_l3_services_${state.rubro}`, state.services); setStorage(`tucu_l3_categories_${state.rubro}`, state.categories);
    setStorage('tucu_l3_bookings', state.bookings);
    setStorage(`tucu_l3_bookings_${state.rubro}`, state.bookings.filter(b => b.rubroId === state.rubro));
    const setT = (id, v) => { const el = document.getElementById(id); if (el) el.innerText = v; };
    const biz = localStorage.getItem(`tucu_l3_biz_name_${state.rubro}`) || p.name, addr = localStorage.getItem(`tucu_l3_address_${state.rubro}`) || p.address || '';
    const planTitle = window.AdminFeatures?.getPlanMeta?.('l3')?.title || 'Admin · Equipos';
    try { localStorage.setItem('tucu_l3_rubro', state.rubro); localStorage.setItem('tucu_l3_biz_name', biz); localStorage.setItem('tucu_l3_address', addr); } catch (_) {}
    setT('l3-brand-title', biz);
    document.querySelectorAll('[data-admin-brand-initials]').forEach((el) => { el.textContent = p.code || 'BB'; });
    window.AdminThemeSync?.syncAdminBrandLogo?.(nr);
    setT('l3-brand-subtitle', planTitle); setT('l3-mobile-title', planTitle);
    document.title = `${biz} — ${planTitle}`;
    setT('tab-staff-label', 'Personal');
    setT('tab-resources-label', 'Recursos');
    setT('tab-services-label', 'Servicios');
    renderTurneroSwitch(); window.AdminL3Telemetry?.renderAutoConfirmBadge?.();
  }

  function resetDemoBookings() {
    const others = (state.bookings || []).filter(b => b.rubroId && b.rubroId !== state.rubro);
    const fresh = window.AdminDemoSeed ? window.AdminDemoSeed.getL3Seed(window.AdminBookingEngine?.getConfig('l3'), state.rubro) : [];
    state.bookings = [...others, ...fresh]; setStorage('tucu_l3_bookings', state.bookings);
    setStorage(`tucu_l3_bookings_${state.rubro}`, fresh);
    showToast('Base de práctica L3 restaurada'); renderActiveView();
  }
  function renderActiveView() {
    const root = document.getElementById('admin-view-root'); if (!root) return;
    if (state.activeTab === 'manual') { window.AdminManualViewer?.mount?.({ containerId: 'admin-view-root', level: 'l3' }); return; }
    const views = { agenda: window.AdminL3Agenda, staff: window.AdminL3Staff, resources: window.AdminL3Resources, services: window.AdminL3Services, clients: window.AdminL3Clients, telemetry: window.AdminL3Telemetry, system: window.AdminL3System };
    views[state.activeTab]?.render(root, state);
  }
  function switchRubro(newRubro) {
    state.rubro = newRubro;
    document.querySelectorAll('.rubro-tab').forEach(b => { b.className = b.dataset.rubro === newRubro ? 'rubro-tab admin-glass-pill is-active px-2.5 py-1.5 rounded-xl font-bold flex items-center gap-1.5' : 'rubro-tab admin-glass-pill px-2.5 py-1.5 rounded-xl font-semibold flex items-center gap-1.5'; });
    syncRubroData(); renderActiveView();
  }
  function switchTab(newTab) { state.activeTab = newTab; document.querySelectorAll('.nav-tab').forEach(b => { b.className = b.dataset.tab === newTab ? 'nav-tab admin-nav-item tucu-sidebar-item is-active' : 'nav-tab admin-nav-item tucu-sidebar-item'; }); document.getElementById('admin-sidebar')?.classList.remove('is-open'); document.getElementById('sidebar-backdrop')?.classList.add('hidden'); window.AdminL3Telemetry?.renderAutoConfirmBadge?.(); renderActiveView(); }
  function executeCronSweep() {
    playDingSound(); state.telemetry.lastSweep = 'Recién ejecutado'; state.telemetry.inspected += 3; state.telemetry.confirmed += 2; state.telemetry.released += 1;
    state.telemetry.logs.unshift({ time: new Date().toLocaleTimeString(), inspected: 3, confirmed: 2, released: 1, hash: '#REV-' + Math.random().toString(36).substring(2, 7).toUpperCase() });
    setStorage('tucu_l3_telemetry', state.telemetry); showToast('Revisión automática (2 hs antes) completada con éxito', 'telemetry'); renderActiveView();
  }

  async function init() {
    initTheme();
    window.AdminDemoGuard?.ensureDemoSeedsFresh?.();
    const presets = window.AdminDemoCatalog?.L3_PRESETS || DEFAULT_PRESETS;
    state.presets = presets;
    const qParams = new URLSearchParams(window.location.search);
    const qRubro = qParams.get('rubro') || localStorage.getItem('tucu_l3_rubro') || 'barberia', qDate = qParams.get('date');
    const mappedRubro = RUBRO_ALIASES[String(qRubro).toLowerCase()] || qRubro;
    if (mappedRubro && presets[mappedRubro]) state.rubro = mappedRubro;
    if (qDate && /^\d{4}-\d{2}-\d{2}$/.test(qDate)) state.selectedDate = qDate;
    document.querySelectorAll('.nav-tab').forEach(b => b.addEventListener('click', (e) => switchTab(e.currentTarget.dataset.tab)));
    window.AdminDemoGuard?.bindTurneroSync?.(() => renderTurneroSwitch());
    syncRubroData(); renderActiveView();
  }

  document.addEventListener('DOMContentLoaded', init);
  return { state, NORM_RUBRO, normStr, svg, switchRubro, switchTab, syncRubroData, isTurneroActive, renderTurneroSwitch, toggleTurneroActive, resetDemoBookings, renderActiveView, toggleTheme, showToast, playDingSound, getStorage, setStorage, executeCronSweep };
})();
