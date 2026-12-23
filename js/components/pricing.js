// Archivo: js/components/pricing.js
// Planes y Precios Warm Glass nivelados con 3 identidades cromáticas y CTAs a /empezar.html (< 170L)

import { getFounderCopy } from '../utils/season_window.js';

export const PRICING_PLANS = [
  {
    id: 'l1',
    levelNumber: 1,
    title: 'Plan 1',
    subtitle: 'Turnos',
    badge: 'Agenda Independiente',
    accent: '#D97706',
    accentInk: '#B45309',
    accentTint: '#FFFBEB',
    accentBorder: '#FCD34D',
    hookLabel: 'Mes Fundador · $4.999 (Fiestas + todo enero)',
    regularAmount: '$24.900',
    ctaText: 'Elegir Plan Turnos',
    features: [
      'App de turnos en 2 pasos sin descargas ni contraseñas.',
      'Seña directa a tu Alias/CBU configurable por servicio.',
      'Comprobante online con dirección y recordatorio en calendario.',
      'Horarios partidos y feriados nacionales automáticos cada año.',
      'Agenda en tiempo real con carga manual e historial de precios.',
      'Avisos automáticos por WhatsApp desde la central Tucu Red (sin vincular tu celular) con enlace directo a tu WhatsApp.'
    ]
  },
  {
    id: 'l2',
    levelNumber: 2,
    title: 'Plan 2',
    subtitle: 'Gestión',
    badge: 'Cartera & Ocupación',
    accent: '#EA580C',
    accentInk: '#C2410C',
    accentTint: '#FFF7ED',
    accentBorder: '#FDBA74',
    hookLabel: 'Mes Fundador · $4.999 (Fiestas + todo enero)',
    regularAmount: '$34.900',
    ctaText: 'Elegir Plan Gestión',
    features: [
      'Todo Plan Turnos incluido desde el primer día.',
      'Cartera de clientes con ficha completa, notas y cumpleaños.',
      'Importación directa de contactos desde tu celular.',
      'Control preventivo de teléfonos restringidos en reservas.',
      'Programación de vacaciones y cierres puntuales de agenda.',
      'Indicadores diarios de ocupación y señas acreditadas.'
    ]
  },
  {
    id: 'l3',
    levelNumber: 3,
    title: 'Plan 3',
    subtitle: 'Equipos',
    badge: 'Equipos & Espacios',
    accent: '#0F766E',
    accentInk: '#0F766E',
    accentTint: '#F0FDFA',
    accentBorder: '#99F6E4',
    hookLabel: 'Mes Fundador · $4.999 (Fiestas + todo enero)',
    regularAmount: '$44.900',
    ctaText: 'Elegir Plan Equipos',
    features: [
      'Todo Plan Gestión incluido con control multi-equipo.',
      'Agenda múltiple por integrante o espacio en vista Grilla y Lista.',
      'Horarios independientes por persona con turno partido.',
      'Categorías de servicios y gestión de espacios de atención.',
      'Historial de atenciones y facturación acumulada por cliente.',
      'Confirmación con liberación automática 2 hs antes de la cita.'
    ]
  }
];

