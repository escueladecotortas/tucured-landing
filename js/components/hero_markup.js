// Archivo: js/components/hero_markup.js
// Hero Split Warm Glass con Lumi sin superposicion en Desktop y orden above-the-fold en Mobile (< 80L)

export function getHeroMarkup() {
  return `
    <section id="soluciones" class="relative pt-3 pb-10 sm:pt-8 sm:pb-14 lg:pt-14 lg:pb-20 max-w-[1320px] mx-auto px-4 sm:px-8 component-enter">
      <div class="wg-hero-grid">
        <!-- Escenario Visual de Lumi: compacto arriba en Mobile, protagonista sin solapamientos en Desktop -->
        <div class="wg-hero-stage">
          <div class="relative flex items-center justify-center lg:ml-3 xl:ml-10">
            <div class="wg-lumi-glow absolute -inset-3 rounded-full pointer-events-none" aria-hidden="true"></div>
            <div id="hero-mascot-mount" class="w-[144px] h-[144px] sm:w-[164px] sm:h-[164px] lg:w-[220px] lg:h-[220px] xl:w-[248px] xl:h-[248px] flex items-center justify-center relative z-10">
              <video
                id="hero-mascot-video"
                class="w-full h-full object-contain"
                autoplay
                loop
                muted
                playsinline
                poster="/assets/mascot/mascot_poster.webp"
                aria-hidden="true"
              >
                <source src="/assets/mascot/idle.webm" type="video/webm" />
              </video>
            </div>
          </div>
        </div>

        <!-- Columna Editorial: Pill + H1 + Bajada + CTA primario + Micro-leyenda -->
        <div class="wg-hero-editorial space-y-3.5 sm:space-y-5 lg:space-y-6 text-center lg:text-left">
          <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FFF7ED] border border-[#FDBA74] text-[#9A3412] text-xs font-extrabold tracking-wide shadow-2xs">
            <span class="w-2 h-2 rounded-full bg-[#EA580C]"></span>
            <span>Mes Fundador · $4.999 el primer mes</span>
          </div>

          <h1 class="font-headline font-extrabold text-[1.75rem] sm:text-5xl lg:text-[3.35rem] text-[#1C1917] tracking-tight leading-[1.08]">
            Tu propia app de turnos, lista para tus clientes.
          </h1>

          <p class="text-sm sm:text-lg lg:text-xl text-[#57534E] max-w-2xl mx-auto lg:mx-0 leading-relaxed font-normal">
            Reservan en 2 pasos desde tu enlace de Instagram o WhatsApp, con la identidad de tu negocio y entrega lista para usar desde el primer día. Vos elegís el estilo; nosotros la configuramos por vos.
          </p>

          <div class="pt-0.5 sm:pt-1 flex flex-col items-center lg:items-start gap-2">
            <a href="#showroom" id="hero-cta-primary" class="px-7 sm:px-8 py-3.5 sm:py-4 rounded-2xl wg-cta-primary font-headline font-bold text-base sm:text-lg inline-flex items-center gap-2.5 cursor-pointer">
              <span>Probar el sistema en vivo</span>
              <span aria-hidden="true">&darr;</span>
            </a>
            <p id="hero-trust-note" class="text-xs sm:text-[13px] font-medium text-[#78716C]">
              Soporte local en Tucumán · Sin instalaciones
            </p>
          </div>
        </div>

        <!-- 3 Micro-tarjetas Warm Glass: debajo del CTA en Mobile, orbitando sin pisar a Lumi en Desktop -->
        <div class="wg-hero-floats grid grid-cols-1 sm:grid-cols-3 gap-2 w-full mt-1">
          <div data-hero-float-card="1" class="wg-float-card rounded-2xl px-3.5 py-2.5 inline-flex items-center justify-center lg:justify-start gap-2 text-xs font-semibold text-[#1C1917]">
            <span class="material-symbols-outlined text-base text-[#EA580C] shrink-0" aria-hidden="true">bolt</span>
            <span>App web lista en el día</span>
          </div>
          <div data-hero-float-card="2" class="wg-float-card rounded-2xl px-3.5 py-2.5 inline-flex items-center justify-center lg:justify-start gap-2 text-xs font-semibold text-[#1C1917]">
            <span class="material-symbols-outlined text-base text-emerald-600 shrink-0" aria-hidden="true">payments</span>
            <span>Seña directa a tu Alias</span>
          </div>
          <div data-hero-float-card="3" class="wg-float-card rounded-2xl px-3.5 py-2.5 inline-flex items-center justify-center lg:justify-start gap-2 text-xs font-semibold text-[#1C1917]">
            <span class="material-symbols-outlined text-base text-amber-600 shrink-0" aria-hidden="true">chat</span>
            <span>Recordatorios por WhatsApp</span>
          </div>
        </div>
      </div>
    </section>
  `;
}
