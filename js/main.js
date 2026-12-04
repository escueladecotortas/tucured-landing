// Archivo: js/main.js
// Orquestador principal de landing Tucu Red Warm Glass con Lumi libre y modal de bienvenida (< 45L)

import { renderNavbar } from './components/navbar.js';
import { renderHero } from './components/hero.js';
import { renderStageUnified } from './components/stage_unified.js';
import { renderFeatures } from './components/features.js';
import { renderPricing } from './components/pricing.js';
import { renderFaqAccordion } from './components/faq_accordion.js';
import { renderFooter } from './components/footer.js';
import { ShowcaseController } from './showcase_v11/showcase_controller.js';
import { initLandingLumi } from './components/landing_lumi.js';
import { initFeaturesDeck } from './landing_features_deck.js';
import { initReturnWelcome } from './components/return_welcome_modal.js';

function initShowroom() {
  return ShowcaseController.init();
}

function bootApplication() {
  renderNavbar('app-navbar');
  initReturnWelcome();
  renderHero('app-hero');
  renderStageUnified('app-stage');
  renderFeatures('app-features');
  renderPricing('app-pricing');
  renderFaqAccordion('app-faq');
  renderFooter('app-footer');

  const showroomManager = initShowroom();
  initFeaturesDeck();
  initLandingLumi();
  return { showroomManager };
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootApplication);
} else {
  bootApplication();
}

export { bootApplication, initShowroom };
