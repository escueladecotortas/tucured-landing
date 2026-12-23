// Archivo: js/utils/season_window.js
// Ventana estacional ART (America/Argentina/Tucuman) para copys Mes Fundador y portadas Edición Fiestas (< 40L)

export const ART_TIMEZONE = 'America/Argentina/Tucuman';
export const PROMO_FIESTAS_CUTOFF_ISO = '2027-01-01T00:00:00-03:00';
export const COVERS_FIESTAS_CUTOFF_ISO = '2027-01-07T00:00:00-03:00';

export function getArtNowMs(overrideIso) {
  const raw = overrideIso || (typeof window !== 'undefined' ? window.__TUCU_NOW_ISO__ : '');
  const parsed = raw ? Date.parse(String(raw)) : NaN;
  return Number.isFinite(parsed) ? parsed : Date.now();
}

export const isFiestasPromoActive = (overrideIso) => getArtNowMs(overrideIso) < Date.parse(PROMO_FIESTAS_CUTOFF_ISO);
export const isFiestasCoversActive = (overrideIso) => getArtNowMs(overrideIso) < Date.parse(COVERS_FIESTAS_CUTOFF_ISO);

export function getFounderCopy(overrideIso) {
  if (isFiestasPromoActive(overrideIso)) {
    return {
      heroBadge: 'Mes Fundador · $4.999 (Fiestas + todo enero)',
      pricingHook: 'Mes Fundador · $4.999 (Fiestas + todo enero)',
      faqAnswer: 'Abonando $4.999 ARS en diciembre por transferencia directa al alias oficial tucured o mediante Mercado Pago cubrís las Fiestas y todo enero completo con el sistema activo en tu local. A partir del siguiente período rige el abono regular del plan elegido ($24.900, $34.900 o $44.900 ARS/mes), sin contratos de permanencia.',
      checkoutPricePromo: '$4.999 ARS (Fiestas + todo enero)'
    };
  }
  return {
    heroBadge: 'Mes Fundador · $4.999 (primeros 30 días)',
    pricingHook: 'Mes Fundador · $4.999 (primeros 30 días)',
    faqAnswer: 'Abonando $4.999 ARS por transferencia directa al alias oficial tucured o mediante Mercado Pago cubrís los primeros 30 días con el sistema activo en tu local. A partir del 2.° mes rige el abono regular del plan elegido ($24.900, $34.900 o $44.900 ARS/mes), sin contratos de permanencia.',
    checkoutPricePromo: '$4.999 ARS (primeros 30 días)'
  };
}