export function renderPricing(containerId = 'app-pricing') {
  const container = document.getElementById(containerId);
  if (!container) return;
  const { pricingHook } = getFounderCopy();

  container.innerHTML = `
    <section id="precios" class="py-16 lg:py-24 max-w-[1320px] mx-auto px-4 sm:px-8 component-enter">
      <div class="text-center max-w-3xl mx-auto mb-12 sm:mb-14 space-y-3">
        <div class="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#FFF7ED] border border-[#FDBA74] text-[#9A3412] text-[11px] font-bold uppercase tracking-widest font-headline">
          <span>PLANES Y PRECIOS</span>
        </div>
        <h2 class="font-headline font-extrabold text-3xl sm:text-4xl lg:text-5xl text-[#1C1917] tracking-tight leading-tight">
          Elegí el plan que mejor acompaña a tu negocio
        </h2>
        <p class="text-[#57534E] text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
          Arrancás hoy con tu sistema cargado llave en mano. Sin permanencia y con cambio de plan cuando tu negocio lo necesite.
        </p>
      </div>

      <div id="lumi-slot-pricing" class="wg-lumi-slot max-w-2xl mx-auto mb-10 flex items-center justify-center gap-3.5 sm:gap-4 px-1">
        <div id="lumi-visual-pricing" data-lumi-visual="pricing" class="wg-lumi-visual w-[76px] h-[76px] lg:w-[96px] lg:h-[96px] shrink-0" aria-hidden="true">
          <img class="wg-lumi-media is-active" src="/assets/mascot/mascot_poster.webp" alt="" aria-hidden="true" />
        </div>
        <div class="min-w-0 text-left space-y-0.5">
          <span class="block text-[10px] font-bold uppercase tracking-[0.16em] text-[#EA580C]">LUMI</span>
          <p id="lumi-line-pricing" class="text-xs sm:text-sm font-medium text-[#292524] leading-snug">
            Elegí el plan que mejor calza con tu ritmo hoy — en el siguiente paso armamos tu app juntos en 2 minutos.
          </p>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8 items-stretch max-w-7xl mx-auto">
        ${PRICING_PLANS.map((plan) => `
          <div
            data-plan-card="${plan.id}"
            data-plan-accent="${plan.accent}"
            style="--plan-accent:${plan.accent};--plan-ink:${plan.accentInk};--plan-tint:${plan.accentTint};--plan-border:${plan.accentBorder};"
            class="wg-plan-card relative rounded-[2rem] wg-glass-card border border-[#E2D8CB] flex flex-col justify-between"
          >
            <div class="wg-plan-bar" aria-hidden="true"></div>
            <div class="p-7 sm:p-8 flex flex-col justify-between flex-1">
              <div>
                <div class="flex items-center justify-between gap-2 mb-4">
                  <div>
                    <span style="color:${plan.accentInk};" class="text-xs font-bold uppercase tracking-wider font-headline block">${plan.title}</span>
                    <h3 class="font-headline font-extrabold text-xl sm:text-2xl text-[#1C1917]">${plan.subtitle}</h3>
                  </div>
                  <span style="background:${plan.accentTint};color:${plan.accentInk};border-color:${plan.accentBorder};" class="px-2.5 py-1 rounded-full text-[10px] font-bold border text-right">${plan.badge}</span>
                </div>

                <div class="p-4 rounded-2xl bg-white/75 border border-[#E2D8CB] my-4 space-y-2">
                  <span style="background:${plan.accentTint};color:${plan.accentInk};border-color:${plan.accentBorder};" class="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-extrabold border">
                    ${pricingHook}
                  </span>
                  <div class="flex items-baseline gap-1.5 flex-wrap pt-0.5">
                    <span class="font-headline font-extrabold text-3xl sm:text-[2.2rem] text-[#1C1917] tabular-nums tracking-tight">${plan.regularAmount}</span>
                    <span class="text-sm font-semibold text-[#57534E]">/ mes</span>
                  </div>
                  <p class="text-[11px] text-[#57534E] pt-1 border-t border-[#E2D8CB]/80">
                    Abono regular desde el 2do mes · ARS
                  </p>
                </div>

                <ul class="space-y-3 my-6 text-left">
                  ${plan.features.map((f) => `
                    <li class="flex items-start gap-2.5 text-xs sm:text-sm text-[#292524]">
                      <span style="color:${plan.accent};" class="material-symbols-outlined text-lg shrink-0 select-none">check_circle</span>
                      <span class="leading-snug">${f}</span>
                    </li>
                  `).join('')}
                </ul>
              </div>

              <div class="pt-4 mt-auto">
                <a
                  href="/empezar.html"
                  data-pricing-cta="${plan.id}"
                  data-pricing-num="${plan.levelNumber}"
                  class="wg-plan-cta w-full py-3.5 rounded-2xl font-headline font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>${plan.ctaText}</span>
                  <span aria-hidden="true">&rarr;</span>
                </a>
              </div>
            </div>
          </div>
        `).join('')}
      </div>

      <p id="pricing-trust-strip" class="mt-8 sm:mt-10 text-center text-xs sm:text-sm font-medium text-[#57534E]">
        Hecho en Tucumán · Atención directa por WhatsApp · Sin permanencia
      </p>
    </section>
  `;
}
