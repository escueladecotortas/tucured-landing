// Archivo: public/js/admin_shared/admin_demo_seed.js
// Mini-Base Multi-Rubro Local-First (5 Rubros × L1/L2/L3) con KPIs vivos en Hoy y 0 colisiones (< 155L)

window.AdminDemoSeed = (function () {
  const cat = () => window.AdminDemoCatalog || { RUBROS_SEED: {}, L3_PRESETS: {} };
  const isoDay = (offset = 0) => {
    if (window.AdminShell?.localTodayStr) return window.AdminShell.localTodayStr(offset);
    const d = new Date(Date.now() + offset * 86400000);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };
  const eng = () => window.AdminBookingEngine;

  function resolveRubro(raw) {
    const s = String(raw || '').toLowerCase().trim().replace(/^demo-/, '');
    if (s.includes('deport') || s.includes('club')) return 'deportes';
    if (s.includes('estet') || s === 'peluqueria_estetica') return 'estetica';
    if (s.includes('salud') || s.includes('medic')) return 'salud';
    if (s.includes('servicio') || s.includes('estudio') || s.includes('consultor')) return 'servicios';
    if (s.includes('peluq') || s.includes('barber')) return 'peluqueria';
    return 'peluqueria';
  }

  function getRubroMeta(raw) {
    const seed = cat().RUBROS_SEED || {};
    return seed[resolveRubro(raw)] || seed.peluqueria;
  }

  function makeDep(price, cfg, paid) {
    const amount = eng() ? eng().calcDeposit(price, cfg) : Math.round(price * 0.5);
    return { price, depositAmount: amount, depositPaid: !!paid };
  }

  function getServicesSeed(raw, level = 'l1') {
    const meta = getRubroMeta(raw), c = eng() ? eng().getConfig(level) : null;
    return (meta?.services || []).map((s, idx) => ({
      id: `srv-${meta.id}-${idx + 1}`, order: idx + 1, name: s.name,
      priceNumeric: s.price, price: s.price, durationMinutes: s.dur, duration: s.dur,
      description: s.desc, category: s.category || 'General', resourceType: s.resourceType || 'Box', icon: s.icon || 'SR',
      depositAmount: eng() ? eng().calcDeposit(s.price, c, true) : Math.round(s.price * 0.5),
      isActive: true, active: true, requireDeposit: true, priceHistory: []
    }));
  }

  function getL1Seed(cfg, rawRubro) {
    const today = isoDay(0), tom = isoDay(1), yest = isoDay(-1);
    const meta = getRubroMeta(rawRubro || localStorage.getItem('tucu_l1_rubro') || 'peluqueria');
    const srvs = meta.services, p = meta.prefix || 'GEN', cts = window.AdminDemoContacts?.getContactsSeed?.(meta.id) || [];
    const nm = (i, fb) => cts[i]?.name || fb, ph = (i, fb) => cts[i]?.phone?.replace(/^\+549/, '381') || fb;
    return [
      { id: `b_${p}_1`, token: `#TK-${p}-01`, rubroId: meta.id, bizName: meta.bizName, address: meta.address, clientName: nm(0, 'Martín Gómez'), clientPhone: ph(0, '3815112233'), service: srvs[1].name, ...makeDep(srvs[1].price, cfg, true), paymentMethod: 'Mercado Pago', paidAt: new Date().toISOString(), day: 'Hoy', time: '15:00', status: 'confirmado', dateStr: today, prevStatus: null },
      { id: `b_${p}_2`, token: `#TK-${p}-02`, rubroId: meta.id, bizName: meta.bizName, address: meta.address, clientName: nm(1, 'Sofía Núñez'), clientPhone: ph(1, '3814998877'), service: srvs[0].name, ...makeDep(srvs[0].price, cfg, false), paymentMethod: null, paidAt: null, day: 'Hoy', time: '16:30', status: 'pendiente', dateStr: today, prevStatus: null },
      { id: `b_${p}_3`, token: `#TK-${p}-03`, rubroId: meta.id, bizName: meta.bizName, address: meta.address, clientName: nm(2, 'Lucía Fernández'), clientPhone: ph(2, '3816223344'), service: srvs[2].name, ...makeDep(srvs[2].price, cfg, true), paymentMethod: 'Transferencia / Alias', paidAt: new Date().toISOString(), day: 'Hoy', time: '11:30', status: 'finalizado', dateStr: today, prevStatus: 'confirmado' },
      { id: `b_${p}_4`, token: `#TK-${p}-04`, rubroId: meta.id, bizName: meta.bizName, address: meta.address, clientName: nm(3, 'Tomás Herrera'), clientPhone: ph(3, '3815889901'), service: srvs[0].name, ...makeDep(srvs[0].price, cfg, true), paymentMethod: 'Transferencia / Alias', paidAt: new Date().toISOString(), day: 'Hoy', time: '17:30', status: 'confirmado', dateStr: today, prevStatus: null },
      { id: `b_${p}_5`, token: `#TK-${p}-05`, rubroId: meta.id, bizName: meta.bizName, address: meta.address, clientName: 'Valentín Castro', clientPhone: '3814661122', service: srvs[1].name, ...makeDep(srvs[1].price, cfg, true), paymentMethod: 'Efectivo', paidAt: new Date().toISOString(), day: 'Hoy', time: '18:30', status: 'confirmado', dateStr: today, prevStatus: null },
      { id: `b_${p}_6`, token: `#TK-${p}-06`, rubroId: meta.id, bizName: meta.bizName, address: meta.address, clientName: 'Javier Soto', clientPhone: '3813445566', service: srvs[2].name, ...makeDep(srvs[2].price, cfg, false), paymentMethod: null, paidAt: null, day: 'Hoy', time: '19:30', status: 'cancelado', dateStr: today, prevStatus: 'pendiente' },
      { id: `b_${p}_7`, token: `#TK-${p}-07`, rubroId: meta.id, bizName: meta.bizName, address: meta.address, clientName: 'Facundo Ruiz', clientPhone: '3815778899', service: srvs[1].name, ...makeDep(srvs[1].price, cfg, true), paymentMethod: 'Efectivo', paidAt: new Date().toISOString(), day: 'Hoy', time: '10:00', status: 'ausente', dateStr: today, prevStatus: 'confirmado' },
      { id: `b_${p}_8`, token: `#TK-${p}-08`, rubroId: meta.id, bizName: meta.bizName, address: meta.address, clientName: 'Camila Pereyra', clientPhone: '3815229900', service: srvs[0].name, ...makeDep(srvs[0].price, cfg, false), paymentMethod: null, paidAt: null, day: 'Mañana', time: '17:00', status: 'pendiente', dateStr: tom, prevStatus: null },
      { id: `b_${p}_9`, token: `#TK-${p}-09`, rubroId: meta.id, bizName: meta.bizName, address: meta.address, clientName: 'Mateo Vera', clientPhone: '3815443322', service: srvs[0].name, ...makeDep(srvs[0].price, cfg, true), paymentMethod: 'Efectivo', paidAt: new Date().toISOString(), day: 'Ayer', time: '18:00', status: 'finalizado', dateStr: yest, prevStatus: 'confirmado' }
    ];
  }

  function getL2Seed(cfg, rawRubro) {
    const today = isoDay(0), tom = isoDay(1);
    const meta = getRubroMeta(rawRubro || localStorage.getItem('tucu_l2_rubro') || 'estetica');
    const srvs = meta.services, p = meta.prefix || 'GEN', cts = window.AdminDemoContacts?.getContactsSeed?.(meta.id) || [];
    const nm = (i, fb) => cts[i]?.name || fb, ph = (i, fb) => cts[i]?.phone?.replace(/^\+/, '') || fb;
    return [
      { id: `TK-${p}-01`, rubroId: meta.id, bizName: meta.bizName, address: meta.address, client: nm(0, 'Martín Gómez'), phone: ph(0, '5493815559988'), date: today, time: '10:00', pax: '1', service: srvs[0].name, ...makeDep(srvs[0].price, cfg, true), paymentMethod: 'Transferencia / Alias', paidAt: new Date().toISOString(), status: 'CONFIRMED', prevStatus: null, createdAt: new Date().toISOString() },
      { id: `TK-${p}-02`, rubroId: meta.id, bizName: meta.bizName, address: meta.address, client: nm(1, 'Sofía Navarro'), phone: ph(1, '5493814442211'), date: today, time: '11:30', pax: '1', service: srvs[1].name, ...makeDep(srvs[1].price, cfg, false), paymentMethod: null, paidAt: null, status: 'PENDING_DEPOSIT', prevStatus: null, createdAt: new Date().toISOString() },
      { id: `TK-${p}-03`, rubroId: meta.id, bizName: meta.bizName, address: meta.address, client: nm(2, 'Lucía Fernández'), phone: ph(2, '5493816663344'), date: today, time: '15:00', pax: '1', service: srvs[2].name, ...makeDep(srvs[2].price, cfg, true), paymentMethod: 'Mercado Pago', paidAt: new Date().toISOString(), status: 'COMPLETED', prevStatus: 'CONFIRMED', createdAt: new Date().toISOString() },
      { id: `TK-${p}-04`, rubroId: meta.id, bizName: meta.bizName, address: meta.address, client: nm(3, 'Antonella Paz'), phone: ph(3, '5493815991122'), date: today, time: '16:00', pax: '1', service: srvs[1].name, ...makeDep(srvs[1].price, cfg, true), paymentMethod: 'Mercado Pago', paidAt: new Date().toISOString(), status: 'CONFIRMED', prevStatus: null, createdAt: new Date().toISOString() },
      { id: `TK-${p}-05`, rubroId: meta.id, bizName: meta.bizName, address: meta.address, client: 'Santiago López', phone: '5493815337788', date: today, time: '17:30', pax: '1', service: srvs[2].name, ...makeDep(srvs[2].price, cfg, true), paymentMethod: 'Transferencia / Alias', paidAt: new Date().toISOString(), status: 'CONFIRMED', prevStatus: null, createdAt: new Date().toISOString() },
      { id: `TK-${p}-06`, rubroId: meta.id, bizName: meta.bizName, address: meta.address, client: 'Paula Ríos', phone: '5493814772255', date: today, time: '19:00', pax: '1', service: srvs[0].name, ...makeDep(srvs[0].price, cfg, true), paymentMethod: 'Efectivo', paidAt: new Date().toISOString(), status: 'CONFIRMED', prevStatus: null, createdAt: new Date().toISOString() },
      { id: `TK-${p}-07`, rubroId: meta.id, bizName: meta.bizName, address: meta.address, client: 'Leandro Arturi', phone: '5493815774411', date: today, time: '12:30', pax: '1', service: srvs[1].name, ...makeDep(srvs[1].price, cfg, true), paymentMethod: 'Efectivo', paidAt: new Date().toISOString(), status: 'NO_SHOW', prevStatus: 'CONFIRMED', createdAt: new Date().toISOString() },
      { id: `TK-${p}-08`, rubroId: meta.id, bizName: meta.bizName, address: meta.address, client: 'Gastón Ibarra', phone: '5493815123456', date: today, time: '20:00', pax: '1', service: srvs[0].name, ...makeDep(srvs[0].price, cfg, false), paymentMethod: null, paidAt: null, status: 'CANCELLED', prevStatus: 'PENDING_DEPOSIT', createdAt: new Date().toISOString() },
      { id: `TK-${p}-09`, rubroId: meta.id, bizName: meta.bizName, address: meta.address, client: 'Valentín Paz', phone: '5493814889922', date: tom, time: '10:30', pax: '1', service: srvs[0].name, ...makeDep(srvs[0].price, cfg, false), paymentMethod: null, paidAt: null, status: 'PENDING_DEPOSIT', prevStatus: null, createdAt: new Date().toISOString() }
    ];
  }

  function getL3Seed(cfg, rawRubro) {
    const today = isoDay(0), tom = isoDay(1), meta = getRubroMeta(rawRubro || 'peluqueria');
    const preset = cat().L3_PRESETS?.[meta.l3] || {}, staff = preset.staff || [], res = preset.resources || [], srvs = preset.services || meta.services || [];
    const p = meta.prefix || 'GEN', cts = window.AdminDemoContacts?.getContactsSeed?.(meta.id) || [];
    const st = (i) => staff[i % Math.max(1, staff.length)] || { id: 'st-1', name: 'Profesional Titular' };
    const rs = (i) => res[i % Math.max(1, res.length)] || { id: 'res-1', name: 'Espacio Principal' };
    const sv = (i) => srvs[i % Math.max(1, srvs.length)] || meta.services[0];
    const rows = [
      { code: '01', stIdx: 0, rsIdx: 0, svIdx: 0, time: '10:00', date: today, status: 'CONFIRMED', prev: null, paid: true, method: 'Mercado Pago', client: cts[0]?.name || 'Martín Gómez', phone: cts[0]?.phone?.replace(/^\+/, '') || '3815112233' },
      { code: '02', stIdx: 1, rsIdx: 1, svIdx: 1, time: '11:30', date: today, status: 'PENDING_DEPOSIT', prev: null, paid: false, method: null, client: cts[1]?.name || 'Sofía Navarro', phone: cts[1]?.phone?.replace(/^\+/, '') || '3814998877' },
      { code: '03', stIdx: 2, rsIdx: 2, svIdx: 2, time: '12:30', date: today, status: 'COMPLETED', prev: 'CONFIRMED', paid: true, method: 'Transferencia / Alias', client: cts[2]?.name || 'Gastón Ibarra', phone: cts[2]?.phone?.replace(/^\+/, '') || '3815559012' },
      { code: '04', stIdx: 0, rsIdx: 0, svIdx: 1, time: '15:00', date: today, status: 'CONFIRMED', prev: null, paid: true, method: 'Transferencia / Alias', client: cts[3]?.name || 'Tomás Herrera', phone: cts[3]?.phone?.replace(/^\+/, '') || '3815889901' },
      { code: '05', stIdx: 1, rsIdx: 1, svIdx: 0, time: '16:30', date: today, status: 'CONFIRMED', prev: null, paid: true, method: 'Efectivo', client: 'Camila Pereyra', phone: '3815229900' },
      { code: '06', stIdx: 2, rsIdx: 2, svIdx: 2, time: '17:30', date: today, status: 'NO_SHOW', prev: 'CONFIRMED', paid: true, method: 'Efectivo', client: 'Lucía Fernández', phone: '3815553311' },
      { code: '07', stIdx: 0, rsIdx: 1, svIdx: 0, time: '19:00', date: today, status: 'CANCELLED', prev: 'PENDING_DEPOSIT', paid: false, method: null, client: 'Santiago López', phone: '3815557700' },
      { code: '08', stIdx: 2, rsIdx: 0, svIdx: 2, time: '10:30', date: tom, status: 'PENDING_DEPOSIT', prev: null, paid: false, method: null, client: 'Esteban Morales', phone: '3815557744' }
    ];
    return rows.map((x) => {
      const s = st(x.stIdx), r = rs(x.rsIdx), srv = sv(x.svIdx);
      return {
        id: `TK-${p}-${x.code}`, rubroId: meta.l3, bizName: meta.bizName, address: meta.address,
        staffId: s.id, staffName: s.name, resourceId: r.id, resourceName: r.name,
        serviceId: srv.id || `srv-${(x.svIdx % 3) + 1}`, serviceName: srv.name, duration: srv.duration || srv.dur || 30,
        ...makeDep(srv.price, cfg, x.paid), paymentMethod: x.method, paidAt: x.paid ? new Date().toISOString() : null,
        date: x.date, time: x.time, client: x.client, phone: x.phone, status: x.status, prevStatus: x.prev
      };
    });
  }

  function resetLevel(level, slug = 'demo-peluqueria', rawRubro = '') {
    const cfg = eng() ? eng().getConfig(level) : { requireDeposit: true, depositType: 'percentage', depositValue: 50 };
    const r = resolveRubro(rawRubro || slug), meta = getRubroMeta(r);
    if (level === 'l1') {
      const seed = getL1Seed(cfg, r);
      localStorage.setItem(`tucu_l1_bookings_${slug}`, JSON.stringify(seed));
      localStorage.setItem(`tucu_l1_bookings_${r}`, JSON.stringify(seed));
      return seed;
    }
    if (level === 'l2') {
      const seed = getL2Seed(cfg, r);
      localStorage.setItem(`tucu_l2_bookings_${r}`, JSON.stringify(seed));
      localStorage.setItem('tucu_l2_bookings', JSON.stringify(seed));
      return seed;
    }
    const seed = getL3Seed(cfg, r);
    localStorage.setItem(`tucu_l3_bookings_${meta.l3}`, JSON.stringify(seed));
    try {
      const prev = JSON.parse(localStorage.getItem('tucu_l3_bookings') || '[]');
      const others = Array.isArray(prev) ? prev.filter(b => b && b.rubroId && b.rubroId !== meta.l3) : [];
      localStorage.setItem('tucu_l3_bookings', JSON.stringify([...others, ...seed]));
    } catch (_) {
      localStorage.setItem('tucu_l3_bookings', JSON.stringify(seed));
    }
    return seed;
  }

  return { get RUBROS_SEED() { return cat().RUBROS_SEED || {}; }, isoDay, resolveRubro, getRubroMeta, getServicesSeed, getL1Seed, getL2Seed, getL3Seed, resetLevel };
})();
