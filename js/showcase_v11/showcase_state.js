// Archivo: js/showcase_v11/showcase_state.js
// Estado reactivo y catalogo canonico Warm Glass de Showroom V2 (5 rubros + Turnos / Gestion / Equipos < 135L)

export const RUBRO_ORDER = ['peluqueria', 'estetica', 'deportes', 'salud', 'servicios'];

export function normalizeShowroomRubro(raw) {
  const s = String(raw || '').toLowerCase().trim();
  if (s === 'estetica' || s === 'peluqueria_estetica' || s.includes('estet')) return 'estetica';
  if (s === 'deportes' || s === 'deportes_clubes' || s.includes('deport') || s.includes('club')) return 'deportes';
  if (s === 'salud' || s === 'salud_consultorio' || s.includes('salud') || s.includes('medic')) return 'salud';
  if (s === 'servicios' || s.includes('servic') || s.includes('consultor') || s.includes('estud')) return 'servicios';
  return 'peluqueria';
}

const mkRubro = (id, shortLabel, bizName, tagline, l3Key, accent, modeVerb) => ({
  id, shortLabel, bizName, tagline, l3Key, accent, modeVerb,
  poster: `/assets/showcase/${id}.webp`, video: `/assets/demo_covers/${id}_demo.mp4`, logo: `/assets/logos/demo_${id}.webp`
});

export const RUBROS = {
  peluqueria: mkRubro('peluqueria', 'Peluquería', 'Brava Barbería', 'Cortes y barba · Reservá tu silla en 20 segundos.', 'barberia', '#B45309', 'Reservar turno'),
  estetica: mkRubro('estetica', 'Estética', 'Siena Estética', 'Facial, uñas y spa · Elegí tu horario sin esperar.', 'peluqueria_estetica', '#8C6D46', 'Reservar turno'),
  deportes: mkRubro('deportes', 'Deportes', 'Norte Pádel Club', 'Canchas de blindex · Reservá tu cancha en 2 toques.', 'deportes_clubes', '#15803D', 'Reservar cancha'),
  salud: mkRubro('salud', 'Salud', 'Alba Centro Médico', 'Atención programada · Turnos con tu obra social.', 'salud_consultorio', '#0F766E', 'Reservar turno'),
  servicios: mkRubro('servicios', 'Servicios', 'Vértice Estudio', 'Asesoramiento integral · Agendá tu consulta hoy.', 'servicios', '#EA580C', 'Agendar consulta')
};

export const CLIENT_EXPERIENCE_BENEFITS = [
  'Portada con foto o video exclusivo de nuestra galería, o tus propias imágenes.',
  'Reserva en 2 pasos desde el navegador, lista para usar en el momento.',
  'Comprobante online con dirección, recordatorio en calendario y cambio de horario.',
  'Recordatorios automáticos por WhatsApp 24 hs y 2 hs antes de la cita.'
];

export const LEVELS = {
  l1: {
    id: 'l1', shortLabel: 'Turnos', badge: 'Plan Turnos', regularPrice: '$14.900 ARS / mes',
    badgeClass: 'bg-[#FFF7ED] text-[#9A3412] border-[#FDBA74]',
    summary: 'Ideal para profesionales y locales que ordenan su agenda online y señas directas.',
    ownerBenefits: [
      'Catálogo con duración libre, seña configurable por servicio e historial de precios.',
      'Agenda en tiempo real para acreditar señas, cargar citas manuales o pausar la web.',
      'Horarios partidos Mañana / Tarde y feriados nacionales automáticos cada año.'
    ],
    mobileMeta: {
      title: 'Admin · Turnos', badge: 'Agenda y Señas',
      kpis: [['Turnos hoy', '5'], ['Señas cobradas', '$18.000'], ['Asistencia', '92%']],
      chips: ['Pausar agenda web', 'Feriados automáticos', 'Carga manual'],
      rows: [['15:00 hs', 'Martín Gómez', 'Confirmado'], ['16:30 hs', 'Sofía Núñez', 'Pendiente de seña']]
    }
  },
  l2: {
    id: 'l2', shortLabel: 'Gestión', badge: 'Plan Gestión', regularPrice: '$24.900 ARS / mes',
    badgeClass: 'bg-amber-50 text-amber-900 border-amber-200',
    summary: 'Pensado para comercios con alto volumen diario, cartera de clientes y control de ocupación.',
    ownerBenefits: [
      'Todo Plan Turnos + cartera de clientes con ficha completa, cumpleaños e importación celular.',
      'Control preventivo de teléfonos restringidos y archivo restaurable de clientes.',
      'Programación de vacaciones, cierres puntuales e indicadores de ocupación.'
    ],
    mobileMeta: {
      title: 'Admin · Gestión', badge: 'CRM y Ocupación',
      kpis: [['Confirmados', '12'], ['Señas cobradas', '$64.000'], ['Ocupación', '84%']],
      chips: ['Cartera desde celular', 'Control preventivo', 'Vacaciones y cierres'],
      rows: [['10:00 hs', 'Lucas Quiroga', 'Confirmado'], ['11:30 hs', 'Valentina Paz', 'Seña a validar']]
    }
  },
  l3: {
    id: 'l3', shortLabel: 'Equipos', badge: 'Plan Equipos', regularPrice: '$34.900 ARS / mes',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    summary: 'Diseñado para equipos, centros médicos, clubes deportivos y locales con múltiples espacios.',
    ownerBenefits: [
      'Todo Plan Gestión + agenda múltiple por integrante o espacio con horarios independientes.',
      'Categorías de servicios, gestión de espacios de atención e historial de facturación por cliente.',
      'Confirmación con liberación automática de turnos 2 hs antes de la cita.'
    ],
    mobileMeta: {
      title: 'Admin · Equipos', badge: 'Equipos y Espacios',
      kpis: [['Turnos en vista', '18'], ['Señas cobradas', '$112.000'], ['Confirmados', '16']],
      chips: ['Agendas por equipo', 'Salas y canchas', 'Confirmación 2 hs'],
      rows: [['10:00 hs', 'Especialista #1 · Box 1', 'Confirmado'], ['11:00 hs', 'Especialista #2 · Box 2', 'Pendiente de seña']]
    }
  }
};

