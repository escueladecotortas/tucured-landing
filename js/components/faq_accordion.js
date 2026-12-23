// Archivo: js/components/faq_accordion.js
// Acordeón Minimalista Warm Glass de Preguntas Frecuentes + Consulta por WhatsApp (< 130L)

import { TUCU_RED_PHONE } from '../utils/whatsapp_link.js';
import { getFounderCopy } from '../utils/season_window.js';

const FAQS_DATA = [
  {
    q: '¿Cómo funciona la promoción Mes Fundador de $4.999 del primer mes?',
    a: 'Abonando $4.999 ARS en diciembre por transferencia directa al alias oficial tucured o mediante Mercado Pago cubrís las Fiestas y todo enero completo con el sistema activo en tu local. A partir del siguiente período rige el abono regular del plan elegido ($24.900, $34.900 o $44.900 ARS/mes), sin contratos de permanencia.'
  },
  {
    q: '¿Mis clientes tienen que descargar alguna app o crearse una cuenta?',
    a: 'No. Tus clientes ingresan desde cualquier navegador web del celular, eligen su turno en 2 pasos sin contraseñas y reciben su comprobante online con dirección del local, botón para guardar el turno en el calendario de su celular y enlace para reprogramar o cancelar.'
  },
  {
    q: '¿El sistema respeta el corte de siesta y los feriados argentinos?',
    a: 'Sí. Podés configurar horarios corridos o turnos partidos (Mañana y Tarde con corte de siesta). Además, el calendario de feriados nacionales se actualiza año tras año automáticamente, manteniendo un interruptor individual por mes para abrir fechas puntuales como excepción si decidís atender.'
  },
  {
    q: '¿Cómo cobro las señas de las reservas?',
    a: 'Configurás tu propio Alias y CBU/CVU desde el panel de administración, definís qué servicios exigen seña (en porcentaje o monto fijo) y habilitás tus medios de pago. Tus clientes transfieren directo a tu cuenta sin intermediarios y pueden adjuntar o informar el comprobante desde su comprobante online.'
  },
  {
    q: '¿Puedo cambiar de plan (Turnos, Gestión o Equipos) más adelante?',
    a: 'Sí, la actualización es inmediata. Podés empezar con Turnos o Gestión y escalar a Equipos cuando tu equipo crezca, conservando turnos, fichas de clientes y configuraciones previas.'
  },
  {
    q: '¿Cuánto demoran en entregarme la app de turnos configurada?',
    a: 'Elegís el estilo visual, la portada y los datos de tu local en el asistente guiado y nuestro equipo técnico deja tu app configurada con tus servicios y horarios, lista para usar en el día.'
  },
  {
    q: '¿Cómo funcionan los avisos y recordatorios automáticos por WhatsApp?',
    a: 'Los avisos y recordatorios (confirmación, 24 hs y 2 hs antes; en Equipos además Confirmación y Liberación Automática 2 hs antes, activable o pausable) se envían desde la central oficial de WhatsApp de Tucu Red, encabezados con el nombre de tu negocio y un enlace directo a tu WhatsApp para consultas humanas. No tenés que escanear ningún código QR, vincular tu celular ni arriesgar tu línea personal. Ante cualquier mantenimiento o si preferís enviarlos por tu cuenta, siempre contás con el aviso manual en 1 toque.'
  }
];

