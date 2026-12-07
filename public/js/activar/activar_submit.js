// Archivo: public/js/activar/activar_submit.js
// Envío final Paso 3: /api/portal/activations (captura tenantReady/portalUrl + 409) + Forms + wa-activation (< 125L)

window.TucuActivarSubmit = (function () {
  const D = () => window.TucuActivarData, S = () => window.TucuActivarSchedule;
  const isLocalHost = () => typeof window !== 'undefined' && ['localhost', '127.0.0.1', ''].includes(window.location.hostname);

  async function fetchTimeout(url, opts, ms) {
    const ctrl = new AbortController(), tm = setTimeout(() => ctrl.abort(), ms);
    try {
      const res = await fetch(url, { ...(opts || {}), signal: ctrl.signal });
      return res;
    } finally { clearTimeout(tm); }
  }

  function getActiveWhatsapp(st) {
    if (st.inheritedWhatsapp && !st.useOtherWhatsapp) return st.inheritedWhatsapp;
    return st.useOtherWhatsapp ? (st.altWhatsapp || '') : (st.whatsapp || st.inheritedWhatsapp || '');
  }

  function buildPayloads(st) {
    const d = D(), waInfo = d.formatE164Ar(getActiveWhatsapp(st)), sched = S().serializeSchedule(st.days, st.intervalo);
    const isNoSena = st.senaMode === 'sin_sena';
    const cleanAlias = isNoSena ? '' : String(st.alias || '').replace(/\s*\.\s*/g, '.').trim();
    const depVal = isNoSena ? '' : String(st.senaVal || '').trim();
    const dirRef = String(st.direccionReferencia || '').trim();
    const srvs = st.sendServicesByWa ? [] : (st.servicios || []).map((s) => {
      const dep = isNoSena ? false : Boolean(s.sena !== false);
      return { ...s, sena: dep, requireDeposit: dep };
    });
    const srvLines = st.sendServicesByWa
      ? 'Envío de lista por WhatsApp'
      : srvs.map((s) => `${s.name} | ${s.noPrice ? 'Sin precio' : '$' + s.price} | ${s.noTime ? 'Sin tiempo' : s.duration + ' min'} | ${s.sena ? 'Con seña' : 'Sin seña'}`).join('\n');
    const stLines = st.plan === 'l3' ? (st.staff || []).filter((x) => x.name.trim()).map((x) => `${x.name.trim()}${x.spec ? ` — ${x.spec.trim()}` : ''} (${x.sched})`).join('\n') : '';
    const resLines = st.plan === 'l3' ? (st.resources || []).map((x) => x.trim()).filter(Boolean).join('\n') : '';
    const activatedAt = new Date().toISOString();

    const enginePayload = {
      slug: st.slug, comercio: st.comercio, titularNombre: st.nombreTitular, titularApellido: st.apellidoTitular,
      email: st.email.trim(), adminPin: st.adminPin, instagram: st.instagram, rubro: st.rubro, localidad: st.localidad,
      direccion: st.direccionNorm || st.direccion, direccionRef: dirRef, pisoDepto: dirRef,
      direccionLat: st.direccionLat, direccionLng: st.direccionLng, logoBg: st.logoBg || '#FFFFFF',
      plan: st.plan, coverId: st.coverId, coverStyle: st.coverStyle || 'fullbleed',
      schedule: { ...st.schedule, intervalo: st.intervalo, summary: st.schedule?.summary || sched.text, daysMap: sched.days },
      services: srvs, sendServicesByWa: Boolean(st.sendServicesByWa),
      depositMode: st.senaMode, depositValue: depVal, senaMode: st.senaMode, senaVal: depVal,
      alias: cleanAlias, cbu: isNoSena ? '' : st.cbu,
      paymentMethods: st.paymentMethods, whatsapp: waInfo.e164, waRemindersMode: st.waRemindersMode,
      staff: st.plan === 'l3' ? (st.staff || []).filter((x) => x.name.trim()) : [],
      resources: st.plan === 'l3' ? (st.resources || []).map((x) => x.trim()).filter(Boolean) : [],
      activationCompleted: true, activatedAt
    };

    const flatFields = {
      slug: st.slug, comercio: st.comercio, nombre_titular: st.nombreTitular, apellido_titular: st.apellidoTitular,
      email: st.email.trim(), admin_pin: st.adminPin, instagram: st.instagram, rubro: st.rubro, localidad: st.localidad,
      direccion: enginePayload.direccion, direccion_referencia: dirRef, direccion_lat: st.direccionLat,
      direccion_lng: st.direccionLng, logo_bg: enginePayload.logoBg, horarios_detalle: enginePayload.schedule.summary, intervalo_minutos: st.intervalo,
      servicios_detalle: srvLines, modalidad_sena: st.senaMode, valor_sena: depVal,
      alias_pago: cleanAlias, cbu_cvu: isNoSena ? '' : st.cbu, medios_pago: (st.paymentMethods || []).join(', '),
      whatsapp_local: waInfo.e164, wa_reminders_mode: st.waRemindersMode, plan: st.plan,
      espacios_detalle: resLines, profesionales_detalle: stLines, waRemindersMode: st.waRemindersMode,
      servicesCount: srvs.length, staffCount: enginePayload.staff.length, resourcesCount: enginePayload.resources.length
    };
    return { enginePayload, flatFields };
  }

  async function submitActivation(st) {
    const { enginePayload, flatFields } = buildPayloads(st), local = isLocalHost();
    window.__lastActivarPayload = enginePayload;
    let alreadyCompleted = false, actBody = {};
    try {
      const actRes = await fetchTimeout(`${D().resolveEngine()}/api/portal/activations`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(enginePayload)
      }, 8000);
      actBody = await actRes.json().catch(() => ({}));
      if (actRes.status === 409 && (!actBody?.error || actBody.error === 'ACTIVATION_ALREADY_COMPLETED')) alreadyCompleted = true;
    } catch (_) {}

    const provisioned = Boolean(actBody?.provisioned), tenantReady = Boolean(actBody?.tenantReady);
    const paymentStatus = String(actBody?.paymentStatus || st.paymentStatus || '').trim();
    const fbPortal = st.slug ? `https://${String(st.slug).trim().toLowerCase()}.tucured.com.ar` : '';
    const portalUrl = actBody?.portalUrl ? String(actBody.portalUrl).trim().replace(/\/+$/, '') : fbPortal;

    if (alreadyCompleted) return { ok: true, alreadyCompleted: true, provisioned, tenantReady, portalUrl, waResult: { ok: true, sent: true }, flatFields, enginePayload };

    const fd = new FormData();
    fd.append('form-name', 'ficha-activacion-tucured');
    fd.append('name', `${st.comercio} — ${st.nombreTitular} ${st.apellidoTitular}`.replace(/\s+/g, ' ').trim());
    Object.entries(flatFields).forEach(([k, v]) => fd.append(k, String(v ?? '')));
    window.__lastActivarFormData = fd;

    if (!local || window.__forceRemoteActivarForms) {
      const formRes = await fetchTimeout('/activar-ok.html', { method: 'POST', body: fd }, 5000);
      const txt = await formRes.text();
      if (!formRes.ok || !txt.includes('NETLIFY_FORM_ACCEPTED')) throw new Error(`Netlify Forms rechazó el envío (HTTP ${formRes.status}).`);
    }

    let waResult = { ok: false, sent: false, fallback: true, reason: 'LOCAL_SKIP' };
    if (!local || window.__forceRemoteWaActivation) {
      try {
        const waRes = await fetchTimeout('/api/wa-activation', {
          method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...flatFields, provisioned, tenantReady, portalUrl, paymentStatus })
        }, 9000);
        const body = await waRes.json().catch(() => ({}));
        waResult = { ok: Boolean(body?.ok), sent: Boolean(body?.sent), fallback: !body?.sent, reason: body?.reason || '' };
      } catch {
        waResult = { ok: false, sent: false, fallback: true, reason: 'NETWORK_ERROR' };
      }
    }
    return { ok: true, alreadyCompleted: false, provisioned, tenantReady, portalUrl, waResult, flatFields, enginePayload };
  }

  return { getActiveWhatsapp, buildPayloads, submitActivation };
})();