export function buildClientDemoUrl(rubro, level = 'l1') {
  const norm = normalizeShowroomRubro(rubro), lvl = ['l1', 'l2', 'l3'].includes(level) ? level : 'l1';
  return `/turnero.html?rubro=${encodeURIComponent(norm)}&level=${encodeURIComponent(lvl)}&embed=1`;
}

export function buildAdminDemoUrl(rubro, level = 'l1') {
  const norm = normalizeShowroomRubro(rubro), rObj = RUBROS[norm] || RUBROS.peluqueria;
  const lvl = ['l1', 'l2', 'l3'].includes(level) ? level : 'l1';
  if (lvl === 'l3') return `/admin_l3.html?slug=demo-staff&embed=true&rubro=${encodeURIComponent(rObj.l3Key)}`;
  if (lvl === 'l2') return `/admin_l2.html?slug=demo-${encodeURIComponent(norm)}&embed=true&rubro=${encodeURIComponent(norm)}`;
  return `/admin_l1.html?slug=demo-${encodeURIComponent(norm)}&embed=true&rubro=${encodeURIComponent(norm)}`;
}

export function preloadShowcaseAssets() {
  if (typeof window === 'undefined') return;
  Object.values(RUBROS).forEach((r) => { const img = new Image(); img.src = r.poster; });
}

export const ShowcaseState = {
  currentRubro: 'peluqueria', currentLevel: 'l1', clientMultiStaff: false, viewMode: 'client', mobileModalOpen: false,
  listeners: [], rubros: RUBROS, levels: LEVELS,
  subscribe(fn) { if (typeof fn === 'function' && !this.listeners.includes(fn)) this.listeners.push(fn); },
  notify() { this.listeners.forEach(fn => fn(this)); },
  getCurrentRubro() { return RUBROS[normalizeShowroomRubro(this.currentRubro)] || RUBROS.peluqueria; },
  getCurrentLevel() { return LEVELS[this.currentLevel] || LEVELS.l1; },
  getClientDemoUrl() { return buildClientDemoUrl(this.currentRubro, this.clientMultiStaff ? 'l3' : 'l1'); },
  getAdminDemoUrl() { return buildAdminDemoUrl(this.currentRubro, this.currentLevel); },
  getDemoUrl(overrideMode) { return (overrideMode || this.viewMode) === 'admin' ? this.getAdminDemoUrl() : this.getClientDemoUrl(); },
  getActivateEmpezarUrl() { return `/empezar.html?plan=${encodeURIComponent(this.currentLevel)}&rubro=${encodeURIComponent(normalizeShowroomRubro(this.currentRubro))}`; },
  setRubro(raw) {
    this.currentRubro = normalizeShowroomRubro(raw);
    if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('tucured:rubro-selected', { detail: { rubro: this.currentRubro } }));
    this.notify();
  },
  setLevel(raw) {
    const s = String(raw || '').toLowerCase(), lvl = s === '2' || s === 'l2' ? 'l2' : (s === '3' || s === 'l3' ? 'l3' : 'l1');
    this.currentLevel = lvl;
    if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('tucured:level-selected', { detail: { level: lvl } }));
    this.notify();
  },
  setClientMultiStaff(val) { this.clientMultiStaff = Boolean(val); this.notify(); },
  setViewMode(mode) { this.viewMode = mode === 'admin' ? 'admin' : 'client'; this.notify(); },
  setMobileModal(isOpen) { this.mobileModalOpen = Boolean(isOpen); this.notify(); }
};
