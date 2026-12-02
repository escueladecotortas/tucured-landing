// Archivo: js/components/hero.js
// Renderizado del Hero Warm Glass y scroll suave hacia #showroom (< 25L)

import { getHeroMarkup } from './hero_markup.js';

export function renderHero(containerId = 'app-hero') {
  const container = document.getElementById(containerId);
  if (!container) return null;

  container.innerHTML = getHeroMarkup();

  const ctaPrimary = document.getElementById('hero-cta-primary');
  ctaPrimary?.addEventListener('click', (e) => {
    e.preventDefault();
    const target = document.getElementById('showroom') || document.getElementById('app-stage');
    if (target) target.scrollIntoView({ behavior: 'smooth' });
  });

  return true;
}
