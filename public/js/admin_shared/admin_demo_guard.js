// Archivo: public/js/admin_shared/admin_demo_guard.js
// Guardia Modo Demo (embed=1|true): bloqueo de campos, frescura diaria de seeds y sync de Pausa (< 165L)

window.AdminDemoGuard = (function () {
  const CHANNEL = 'tucured_turnero_sync';
  const SEED_FRESH_KEY = 'tucu_demo_seed_v3_date';
  const RUBROS = ['peluqueria', 'estetica', 'deportes', 'salud', 'servicios'];
  const L3_BY_NORM = {
    peluqueria: 'barberia',
    estetica: 'peluqueria_estetica',
    deportes: 'deportes_clubes',
    salud: 'salud_consultorio',
    servicios: 'servicios'
  };
  let activeAc = null;

  function isDemoEmbed() {
    if (typeof window === 'undefined') return false;
    const e = new URLSearchParams(window.location.search).get('embed');
    return e === 'true' || e === '1';
  }

  function resolveNormRubro(raw) {
    const s = String(raw || '').toLowerCase().trim().replace(/^demo-/, '');
    if (s === 'barberia' || s === 'peluqueria' || s.includes('barber') || (s.includes('peluq') && !s.includes('estet'))) return 'peluqueria';
    if (s === 'peluqueria_estetica' || s.includes('estet')) return 'estetica';
    if (s === 'deportes_clubes' || s.includes('deport') || s.includes('club')) return 'deportes';
    if (s === 'salud_consultorio' || s.includes('salud') || s.includes('medic')) return 'salud';
    if (s.includes('servic') || s.includes('estudio') || s.includes('consultor')) return 'servicios';
    return 'peluqueria';
  }

  function lockSensitiveFields(inputIds = [], noteContainerIds = []) {
    if (!isDemoEmbed() || typeof document === 'undefined') return false;
    inputIds.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.disabled = true;
      el.readOnly = true;
      el.setAttribute('data-demo-locked', '1');
      el.title = 'Editable en tu app real';
      el.classList.add('opacity-70', 'cursor-not-allowed', 'bg-stone-100/80', 'dark:bg-stone-900/70');
    });
    noteContainerIds.forEach((cid) => {
      const box = document.getElementById(cid);
      if (!box || box.querySelector('[data-demo-lock-note]')) return;
      const badge = document.createElement('span');
      badge.setAttribute('data-demo-lock-note', '1');
      badge.className = 'inline-flex items-center gap-1 mt-1.5 px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800/60';
      badge.textContent = 'Editable en tu app real';
      box.appendChild(badge);
    });
    return true;
  }

  function isTurneroOpen(level = 'l1', rawRubro = 'peluqueria') {
    const nr = resolveNormRubro(rawRubro), rL3 = L3_BY_NORM[nr] || nr;
    try {
      const sharedR = localStorage.getItem(`tucu_turnero_open_${nr}`);
      if (sharedR !== null) return sharedR !== 'false';
      const lvl = String(level || '').toLowerCase();
      if (lvl === 'l2') {
        const v2 = localStorage.getItem(`tucu_l2_turnero_active_${nr}`);
        if (v2 !== null) return v2 !== 'false';
      } else if (lvl === 'l3') {
        const v3 = localStorage.getItem(`tucu_l3_turnero_active_${rL3}`) ?? localStorage.getItem(`tucu_l3_turnero_active_${nr}`);
        if (v3 !== null) return v3 !== 'false';
      } else if (lvl === 'l1') {
        const v1 = localStorage.getItem('tucu_l1_is_active');
        if (v1 !== null) return v1 !== 'false';
      }
      return localStorage.getItem('tucu_turnero_open') !== 'false';
    } catch (_) {
      return true;
    }
  }

  function setTurneroOpen(rawRubro = 'peluqueria', isOpen = true) {
    const nr = resolveNormRubro(rawRubro), rL3 = L3_BY_NORM[nr] || nr, val = isOpen ? 'true' : 'false';
    try {
      localStorage.setItem('tucu_turnero_open', val);
      localStorage.setItem(`tucu_turnero_open_${nr}`, val);
      localStorage.setItem('tucu_l1_is_active', val);
      localStorage.setItem('tucu_l2_is_active', val);
      localStorage.setItem(`tucu_l2_turnero_active_${nr}`, val);
      localStorage.setItem(`tucu_l3_turnero_active_${rL3}`, val);
      localStorage.setItem(`tucu_l3_turnero_active_${nr}`, val);
    } catch (_) {}
    const payload = { type: 'tucured:turnero-open', rubro: nr, isOpen: Boolean(isOpen) };
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        const ch = new BroadcastChannel(CHANNEL);
        ch.postMessage(payload);
        ch.close();
      }
    } catch (_) {}
    try {
      if (typeof window !== 'undefined' && window.parent && window.parent !== window) {
        window.parent.postMessage(payload, window.location.origin);
      }
    } catch (_) {}
    return Boolean(isOpen);
  }

  function bindTurneroSync(onChange) {
    if (typeof window === 'undefined' || typeof onChange !== 'function') return () => {};
    if (activeAc) activeAc.abort();
    const ac = new AbortController();
    activeAc = ac;
    window.addEventListener('storage', (e) => {
      if (!e.key || e.key.includes('turnero') || e.key.includes('is_active')) onChange();
    }, { signal: ac.signal });
    window.addEventListener('message', (e) => {
      if (e.origin === window.location.origin && e.data?.type === 'tucured:turnero-open') onChange();
    }, { signal: ac.signal });
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        const ch = new BroadcastChannel(CHANNEL);
        ch.onmessage = () => onChange();
        ac.signal.addEventListener('abort', () => { try { ch.close(); } catch (_) {} });
      }
    } catch (_) {}
    return () => ac.abort();
  }

  function ensureDemoSeedsFresh() {
    if (!isDemoEmbed() || typeof localStorage === 'undefined' || !window.AdminDemoSeed) return false;
    const today = window.AdminShell?.localTodayStr?.() || (() => {
      const d = new Date();
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    })();
    try {
      if (localStorage.getItem(SEED_FRESH_KEY) === today) return false;
      const eng = window.AdminBookingEngine, seedMod = window.AdminDemoSeed;
      const cfg1 = eng?.getConfig?.('l1'), cfg2 = eng?.getConfig?.('l2'), cfg3 = eng?.getConfig?.('l3');
      const l2All = [], l3All = [];
      for (const r of RUBROS) {
        const s1 = seedMod.getL1Seed(cfg1, r);
        localStorage.setItem(`tucu_l1_bookings_${r}`, JSON.stringify(s1));
        localStorage.setItem(`tucu_l1_bookings_demo-${r}`, JSON.stringify(s1));
        const s2 = seedMod.getL2Seed(cfg2, r);
        localStorage.setItem(`tucu_l2_bookings_${r}`, JSON.stringify(s2));
        l2All.push(...s2);
        const rL3 = L3_BY_NORM[r] || r, s3 = seedMod.getL3Seed(cfg3, r);
        localStorage.setItem(`tucu_l3_bookings_${rL3}`, JSON.stringify(s3));
        l3All.push(...s3);
      }
      localStorage.setItem('tucu_l2_bookings', JSON.stringify(l2All));
      localStorage.setItem('tucu_l3_bookings', JSON.stringify(l3All));
      localStorage.setItem(SEED_FRESH_KEY, today);
      return true;
    } catch (_) {
      return false;
    }
  }

  return { isDemoEmbed, resolveNormRubro, lockSensitiveFields, isTurneroOpen, setTurneroOpen, bindTurneroSync, ensureDemoSeedsFresh };
})();
