// Archivo: js/showcase_v11/showcase_v2_ui.js
// Seccion 1 del Showroom V2 Warm Glass: App de Turnos (#showroom-cliente) con marco 9:16 (< 130L)

import { CLIENT_EXPERIENCE_BENEFITS } from './showcase_state.js';

export const SVG = {
  check: '<svg class="w-4 h-4 shrink-0 text-emerald-600 mt-0.5" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/></svg>',
  phone: '<svg class="w-4 h-4 shrink-0 text-[#EA580C]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><rect x="7" y="2" width="10" height="20" rx="2"/><path stroke-linecap="round" d="M11 18h2"/></svg>',
  store: '<svg class="w-4 h-4 shrink-0 text-[#EA580C]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M3 9l1.5-4.5h15L21 9v1a2 2 0 01-4 0 2 2 0 01-4 0 2 2 0 01-4 0V9zm2 3v7h14v-7"/></svg>',
  expand: '<svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2.1" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
  arrow: '<svg class="w-4 h-4 shrink-0 transition-transform group-hover:translate-x-0.5" fill="none" stroke="currentColor" stroke-width="2.3" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M5 12h14m-6-6l6 6-6 6"/></svg>'
};

export const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function renderClientToggleMarkup(state) {
  const on = Boolean(state.clientMultiStaff);
  return `
    <div class="flex justify-center">
      <label for="chk-client-multistaff" class="inline-flex items-center gap-3 px-4 py-2.5 rounded-full wg-glass-pill shadow-2xs text-xs sm:text-sm hover:border-[#FDBA74] cursor-pointer select-none transition-colors max-w-full">
        <span class="relative inline-flex items-center shrink-0">
          <input type="checkbox" id="chk-client-multistaff" ${on ? 'checked' : ''} class="sr-only peer">
          <span class="w-10 h-5 rounded-full bg-[#E2D8CB] peer-checked:bg-[#EA580C] transition-colors block"></span>
          <span class="absolute left-0.5 top-0.5 w-4 h-4 rounded-full bg-white shadow-xs transition-transform ${on ? 'translate-x-5' : ''}"></span>
        </span>
        <span class="font-semibold text-[#1C1917]">Activar selección de especialista o espacio <span class="text-[#78716C] font-medium">(función incluida en Plan Equipos)</span></span>
      </label>
    </div>`;
}

export function renderClientMobileCard(state) {
  const r = state.getCurrentRubro();
  return `
    <div id="showroom-mobile-client-card" class="relative w-full rounded-3xl overflow-hidden shadow-lg aspect-[4/5] wg-mobile-cover-card max-h-[540px] bg-[#292524] text-white flex flex-col justify-between">
      <img src="${esc(r.poster)}" alt="${esc(r.bizName)}" class="absolute inset-0 w-full h-full object-cover object-center pointer-events-none" loading="eager">
      <video id="showroom-mobile-video" class="absolute inset-0 w-full h-full object-cover object-center pointer-events-none" autoplay muted loop playsinline preload="metadata" poster="${esc(r.poster)}">
        <source src="${esc(r.video)}" type="video/mp4">
      </video>
      <div class="absolute inset-0 bg-gradient-to-t from-[#292524]/90 via-[#292524]/30 to-transparent pointer-events-none"></div>
      <div class="relative z-10 p-4 flex items-center justify-start">
        <span class="px-3 py-1 rounded-full bg-white/25 backdrop-blur-md border border-white/30 text-[11px] font-semibold text-white">${esc(r.shortLabel)}</span>
      </div>
      <div class="relative z-10 p-5 space-y-3">
        <div class="flex items-center gap-3 min-w-0">
          <img src="${esc(r.logo)}" alt="Logo ${esc(r.bizName)}" class="w-11 h-11 rounded-xl object-contain bg-white p-1 shrink-0 shadow-sm">
          <div class="min-w-0">
            <p class="text-[10px] font-bold uppercase tracking-[0.18em] text-[#FDBA74]">PORTADA EN VIVO</p>
            <h3 class="text-xl font-bold text-white leading-tight truncate">${esc(r.bizName)}</h3>
            <p class="text-xs text-white/90 truncate">${esc(r.tagline)}</p>
          </div>
        </div>
        <button type="button" id="btn-open-client-fullscreen" data-open-fullscreen="client" class="w-full py-3.5 px-4 rounded-2xl wg-cta-primary font-bold text-sm flex items-center justify-center gap-2 cursor-pointer">
          ${SVG.expand}
          <span>Probar en pantalla completa</span>
        </button>
      </div>
    </div>`;
}

export function renderClientEditorialCard(state) {
  const r = state.getCurrentRubro(), on = Boolean(state.clientMultiStaff);
  return `
    <div id="showroom-client-editorial-card" class="rounded-3xl wg-glass-card p-6 sm:p-7 space-y-5">
      <div class="flex items-center gap-3 pb-4 border-b border-[#E2D8CB]">
        <div class="flex items-center gap-3 min-w-0">
          <img src="${esc(r.logo)}" alt="Logo ${esc(r.bizName)}" class="w-11 h-11 rounded-xl object-contain bg-white border border-[#E2D8CB] p-1 shrink-0">
          <div class="min-w-0">
            <h3 class="font-headline font-bold text-base text-[#1C1917] truncate">${esc(r.bizName)}</h3>
            <p class="text-xs text-[#57534E] truncate">${esc(r.shortLabel)} · ${on ? 'Con elección de especialista o espacio' : 'Agenda directa'}</p>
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
        <div class="space-y-4">
          <div id="showroom-carousel-host"></div>
          <div id="showroom-client-toggle-host">${renderClientToggleMarkup(state)}</div>
        </div>
        <div class="grid grid-cols-1 lg:grid-cols-[390px_minmax(0,440px)] gap-8 lg:gap-10 items-center justify-center max-w-[900px] mx-auto">
          <div class="flex flex-col items-center gap-3 w-full">
            <div id="showroom-client-desktop-viewer" class="hidden lg:block wg-phone-frame-916 mx-auto relative">
              <div id="showroom-client-desktop-loader" class="absolute inset-0 flex items-center justify-center bg-[#FAF8F5] z-10 pointer-events-none">
                <div class="w-6 h-6 border-2 border-[#EA580C] border-t-transparent rounded-full animate-spin"></div>
              </div>
              <iframe id="showroom-client-iframe" src="about:blank" title="App de turnos en vivo" class="w-full h-full border-0 bg-white block"></iframe>
            </div>
            <button type="button" data-open-fullscreen="client" class="hidden lg:inline-flex items-center gap-1.5 px-4 py-2 rounded-full wg-cta-secondary text-xs font-bold cursor-pointer">
              ${SVG.expand}
              <span>Ver en pantalla completa</span>
            </button>
            <div id="showroom-client-mobile-host" class="w-full lg:hidden">${renderClientMobileCard(state)}</div>
          </div>
          <div id="showroom-client-editorial-host" class="w-full">${renderClientEditorialCard(state)}</div>
        </div>
      </div>
    </section>`;
}
