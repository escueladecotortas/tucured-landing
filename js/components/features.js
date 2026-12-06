// Archivo: js/components/features.js
// Diferenciales Warm Glass Pastel Gaussiano: Grilla 3x2 Desktop + Deck Stories Mobile (< 125L)

const DIFFERENTIALS = [
  {
    icon: 'payments',
    tone: 'peach',
    accent: '#EA580C',
    title: 'Señas directas a tu Alias o CBU',
    desc: 'Definís seña fija o porcentaje según cada servicio. Tu cliente copia tu Alias en un toque y te transfiere directo a tu cuenta bancaria o billetera, con total autonomía y sin intermediarios.'
  },
  {
    icon: 'schedule',
    tone: 'amber',
    accent: '#D97706',
    title: 'Horarios partidos y feriados actualizados',
    desc: 'Configurás jornada corrida o con corte de siesta día por día. El calendario incorpora los feriados nacionales automáticamente cada año para que elijas con un clic cuándo abrir o cerrar.'
  },
  {
    icon: 'perm_media',
    tone: 'coral',
    accent: '#E11D48',
    title: 'Portadas exclusivas listas para usar',
    desc: 'Elegís entre nuestra galería de fotos y videos animados —que reservamos en exclusiva para tu comercio apenas activás— o sumás tu propio material cuando quieras.'
  },
  {
    icon: 'mark_chat_read',
    tone: 'mint',
    accent: '#059669',
    title: 'Avisos por WhatsApp sin vincular tu celular',
    desc: 'Confirmaciones y recordatorios 24 hs y 2 hs antes enviados desde la central oficial de Tucu Red con el nombre de tu negocio, sin escanear QR ni arriesgar tu línea. Cada mensaje incluye un toque directo a tu WhatsApp para consultas.'
  },
  {
    icon: 'support_agent',
    tone: 'sky',
    accent: '#0284C7',
    title: 'Puesta en marcha en el día con soporte local',
    desc: 'Elegís el estilo visual en minutos y nosotros dejamos cargados tus servicios, horarios y datos, con acompañamiento directo en Tucumán para que salgas a tomar turnos hoy mismo.'
  },
  {
    icon: 'trending_up',
    tone: 'lavender',
    accent: '#7C3AED',
    title: 'Una app que acompaña tu crecimiento',
    desc: 'Comenzás con una agenda ágil para trabajar de forma independiente y, a medida que sumás volumen o equipo, activás cartera de clientes, agenda múltiple y control de espacios dentro del mismo sistema.'
  }
];

export function renderFeatures(containerId = 'app-features') {
  const container = document.getElementById(containerId);
  if (!container) return;

  container.innerHTML = `
    <section id="certezas" class="py-14 sm:py-16 lg:py-24 max-w-[1320px] mx-auto px-4 sm:px-8 component-enter">
      <div class="text-center max-w-3xl mx-auto mb-8 sm:mb-12 space-y-3">
        <div class="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#FFF7ED] border border-[#FDBA74] text-[#9A3412] text-[11px] font-bold uppercase tracking-widest font-headline">
          <span>POR QUÉ TUCU RED</span>
        </div>
        <h2 class="font-headline font-extrabold text-3xl sm:text-4xl lg:text-5xl text-[#1C1917] tracking-tight leading-tight">
          Diseñado para la forma real en que trabajás
        </h2>
        <p class="text-[#57534E] text-base sm:text-lg leading-relaxed">
          Cada detalle está pensado para darle a tu negocio presencia propia, orden diario y control total.
        </p>
      </div>

      <div data-features-deck-chrome class="md:hidden mb-3 space-y-2">
        <div class="wg-deck-bars" role="tablist" aria-label="Diferenciales de Tucu Red">
          ${DIFFERENTIALS.map((_, idx) => `
            <button type="button" data-deck-bar="${idx}" class="wg-deck-bar-btn" aria-label="Ver diferencial ${idx + 1} de ${DIFFERENTIALS.length}" aria-pressed="${idx === 0 ? 'true' : 'false'}">
              <span class="wg-deck-bar-track"><span class="wg-deck-bar-fill"></span></span>
            </button>
          `).join('')}
        </div>
        <div class="flex items-center justify-between px-0.5">
          <div class="flex items-center gap-2">
            <span data-deck-counter class="text-xs font-bold text-[#57534E] tabular-nums">1 / ${DIFFERENTIALS.length}</span>
            <span data-deck-status aria-hidden="true" class="hidden text-[11px] font-semibold text-[#9A3412] transition-opacity">En pausa</span>
          </div>
          <div class="flex items-center gap-1.5">
            <button type="button" data-deck-prev aria-label="Diferencial anterior" class="w-8 h-8 rounded-full wg-glass-pill inline-flex items-center justify-center text-[#1C1917] cursor-pointer">
              <span class="material-symbols-outlined text-base leading-none">chevron_left</span>
            </button>
            <button type="button" data-deck-next aria-label="Siguiente diferencial" class="w-8 h-8 rounded-full wg-glass-pill inline-flex items-center justify-center text-[#1C1917] cursor-pointer">
              <span class="material-symbols-outlined text-base leading-none">chevron_right</span>
            </button>
          </div>
        </div>
      </div>

      <div id="features-deck-grid" data-deck-dir="next" class="wg-features-deck grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        ${DIFFERENTIALS.map((item, idx) => `
          <article data-deck-card="${idx}" data-feature-tone="${item.tone}" data-feature-accent="${item.accent}" class="wg-feature-card${idx === 0 ? ' is-deck-active' : ''} rounded-3xl transition-all">
            <div class="wg-feature-glass p-6 sm:p-7 space-y-4">
              <div class="wg-feature-icon w-12 h-12 rounded-2xl flex items-center justify-center shadow-2xs shrink-0">
                <span class="material-symbols-outlined text-2xl">${item.icon}</span>
              </div>
              <h3 class="font-headline font-bold text-lg text-[#1C1917] leading-snug">
                ${item.title}
              </h3>
              <p class="text-[13px] sm:text-sm text-[#44403C] leading-relaxed font-normal">
                ${item.desc}
              </p>
            </div>
          </article>
        `).join('')}
      </div>
    </section>
  `;
}
