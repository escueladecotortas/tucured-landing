// Archivo: js/components/hero_markup.js
// Hero Split Warm Glass con Lumi 16:9 libre (frame 0 intro sin flash) y 3 tags en fila (< 65L)

import { getFounderCopy } from '../utils/season_window.js';

export function getHeroMarkup() {
  const { heroBadge } = getFounderCopy();
  return `
    <section id="soluciones" class="relative pt-2 pb-8 sm:pt-8 sm:pb-14 lg:pt-14 lg:pb-20 max-w-[1320px] mx-auto px-4 sm:px-8 component-enter">
      <div class="wg-hero-grid">
        <!-- Escenario Visual de Lumi: 16:9 libre sin bordes ni tarjetas encima -->
        <div class="wg-hero-stage">
          <div class="flex flex-col items-center justify-center w-full">
            <div id="hero-mascot-mount" data-lumi-visual="hero" class="wg-lumi-visual w-[216px] h-[122px] sm:w-[320px] sm:h-[180px] lg:w-[390px] lg:h-[220px] xl:w-[420px] xl:h-[236px]" aria-hidden="true">
              <video data-lumi-clip="intro" class="wg-lumi-media is-active" src="/assets/mascot/intro.webm" muted playsinline preload="auto" aria-hidden="true"></video>
              <img data-lumi-clip="poster" class="wg-lumi-media" src="/assets/mascot/mascot_poster.webp" alt="" aria-hidden="true" />
            </div>
          </div>
        </div>

        <!-- Columna Editorial: Pill + H1 + Bajada + CTA primario -->
        <div class="wg-hero-editorial space-y-2.5 sm:space-y-5 lg:space-y-6 text-center lg:text-left">
          <div class="inline-flex items-center gap-2 px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full bg-[#FFF7ED] border border-[#FDBA74] text-[#9A3412] text-[11px] sm:text-xs font-extrabold tracking-wide shadow-2xs">
            <span class="w-2 h-2 rounded-full bg-[#EA580C]"></span>
            <span>${heroBadge}</span>
          </div>

          <h1 class="font-headline font-extrabold text-[1.6rem] sm:text-5xl lg:text-[3.35rem] text-[#1C1917] tracking-tight leading-[1.08]">
            Tu propia app de turnos, lista para tus clientes.
          </h1>

          <p class="text-[13px] sm:text-lg lg:text-xl text-[#57534E] max-w-2xl mx-auto lg:mx-0 leading-snug sm:leading-relaxed font-normal">
            Reservan en 2 pasos desde tu enlace de Instagram o WhatsApp, con la identidad de tu negocio y entrega lista para usar desde el primer día. Vos elegís el estilo; nosotros la configuramos por vos.
          </p>

          <div class="pt-0.5 sm:pt-1 flex flex-col items-center lg:items-start gap-2">
            <a href="#showroom" id="hero-cta-primary" class="px-6 sm:px-8 py-3 sm:py-4 rounded-2xl wg-cta-primary font-headline font-bold text-[15px] sm:text-lg inline-flex items-center gap-2.5 cursor-pointer">
              <span>Probar el sistema en vivo</span>
              <span aria-hidden="true">&darr;</span>
            </a>
          </div>
        </div>

        <!-- 3 Etiquetas de Valor: 3 columnas compactas en Mobile y fila horizontal en Desktop -->
        <div class="wg-hero-floats grid grid-cols-3 gap-2 sm:gap-3.5 w-full max-w-4xl mx-auto mt-1 sm:mt-2 lg:mt-0">
          <div data-hero-float-card="1" class="wg-float-card rounded-xl sm:rounded-2xl px-2 py-2 sm:px-4 sm:py-2.5 flex flex-col sm:flex-row items-center justify-center text-center sm:text-left gap-1 sm:gap-2 text-[10.5px] sm:text-xs font-semibold text-[#1C1917] leading-tight">
            <span class="material-symbols-outlined text-[18px] sm:text-base text-[#EA580C] shrink-0" aria-hidden="true">bolt</span>
            <span>App web lista en el día</span>
          </div>
          <div data-hero-float-card="2" class="wg-float-card rounded-xl sm:rounded-2xl px-2 py-2 sm:px-4 sm:py-2.5 flex flex-col sm:flex-row items-center justify-center text-center sm:text-left gap-1 sm:gap-2 text-[10.5px] sm:text-xs font-semibold text-[#1C1917] leading-tight">
            <span class="material-symbols-outlined text-[18px] sm:text-base text-emerald-600 shrink-0" aria-hidden="true">payments</span>
            <span>Seña directa a tu Alias</span>
          </div>
          <div data-hero-float-card="3" class="wg-float-card rounded-xl sm:rounded-2xl px-2 py-2 sm:px-4 sm:py-2.5 flex flex-col sm:flex-row items-center justify-center text-center sm:text-left gap-1 sm:gap-2 text-[10.5px] sm:text-xs font-semibold text-[#1C1917] leading-tight">
            <span class="material-symbols-outlined text-[18px] sm:text-base text-amber-600 shrink-0" aria-hidden="true">chat</span>
            <span>Avisos por WhatsApp sin vincular tu celular</span>
          </div>
        </div>
      </div>
    </section>
  `;
}
