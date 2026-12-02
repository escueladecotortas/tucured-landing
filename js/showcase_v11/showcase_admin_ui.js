// Archivo: js/showcase_v11/showcase_admin_ui.js
// Seccion 2 del Showroom V2 Warm Glass: Panel de Administracion con tabs centrados y marco 9:16 (< 115L)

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

export function renderAdminMobileCard(state) {
  const r = state.getCurrentRubro(), l = state.getCurrentLevel(), m = l.mobileMeta;
  return `
    <div id="showroom-mobile-admin-card" class="w-full rounded-3xl wg-glass-card p-5 space-y-4 text-[#1C1917]">
      <div class="flex items-start justify-between gap-3">
        <div class="flex items-center gap-3 min-w-0">
          <img src="${esc(r.logo)}" alt="Logo ${esc(r.bizName)}" class="w-12 h-12 rounded-xl object-contain bg-white border border-[#E2D8CB] p-1 shrink-0">
          <div class="min-w-0">
            <p class="text-[10px] font-bold uppercase tracking-wider text-[#78716C]">PANEL DE ADMINISTRACIÓN · ${esc(m.badge)}</p>
            <h3 class="text-base font-bold text-[#1C1917] truncate">${esc(m.title)}</h3>
            <p class="text-xs font-medium text-[#57534E] truncate">${esc(r.bizName)}</p>
          </div>
        </div>
        <span class="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold shrink-0">Turnero Abierto</span>
      </div>
      <div class="grid grid-cols-3 gap-2 tabular-nums">
        ${m.kpis.map(([k, v]) => `<div class="p-2.5 rounded-2xl bg-white/85 border border-[#E2D8CB]"><span class="block text-[10px] font-semibold text-[#78716C] truncate">${esc(k)}</span><strong class="block text-sm font-bold text-[#1C1917] mt-0.5 truncate">${esc(v)}</strong></div>`).join('')}
      </div>
      <div class="rounded-2xl bg-white/85 border border-[#E2D8CB] divide-y divide-[#F1EBE3]">
        ${m.rows.map(([tm, sub, st]) => `<div class="px-3 py-2 flex items-center justify-between gap-2 text-xs tabular-nums"><div class="min-w-0"><strong class="font-semibold text-[#1C1917]">${esc(tm)}</strong><span class="text-[#57534E] ml-1.5 truncate">${esc(sub)}</span></div><span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#F1EBE3] text-[#292524] shrink-0">${esc(st)}</span></div>`).join('')}
      </div>
      <div class="flex flex-wrap gap-1.5">
        ${m.chips.map(ch => `<span class="px-2.5 py-1 rounded-full bg-white/85 border border-[#E2D8CB] text-[11px] font-semibold text-[#292524]">${esc(ch)}</span>`).join('')}
      </div>
      <button type="button" id="btn-open-admin-fullscreen" data-open-fullscreen="admin" class="w-full py-3.5 px-4 rounded-2xl wg-cta-primary font-bold text-sm flex items-center justify-center gap-2 cursor-pointer">
        ${SVG.expand}
        <span>Probar Panel ${esc(l.shortLabel)} en pantalla completa</span>
      </button>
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
        <div id="showroom-admin-selector-host">${renderAdminSelectorMarkup(state)}</div>
        <div class="grid grid-cols-1 lg:grid-cols-[minmax(520px,550px)_minmax(0,430px)] gap-8 lg:gap-10 items-center justify-center max-w-[1040px] mx-auto">
          <div class="flex flex-col items-center gap-3 w-full">
            <div id="showroom-admin-desktop-viewer" class="hidden lg:block wg-tablet-frame mx-auto relative">
              <div id="showroom-admin-desktop-loader" class="absolute inset-0 flex items-center justify-center bg-[#FAF8F5] z-10 pointer-events-none">
                <div class="w-6 h-6 border-2 border-[#EA580C] border-t-transparent rounded-full animate-spin"></div>
              </div>
              <iframe id="showroom-admin-iframe" src="about:blank" title="Panel de administración en vivo" class="w-full h-full border-0 bg-white block"></iframe>
            </div>
            <button type="button" data-open-fullscreen="admin" class="hidden lg:inline-flex items-center gap-1.5 px-4 py-2 rounded-full wg-cta-secondary text-xs font-bold cursor-pointer">
              ${SVG.expand}
              <span>Ver en pantalla completa</span>
            </button>
            <div id="showroom-admin-mobile-host" class="w-full lg:hidden">${renderAdminMobileCard(state)}</div>
          </div>
          <div id="showroom-admin-value-host" class="w-full">${renderAdminValueCard(state)}</div>
        </div>
      </div>
    </section>`;
}
