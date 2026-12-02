// Archivo: js/showcase_v11/showcase_admin_ui.js
// Seccion 2 del Showroom V2 Warm Glass: Lumi libre, Panel de Administracion con tabs e iframe vivo (< 95L)

import { SVG, esc } from './showcase_v2_ui.js';

export function renderAdminSelectorMarkup(state) {
  const curLvl = state.currentLevel;
  const levels = Object.values(state.levels);
  return `
    <div id="showroom-admin-selector-bar" class="max-w-md mx-auto">
      <div id="showroom-level-tabs" role="tablist" aria-label="Elegir nivel del panel" class="p-1.5 rounded-2xl wg-glass-card grid grid-cols-3 gap-1.5">
        ${levels.map((l) => {
          const on = curLvl === l.id;
          return `<button type="button" id="btn-showroom-level-${l.id}" data-showroom-level="${l.id}" role="tab" aria-selected="${on}" class="py-2.5 px-3 rounded-xl text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer truncate border ${on ? 'wg-tab-active font-bold' : 'border-transparent text-[#57534E] hover:text-[#1C1917] hover:bg-white/60 font-semibold'}">
            <span class="truncate">${esc(l.shortLabel)}</span>
          </button>`;
        }).join('')}
      </div>
    </div>`;
}

export function renderAdminValueCard(state) {
  const l = state.getCurrentLevel(), r = state.getCurrentRubro();
  return `
    <div id="showroom-admin-value-card" class="rounded-3xl wg-glass-card p-6 sm:p-7 space-y-5">
      <div class="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#E2D8CB]">
        <span class="text-xs font-bold px-3 py-1 rounded-full border tabular-nums ${l.badgeClass}">${esc(l.badge)}</span>
        <span class="text-xs font-semibold text-[#57534E] truncate">${esc(r.bizName)}</span>
      </div>
      <p class="text-sm text-[#57534E] leading-relaxed">${esc(l.summary)}</p>
      <div class="space-y-2.5 pt-1">
        <div class="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#1C1917]">${SVG.store}<span>Qué suma el Plan ${esc(l.shortLabel)}</span></div>
        <ul class="space-y-2.5">${l.ownerBenefits.map(t => `<li class="flex items-start gap-2 text-xs sm:text-sm text-[#292524] leading-snug">${SVG.check}<span>${esc(t)}</span></li>`).join('')}</ul>
      </div>
      <div class="pt-2 space-y-2.5">
        <a id="btn-showroom-activate" href="${esc(state.getActivateEmpezarUrl())}" class="group w-full py-4 px-5 rounded-2xl wg-cta-primary font-headline font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 tabular-nums">
          <span>Elegir Plan ${esc(l.shortLabel)} · $4.999 primer mes &rarr;</span>
        </a>
        <p class="text-xs text-center text-[#78716C] tabular-nums">Mes Fundador $4.999 el primer mes · Luego ${esc(l.regularPrice)}.</p>
      </div>
    </div>`;
}

export function renderAdminSectionShell(state) {
  const l = state.getCurrentLevel();
  return `
    <section id="showroom-admin" class="py-12 sm:py-16 lg:py-20 border-t border-[#E2D8CB] bg-[#F1EBE3]/45">
      <div class="max-w-[1320px] mx-auto px-4 sm:px-8 space-y-7">
        <div class="text-center max-w-3xl mx-auto space-y-2.5">
          <span class="inline-flex items-center px-3.5 py-1 rounded-full bg-[#FFF7ED] border border-[#FDBA74] text-[#9A3412] text-[11px] font-bold uppercase tracking-widest">PANEL DE ADMINISTRACIÓN</span>
          <h2 class="font-headline font-extrabold text-2xl sm:text-3xl lg:text-4xl text-[#1C1917] tracking-tight leading-tight">
            Elegí cómo administrar tu agenda
          </h2>
          <p class="text-[#57534E] text-sm sm:text-base leading-relaxed max-w-2xl mx-auto">
            Recorré los tres niveles del panel y conocé qué herramientas suma cada plan.
          </p>
        </div>
        <div id="lumi-slot-admin" class="wg-lumi-slot max-w-2xl mx-auto flex items-center justify-center gap-3.5 sm:gap-4 px-1">
          <div id="lumi-visual-admin" data-lumi-visual="admin" class="wg-lumi-visual w-[72px] h-[72px] lg:w-[88px] lg:h-[88px] shrink-0" aria-hidden="true">
            <img class="wg-lumi-media is-active" src="/assets/mascot/mascot_poster.webp" alt="" aria-hidden="true" />
          </div>
          <div class="min-w-0 text-left space-y-0.5">
            <span class="block text-[10px] font-bold uppercase tracking-[0.16em] text-[#EA580C]">LUMI</span>
            <p id="lumi-line-admin" class="text-xs sm:text-sm font-medium text-[#292524] leading-snug">
              Plan Turnos: catálogo, horarios partidos, feriados y señas en un solo lugar.
            </p>
          </div>
        </div>
        <div id="showroom-admin-selector-host">${renderAdminSelectorMarkup(state)}</div>
        <div class="grid grid-cols-1 lg:grid-cols-[minmax(520px,550px)_minmax(0,430px)] gap-8 lg:gap-10 items-center justify-center max-w-[1040px] mx-auto">
          <div class="flex flex-col items-center gap-3.5 w-full">
            <div id="showroom-admin-desktop-viewer" class="wg-showroom-admin-frame mx-auto relative">
              <div id="showroom-admin-desktop-loader" class="absolute inset-0 flex items-center justify-center bg-[#FAF8F5] z-10 pointer-events-none">
                <div class="w-6 h-6 border-2 border-[#EA580C] border-t-transparent rounded-full animate-spin"></div>
              </div>
              <iframe id="showroom-admin-iframe" src="about:blank" title="Panel de administración en vivo" class="w-full h-full border-0 bg-white block"></iframe>
            </div>
            <button type="button" id="btn-open-admin-fullscreen" data-open-fullscreen="admin" class="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full wg-cta-secondary text-xs sm:text-sm font-bold cursor-pointer">
              ${SVG.expand}
              <span id="btn-open-admin-fullscreen-label">Probar Panel ${esc(l.shortLabel)} en pantalla completa</span>
            </button>
          </div>
          <div id="showroom-admin-value-host" class="w-full">${renderAdminValueCard(state)}</div>
        </div>
      </div>
    </section>`;
}
