// Archivo: js/components/pricing.js
// Planes y Precios Warm Glass alineados a matriz real L1/L2/L3 con CTAs directos a /empezar.html (< 145L)

export const PRICING_PLANS = [
  {
    id: 'l1',
    levelNumber: 1,
    title: 'Plan 1',
    subtitle: 'Turnos',
    badge: 'Agenda Independiente',
    themeClass: 'border-[#E2D8CB] hover:border-[#FDBA74]',
    accentText: 'text-[#9A3412]',
    accentBadge: 'bg-[#FFF7ED] text-[#9A3412] border-[#FDBA74]',
    hookPrice: '$4.999 ARS',
    hookPeriod: 'Mes Fundador · Primer mes',
    regularPrice: '$14.900 ARS / mes',
    ctaText: 'Elegir Plan Turnos',
    features: [
      'App de turnos en 2 pasos sin descargas ni contraseñas.',
      'Seña directa a tu Alias/CBU configurable por servicio.',
      'Comprobante online con dirección y recordatorio en calendario.',
      'Horarios partidos y feriados nacionales automáticos cada año.',
      'Agenda en tiempo real con carga manual e historial de precios.',
      'Recordatorios automáticos por WhatsApp 24 hs y 2 hs antes.'
    ]
  },
  {
    id: 'l2',
    levelNumber: 2,
    featured: true,
    title: 'Plan 2',
    subtitle: 'Gestión',
    badge: 'Cartera & Ocupación',
    themeClass: 'border-[#EA580C]/70 ring-2 ring-[#EA580C]/15 shadow-[0_24px_54px_-22px_rgba(234,88,12,0.28)]',
    accentText: 'text-[#EA580C]',
    accentBadge: 'bg-[#FFF7ED] text-[#9A3412] border-[#FDBA74]',
    hookPrice: '$4.999 ARS',
    hookPeriod: 'Mes Fundador · Primer mes',
    regularPrice: '$24.900 ARS / mes',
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
    themeClass: 'border-[#E2D8CB] hover:border-[#FDBA74]',
    accentText: 'text-[#9A3412]',
    accentBadge: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    hookPrice: '$4.999 ARS',
    hookPeriod: 'Mes Fundador · Primer mes',
    regularPrice: '$34.900 ARS / mes',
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

  container.innerHTML = `
    <section id="precios" class="py-16 lg:py-24 max-w-[1320px] mx-auto px-4 sm:px-8 component-enter">
      <div class="text-center max-w-3xl mx-auto mb-14 space-y-3">
        <div class="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#FFF7ED] border border-[#FDBA74] text-[#9A3412] text-[11px] font-bold uppercase tracking-widest font-headline">
          <span>PLANES Y PRECIOS</span>
        </div>
        <h2 class="font-headline font-extrabold text-3xl sm:text-4xl lg:text-5xl text-[#1C1917] tracking-tight leading-tight">
          Elegí el plan que mejor acompaña a tu negocio
        </h2>
        <p class="text-[#57534E] text-sm sm:text-base max-w-2xl mx-auto">
          Activás tu Mes Fundador por $4.999 el primer mes y te lo entregamos configurado y listo para usar.
        </p>
      </div>

      <div id="lumi-slot-pricing" class="wg-lumi-slot max-w-2xl mx-auto mb-10 flex items-center justify-center gap-3.5 sm:gap-4 px-1">
        <div id="lumi-visual-pricing" data-lumi-visual="pricing" class="wg-lumi-visual w-[76px] h-[76px] lg:w-[96px] lg:h-[96px] shrink-0" aria-hidden="true">
          <img class="wg-lumi-media is-active" src="/assets/mascot/mascot_poster.webp" alt="" aria-hidden="true" />
        </div>
        <div class="min-w-0 text-left space-y-0.5">
          <span class="block text-[10px] font-bold uppercase tracking-[0.16em] text-[#EA580C]">LUMI</span>
          <p id="lumi-line-pricing" class="text-xs sm:text-sm font-medium text-[#292524] leading-snug">
            Activá tu Mes Fundador a $4.999 y en el siguiente paso te acompaño a dejarla lista.
          </p>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8 items-stretch max-w-7xl mx-auto">
        ${PRICING_PLANS.map(plan => `
          <div class="relative rounded-[2rem] wg-glass-card p-7 sm:p-9 border-2 transition-all duration-300 flex flex-col justify-between ${plan.themeClass}">
            <div>
              <div class="flex items-center justify-between gap-2 mb-3">
                <div>
                  <span class="text-xs font-bold uppercase tracking-wider ${plan.accentText} font-headline block">${plan.title}</span>
                  <h3 class="font-headline font-extrabold text-xl sm:text-2xl text-[#1C1917]">${plan.subtitle}</h3>
                </div>
                <span class="px-2.5 py-1 rounded-full text-[10px] font-bold border ${plan.accentBadge} text-right">${plan.badge}</span>
              </div>

              <div class="p-4 rounded-2xl bg-[#FFF7ED]/80 border border-[#FDBA74]/80 my-4 space-y-1">
                <div class="flex items-baseline gap-1.5 flex-wrap">
                  <span class="font-headline font-extrabold text-3xl sm:text-4xl text-[#1C1917] tabular-nums">${plan.hookPrice}</span>
                  <span class="text-xs font-extrabold text-[#9A3412] uppercase tracking-wide">(${plan.hookPeriod})</span>
                </div>
                <div class="text-xs text-[#57534E] pt-1.5 border-t border-[#FDBA74]/50">
                  <span>Abono regular: <strong class="text-[#1C1917] tabular-nums">${plan.regularPrice}</strong></span>
                </div>
              </div>

              <ul class="space-y-3 my-6 text-left">
                ${plan.features.map(f => `
                  <li class="flex items-start gap-2.5 text-xs sm:text-sm text-[#292524]">
                    <span class="material-symbols-outlined text-emerald-600 text-lg shrink-0 select-none">check_circle</span>
                    <span class="leading-snug">${f}</span>
                  </li>
                `).join('')}
              </ul>
            </div>

            <div class="pt-4 mt-auto">
              <a
                href="/empezar.html?plan=${plan.id}"
                data-pricing-cta="${plan.id}"
                data-pricing-num="${plan.levelNumber}"
                class="w-full py-4 rounded-2xl ${plan.featured ? 'wg-cta-primary' : 'wg-cta-secondary'} font-headline font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>${plan.ctaText}</span>
                <span aria-hidden="true">&rarr;</span>
              </a>
            </div>
          </div>
        `).join('')}
      </div>
    </section>
  `;
}
