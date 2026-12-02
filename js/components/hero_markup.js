// Archivo: js/components/hero_markup.js
// Hero Split Warm Glass con Lumi 16:9 libre y franja horizontal de 3 tags al pie (< 65L)

export function getHeroMarkup() {
  return `
    <section id="soluciones" class="relative pt-3 pb-10 sm:pt-8 sm:pb-14 lg:pt-14 lg:pb-20 max-w-[1320px] mx-auto px-4 sm:px-8 component-enter">
      <div class="wg-hero-grid">
        <!-- Escenario Visual de Lumi: 16:9 libre sin bordes ni tarjetas encima -->
        <div class="wg-hero-stage">
          <div class="flex flex-col items-center justify-center w-full">
            <div id="hero-mascot-mount" data-lumi-visual="hero" class="wg-lumi-visual w-[280px] h-[158px] sm:w-[320px] sm:h-[180px] lg:w-[390px] lg:h-[220px] xl:w-[420px] xl:h-[236px]" aria-hidden="true">
              <img data-lumi-clip="poster" class="wg-lumi-media is-active" src="/assets/mascot/mascot_poster.webp" alt="" aria-hidden="true" />
            </div>
            <p id="lumi-line-hero" class="text-xs sm:text-[13px] font-medium text-[#57534E] text-center max-w-[280px] leading-snug mt-2">
              Elegí tu rubro abajo y probá cómo reservan tus clientes.
            </p>
          </div>
        </div>

        <!-- Columna Editorial: Pill + H1 + Bajada + CTA primario -->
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
          </div>
        </div>

        <!-- 3 Micro-tarjetas Warm Glass: franja horizontal conjunta al pie del Hero -->
        <div class="wg-hero-floats grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3.5 w-full max-w-4xl mx-auto mt-2 lg:mt-0">
          <div data-hero-float-card="1" class="wg-float-card rounded-2xl px-4 py-2.5 inline-flex items-center justify-center gap-2 text-xs font-semibold text-[#1C1917]">
            <span class="material-symbols-outlined text-base text-[#EA580C] shrink-0" aria-hidden="true">bolt</span>
            <span>App web lista en el día</span>
          </div>
          <div data-hero-float-card="2" class="wg-float-card rounded-2xl px-4 py-2.5 inline-flex items-center justify-center gap-2 text-xs font-semibold text-[#1C1917]">
            <span class="material-symbols-outlined text-base text-emerald-600 shrink-0" aria-hidden="true">payments</span>
            <span>Seña directa a tu Alias</span>
          </div>
          <div data-hero-float-card="3" class="wg-float-card rounded-2xl px-4 py-2.5 inline-flex items-center justify-center gap-2 text-xs font-semibold text-[#1C1917]">
            <span class="material-symbols-outlined text-base text-amber-600 shrink-0" aria-hidden="true">chat</span>
            <span>Recordatorios automáticos por WhatsApp</span>
          </div>
        </div>
      </div>
    </section>
  `;
}
