// Archivo: js/components/footer.js
// Footer Institucional Warm Glass con navegación directa, WhatsApp e Instagram (< 55L)

import { WA_FALLBACK_URL } from '../utils/whatsapp_link.js';

export function renderFooter(containerId = 'app-footer') {
  const container = document.getElementById(containerId);
  if (!container) return;

  container.innerHTML = `
    <footer class="w-full py-12 px-4 sm:px-8 border-t border-[#E2D8CB] bg-[#FAF8F5]/85 backdrop-blur-md component-enter">
      <div class="max-w-[1320px] mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
        <a href="#" class="flex items-center focus:outline-none group shrink-0">
          <img
            src="/assets/tucu_red_logo_full.svg"
            alt="TucuRed"
            class="h-10 w-auto object-contain group-hover:scale-105 transition-transform"
          />
        </a>

        <div class="flex flex-wrap justify-center items-center gap-6 text-xs font-semibold text-[#57534E]">
          <a href="#showroom" class="hover:text-[#EA580C] transition-colors">App de Turnos</a>
          <a href="#showroom-admin" class="hover:text-[#EA580C] transition-colors">Panel de Gestión</a>
          <a href="#precios" class="hover:text-[#EA580C] transition-colors">Planes</a>
          <a id="footer-terms-link" href="/terminos.html" class="hover:text-[#EA580C] transition-colors">Términos y Condiciones</a>
          <a href="${WA_FALLBACK_URL}" target="_blank" rel="noopener noreferrer" class="hover:text-emerald-700 text-emerald-700 transition-colors flex items-center gap-1 font-bold">
            <span class="material-symbols-outlined text-sm">chat</span>
            <span>WhatsApp Directo</span>
          </a>
          <a id="footer-instagram-link" href="https://instagram.com/tucured.ar" target="_blank" rel="noopener noreferrer" class="hover:text-[#EA580C] text-[#292524] transition-colors flex items-center gap-1.5 font-bold">
            <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>
            <span>@tucured.ar</span>
          </a>
        </div>

        <div class="text-xs text-[#78716C] text-center md:text-right space-y-1">
          <p>© Tucu Red — Herramientas Digitales para Negocios. Tucumán, Argentina.</p>
          <p class="text-[11px] text-[#78716C]/90 font-medium">
            Conforme a la Ley 25.326 de Protección de Datos Personales (Rep. Argentina).
          </p>
        </div>
      </div>
    </footer>
  `;
}
