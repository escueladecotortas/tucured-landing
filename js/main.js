// Archivo: js/main.js
// Orquestador principal de landing Tucu Red Warm Glass (< 40L)

import { renderNavbar } from './components/navbar.js';
import { renderHero } from './components/hero.js';
import { renderStageUnified } from './components/stage_unified.js';
import { renderFeatures } from './components/features.js';
import { renderPricing } from './components/pricing.js';
import { renderFaqAccordion } from './components/faq_accordion.js';
import { renderFooter } from './components/footer.js';
import { ShowcaseController } from './showcase_v11/showcase_controller.js';

function initShowroom() {
  return ShowcaseController.init();
}

function bootApplication() {
  renderNavbar('app-navbar');
  renderHero('app-hero');
  renderStageUnified('app-stage');
  renderFeatures('app-features');
  renderPricing('app-pricing');
  renderFaqAccordion('app-faq');
  renderFooter('app-footer');

  const showroomManager = initShowroom();
  return { showroomManager };
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootApplication);
} else {
  bootApplication();
}

export { bootApplication, initShowroom };
