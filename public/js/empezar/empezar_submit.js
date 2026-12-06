// Archivo: public/js/empezar/empezar_submit.js
// Envío resiliente, link corto /api/portal/activations siempre activo (también en localhost) y conservación de logo (< 140L)

window.TucuEmpezarSubmit = (function () {
  const S = () => window.TucuEmpezarState;
  const DEFAULT_ENGINE = 'https://engine.tucured.com.ar';
  const isLocalHost = () => typeof window !== 'undefined' && ['localhost', '127.0.0.1', ''].includes(window.location.hostname);
  const resolveEngine = () => (window.TUCU_ENGINE_URL ? String(window.TUCU_ENGINE_URL).replace(/\/$/, '') : (isLocalHost() ? 'http://127.0.0.1:5006' : DEFAULT_ENGINE));

  const buildActivarUrl = (st) => st.shortActivarUrl || `https://tucured.ar/activar.html?s=${encodeURIComponent((st.slug || '').trim())}`;
  function buildLocalActivarHref(st) {
    const slug = (st?.slug || '').trim();
    return slug ? `/activar.html?s=${encodeURIComponent(slug)}` : '/activar.html';
  }

  function buildActivationPayload(st) {
    const stS = S();
    const isSplit = st.horarioModalidad === 'partido', satEnabled = st.horarioDias === 'lun_vie_sab_diff';
    const open1 = st.open1 || '09:00', close1 = st.close1 || (isSplit ? '13:00' : '20:00');
    const open2 = isSplit ? (st.open2 || '17:00') : '', close2 = isSplit ? (st.close2 || '21:00') : '';
    const satOpen = satEnabled ? (st.satOpen || '09:00') : '', satClose = satEnabled ? (st.satClose || '13:00') : '';
    const sendServicesByWa = st.asistenciaCarga === 'whatsapp_email';
    const services = sendServicesByWa ? [] : (window.TucuEmpezarServicesStep?.cleanServices?.(st.servicios) || []);
    const summary = stS.buildScheduleSummary(st);

    return {
      slug: st.slug, comercio: st.comercio, rubro: st.rubro,
      especialidad: window.TucuEmpezarSpecialtyData?.getSpecialtyContext?.(st.specialties) || '',
      plan: st.plan, localidad: st.localidad, direccion: st.direccion, pisoDepto: st.pisoDepto,
      horarioModalidad: st.horarioModalidad, horarioDias: st.horarioDias, horarioResumen: summary,
      open1, close1, open2, close2, satOpen, satClose,
      schedule: { mode: isSplit ? 'partido' : 'corrido', days: st.horarioDias || 'Lunes a sábado', open1, close1, open2, close2, satEnabled, satOpen, satClose, summary },
      services, sendServicesByWa,
      coverId: st.coverMode === 'custom' ? 'custom' : (st.coverId || ''), coverStyle: st.coverStyle || 'fullbleed',
      accent: stS.getEffectiveAccent(st).bg, logoBg: st.logoBg || '#FFFFFF', bajada: st.noTagline ? '' : (st.bajada || '').trim(),
      titularNombre: st.titularNombre, titularApellido: st.titularApellido,
      whatsapp: stS.toE164Whatsapp(st.whatsapp) || st.whatsapp, instagram: st.instagram || '',
      paymentMethod: st.paymentMethod || 'transfer', paymentStatus: st.paidViaMp ? 'paid' : 'pending_transfer',
      transferExpiresAt: st.transferExpiresAt || null,
      asistenciaCarga: st.asistenciaCarga || '', termsAcceptedAt: st.termsAcceptedAt || new Date().toISOString(),
      termsVersion: st.termsVersion || 'v1.3'
    };
  }

  async function saveActivationDraft(st, opts = {}) {
    const fallbackShort = `https://tucured.ar/activar.html?s=${encodeURIComponent((st.slug || '').trim())}`;
    if (opts.skipRemote === true) return { ok: true, shortUrl: fallbackShort };
    const ctrl = new AbortController(), timer = setTimeout(() => ctrl.abort(), 5000);
    try {
      const res = await fetch(`${resolveEngine()}/api/portal/activations`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ctrl.signal,
        body: JSON.stringify(buildActivationPayload(st))
      });
      const data = await res.json().catch(() => ({}));
      return { ok: res.ok, shortUrl: data?.shortUrl || fallbackShort };
    } catch { return { ok: false, shortUrl: fallbackShort }; } finally { clearTimeout(timer); }
  }

  function buildFormData(st, files = {}) {
    const fd = new FormData(), stS = S(), effAccent = stS.getEffectiveAccent?.(st)?.bg || '#EA580C';
    const fullDir = `${(st.direccion || '').trim()}${st.pisoDepto?.trim() ? ', ' + st.pisoDepto.trim() : ''}`;
    fd.append('form-name', 'alta-empezar-tucured');
    fd.append('name', `${st.comercio || ''} — ${st.titularNombre || ''} ${st.titularApellido || ''}`.replace(/\s+/g, ' ').trim());
    const fields = {
      comercio: st.comercio, slug: st.slug, rubro: st.rubro, bajada: st.noTagline ? '' : (st.bajada || '').trim(),
      accent: effAccent, logo_bg: st.logoBg || '#FFFFFF', plan: st.plan, localidad: st.localidad, direccion: fullDir, piso_depto: st.pisoDepto,
      direccion_lat: st.direccionLat, direccion_lng: st.direccionLng, horario_modalidad: st.horarioModalidad,
      horario_resumen: stS.buildScheduleSummary(st), titular_nombre: st.titularNombre, titular_apellido: st.titularApellido,
      whatsapp: stS.toE164Whatsapp(st.whatsapp) || st.whatsapp, email: '', instagram: st.instagram,
      tono_voz: st.tonoVoz || 'cercano', cover_id: st.coverMode === 'custom' ? 'custom' : (st.coverId || ''), cover_style: st.coverStyle || 'fullbleed',
      servicios_iniciales: window.TucuEmpezarServicesStep?.serializeServices?.(st) || '[]',
      asistencia_carga: st.asistenciaCarga || '', terms_accepted_at: st.termsAcceptedAt || new Date().toISOString(),
      terms_version: st.termsVersion || 'v1.3', payment_method: st.paymentMethod || 'transfer', mp_payment_id: st.mpPaymentId || ''
    };
    Object.entries(fields).forEach(([k, v]) => fd.append(k, String(v ?? '').trim()));
    if (files.logo) fd.append('logo_file', files.logo, files.logo.name || 'logo-comercio.webp');
    if (files.cover) fd.append('cover_file', files.cover, files.cover.name || 'portada-comercio.webp');
    if (files.pricelist) fd.append('pricelist_file', files.pricelist, files.pricelist.name || 'lista-precios');
    return fd;
  }

  function buildWaWelcomePayload(st, shortUrl) {
    return {
      nombre: st.comercio.trim(), ciudad: st.localidad.trim(), rubro: st.rubro, level: st.plan, plan: st.plan,
      horario: st.horarioModalidad === 'partido' ? 'cortado' : 'corrido',
      nombreTitular: st.titularNombre.trim(), apellidoTitular: st.titularApellido.trim(),
      whatsapp: S().toE164Whatsapp(st.whatsapp) || st.whatsapp.trim(), email: '',
      activarUrl: shortUrl, shortUrl, slug: st.slug.trim(),
      paymentMethod: st.paymentMethod || 'transfer', paymentStatus: st.paidViaMp ? 'paid' : 'pending_transfer',
      asistenciaCarga: st.asistenciaCarga || ''
    };
  }

  async function submitLead(st, files = {}) {
    const formData = buildFormData(st, files), local = isLocalHost();
    const ctrl = new AbortController(), timer = setTimeout(() => ctrl.abort(), 5000);
    try {
      const res = await fetch('/empezar-ok.html', { method: 'POST', body: formData, signal: ctrl.signal });
      const respText = await res.text();
      if (!local && (!res.ok || !respText.includes('NETLIFY_FORM_ACCEPTED'))) throw new Error(`No pudimos confirmar el registro (HTTP ${res.status}).`);
    } catch (err) { if (!local) throw err; } finally { clearTimeout(timer); }

    const actRes = await saveActivationDraft(st, { forceRemote: true });
    st.shortActivarUrl = actRes.shortUrl;
    const activarUrl = actRes.shortUrl, localActivarHref = buildLocalActivarHref(st);
    if (window.TucuEmpezarCheckoutUI?.saveWizardSnapshot) {
      window.TucuEmpezarCheckoutUI.saveWizardSnapshot(st);
    } else {
      const p = buildActivationPayload(st);
      try { localStorage.setItem('local_db_wizard', JSON.stringify({ ...p, nombre: st.titularNombre || '', apellido: st.titularApellido || '', direccionRef: st.pisoDepto || '', servicios: p.services, fromEmpezar: true })); } catch {}
    }
    if (st.slug?.trim()) {
      try { localStorage.setItem('tucu_client_seed_v1', JSON.stringify({ slug: st.slug.trim().toLowerCase(), comercio: (st.comercio || '').trim(), updatedAt: new Date().toISOString() })); } catch {}
    }
    window.TucuEmpezarTaglineAssist?.adoptCurrentTagline?.(st);
    window.TucuEmpezarMicroSteps?.clearDraft?.();
    const waPayload = buildWaWelcomePayload(st, activarUrl);
    if (!local) {
      try { const c = new AbortController(); setTimeout(() => c.abort(), 5000); fetch('/api/wa-welcome', { method: 'POST', headers: { 'Content-Type': 'application/json' }, keepalive: true, signal: c.signal, body: JSON.stringify(waPayload) }).catch(() => {}); } catch {}
    }
    await window.TucuCheckoutAdapter?.afterLeadAccepted?.({ state: st, activarUrl, waPayload });
    return { ok: true, activarUrl, shortUrl: activarUrl, localActivarHref, waPayload };
  }

  return { buildActivarUrl, buildLocalActivarHref, buildActivationPayload, buildFormData, buildWaWelcomePayload, saveActivationDraft, submitLead };
})();