export function renderFaqAccordion(containerId = 'app-faq') {
  const container = document.getElementById(containerId);
  if (!container) return;
  const { faqAnswer } = getFounderCopy();

  container.innerHTML = `
    <section id="faq" class="py-16 lg:py-24 max-w-[960px] mx-auto px-4 sm:px-8 component-enter">
      <div class="text-center max-w-2xl mx-auto mb-12 space-y-3">
        <div class="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#FFF7ED] border border-[#FDBA74] text-[#9A3412] text-[11px] font-bold uppercase tracking-widest font-headline">
          <span>RESPUESTAS CLARAS Y DIRECTAS</span>
        </div>
        <h2 class="font-headline font-extrabold text-3xl sm:text-4xl text-[#1C1917] tracking-tight leading-tight">
          Preguntas Frecuentes
        </h2>
        <p class="text-[#57534E] text-sm sm:text-base leading-relaxed">
          Todo lo que necesitás saber antes de activar tu app de turnos. Información clara y transparente.
        </p>
      </div>

      <div class="space-y-3.5">
        ${FAQS_DATA.map((item, idx) => `
          <details class="group wg-glass-card rounded-2xl hover:border-[#FDBA74] transition-all p-5 open:border-[#EA580C]/50">
            <summary class="flex items-center justify-between gap-4 font-headline font-bold text-base sm:text-lg text-[#1C1917] cursor-pointer list-none select-none">
              <span class="flex items-center gap-3">
                <span class="text-xs tabular-nums font-bold text-[#EA580C] w-5">0${idx + 1}</span>
                <span>${item.q}</span>
              </span>
              <span class="material-symbols-outlined text-[#78716C] group-open:rotate-180 group-open:text-[#EA580C] transition-transform shrink-0">
                expand_more
              </span>
            </summary>
            <div class="pt-3.5 pl-8 text-xs sm:text-sm text-[#57534E] leading-relaxed border-t border-[#E2D8CB] mt-3 font-normal">
              ${idx === 0 ? faqAnswer : item.a}
            </div>
          </details>
        `).join('')}
      </div>

      <div class="mt-8 p-5 sm:p-6 rounded-3xl wg-glass-card border-[#FDBA74]/80 space-y-3.5">
        <div class="flex items-center gap-2.5">
          <span class="material-symbols-outlined text-[#EA580C] text-xl shrink-0">support_agent</span>
          <h3 class="font-headline font-bold text-sm sm:text-base text-[#1C1917]">¿Tenés una consulta puntual sobre tu comercio?</h3>
        </div>
        <div class="flex flex-col sm:flex-row items-stretch sm:items-end gap-3">
          <textarea
            id="faq-wa-query"
            rows="2"
            placeholder="Escribí tu duda acá (ej: rubro, cantidad de profesionales o cómo funciona)..."
            class="flex-1 w-full px-4 py-3 rounded-2xl bg-white/90 border border-[#E2D8CB] focus:border-[#EA580C] focus:ring-[#EA580C]/20 outline-none text-xs sm:text-sm text-[#292524] resize-none font-normal"
          ></textarea>
          <button
            type="button"
            id="btn-faq-wa-send"
            class="px-6 py-3.5 rounded-2xl wg-cta-whatsapp font-headline font-bold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer shrink-0"
          >
            <span class="material-symbols-outlined text-base">chat</span>
            <span>Enviar por WhatsApp</span>
          </button>
        </div>
        <p id="faq-wa-error" class="hidden text-xs font-semibold text-[#9A3412] bg-[#FFF7ED] border border-[#FDBA74] rounded-xl px-3.5 py-2" role="alert">
          Escribí tu consulta arriba para enviarla por WhatsApp
        </p>
      </div>
    </section>
  `;

  const queryEl = document.getElementById('faq-wa-query');
  const sendBtn = document.getElementById('btn-faq-wa-send');
  const errEl = document.getElementById('faq-wa-error');

  queryEl?.addEventListener('input', () => {
    errEl?.classList.add('hidden');
  });

  sendBtn?.addEventListener('click', () => {
    const text = (queryEl?.value || '').trim();
    if (!text) {
      errEl?.classList.remove('hidden');
      queryEl?.focus();
      return;
    }
    errEl?.classList.add('hidden');
    const waUrl = `https://wa.me/${TUCU_RED_PHONE}?text=${encodeURIComponent(`Hola Tucu Red, tengo una consulta sobre mi comercio: ${text}`)}`;
    sendBtn.dataset.lastWaUrl = waUrl;
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  });
}
