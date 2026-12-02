// Archivo: js/components/hero.js
// Renderizado del Hero Warm Glass con Lumi y scroll suave hacia #showroom (< 40L)

import { getHeroMarkup } from './hero_markup.js';

function hydrateHeroMascot() {
  const mount = document.getElementById('hero-mascot-mount');
  if (!mount) return;
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const ua = navigator.userAgent || '';
  const isSafari = /iPad|iPhone|iPod/.test(ua) || /^((?!chrome|android|crios|fxios|edgios).)*safari/i.test(ua);
  const useImg = (src) => {
    mount.innerHTML = `<img id="hero-mascot-img" class="w-full h-full object-contain" src="${src}" alt="" aria-hidden="true" />`;
  };
  if (reduced) return useImg('/assets/mascot/mascot_poster.webp');
  if (isSafari) return useImg('/assets/mascot/idle.webp');
  const vid = document.getElementById('hero-mascot-video');
  const p = vid?.play?.();
  if (p?.catch) p.catch(() => useImg('/assets/mascot/idle.webp'));
}

export function renderHero(containerId = 'app-hero') {
  const container = document.getElementById(containerId);
  if (!container) return null;

  container.innerHTML = getHeroMarkup();
  hydrateHeroMascot();

  const ctaPrimary = document.getElementById('hero-cta-primary');
  ctaPrimary?.addEventListener('click', (e) => {
    e.preventDefault();
    const target = document.getElementById('showroom') || document.getElementById('app-stage');
    if (target) target.scrollIntoView({ behavior: 'smooth' });
  });

  return true;
}
