// Archivo: public/js/admin_shared/admin_demo_contacts.js
// Seeds CRM Realistas por Rubro (Activos, 1 Restringido y 1 Archivado) para L2 y L3 (< 130L)

window.AdminDemoContacts = (function () {
  const mk = (id, name, digits, email, birthday, notes, source = 'Reserva', isRestricted = false, deletedAt = null) => ({
    id: `+549${digits}`,
    name,
    phone: `+549${digits}`,
    phoneE164: `+549${digits}`,
    displayPhone: `+54 9 ${digits.slice(0, 3)} ${digits.slice(3, 6)}-${digits.slice(6)}`,
    email,
    birthday,
    notes,
    source,
    isRestricted,
    deletedAt,
    createdAt: '2025-10-10T12:00:00.000Z',
    updatedAt: '2025-11-20T15:00:00.000Z'
  });

  const BY_RUBRO = {
    peluqueria: [
      mk('pel-1', 'Martín Gómez', '3815112233', 'martin.gomez@correo.com', '1993-04-18', 'Prefiere degradé bajo con tijera arriba', 'Reserva'),
      mk('pel-2', 'Valentín Castro', '3814661122', 'valentin.castro@correo.com', '1997-08-09', 'Corte clásico cada 3 semanas', 'Manual'),
      mk('pel-3', 'Juan Cruz Navarro', '3815334455', 'juancruz.n@correo.com', '1990-11-25', 'Barba con toalla caliente', 'Celular'),
      mk('pel-4', 'Tomás Herrera', '3815889901', 'tomas.herrera@correo.com', '1999-02-14', 'Cliente puntual de los viernes', 'Reserva'),
      mk('pel-5', 'Ramiro Quiroga', '3814772200', 'ramiro.quiroga@correo.com', '1992-07-03', '2 inasistencias seguidas sin aviso', 'Reserva', true, null),
      mk('pel-6', 'Federico Albornoz', '3815229900', 'fede.albornoz@correo.com', '1988-09-12', 'Se mudó de barrio', 'Manual', false, '2025-11-12T10:00:00.000Z')
    ],
    estetica: [
      mk('est-1', 'Sofía Navarro', '3814442211', 'sofia.navarro@correo.com', '1995-05-21', 'Piel sensible, sin fragancias', 'Reserva'),
      mk('est-2', 'Lucía Fernández', '3816663344', 'lucia.fernandez@correo.com', '1991-10-04', 'Lifting cada 45 días', 'Manual'),
      mk('est-3', 'Camila Pereyra', '3815229911', 'camila.pereyra@correo.com', '1998-01-29', 'Horario preferido tarde', 'Celular'),
      mk('est-4', 'Antonella Paz', '3815991122', 'anto.paz@correo.com', '1994-06-17', 'Pack limpieza + masaje', 'Reserva'),
      mk('est-5', 'Julieta Cáceres', '3814558899', 'juli.caceres@correo.com', '1996-03-11', 'Canceló último turno sobre la hora', 'Reserva', true, null),
      mk('est-6', 'Brenda Morales', '3815774412', 'brenda.m@correo.com', '1989-12-08', 'Ficha archivada temporalmente', 'Archivo', false, '2025-11-15T14:00:00.000Z')
    ],
    deportes: [
      mk('dep-1', 'Nicolás Díaz', '3815401122', 'nico.diaz@correo.com', '1994-03-22', 'Reserva fija pádel martes 20 hs', 'Reserva'),
      mk('dep-2', 'Agustín Toledo', '3815603344', 'agustin.toledo@correo.com', '1992-09-15', 'Grupo fútbol 5 jueves', 'Manual'),
      mk('dep-3', 'Bruno Santillán', '3814705566', 'bruno.s@correo.com', '1996-11-02', 'Prefiere cancha cristal #1', 'Celular'),
      mk('dep-4', 'Marcos Zelaya', '3815807788', 'marcos.zelaya@correo.com', '1991-06-30', 'Alquila paletas en club', 'Reserva'),
      mk('dep-5', 'Franco Ledesma', '3814909900', 'franco.ledesma@correo.com', '1995-01-19', 'Pendiente saldo torneo anterior', 'Reserva', true, null),
      mk('dep-6', 'Gonzalo Medina', '3815126677', 'gonzalo.m@correo.com', '1987-08-27', 'Inactivo por lesión temporal', 'Manual', false, '2025-11-10T18:00:00.000Z')
    ],
    salud: [
      mk('sal-1', 'Carolina Méndez', '3815211022', 'caro.mendez@correo.com', '1986-04-09', 'Obra Social: OSDE · Control semestral', 'Reserva'),
      mk('sal-2', 'Roberto Salcedo', '3814312033', 'roberto.salcedo@correo.com', '1979-11-14', 'Obra Social: Subsidio de Salud', 'Manual'),
      mk('sal-3', 'Andrea Villalba', '3815413044', 'andrea.v@correo.com', '1990-07-26', 'Obra Social: Swiss Medical · Kinesiología', 'Reserva'),
      mk('sal-4', 'Diego Ponce', '3816514055', 'diego.ponce@correo.com', '1984-02-05', 'Particular · Turno mañana', 'Celular'),
      mk('sal-5', 'Hernán Juárez', '3814615066', 'hernan.juarez@correo.com', '1981-09-21', 'Reiteradas ausencias sin aviso', 'Reserva', true, null),
      mk('sal-6', 'Laura Romano', '3815716077', 'laura.romano@correo.com', '1975-05-12', 'Derivada a otro centro', 'Manual', false, '2025-11-08T11:30:00.000Z')
    ],
    servicios: [
      mk('ser-1', 'Esteban Morales', '3815311100', 'esteban@pymenorte.com.ar', '1985-08-19', 'Monotributo y certificación mensual', 'Reserva'),
      mk('ser-2', 'Marina Álvarez', '3814412200', 'marina.alvarez@correo.com', '1989-12-03', 'Auditoría societaria anual', 'Manual'),
      mk('ser-3', 'Federico Correa', '3815513300', 'fcorrea@estudiocorrea.ar', '1982-03-28', 'Consulta societaria y contratos', 'Celular'),
      mk('ser-4', 'Paula Figueroa', '3816614400', 'paula.figueroa@correo.com', '1991-06-11', 'Reunión híbrida Meet', 'Reserva'),
      mk('ser-5', 'Gustavo Acosta', '3814715500', 'gustavo.acosta@correo.com', '1980-10-16', 'Documentación incompleta pendiente', 'Manual', true, null),
      mk('ser-6', 'Silvina Farías', '3815816600', 'silvina.farias@correo.com', '1987-01-24', 'Cerró expediente finalizado', 'Archivo', false, '2025-11-05T16:00:00.000Z')
    ]
  };

  function resolveRubroKey(raw) {
    const s = String(raw || '').toLowerCase().trim().replace(/^demo-/, '');
    if (s === 'barberia' || s.includes('barber') || (s.includes('peluq') && !s.includes('estet'))) return 'peluqueria';
    if (s === 'peluqueria_estetica' || s.includes('estet')) return 'estetica';
    if (s === 'deportes_clubes' || s.includes('deport') || s.includes('club')) return 'deportes';
    if (s === 'salud_consultorio' || s.includes('salud') || s.includes('medic')) return 'salud';
    if (s.includes('servic') || s.includes('estudio') || s.includes('consultor')) return 'servicios';
    return 'peluqueria';
  }

  function getContactsSeed(rawRubro) {
    const k = resolveRubroKey(rawRubro);
    return (BY_RUBRO[k] || BY_RUBRO.peluqueria).map(c => ({ ...c }));
  }

  return { getContactsSeed, resolveRubroKey };
})();
