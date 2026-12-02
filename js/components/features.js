// Archivo: js/components/features.js
// Diferenciales Warm Glass (6 tarjetas oficiales sin jerga ni datos obsoletos < 95L)

const DIFFERENTIALS = [
  {
    icon: 'payments',
    title: 'Señas directas a tu Alias o CBU',
    desc: 'Definís seña fija o porcentaje según cada servicio. Tu cliente copia tu Alias en un toque y te transfiere directo a tu cuenta bancaria o billetera, con total autonomía y sin intermediarios.'
  },
  {
    icon: 'schedule',
    title: 'Horarios partidos y feriados actualizados',
    desc: 'Configurás jornada corrida o con corte de siesta día por día. El calendario incorpora los feriados nacionales automáticamente cada año para que elijas con un clic cuándo abrir o cerrar.'
  },
  {
    icon: 'perm_media',
    title: 'Portadas exclusivas listas para usar',
    desc: 'Elegís entre nuestra galería de fotos y videos animados —que reservamos en exclusiva para tu comercio apenas activás— o sumás tu propio material cuando quieras.'
  },
  {
    icon: 'mark_chat_read',
    title: 'Recordatorios automáticos por WhatsApp',
    desc: 'Tu app envía avisos 24 hs y 2 hs antes de cada cita para acompañar la puntualidad de tus clientes, permitiéndoles confirmar o reprogramar con claridad desde su comprobante.'
  },
  {
    icon: 'support_agent',
    title: 'Puesta en marcha en el día con soporte local',
    desc: 'Elegís el estilo visual en minutos y nosotros dejamos cargados tus servicios, horarios y datos, con acompañamiento directo en Tucumán para que salgas a tomar turnos hoy mismo.'
  },
  {
    icon: 'trending_up',
    title: 'Una app que acompaña tu crecimiento',
    desc: 'Comenzás con una agenda ágil para trabajar de forma independiente y, a medida que sumás volumen o equipo, activás cartera de clientes, agenda múltiple y control de espacios dentro del mismo sistema.'
  }
];

export function renderFeatures(containerId = 'app-features') {
  const container = document.getElementById(containerId);
  if (!container) return;

  container.innerHTML = `
    <section id="certezas" class="py-16 lg:py-24 max-w-[1320px] mx-auto px-4 sm:px-8 component-enter">
      <div class="text-center max-w-3xl mx-auto mb-12 space-y-3">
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

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        ${DIFFERENTIALS.map(item => `
          <article class="wg-glass-card rounded-3xl p-6 sm:p-7 hover:border-[#FDBA74] transition-all space-y-4">
            <div class="w-12 h-12 rounded-2xl bg-[#FFF7ED] border border-[#FDBA74] text-[#EA580C] flex items-center justify-center shadow-2xs">
              <span class="material-symbols-outlined text-2xl">${item.icon}</span>
            </div>
            <h3 class="font-headline font-bold text-lg text-[#1C1917] leading-snug">
              ${item.title}
            </h3>
            <p class="text-xs sm:text-sm text-[#57534E] leading-relaxed font-normal">
              ${item.desc}
            </p>
          </article>
        `).join('')}
      </div>
    </section>
  `;
}
