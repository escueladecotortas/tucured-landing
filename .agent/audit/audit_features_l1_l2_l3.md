// Archivo: .agent/audit/audit_features_l1_l2_l3.md
# INVENTARIO MAESTRO Y ARQUITECTURA CANÓNICA L1 / L2 / L3 (FASE 0 PRE-REDISEÑO)
**Fecha:** 1 de Diciembre de 2026 | **Estado:** Auditoría Local (`tucured-landing` post Bloques A y B)

---

## 1. PLANES OFICIALES Y CAPACIDADES REALES (`admin_features.js` + Consolas)

| Capacidad / Módulo | Plan 1 · Turnos (`l1` · `/admin_l1.html`) | Plan 2 · Gestión (`l2` · `/admin_l2.html`) | Plan 3 · Equipos (`l3` · `/admin_l3.html`) |
| :--- | :--- | :--- | :--- |
| **Agenda & Estados** | `Agenda en Tiempo Real`: 5 estados canónicos + `Reabrir`, búsqueda, filtros `Hoy`/`Semana`/`Mes`/`Todos`/`Rango` y `Nueva Cita` manual (`admin_l1_agenda.js`). | `Agenda Operativa`: idem L1 + selector de fecha puntual, campo `Pax` en turno manual, KPIs `% Ocupación Estimada` y `Cancelados/Ausentes` (`admin_l2_calendar.js`). | `Agenda Multi-Equipo`: vista dual `Por Especialista` o `Por Recurso`, modos `Grilla` y `Lista`, carga de `Sobreturno Dual` (`view_agenda.js`). |
| **Catálogo & Servicios** | Duración estándar/libre (`5–480 min`), orden numérico, seña individual, historial de precios, pausar y archivar (`admin_l1_pricing.js`). | Idem L1 + descripción breve visible en card (`admin_l2_services.js`). | Idem L2 + **Categorías** ABM, código/iniciales y antelación mínima en horas (`view_services.js`). |
| **CRM & Contactos** | No incluido (`crm: false`). | **Clientes & CRM** unificado (`AdminContactsManager` + `AdminContactsStore`): Activos/Restringidos/Archivados restaurables, Email, Cumpleaños, notas, importación celular o archivo de contactos, bloqueo preventivo en Turnero web. | Idem L2 + **CRM Financiero** (`view_clients.js`): conteo de clientes en reservas, volumen facturado acumulado y modal de historial por cliente. |
| **Personal & Recursos** | No incluido (`multiStaff: false`). | No incluido (`multiStaff: false`). | **Personal** (`view_staff.js`: servicios asignados, horarios semanales individuales con 2do turno y `Clonar Lun a Vie`) + **Recursos Físicos** (`view_resources.js`: sillones/gabinetes/consultorios/canchas/salas). |
| **Horarios, Feriados & Bloqueos** | Horario semanal corrido/partido (`tucu_schedule`), `Clonar Lun a Vie`, Feriados Nacionales dinámicos por año (`AdminHolidays`, API `argentinadatos.com` con fallback de 16 fechas). | Idem L1 + **Vacaciones / Cierres por rango** (`admin_l2_schedule.js`), **Slots Bloqueados Manualmente** (`admin_l2_config.js`) y `Días Disponibles` (7/14/21/30). | Idem L1 + horarios semanales por rubro (`tucu_l3_schedule_*`), **Bloqueos por Prestación (franja horaria)** y **Bloqueos / Vacaciones por Fecha** (`admin_blocks_ui.js`), `Días Máx. Anticipación` y `Límite por Cliente`. |
| **Señas & Medios de Pago** | Alias/CBU, `Exigir Seña Web` (`%` o `$` fijo), 4 medios (`Efectivo`, `Transferencia`, `Mercado Pago`, `Tarjeta`) y `Restaurar Datos Demo`. | Idem L1 con panel integrado en `Negocio & Pagos` (`admin_l2_config.js`). | Idem L2 con persistencia por rubro (`tucu_l3_pay_cfg_*`, `view_system.js`). |
| **WhatsApp & Automatización** | Pestaña `WhatsApp & Mensajes`: plantillas `1A`/`1B`/`2` editables con vista previa, recordatorios `24h`/`2h` y modal QR demo. | Idem L1 + wizard QR de 3 pasos (`admin_l2_baileys_modal.js`). | Idem L1 + módulo **Confirmación y Liberación Automática 2 hs antes** (`view_telemetry.js`, switch maestro y badge en sidebar). |

