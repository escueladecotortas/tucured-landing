// Archivo: public/js/empezar/empezar_hydrate.js
// Hidratación y flujo de retorno ?mp_return=1&slug=<slug> desde local_db_wizard + /api/portal/activations (< 105L)

window.TucuEmpezarHydrate = (function () {
  const DEFAULT_ENGINE = 'https://engine.tucured.com.ar';
  const isLocalHost = () => typeof window !== 'undefined' && ['localhost', '127.0.0.1', ''].includes(window.location.hostname);
  const resolveEngine = () => (window.TUCU_ENGINE_URL ? String(window.TUCU_ENGINE_URL).replace(/\/$/, '') : (isLocalHost() ? 'http://127.0.0.1:5006' : DEFAULT_ENGINE));

  function readLocalSnap(slug) {
    try {
      const snap = JSON.parse(localStorage.getItem('local_db_wizard') || 'null');
      if (snap && (!slug || !snap.slug || snap.slug === slug)) return snap;
    } catch {}
    return {};
  }

  async function fetchActivationBySlug(slug) {
    const clean = String(slug || '').trim().toLowerCase().replace(/[^a-z0-9-]/g, '');
    if (!clean) return null;
    const ctrl = new AbortController(), timer = setTimeout(() => ctrl.abort(), 6000);
    try {
      const res = await fetch(`${resolveEngine()}/api/portal/activations/${encodeURIComponent(clean)}`, { signal: ctrl.signal });
      if (!res.ok) return null;
      const body = await res.json().catch(() => null);
      return body?.data || body?.activation || (body?.slug || body?.comercio ? body : null);
    } catch { return null; } finally { clearTimeout(timer); }
  }

  async function hydrateStateForMpReturn(state, slug) {
    if (!state || !slug) return { ok: false };
    const snap = readLocalSnap(slug), remote = await fetchActivationBySlug(slug), src = { ...snap, ...(remote || {}) };
    if (!Object.keys(src).length) return { ok: false };

    const S = window.TucuEmpezarState, rawRub = src.rubro ? (S?.normalizeRubro?.(src.rubro) || src.rubro) : '';
    const sch = src.schedule && typeof src.schedule === 'object' ? src.schedule : {}, acc = src.accent || state.accent;
    state.slug = src.slug || slug; state.slugTouched = true;
    state.comercio = src.comercio || src.nombre || state.comercio;
    if (rawRub) { state.rubro = rawRub; state.rubroSelected = true; }
    if (src.plan || src.level) state.plan = S?.normalizePlan?.(src.plan || src.level) || state.plan;
    if (src.coverId || src.cover_id) {
      const cid = src.coverId || src.cover_id;
      state.coverId = cid; state.coverMode = cid === 'custom' ? 'custom' : (String(cid).startsWith('temp_') ? 'temp' : 'live');
    }
    state.coverStyle = src.coverStyle || src.cover_style || state.coverStyle || 'fullbleed';
    if (typeof src.bajada === 'string') { state.bajada = src.bajada.slice(0, 55); state.noTagline = !src.bajada.trim() && Boolean(src.noTagline); }
    if (acc && String(acc).startsWith('#')) { state.accentMode = 'manual'; state.customAccentHex = acc; }
    if (src.logoBg || src.logo_bg) { state.logoBg = src.logoBg || src.logo_bg; state.logoSolid = state.logoBg.toUpperCase() !== '#FFFFFF'; }
    state.localidad = src.localidad || state.localidad; state.direccion = src.direccion || state.direccion; state.pisoDepto = src.pisoDepto || src.piso_depto || state.pisoDepto;
    state.horarioModalidad = sch.mode || src.horarioModalidad || (src.horario === 'cortado' ? 'partido' : state.horarioModalidad);
    state.horarioDias = sch.days || src.horarioDias || src.horario_dias || state.horarioDias;
    state.open1 = sch.open1 || src.open1 || state.open1; state.close1 = sch.close1 || src.close1 || state.close1;
    state.open2 = sch.open2 || src.open2 || state.open2; state.close2 = sch.close2 || src.close2 || state.close2;
    state.satOpen = sch.satOpen || src.satOpen || src.sat_open || state.satOpen; state.satClose = sch.satClose || src.satClose || src.sat_close || state.satClose;
    if (Array.isArray(src.services || src.servicios) && (src.services || src.servicios).length) state.servicios = src.services || src.servicios;
    state.asistenciaCarga = src.asistenciaCarga || src.asistencia_carga || state.asistenciaCarga; state.instagram = src.instagram || state.instagram;
    state.titularNombre = src.titularNombre || src.titular_nombre || state.titularNombre; state.titularApellido = src.titularApellido || src.titular_apellido || state.titularApellido;
    if (src.whatsapp) state.whatsapp = S?.sanitizePhone10?.(src.whatsapp) || state.whatsapp;
    state.paymentStatus = src.paymentStatus || state.paymentStatus;
    state.transferExpiresAt = Number(src.transferExpiresAt || src.transfer_expires_at) || state.transferExpiresAt;
    return { ok: true, remote: Boolean(remote) };
  }

  async function resolveMpReturnFlow({ state, slug, renderAll, refreshAutoAccent, mountMpIfNeeded }) {
    await hydrateStateForMpReturn(state, slug);
    const stMp = await window.TucuEmpezarMpBrick?.checkReturnStatus?.(slug);
    if (stMp?.paid || state.paymentStatus === 'paid') {
      state.slug = slug; state.paidViaMp = true; state.paymentStatus = 'paid'; state.paymentMethod = 'mp';
      state.mpPaymentId = String(stMp?.paymentId || state.mpPaymentId || ''); state.submitted = true; state.step = 11;
      const paidKey = `tucu_paid_tracked_${slug}`;
      let already = false;
      try { already = sessionStorage.getItem(paidKey) === '1'; } catch {}
      if (!already) {
        try { sessionStorage.setItem(paidKey, '1'); } catch {}
        window.tucuTrack?.('activation_paid', { rubro: state.rubro, plan: state.plan, method: 'mp', value: 4999, currency: 'ARS' });
      }
      renderAll(window.TucuEmpezarSubmit.buildLocalActivarHref(state), { animateStep: true });
      window.TucuEmpezarStep11?.launchConfetti?.(window.TucuEmpezarState.getEffectiveAccent(state).bg);
      return true;
    }
    state.step = 10; state.paymentMethod = 'mp';
    renderAll('', { animateStep: true }); refreshAutoAccent(); mountMpIfNeeded();
    return false;
  }

  return { fetchActivationBySlug, hydrateStateForMpReturn, resolveMpReturnFlow };
})();
