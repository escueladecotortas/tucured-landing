// Archivo: js/showcase_v11/showcase_v2_ui.js
// Seccion 1 del Showroom V2 Warm Glass: Lumi libre, App de Turnos (#showroom-cliente) e iframe vivo (< 95L)

import { CLIENT_EXPERIENCE_BENEFITS } from './showcase_state.js';

export const SVG = {
  check: '<svg class="w-4 h-4 shrink-0 text-emerald-600 mt-0.5" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/></svg>',
  phone: '<svg class="w-4 h-4 shrink-0 text-[#EA580C]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><rect x="7" y="2" width="10" height="20" rx="2"/><path stroke-linecap="round" d="M11 18h2"/></svg>',
  store: '<svg class="w-4 h-4 shrink-0 text-[#EA580C]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M3 9l1.5-4.5h15L21 9v1a2 2 0 01-4 0 2 2 0 01-4 0 2 2 0 01-4 0V9zm2 3v7h14v-7"/></svg>',
  expand: '<svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2.1" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
  arrow: '<svg class="w-4 h-4 shrink-0 transition-transform group-hover:translate-x-0.5" fill="none" stroke="currentColor" stroke-width="2.3" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M5 12h14m-6-6l6 6-6 6"/></svg>'
};

export const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function renderClientEditorialCard(state) {
  const r = state.getCurrentRubro();
  return `
    <div id="showroom-client-editorial-card" class="rounded-3xl wg-glass-card p-6 sm:p-7 space-y-5">
      <div class="flex items-center gap-3 pb-4 border-b border-[#E2D8CB]">
        <div class="flex items-center gap-3 min-w-0">
          <img src="${esc(r.logo)}" alt="Logo ${esc(r.bizName)}" class="w-11 h-11 rounded-xl object-contain bg-white border border-[#E2D8CB] p-1 shrink-0">
          <div class="min-w-0">
            <h3 class="font-headline font-bold text-base text-[#1C1917] truncate">${esc(r.bizName)}</h3>
            <p class="text-xs text-[#57534E] truncate">${esc(r.shortLabel)} · Agenda directa</p>
          </div>
        </div>
      </div>
      <p class="text-sm text-[#57534E] leading-relaxed">
        Una app de turnos clara y rápida que se abre directo desde el enlace de tu perfil, con la estética de tu comercio y lista para reservar en 2 pasos.
      </p>
      <div class="space-y-2.5">
        <div class="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#1C1917]">${SVG.phone}<span>Lo que vive tu cliente</span></div>
        <ul class="space-y-2.5">${CLIENT_EXPERIENCE_BENEFITS.map(t => `<li class="flex items-start gap-2 text-xs sm:text-sm text-[#292524] leading-snug">${SVG.check}<span>${esc(t)}</span></li>`).join('')}</ul>
      </div>
      <div class="pt-1">
        <a href="#showroom-admin" id="btn-scroll-to-admin" class="group w-full py-3.5 px-5 rounded-2xl wg-cta-secondary font-headline font-extrabold text-sm flex items-center justify-center gap-2">
          <span>Ver el panel de administración</span>
          <span aria-hidden="true">&darr;</span>
        </a>
      </div>
    </div>`;
}

export function renderClientSectionShell(state) {
  return `
    <section id="showroom-cliente" class="py-12 sm:py-16 lg:py-20">
      <div class="max-w-[1320px] mx-auto px-4 sm:px-8 space-y-7">
        <div class="text-center max-w-3xl mx-auto space-y-2.5">
          <span class="inline-flex items-center px-3.5 py-1 rounded-full bg-[#FFF7ED] border border-[#FDBA74] text-[#9A3412] text-[11px] font-bold uppercase tracking-widest">VISTA DE TUS CLIENTES</span>
          <h2 class="font-headline font-extrabold text-2xl sm:text-3xl lg:text-4xl text-[#1C1917] tracking-tight leading-tight">
            Probá la app de turnos en vivo
          </h2>
          <p class="text-[#57534E] text-sm sm:text-base leading-relaxed max-w-2xl mx-auto">
            Seleccioná un rubro y recorré cómo reservan tus clientes desde el celular.
          </p>
        </div>
        <div id="lumi-slot-client" class="wg-lumi-slot max-w-2xl mx-auto flex items-center justify-center gap-3.5 sm:gap-4 px-1">
          <div id="lumi-visual-client" data-lumi-visual="client" class="wg-lumi-visual w-[72px] h-[72px] lg:w-[88px] lg:h-[88px] shrink-0" aria-hidden="true">
            <img class="wg-lumi-media is-active" src="/assets/mascot/mascot_poster.webp" alt="" aria-hidden="true" />
          </div>
          <div class="min-w-0 text-left space-y-0.5">
            <span class="block text-[10px] font-bold uppercase tracking-[0.16em] text-[#EA580C]">LUMI</span>
            <p id="lumi-line-client" class="text-xs sm:text-sm font-medium text-[#292524] leading-snug">
              Así entran desde tu enlace de Instagram y eligen corte y horario en 2 pasos.
            </p>
          </div>
        </div>
        <div class="space-y-4">
          <div id="showroom-carousel-host"></div>
        </div>
        <div class="grid grid-cols-1 lg:grid-cols-[390px_minmax(0,440px)] gap-8 lg:gap-10 items-center justify-center max-w-[900px] mx-auto">
          <div class="flex flex-col items-center gap-3.5 w-full">
            <div id="showroom-client-desktop-viewer" class="wg-showroom-client-frame mx-auto relative">
              <div id="showroom-client-desktop-loader" class="absolute inset-0 flex items-center justify-center bg-[#FAF8F5] z-10 pointer-events-none">
                <div class="w-6 h-6 border-2 border-[#EA580C] border-t-transparent rounded-full animate-spin"></div>
              </div>
              <iframe id="showroom-client-iframe" src="about:blank" title="App de turnos en vivo" class="w-full h-full border-0 bg-white block"></iframe>
            </div>
            <button type="button" id="btn-open-client-fullscreen" data-open-fullscreen="client" class="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full wg-cta-secondary text-xs sm:text-sm font-bold cursor-pointer">
              ${SVG.expand}
              <span>Probar en pantalla completa</span>
            </button>
          </div>
          <div id="showroom-client-editorial-host" class="w-full">${renderClientEditorialCard(state)}</div>
        </div>
      </div>
    </section>`;
}