- **Add-ons registrados en `admin_features.js` (`enabledByDefault: false`):** `mercadoPago`, `whatsappPro`, `cumpleanos`.
- **Límites detectados en código actual:** L1 no valida colisiones de reservas previas en el Turnero demo; L2 solo incluye selector `Pax` en el modal manual de admin (no en Turnero cliente); L1 y L3 sin `alias` definido en `AdminDemoSeed.RUBROS_SEED` heredan `brava.barberia.mp` por fallback y L2 hereda `siena.estetica.mp`.

---

## 2. NÚCLEO COMPARTIDO (`public/js/admin_shared/`)

- **`admin_pin_gate.js`:** Compuerta PIN de 4 dígitos obligatoria en acceso directo (`/admin_l1..l3.html`); **autodesbloqueo exclusivo en demo embebida** cuando la URL incluye `?embed=true` o `?embed=1` sin escribir en `sessionStorage`.
- **`admin_booking_engine.js`:** Motor de 5 estados canónicos (`PENDING_DEPOSIT`, `CONFIRMED`, `COMPLETED`, `CANCELLED`, `NO_SHOW`), transición con `Reabrir` (`undoTransition`), cálculo de señas y selector de medio de pago.
- **`admin_theme_sync.js` + `admin_unified.css`:** Sistema Warm Studio Día/Noche con herencia de `--tucu-primary`, `--tucu-panel-bg` y logo `.webp` del rubro.
- **Módulos transversales:** `admin_weekly_schedule.js`, `admin_holidays.js`, `admin_blocks_ui.js`, `admin_wa_templates.js`, `admin_contacts_parser.js`, `admin_contacts_store.js`, `admin_contacts_manager.js`, `admin_manual_viewer.js` + `admin_manual_data_l1/l2/l3.js`.

---

## 3. TURNERO V2 PARA EL CLIENTE (`/turnero.html` + `turnero_*.js`)

| Eje Funcional | Plan Turnos (`level=l1`) | Plan Gestión (`level=l2`) | Plan Equipos (`level=l3`) |
| :--- | :--- | :--- | :--- |
| **Estética & Portadas** | Split 50/50 desktop / `100dvh` móvil, Portada Viva MP4/WebP, 6 tipografías display, reserva en **2 pasos**. | Idem (experiencia única unificada). | Idem + selector de especialista o cancha en Paso 1 (`turnero_steps_ui.js`). |
| **Paso 1 y Paso 2** | Servicios ordenados + fechas/horarios + ficha `tucu_client_profile_v1` + `Obra Social` exclusiva de `salud`. | Idem en UI (sin selector de `Pax` en Turnero web). | **Paso 1 agrega selector de profesional o cancha** con control por `workingHours`. |
| **Disponibilidad Real** | Horarios pasados + **Feriados L1** (`AdminHolidays`). *Sin chequeo de colisiones de reservas.* | Feriados L2 + Vacaciones + Slots bloqueados + Colisiones `tucu_l2_bookings_*`. | Feriados L3 + Jornada partida si existe `workingHours` + Bloqueos `tucu_l3_blocks_*` + Colisiones por staff. |
| **Comprobante & Storage** | `#TK-XXXX`, Alias/CBU, calendario Google/archivo, reprogramación y cancelación (`tucu_l1_bookings_*`). | Idem + `pax` y `coverage` (`tucu_l2_bookings_*`) y bloqueo de teléfonos restringidos (`AdminContactsStore`). | Idem + `staffId`, `resourceId` y `coverage` (`tucu_l3_bookings_*`) + bloqueo preventivo. |

- **Observación técnica (Bug Pausa Demo):** `turnero_app.js` solo evalúa `tucu_turnero_open` / `tucu_l2_turnero_active_*` / `tucu_l3_turnero_active_*` dentro de `render()` al cargar o interactuar; no posee listener `storage`/`postMessage` para reactivarse al volver a abrir desde el Admin embebido.

---

## 4. LANDING, WIZARD `/empezar.html` Y CONTRATO BACKEND (`tucured-engine`)

- **Landing (`index.html` + `js/`):** Showroom V2 en 2 secciones (`#showroom-cliente` y `#showroom-admin`) y puente `#funnel` conectado a `/empezar.html?plan=...&rubro=...` (`funnel.js`).
- **Wizard (`/empezar.html`):** Flujo de **11 micro-pasos** sobre **5 rubros** (`peluqueria`, `estetica`, `deportes`, `salud`, `servicios`). *Nota:* `gastronomia` aún persiste en Showroom/Seeds/Turnero y requiere baja limpia planificada para alinear en 5 rubros.
- **Backend Multitenant (`tucured-engine`):** `GET/PUT /api/portal/:slug/config`, `GET /api/portal/:slug/bookings`, `POST /api/portal/:slug/book`, `PATCH /api/portal/:slug/bookings/:id/status`, despacho WhatsApp Baileys y barrido T-2hs.
