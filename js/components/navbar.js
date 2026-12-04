// Archivo: js/components/navbar.js
// Header Fijo Warm Glass con "Soy cliente" para visitantes y "Mi Espacio · [Comercio]" para clientes (< 105L)

const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function personalizeNavbarForClient(comercio = '') {
  const name = String(comercio || '').trim() || 'Mi Negocio';
  document.getElementById('nav-link-client')?.classList.add('hidden');
  document.getElementById('nav-mobile-link-client')?.classList.add('hidden');

  const deskBtn = document.getElementById('nav-cta-activate');
  if (deskBtn) {
    deskBtn.setAttribute('href', '/mi-espacio.html');
    deskBtn.className = 'px-4 py-2.5 rounded-xl wg-cta-primary text-sm font-bold flex items-center gap-2 max-w-[260px]';
    deskBtn.innerHTML = `<span class="truncate">Mi Espacio · ${esc(name)}</span><span class="material-symbols-outlined text-sm shrink-0">arrow_forward</span>`;
  }

  const mobBar = document.getElementById('nav-cta-mobile-bar');
  if (mobBar) {
    mobBar.setAttribute('href', '/mi-espacio.html');
    mobBar.className = 'px-3 py-2 rounded-xl wg-cta-primary text-xs font-extrabold inline-flex items-center leading-none max-w-[172px]';
    mobBar.innerHTML = `<span class="truncate">Mi Espacio · ${esc(name)}</span>`;
  }

  const mobDrawerBtn = document.getElementById('nav-mobile-cta-activate');
  if (mobDrawerBtn) {
    mobDrawerBtn.setAttribute('href', '/mi-espacio.html');
    mobDrawerBtn.innerHTML = `<span class="truncate">Mi Espacio · ${esc(name)}</span><span class="material-symbols-outlined text-sm shrink-0">arrow_forward</span>`;
  }
}

export function renderNavbar(containerId = 'app-navbar') {
  const container = document.getElementById(containerId);
  if (!container) return;

  container.innerHTML = `
    <header class="sticky top-0 z-50 w-full wg-nav-glass transition-all component-enter">
      <div class="max-w-[1320px] mx-auto px-3.5 sm:px-8 h-16 sm:h-20 flex items-center justify-between gap-2 sm:gap-4">
        <a href="#" class="flex items-center gap-3 group focus:outline-none shrink-0">
          <img
            src="/assets/tucu_red_logo.svg"
            alt="TucuRed — Herramientas Digitales para Negocios"
            class="h-8 sm:h-11 w-auto object-contain group-hover:scale-105 transition-transform"
          />
        </a>

        <nav class="hidden md:flex items-center gap-7 text-sm font-semibold text-[#57534E]">
          <a href="#showroom" class="hover:text-[#EA580C] transition-colors">App de Turnos</a>
          <a href="#showroom-admin" class="hover:text-[#EA580C] transition-colors">Panel de Gestión</a>
          <a href="#certezas" class="hover:text-[#EA580C] transition-colors">Diferenciales</a>
          <a href="#precios" class="hover:text-[#EA580C] transition-colors">Planes</a>
          <a href="#faq" class="hover:text-[#EA580C] transition-colors">Preguntas</a>
        </nav>

        <div class="hidden md:flex items-center gap-3 shrink-0">
          <a id="nav-link-client" href="/mi-espacio.html" class="text-xs font-bold text-[#57534E] hover:text-[#EA580C] px-2.5 py-2 rounded-xl hover:bg-[#F1EBE3]/80 transition-colors whitespace-nowrap">
            Soy cliente
          </a>
          <a id="nav-cta-activate" href="/empezar.html" class="px-5 py-2.5 rounded-xl wg-cta-primary text-sm font-bold flex items-center gap-2">
            <span>Activar por $4.999</span>
            <span class="material-symbols-outlined text-sm">arrow_forward</span>
          </a>
        </div>

        <div class="flex md:hidden items-center gap-2 shrink-0 min-w-0">
          <a id="nav-cta-mobile-bar" href="/empezar.html" class="px-3 py-2 rounded-xl wg-cta-primary text-xs font-extrabold whitespace-nowrap inline-flex items-center justify-center leading-none">
            Activar $4.999
          </a>
          <button
            id="mobile-menu-toggle"
            type="button"
            aria-label="Abrir menú de navegación"
            class="p-2 rounded-xl wg-cta-secondary cursor-pointer inline-flex items-center justify-center shrink-0"
          >
            <span class="material-symbols-outlined text-xl leading-none" id="mobile-menu-icon">menu</span>
          </button>
        </div>
      </div>

      <div id="mobile-menu-drawer" class="hidden md:hidden border-t border-[#E2D8CB] bg-[#FAF8F5]/95 backdrop-blur-xl px-6 py-5 space-y-3 shadow-xl">
        <a href="#showroom" class="block py-2 text-sm font-bold text-[#292524] hover:text-[#EA580C]">App de Turnos</a>
        <a href="#showroom-admin" class="block py-2 text-sm font-bold text-[#292524] hover:text-[#EA580C]">Panel de Gestión</a>
        <a href="#certezas" class="block py-2 text-sm font-bold text-[#292524] hover:text-[#EA580C]">Diferenciales</a>
        <a href="#precios" class="block py-2 text-sm font-bold text-[#292524] hover:text-[#EA580C]">Planes</a>
        <a href="#faq" class="block py-2 text-sm font-bold text-[#292524] hover:text-[#EA580C]">Preguntas</a>
        <a id="nav-mobile-link-client" href="/mi-espacio.html" class="block py-2 text-sm font-bold text-[#EA580C] hover:underline">Soy cliente</a>
        <div class="pt-2">
          <a id="nav-mobile-cta-activate" href="/empezar.html" class="w-full py-3 rounded-xl wg-cta-primary text-sm font-bold flex items-center justify-center gap-2">
            <span>Activar por $4.999</span>
            <span class="material-symbols-outlined text-sm">arrow_forward</span>
          </a>
        </div>
      </div>
    </header>
  `;

  const toggleBtn = document.getElementById('mobile-menu-toggle');
  const drawer = document.getElementById('mobile-menu-drawer');
  const icon = document.getElementById('mobile-menu-icon');

  if (toggleBtn && drawer && icon) {
    const closeDrawer = () => { drawer.classList.add('hidden'); icon.textContent = 'menu'; };
    toggleBtn.addEventListener('click', () => {
      const isHidden = drawer.classList.toggle('hidden');
      icon.textContent = isHidden ? 'menu' : 'close';
    });
    drawer.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeDrawer));
  }
}
