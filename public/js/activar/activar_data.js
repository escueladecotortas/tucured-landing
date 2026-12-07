// Archivo: public/js/activar/activar_data.js
// Constantes Canónicas, aislamiento por slug, merge no-destructivo e hidratación fiel (< 180L)

window.TucuActivarData = (function () {
  const TUCU_RED_PHONE = '5493814132154';
  const DEFAULT_ENGINE = 'https://engine.tucured.com.ar';
  const isLocalHost = () => typeof window !== 'undefined' && ['localhost', '127.0.0.1', ''].includes(window.location.hostname);
  const resolveEngine = () => (window.TUCU_ENGINE_URL ? String(window.TUCU_ENGINE_URL).replace(/\/$/, '') : (isLocalHost() ? 'http://127.0.0.1:5006' : DEFAULT_ENGINE));

  const RUBROS = [
    { id: 'peluqueria', label: 'Peluquería y Barbería' },
    { id: 'estetica', label: 'Estética y Spa' },
    { id: 'deportes', label: 'Deportes y Canchas' },
    { id: 'salud', label: 'Salud y Consultorios' },
    { id: 'servicios', label: 'Servicios Profesionales' }
  ];

  const RUBRO_SPACE_CONFIG = {
    peluqueria: { singular: 'Sillón / Puesto', plural: 'Sillones / Puestos', placeholder: 'Ej: Sillón 1, Sillón 2' },
    estetica: { singular: 'Gabinete / Box', plural: 'Gabinetes / Boxes', placeholder: 'Ej: Gabinete 1, Box Facial' },
    salud: { singular: 'Consultorio', plural: 'Consultorios', placeholder: 'Ej: Consultorio 1, Consultorio 2' },
    deportes: { singular: 'Cancha / Espacio', plural: 'Canchas / Espacios', placeholder: 'Ej: Cancha 1, Cancha 2' },
    servicios: { singular: 'Puesto / Sala', plural: 'Puestos / Salas', placeholder: 'Ej: Sala 1, Oficina 2' }
  };

  const LOCALIDADES = [
    'San Miguel de Tucumán', 'Aguilares', 'Alderetes', 'Banda del Río Salí', 'Concepción',
    'El Manantial', 'Famaillá', 'Las Talitas', 'Lules', 'Monteros',
    'San Pablo', 'Simoca', 'Tafí del Valle', 'Tafí Viejo', 'Yerba Buena'
  ];

  const PAYMENT_METHODS = ['Efectivo', 'Transferencia', 'Mercado Pago', 'Tarjeta'];
  const LEVELS = [{ id: 'l1', label: 'Plan Turnos' }, { id: 'l2', label: 'Plan Gestión' }, { id: 'l3', label: 'Plan Equipos' }];

  function normalizeRubro(raw) {
    const s = String(raw || '').toLowerCase().trim();
    if (s.includes('peluq') || s.includes('barber')) return 'peluqueria';
    if (s.includes('estet')) return 'estetica';
    if (s.includes('deport') || s.includes('club')) return 'deportes';
    if (s.includes('salud') || s.includes('medic')) return 'salud';
    if (s.includes('servic') || s.includes('estud')) return 'servicios';
    return 'peluqueria';
  }

  function normalizeLevel(raw) {
    const s = String(raw || '').toLowerCase().trim();
    if (s === '1' || s === 'l1' || s.includes('esencial') || s.includes('turno')) return 'l1';
    if (s === '3' || s === 'l3' || s.includes('equipo')) return 'l3';
    return 'l2';
  }

  function formatE164Ar(raw) {
    let d = String(raw || '').replace(/\D/g, '');
    if (d.startsWith('549')) d = d.slice(3); else if (d.startsWith('54')) d = d.slice(2);
    if (d.startsWith('0')) d = d.slice(1);
    if (d.length > 10) {
      if (d.slice(3, 5) === '15') d = d.slice(0, 3) + d.slice(5);
      else if (d.slice(2, 4) === '15') d = d.slice(0, 2) + d.slice(4);
    }
    const digits10 = d.slice(0, 10);
    return { digits10, e164: digits10.length === 10 ? `+549${digits10}` : '' };
  }

  const readJsonStorage = (key) => { try { return JSON.parse(localStorage.getItem(key) || 'null') || {}; } catch { return {}; } };

  function mergeClean(base = {}, over = {}) {
    if (!over || typeof over !== 'object') return { ...base };
    const out = { ...base };
    for (const [k, v] of Object.entries(over)) {
      if (v === null || v === undefined) continue;
      if (typeof v === 'string' && !v.trim()) continue;
      if (Array.isArray(v)) {
        const allowEmpty = (k === 'services' || k === 'servicios') && Boolean(over.sendServicesByWa);
        if (!v.length && !allowEmpty && Array.isArray(out[k]) && out[k].length) continue;
        out[k] = v;
        continue;
      }
      if (k === 'schedule' && typeof v === 'object') { out.schedule = mergeClean(out.schedule || {}, v); continue; }
      out[k] = v;
    }
    return out;
  }

  async function fetchRemoteActivation(slug) {
    const clean = String(slug || '').trim().toLowerCase().replace(/[^a-z0-9-]/g, '');
    if (!clean) return null;
    const ctrl = new AbortController(), timer = setTimeout(() => ctrl.abort(), 5000);
    try {
      const res = await fetch(`${resolveEngine()}/api/portal/activations/${encodeURIComponent(clean)}`, { signal: ctrl.signal });
      if (!res.ok) return null;
      const body = await res.json().catch(() => null);
      return body?.data || body?.activation || (body?.slug || body?.comercio ? body : null);
    } catch { return null; } finally { clearTimeout(timer); }
  }

  function normalizeServices(raw) {
    if (!Array.isArray(raw) || !raw.length) return [];
    return raw.filter((s) => s && (s.name || s.nombre || s.noPrice)).map((s) => {
      const noPrice = Boolean(s.noPrice), noTime = Boolean(s.noTime);
      return {
        name: String(s.name || s.nombre || '').trim(),
        price: noPrice ? 0 : Math.max(0, Number(s.price ?? s.precio ?? 0) || 0),
        duration: noTime ? 0 : Math.max(0, Number(s.duration ?? s.duracion ?? 30) || 30),
        noPrice, noTime, sena: s.sena !== false && s.requireDeposit !== false
      };
    });
  }

  function resolvePrefillData(search = (typeof window !== 'undefined' ? window.location.search : ''), remote = null) {
    const p = new URLSearchParams(search || ''), urlSlug = (p.get('s') || p.get('slug') || '').trim().toLowerCase();
    const rawWiz = readJsonStorage('local_db_wizard'), wizSlug = String(rawWiz.slug || '').trim().toLowerCase();
    const useWiz = !urlSlug || (wizSlug && wizSlug === urlSlug);
    const wiz = useWiz ? rawWiz : {}, mediaCache = useWiz ? readJsonStorage('tucu_empezar_media_v1') : {};
    const w = mergeClean(wiz, remote || {});
    const pick = (keys, fb) => { for (const k of keys) { const v = (p.get(k) || '').trim(); if (v) return v; } return String(fb || '').trim(); };
    const sch = w.schedule && typeof w.schedule === 'object' ? w.schedule : {};
    const locRaw = pick(['localidad', 'ciudad'], w.localidad || w.ciudad || 'San Miguel de Tucumán');
    const logoBg = w.logoBg || w.logo_bg || mediaCache?.logo?.logoBg || '#FFFFFF';
    const plan = normalizeLevel(pick(['plan', 'level'], w.plan || w.level || 'l2'));
    const sendServicesByWa = Boolean(w.sendServicesByWa || w.asistenciaCarga === 'whatsapp_email' || w.asistencia_carga === 'whatsapp_email');
    const srvRaw = sendServicesByWa ? [] : ((Array.isArray(w.services) && w.services.length) ? w.services : (Array.isArray(w.servicios) ? w.servicios : []));
    const staff = Array.isArray(w.staff) && w.staff.length ? w.staff : [{ name: '', spec: '', sched: 'Horario general del local' }];
    const resources = Array.isArray(w.resources) ? w.resources : [];
    const pms = Array.isArray(w.paymentMethods) && w.paymentMethods.length ? w.paymentMethods : [...PAYMENT_METHODS];
    const comercio = pick(['comercio'], w.comercio || w.nombre || '');
    const nombreTit = w.titularNombre || w.nombreTitular || w.titular_nombre || (w.nombre && w.nombre !== comercio ? w.nombre : '');
    const whatsapp = formatE164Ar(pick(['whatsapp', 'telefono'], w.whatsapp || '')).digits10;

    return {
      slug: pick(['s', 'slug'], w.slug || ''), comercio,
      nombreTitular: pick(['nombre', 'titular_nombre'], nombreTit),
      apellidoTitular: pick(['apellido', 'titular_apellido'], w.titularApellido || w.apellidoTitular || w.titular_apellido || w.apellido || ''),
      email: pick(['email'], w.email || ''), adminPin: String(w.adminPin || w.admin_pin || '').replace(/\D/g, '').slice(0, 4),
      rubro: normalizeRubro(pick(['rubro'], w.rubro || 'peluqueria')),
      plan, planLabel: LEVELS.find((l) => l.id === plan)?.label || 'Plan Gestión',
      localidad: LOCALIDADES.includes(locRaw) ? locRaw : 'San Miguel de Tucumán',
      direccion: pick(['direccion'], w.direccion || ''),
      direccionReferencia: w.direccionRef || w.pisoDepto || w.piso_depto || w.direccion_referencia || '',
      direccionLat: w.direccionLat || w.direccion_lat || '', direccionLng: w.direccionLng || w.direccion_lng || '',
      instagram: pick(['instagram'], w.instagram || ''), whatsapp, inheritedWhatsapp: whatsapp,
      logoUrl: mediaCache?.logo?.dataUrl || w.logoUrl || '', logoBg, logoSolid: Boolean(mediaCache?.logo?.logoSolid || logoBg.toUpperCase() !== '#FFFFFF'),
      coverId: w.coverId || w.cover_id || '', coverStyle: w.coverStyle || w.cover_style || 'fullbleed',
      schedule: {
        mode: sch.mode || w.horarioModalidad || (w.horario === 'cortado' ? 'partido' : 'corrido'),
        days: sch.days || w.horarioDias || w.horario_dias || 'Lunes a sábado',
        open1: sch.open1 || w.open1 || '09:00', close1: sch.close1 || w.close1 || '20:00',
        open2: sch.open2 || w.open2 || '17:00', close2: sch.close2 || w.close2 || '21:00',
        satEnabled: Boolean(sch.satEnabled || (sch.days || w.horarioDias) === 'lun_vie_sab_diff'),
        satOpen: sch.satOpen || w.satOpen || w.sat_open || '09:00', satClose: sch.satClose || w.satClose || w.sat_close || '13:00',
        intervalo: String(sch.intervalo || w.intervalo || '30'), summary: sch.summary || w.horarioResumen || w.horario_resumen || ''
      },
      sendServicesByWa, servicios: normalizeServices(srvRaw),
      senaMode: w.senaMode || 'porcentaje', senaVal: String(w.senaVal ?? '50'), alias: w.alias || '', cbu: w.cbu || '',
      paymentMethods: pms, waRemindersMode: w.waRemindersMode === 'manual' ? 'manual' : 'central',
      paymentStatus: String(w.paymentStatus || w.payment_status || '').trim(),
      staff, resources, hasInherited: Boolean(comercio || w.slug || remote || w.fromEmpezar)
    };
  }

  function buildWhatsAppConfirmUrl(payload = {}) {
    const rubroLbl = RUBROS.find((r) => r.id === payload.rubro)?.label || payload.rubro || 'Comercio';
    const levelLbl = LEVELS.find((l) => l.id === payload.plan)?.label || payload.plan || 'Plan Gestión';
    const titular = `${payload.nombre_titular || ''} ${payload.apellido_titular || ''}`.trim() || 'Propietario';
    const msg = [
      `¡Hola Tucu Red! Completé la configuración de *${payload.comercio || 'mi comercio'}*.`,
      payload.slug ? `• Link: https://${payload.slug}.tucured.com.ar` : '',
      `• Titular: ${titular} · Rubro: ${rubroLbl} · Plan: ${levelLbl}`,
      `• Recordatorios: ${payload.waRemindersMode === 'manual' ? 'Solo aviso manual desde el panel' : 'Avisos automáticos vía central Tucu Red'}`,
      `• WhatsApp del local: ${payload.whatsapp_local}`
    ].filter(Boolean).join('\n');
    return `https://wa.me/${TUCU_RED_PHONE}?text=${encodeURIComponent(msg)}`;
  }

  function buildSupportWhatsAppUrl(st = {}) {
    const slugTxt = st.slug ? ` (${st.slug}.tucured.com.ar)` : '';
    const msg = `Hola Tucu Red, tengo una consulta sobre la activación de ${st.comercio || 'mi negocio'}${slugTxt}.`;
    return `https://wa.me/${TUCU_RED_PHONE}?text=${encodeURIComponent(msg)}`;
  }

  return {
    TUCU_RED_PHONE, RUBROS, RUBRO_SPACE_CONFIG, LOCALIDADES, PAYMENT_METHODS, LEVELS,
    resolveEngine, normalizeRubro, normalizeLevel, formatE164Ar, fetchRemoteActivation, resolvePrefillData,
    buildWhatsAppConfirmUrl, buildSupportWhatsAppUrl
  };
})();
