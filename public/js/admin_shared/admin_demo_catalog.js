// Archivo: public/js/admin_shared/admin_demo_catalog.js
// Catálogo Completo Demo Multi-Rubro (5 Rubros × L1/L2/L3): alias, coords, categorías, staff y recursos (< 185L)

window.AdminDemoCatalog = (function () {
  const mkHours = (start = '09:00', end = '19:00', satEnd = '15:00', isSplit = false, open2 = '16:30', close2 = '20:30') => ({
    1: { active: true, start, end, isSplit, open2, close2 },
    2: { active: true, start, end, isSplit, open2, close2 },
    3: { active: true, start, end, isSplit, open2, close2 },
    4: { active: true, start, end, isSplit, open2, close2 },
    5: { active: true, start, end, isSplit, open2, close2 },
    6: { active: Boolean(satEnd), start, end: satEnd || '13:00', isSplit: false, open2: '16:00', close2: '20:00' },
    0: { active: false, start: '09:00', end: '13:00', isSplit: false, open2: '16:00', close2: '20:00' }
  });

  const RUBROS_SEED = {
    peluqueria: {
      id: 'peluqueria', l3: 'barberia', prefix: 'PEL', slug: 'demo-peluqueria', initials: 'BB',
      bizName: 'Brava Barbería', subtitle: 'Cortes Clásicos, Fades y Cuidado de Barba',
      alias: 'brava.barberia.mp', cbu: '0000003100011004801122',
      address: '25 de Mayo 480, S. M. de Tucumán', coords: '-26.8286, -65.2038',
      services: [
        { name: 'Corte Clásico', price: 8000, dur: 30, desc: 'Corte tradicional a tijera y terminación prolija.', category: 'Cortes', resourceType: 'Sillón', icon: 'CC' },
        { name: 'Corte Degradé / Fade', price: 10000, dur: 45, desc: 'Degradado preciso con terminación a navaja.', category: 'Cortes', resourceType: 'Sillón', icon: 'CF' },
        { name: 'Barba Toalla Caliente', price: 6000, dur: 30, desc: 'Perfilado de barba con vapor y aceites esenciales.', category: 'Barba & Spa', resourceType: 'Box', icon: 'BT' }
      ]
    },
    estetica: {
      id: 'estetica', l3: 'peluqueria_estetica', prefix: 'EST', slug: 'demo-estetica', initials: 'SE',
      bizName: 'Siena Estética', subtitle: 'Cuidado Facial, Corporal y Mirada',
      alias: 'siena.estetica.mp', cbu: '0000003100012013203344',
      address: 'Av. Aconquija 1320, Yerba Buena', coords: '-26.8167, -65.2932',
      services: [
        { name: 'Limpieza Facial Profunda', price: 18000, dur: 60, desc: 'Higiene facial, exfoliación e hidratación.', category: 'Facial', resourceType: 'Gabinete', icon: 'LF' },
        { name: 'Esculpido de Cejas & Pestañas', price: 14000, dur: 45, desc: 'Diseño de cejas, laminado y lifting.', category: 'Mirada', resourceType: 'Box', icon: 'EC' },
        { name: 'Masaje Descontracturante', price: 20000, dur: 50, desc: 'Sesión terapéutica para liberar tensión.', category: 'Corporal', resourceType: 'Gabinete', icon: 'MD' }
      ]
    },
    deportes: {
      id: 'deportes', l3: 'deportes_clubes', prefix: 'DEP', slug: 'demo-deportes', initials: 'NP',
      bizName: 'Norte Pádel Club', subtitle: 'Canchas cristal, fútbol sintético y clases grupales',
      alias: 'norte.padel.mp', cbu: '0000003100013018505566',
      address: 'Av. Perón 1850, Yerba Buena', coords: '-26.8085, -65.2841',
      services: [
        { name: 'Alquiler Cancha Pádel Cristal', price: 24000, dur: 90, desc: 'Turno reglamentario con iluminación LED incluida.', category: 'Canchas', resourceType: 'Cancha', icon: 'PC' },
        { name: 'Cancha Fútbol 5 Sintético', price: 32000, dur: 60, desc: 'Césped profesional con vestuarios y pecheras.', category: 'Canchas', resourceType: 'Cancha', icon: 'F5' },
        { name: 'Clase Grupal Funcional', price: 14000, dur: 60, desc: 'Sesión guiada de preparación física deportiva.', category: 'Clases', resourceType: 'Salón', icon: 'CF' }
      ]
    },
    salud: {
      id: 'salud', l3: 'salud_consultorio', prefix: 'SAL', slug: 'demo-salud', initials: 'AC',
      bizName: 'Alba Centro Médico', subtitle: 'Atención Médica, Odontología y Rehabilitación',
      alias: 'vital.salud.mp', cbu: '0000003100014008457788',
      address: 'San Martín 845, S. M. de Tucumán', coords: '-26.8304, -65.2072',
      services: [
        { name: 'Consulta Clínica General', price: 20000, dur: 30, desc: 'Evaluación integral y seguimiento clínico.', category: 'Clínica', resourceType: 'Consultorio', icon: 'CG' },
        { name: 'Control Odontológico', price: 18000, dur: 30, desc: 'Diagnóstico bucal y limpieza preventiva.', category: 'Odontología', resourceType: 'Consultorio', icon: 'CO' },
        { name: 'Sesión Kinesiología', price: 16000, dur: 45, desc: 'Rehabilitación física personalizada.', category: 'Rehabilitación', resourceType: 'Box', icon: 'SK' }
      ]
    },
    servicios: {
      id: 'servicios', l3: 'servicios', prefix: 'SER', slug: 'demo-servicios', initials: 'VE',
      bizName: 'Vértice Estudio', subtitle: 'Asesoría Legal, Impositiva y Auditoría',
      alias: 'vertice.estudio.mp', cbu: '0000003100015003109900',
      address: 'Laprida 310, S. M. de Tucumán', coords: '-26.8261, -65.2054',
      services: [
        { name: 'Asesoría Inicial 45 min', price: 22000, dur: 45, desc: 'Diagnóstico profesional y plan de acción.', category: 'Asesoramiento', resourceType: 'Oficina', icon: 'AI' },
        { name: 'Gestión Impositiva Mensual', price: 26000, dur: 60, desc: 'Revisión fiscal, vencimientos y balances.', category: 'Contable', resourceType: 'Sala', icon: 'GI' },
        { name: 'Auditoría Documental', price: 30000, dur: 60, desc: 'Control técnico de contratos y legajos.', category: 'Legales', resourceType: 'Sala', icon: 'AD' }
      ]
    }
  };

  const toL3Services = (seed) => seed.services.map((s, idx) => ({
    id: `srv-${idx + 1}`, order: idx + 1, name: s.name, duration: s.dur, price: s.price,
    description: s.desc, category: s.category, resourceType: s.resourceType, icon: s.icon,
    advanceHours: 2, requireDeposit: true, active: true, isActive: true, priceHistory: []
  }));

  const toL3Cats = (seed) => [...new Set(seed.services.map(s => s.category))].map((name, i) => ({ id: `cat-${seed.prefix.toLowerCase()}-${i + 1}`, name }));

  const L3_PRESETS = {
    barberia: {
      id: 'barberia', name: RUBROS_SEED.peluqueria.bizName, code: 'BB', address: RUBROS_SEED.peluqueria.address,
      labels: { staffSingular: 'Profesional', staffPlural: 'Personal', resourceSingular: 'Sillón / Box', resourcePlural: 'Recursos', serviceSingular: 'Servicio', servicePlural: 'Servicios' },
      categories: toL3Cats(RUBROS_SEED.peluqueria),
      staff: [
        { id: 'st-1', name: 'Mateo Silva', role: 'Master Barber', photo: 'MS', phone: '3815111111', email: 'mateo@brava.ar', active: true, serviceIds: ['srv-1', 'srv-2'], workingHours: mkHours('09:30', '13:30', '16:00', true, '17:00', '21:00') },
        { id: 'st-2', name: 'Lucas Gómez', role: 'Fade & Estilo', photo: 'LG', phone: '3815222222', email: 'lucas@brava.ar', active: true, serviceIds: ['srv-1', 'srv-2'], workingHours: mkHours('09:00', '18:00', '15:00') },
        { id: 'st-3', name: 'Juan Bianchi', role: 'Barba & Color', photo: 'JB', phone: '3815333333', email: 'juan@brava.ar', active: true, serviceIds: ['srv-1', 'srv-3'], workingHours: mkHours('10:00', '20:00', '16:00') }
      ],
      resources: [
        { id: 'res-1', name: 'Sillón Principal #1', type: 'Sillón', icon: 'S1', active: true },
        { id: 'res-2', name: 'Sillón Fade #2', type: 'Sillón', icon: 'S2', active: true },
        { id: 'res-3', name: 'Box Lavado & Barba', type: 'Box', icon: 'BX', active: true }
      ],
      services: toL3Services(RUBROS_SEED.peluqueria)
    },
    peluqueria_estetica: {
      id: 'peluqueria_estetica', name: RUBROS_SEED.estetica.bizName, code: 'SE', address: RUBROS_SEED.estetica.address,
      labels: { staffSingular: 'Especialista', staffPlural: 'Especialistas', resourceSingular: 'Gabinete / Box', resourcePlural: 'Gabinetes & Boxes', serviceSingular: 'Tratamiento', servicePlural: 'Tratamientos' },
      categories: toL3Cats(RUBROS_SEED.estetica),
      staff: [
        { id: 'st-1', name: 'Valeria Rossi', role: 'Cosmiatra Senior', photo: 'VR', phone: '3815444444', email: 'valeria@siena.ar', active: true, serviceIds: ['srv-1', 'srv-2'], workingHours: mkHours('09:30', '18:30', '14:00') },
        { id: 'st-2', name: 'Micaela Flores', role: 'Cejas & Masajes', photo: 'MF', phone: '3815555555', email: 'micaela@siena.ar', active: true, serviceIds: ['srv-2', 'srv-3'], workingHours: mkHours('10:00', '19:30', '15:00') }
      ],
      resources: [
        { id: 'res-1', name: 'Gabinete Facial A', type: 'Gabinete', icon: 'GA', active: true },
        { id: 'res-2', name: 'Gabinete Corporal B', type: 'Gabinete', icon: 'GB', active: true },
        { id: 'res-3', name: 'Box Mirada & Spa', type: 'Box', icon: 'BM', active: true }
      ],
      services: toL3Services(RUBROS_SEED.estetica)
    },
    deportes_clubes: {
      id: 'deportes_clubes', name: RUBROS_SEED.deportes.bizName, code: 'NP', address: RUBROS_SEED.deportes.address,
      labels: { staffSingular: 'Profesor', staffPlural: 'Profesores', resourceSingular: 'Cancha / Espacio', resourcePlural: 'Canchas & Espacios', serviceSingular: 'Turno / Clase', servicePlural: 'Turnos & Clases' },
      categories: toL3Cats(RUBROS_SEED.deportes),
      staff: [
        { id: 'st-1', name: 'Prof. Carlos Vega', role: 'Instructor Pádel', photo: 'CV', phone: '3815888888', email: 'vega@nortepadel.ar', active: true, serviceIds: ['srv-1', 'srv-3'], workingHours: mkHours('14:00', '22:30', '22:00') },
        { id: 'st-2', name: 'Prof. Ignacio Ruiz', role: 'Coordinador Fútbol & Club', photo: 'IR', phone: '3815999999', email: 'ruiz@nortepadel.ar', active: true, serviceIds: ['srv-1', 'srv-2', 'srv-3'], workingHours: mkHours('15:00', '23:00', '22:30') }
      ],
      resources: [
        { id: 'res-1', name: 'Cancha Pádel Cristal #1', type: 'Cancha', icon: 'P1', active: true },
        { id: 'res-2', name: 'Cancha Fútbol 5 Sintético', type: 'Cancha', icon: 'F5', active: true },
        { id: 'res-3', name: 'Salón Funcional #3', type: 'Salón', icon: 'SF', active: true }
      ],
      services: toL3Services(RUBROS_SEED.deportes)
    },
    salud_consultorio: {
      id: 'salud_consultorio', name: RUBROS_SEED.salud.bizName, code: 'AC', address: RUBROS_SEED.salud.address,
      labels: { staffSingular: 'Profesional', staffPlural: 'Profesionales Médicos', resourceSingular: 'Consultorio', resourcePlural: 'Consultorios Físicos', serviceSingular: 'Consulta', servicePlural: 'Consultas & Prácticas' },
      categories: toL3Cats(RUBROS_SEED.salud),
      staff: [
        { id: 'st-1', name: 'Dra. Sofía Mendoza', role: 'Médica Clínica', photo: 'SM', phone: '3815666666', email: 'dra.mendoza@alba.ar', active: true, serviceIds: ['srv-1'], workingHours: mkHours('08:30', '12:30', null, true, '16:00', '20:00') },
        { id: 'st-2', name: 'Dr. Alejandro Rossi', role: 'Odontología & Kine', photo: 'AR', phone: '3815777777', email: 'dr.rossi@alba.ar', active: true, serviceIds: ['srv-2', 'srv-3'], workingHours: mkHours('09:00', '18:00', '13:00') }
      ],
      resources: [
        { id: 'res-1', name: 'Consultorio 101 - Clínica', type: 'Consultorio', icon: 'C1', active: true },
        { id: 'res-2', name: 'Consultorio 102 - Odontología', type: 'Consultorio', icon: 'C2', active: true },
        { id: 'res-3', name: 'Box Kinesiología', type: 'Box', icon: 'BK', active: true }
      ],
      services: toL3Services(RUBROS_SEED.salud)
    },
    servicios: {
      id: 'servicios', name: RUBROS_SEED.servicios.bizName, code: 'VE', address: RUBROS_SEED.servicios.address,
      labels: { staffSingular: 'Consultor', staffPlural: 'Profesionales', resourceSingular: 'Sala / Oficina', resourcePlural: 'Salas & Oficinas', serviceSingular: 'Servicio', servicePlural: 'Servicios' },
      categories: toL3Cats(RUBROS_SEED.servicios),
      staff: [
        { id: 'st-1', name: 'Cr. Mariano Luján', role: 'Impositivo Senior', photo: 'ML', phone: '3815789789', email: 'mlujan@vertice.ar', active: true, serviceIds: ['srv-1', 'srv-2'], workingHours: mkHours('09:00', '18:30', null) },
        { id: 'st-2', name: 'Dra. Paula Paz', role: 'Derecho Corporativo', photo: 'PP', phone: '3815987987', email: 'ppaz@vertice.ar', active: true, serviceIds: ['srv-1', 'srv-3'], workingHours: mkHours('09:00', '13:00', null, true, '15:30', '19:30') }
      ],
      resources: [
        { id: 'res-1', name: 'Oficina Central #1', type: 'Oficina', icon: 'O1', active: true },
        { id: 'res-2', name: 'Sala Reuniones #2', type: 'Sala', icon: 'O2', active: true },
        { id: 'res-3', name: 'Box Virtual / Meet', type: 'Box', icon: 'BV', active: true }
      ],
      services: toL3Services(RUBROS_SEED.servicios)
    }
  };

  return { RUBROS_SEED, L3_PRESETS };
})();
