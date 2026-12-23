// Archivo: public/js/empezar/empezar_app.js
// Orquestador Pasos 1-11: espacio libre P5, horarios Sábados, logoBg, reloj P11 y retorno MP hidratado (< 195L)

(function () {
  const S = () => window.TucuEmpezarState, M = () => window.TucuEmpezarMedia, P = () => window.TucuEmpezarPreview;
  const UI = () => window.TucuEmpezarSteps, C = () => window.TucuEmpezarCovers, Pay = () => window.TucuEmpezarCheckoutUI;
  const Micro = () => window.TucuEmpezarMicroSteps, Srv = () => window.TucuEmpezarServicesStep, Mascot = () => window.TucuMascot;
  const ColorExt = () => window.TucuEmpezarColorExtract, Assist = () => window.TucuEmpezarTaglineAssist, Slug = () => window.TucuEmpezarSlugCheck;
  const Mp = () => window.TucuEmpezarMpBrick, Step11 = () => window.TucuEmpezarStep11, Styles = () => window.TucuEmpezarPreviewStyles;

  const STEP_NAMES = { 1: 'nombre', 2: 'rubro', 3: 'portada', 4: 'logo_color', 5: 'frase', 6: 'ubicacion_horarios', 7: 'servicios', 8: 'link_plan', 9: 'contacto', 10: 'activacion', 11: 'confirmacion' };
  let state = null, wizardStartTracked = false, checkoutViewTracked = false;
  const scrollTop = () => window.scrollTo({ top: 0, behavior: 'auto' });
  const trackWizardStart = () => { if (wizardStartTracked || state?.submitted) return; wizardStartTracked = true; window.tucuTrack?.('wizard_start', { rubro: state.rubro, plan: state.plan }); };

  function syncPreview(highlightSel = '') {
    P().render(document.getElementById('empezar-live-preview'), state, highlightSel);
    const mob = document.getElementById('empezar-mobile-preview-mount');
    if (mob && !document.getElementById('empezar-preview-drawer')?.classList.contains('hidden')) P().render(mob, state, highlightSel, { inModal: true });
    const step10Mob = document.getElementById('emp-step10-mobile-style-preview');
    if (step10Mob && state.step === 10 && Styles()?.renderCoverStyle) step10Mob.innerHTML = Styles().renderCoverStyle(state);
  }

  async function refreshAutoAccent() {
    if (!ColorExt()?.resolveAutoAccent || !state) return;
    const covSlot = M()?.getSlot?.('cover'), logoSlot = M()?.getSlot?.('logo');
    if (!state.coverId && !covSlot?.url) {
      const baseAcc = state.rubro ? S().getAccentMeta(state.rubro, state.rubro) : { bg: '#EA580C', hover: '#C2410C' };
      state.autoAccent = { bg: baseAcc.bg, hover: baseAcc.hover, text: '#FFFFFF', source: state.rubro ? 'rubro' : 'neutral' };
      state.posterTone = 'dark'; return syncPreview('#preview-cta-btn');
    }
    const cov = C()?.getCoverById?.(state.coverId) || C()?.getDefaultCoverForRubro?.(state.rubro || 'peluqueria');
    const coverPosterUrl = state.coverMode === 'custom' && covSlot?.url ? covSlot.url : (state.coverMode === 'temp' ? C()?.getTempCoverPath?.(state.rubro || 'peluqueria') : cov?.poster);
    state.autoAccent = await ColorExt().resolveAutoAccent({ logoUrl: logoSlot?.url || '', coverPosterUrl, fallbackHex: S().getAccentMeta(state.rubro, state.rubro).bg });
    if (ColorExt().measureTopLuminance) state.posterTone = await ColorExt().measureTopLuminance(coverPosterUrl, 'dark');
    const sw = document.getElementById('emp-auto-swatch');
    if (sw && state.autoAccent?.bg) sw.style.backgroundColor = state.autoAccent.bg;
    syncPreview('#preview-cta-btn');
  }

  function triggerSlugCheck(slugVal) {
    Slug()?.scheduleCheck?.(slugVal, (res) => {
      state.slugCheck = res;
      const wrap = document.getElementById('emp-slug-status-wrap');
      if (wrap && Slug()?.renderSlugStatus) wrap.innerHTML = Slug().renderSlugStatus(state.slugCheck, state.slug);
      if (state.step === 8 && res.status === 'available') Mascot()?.setMood?.('celebrate', `¡Genial! ${state.slug}.tucured.com.ar está disponible para vos.`);
    });
  }

  function renderAll(activarHref = '', opts = {}) {
    const mount = document.getElementById('empezar-step-mount');
    if (!mount || !state) return;
    Micro()?.renderStageBar?.(state.step, state.submitted);
    mount.innerHTML = UI().renderStep(state, activarHref);
    if (opts.animateStep && mount.firstElementChild) {
      mount.classList.add('tucu-step-enter');
      requestAnimationFrame(() => { mount.classList.add('tucu-step-enter-active'); mount.classList.remove('tucu-step-enter'); });
    }
    syncPreview(opts.highlightSelector || '');
    if (state.step === 10 && !state.submitted && !checkoutViewTracked) {
      checkoutViewTracked = true;
      window.tucuTrack?.('checkout_view', { rubro: state.rubro, plan: state.plan, method: state.paymentMethod, value: 4999, currency: 'ARS' });
    }
    if (state.step === 11 && !state.paidViaMp && state.paymentStatus !== 'paid') Step11()?.startCountdown?.(state);
    else Step11()?.stopCountdown?.();
    if (opts.updateMascot !== false) Mascot()?.setStep?.(state.step, state);
    Micro()?.saveDraft?.(state);
  }

  function showInlineError(msg) {
    state.error = msg;
    const errEl = document.getElementById('emp-error');
    if (errEl) { errEl.textContent = msg; errEl.classList.toggle('hidden', !msg); }
  }

  function handleInput(e) {
    const t = e.target; if (!t) return;
    showInlineError('');
    if (Srv()?.handleInput?.(e, state)?.handled) { syncPreview('#preview-service-chip'); return Micro()?.saveDraft?.(state); }
    const directMap = { 'emp-first': 'titularNombre', 'emp-last': 'titularApellido', 'emp-instagram': 'instagram', 'emp-piso-depto': 'pisoDepto', 'emp-open1': 'open1', 'emp-close1': 'close1', 'emp-open2': 'open2', 'emp-close2': 'close2', 'emp-sat-open': 'satOpen', 'emp-sat-close': 'satClose' };
    if (t.id === 'emp-comercio') { state.comercio = t.value; if (!state.slugTouched) state.slug = S().slugifySubdomain(t.value); }
    else if (t.id === 'emp-bajada') {
      const clean = Assist().sanitizeTaglineInput(t.value);
      state.bajada = clean; if (t.value !== clean) t.value = clean;
      state.bajadaManual = Boolean(clean.trim()); state.taglineFromAi = false;
      const cnt = document.getElementById('emp-tagline-counter'); if (cnt) cnt.textContent = `${clean.length}/${Assist().MAX_LEN}`;
    } else if (t.id === 'emp-slug') { state.slugTouched = true; state.slug = Slug().sanitizeSlug(t.value); if (t.value !== state.slug) t.value = state.slug; triggerSlugCheck(state.slug); }
    else if (t.id === 'emp-direccion') { state.direccion = t.value; state.direccionLat = ''; state.direccionLng = ''; state.geoVerified = false; UI().attachGeoSearch?.(t, state, () => renderAll('', { updateMascot: true, highlightSelector: '#preview-address' })); }
    else if (t.id === 'emp-whatsapp') { state.whatsapp = S().sanitizePhone10(t.value); t.value = state.whatsapp; }
    else if (directMap[t.id]) state[directMap[t.id]] = t.value;
    syncPreview(Micro()?.getHighlightSelector?.(state.step) || ''); Micro()?.saveDraft?.(state);
  }

  async function handleChange(e) {
    const t = e.target; if (!t?.id) return;
    const srvChg = Srv()?.handleChange?.(e, state);
    if (srvChg?.handled) { Pay()?.saveWizardSnapshot?.(state); return renderAll('', { updateMascot: false, highlightSelector: '#preview-service-chip' }); }
    if (t.id === 'emp-logo-input' || t.id === 'emp-cover-input') {
      const slot = t.id === 'emp-cover-input' ? 'cover' : 'logo', file = t.files?.[0];
      if (!file || (slot === 'logo' && state.logoUploading)) return;
      if (slot === 'logo') { state.logoUploading = true; state.error = ''; renderAll('', { updateMascot: false }); }
      try {
        const slotRes = await M().setMedia(slot, file);
        if (slot === 'cover') { state.coverMode = 'custom'; state.coverId = 'custom'; state.coverTouched = true; window.tucuTrack?.('cover_select', { cover_id: 'custom', cover_mode: 'custom', rubro: state.rubro, plan: state.plan }); }
        if (slot === 'logo') { state.logoUploading = false; state.previewMode = 'turnero'; state.logoBg = slotRes?.logoBg || '#FFFFFF'; state.logoSolid = Boolean(slotRes?.logoSolid); }
        state.error = ''; Pay()?.saveWizardSnapshot?.(state); renderAll('', { updateMascot: false });
        Mascot()?.setMood?.('celebrate', slot === 'logo' ? '¡Excelente logo! Mirá cómo luce en tu turnero.' : '¡Tu foto quedó cargada y activa en la portada!');
        return await refreshAutoAccent();
      } catch (err) {
        const msg = err?.message || 'No pudimos procesar la imagen.';
        if (slot === 'logo') { state.logoUploading = false; state.error = msg; renderAll('', { updateMascot: false }); } else showInlineError(msg);
        return Mascot()?.setMood?.('advisor', msg);
      }
    }
    const map = { 'emp-localidad': 'localidad', 'emp-sched-days': 'horarioDias', 'emp-open1': 'open1', 'emp-close1': 'close1', 'emp-open2': 'open2', 'emp-close2': 'close2', 'emp-sat-open': 'satOpen', 'emp-sat-close': 'satClose' };
    if (map[t.id]) { state[map[t.id]] = t.value; if (t.id === 'emp-localidad') { state.geoVerified = false; renderAll('', { updateMascot: true }); return; } return renderAll('', { updateMascot: state.step === 6, highlightSelector: '#preview-schedule' }); }
    if (t.id === 'emp-terms') { state.termsAccepted = t.checked; state.termsAcceptedAt = t.checked ? new Date().toISOString() : ''; if (t.checked) showInlineError(''); }
    syncPreview(Micro()?.getHighlightSelector?.(state.step) || ''); Micro()?.saveDraft?.(state);
  }

  function handleFocusOut(e) {
    if (e.target?.id === 'emp-bajada') {
      const trimmed = Assist().clipTagline(e.target.value);
      if (trimmed !== state.bajada || trimmed !== e.target.value) {
        state.bajada = trimmed; e.target.value = trimmed;
        const cnt = document.getElementById('emp-tagline-counter'); if (cnt) cnt.textContent = `${trimmed.length}/${Assist().MAX_LEN}`;
        syncPreview('#preview-tagline'); Micro()?.saveDraft?.(state);
      }
      return;
    }
    if (e.target?.id !== 'emp-piso-depto') return;
    const formatted = S().formatPisoDepto(e.target.value);
    if (formatted !== state.pisoDepto || formatted !== e.target.value) {
      state.pisoDepto = formatted; e.target.value = formatted; syncPreview('#preview-address'); Micro()?.saveDraft?.(state);
    }
  }

  function mountMpIfNeeded() {
    if (state.step !== 10 || state.paymentMethod !== 'mp') return;
    window.TucuAnalytics?.track?.('checkout_mp_start', { rubro: state.rubro, plan: state.plan });
    Mp()?.mountPaymentBrick?.({
      containerId: 'emp-mp-brick-container', getState: () => state,
      onTermsMissing: () => { showInlineError('Aceptá los Términos y Condiciones para abonar.'); Mascot()?.setMood?.('advisor', 'Tildá la casilla de Términos y Condiciones arriba antes de abonar.'); },
      onCoverConflict: () => { showInlineError('Esa portada fue reservada recién. Elegí otra libre.'); Mascot()?.setMood?.('advisor', 'Usá Cambiar en Portada para elegir otra foto libre.'); },
      onApproved: async (data) => { state.mpPaymentId = String(data?.paymentId || data?.id || ''); await window.TucuEmpezarEvents.finalizeOrder({ state, renderAll }, true); }
    });
  }

  function goNext() {
    if (state.step === 6 && state.pisoDepto) state.pisoDepto = S().formatPisoDepto(state.pisoDepto);
    if (state.step === 7 && state.asistenciaCarga !== 'whatsapp_email') state.servicios = Srv()?.cleanServices?.(state.servicios) || [];
    const err = Micro()?.validateStep?.(state.step, state) || '';
    if (err) { if (state.step === 6) Mascot()?.setMood?.('advisor', err); return showInlineError(err); }
    if (state.step === 1 && !state.slugTouched) state.slug = S().slugifySubdomain(state.comercio);
    if (state.step === 3 && !state.coverId && state.coverMode !== 'custom' && state.coverMode !== 'temp') {
      state.coverId = C()?.getDefaultCoverForRubro?.(state.rubro || 'peluqueria')?.id || '';
    }
    state.error = ''; state.stepDir = 'next'; state.step = Math.min(11, state.step + 1);
    window.TucuAnalytics?.track?.('wizard_step', { step: state.step, step_name: STEP_NAMES[state.step] || `step_${state.step}`, rubro: state.rubro, plan: state.plan });
    if (state.step === 5 || state.step === 6) state.previewMode = 'cover';
    scrollTop(); Pay()?.saveWizardSnapshot?.(state); renderAll('', { animateStep: true, highlightSelector: Micro()?.getHighlightSelector?.(state.step) || '' });
    if (state.step === 8) triggerSlugCheck(state.slug);
    mountMpIfNeeded();
  }

  async function init() {
    M()?.restoreFromStorage?.();
    const params = new URLSearchParams(window.location.search), hasDraft = Boolean(Micro()?.loadDraft?.());
    const mpSlug = params.get('slug') || '', isMpReturn = params.get('mp_return') === '1' && Boolean(mpSlug);
    if (window.location.search && !isMpReturn && window.history?.replaceState) {
      window.history.replaceState(null, '', window.location.pathname);
    }
    state = S().createInitialState();
    if ((state.coverMode === 'custom' || state.coverId === 'custom' || state.coverId === 'custom_upload') && !M()?.getSlot?.('cover')?.url) {
      state.coverMode = 'temp'; state.coverId = `temp_${state.rubro || 'peluqueria'}`;
    }
    const willPlayIntro = !isMpReturn && !hasDraft && state.step === 1 && !state.comercio;
    const adviceApi = { setCoverStyle: (n) => { state.coverStyle = n; renderAll('', { updateMascot: false }); }, applyAccentHex: (h) => { state.accentMode = 'manual'; state.customAccentHex = h; renderAll('', { updateMascot: true }); } };
    Mascot()?.init?.(document.getElementById('empezar-mascot-mount'), { adviceApi, deferIdle: willPlayIntro, onAdviceClick: () => Mascot()?.triggerAdvice?.(state.step, state) });
    const mount = document.getElementById('empezar-step-mount'), drawer = document.getElementById('empezar-preview-drawer');
    const ctx = { state, renderAll, refreshAutoAccent, goNext, showInlineError, mountMpIfNeeded };
    mount?.addEventListener('input', handleInput); mount?.addEventListener('change', handleChange); mount?.addEventListener('focusout', handleFocusOut);
    mount?.addEventListener('click', (e) => window.TucuEmpezarEvents.handleClick(e, ctx));
    mount?.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target?.tagName === 'INPUT' && e.target.type !== 'checkbox' && !state.submitted && state.step < 10) { e.preventDefault(); goNext(); } });
    document.addEventListener('click', (e) => {
      const pm = e.target?.closest?.('[data-emp-preview-mode]'); if (pm) { state.previewMode = pm.dataset.empPreviewMode; syncPreview(); return; }
      const ms = e.target?.closest?.('[data-emp-modal-cover-style]'); if (ms) { state.coverStyle = ms.dataset.empModalCoverStyle; renderAll('', { updateMascot: false }); }
    });
    document.getElementById('btn-open-mobile-preview')?.addEventListener('click', () => { drawer?.classList.remove('hidden'); P().render(document.getElementById('empezar-mobile-preview-mount'), state, '', { inModal: true }); });
    document.getElementById('btn-close-mobile-preview')?.addEventListener('click', () => drawer?.classList.add('hidden'));
    window.TucuEmpezarApp = { getState: () => state, renderAll, refreshAutoAccent, mountMpIfNeeded };
    if (isMpReturn) { await window.TucuEmpezarHydrate?.resolveMpReturnFlow?.({ state, slug: mpSlug, renderAll, refreshAutoAccent, mountMpIfNeeded }); return; }
    C()?.hydrateFromCatalog?.().then(() => { if (!state.submitted && state.step === 3) renderAll('', { updateMascot: false }); if (!state.submitted && state.step >= 3) refreshAutoAccent(); });
    syncPreview();
    if (!isMpReturn) trackWizardStart();
    if (willPlayIntro) Mascot()?.playIntroSequence?.(mount, false, () => { scrollTop(); renderAll('', { animateStep: true }); refreshAutoAccent(); });
    else { renderAll(); refreshAutoAccent(); mountMpIfNeeded(); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
