// Archivo: public/js/activar/activar_app.js
// Orquestador 3 Micro-Pasos Warm Glass de /activar.html: PIN visible toggle sin perder foco, herencia fiel y cierre (< 155L)

(function () {
  const D = () => window.TucuActivarData, S = () => window.TucuActivarSchedule;
  const M = () => window.TucuActivarMarkup, Sub = () => window.TucuActivarSubmit;
  const S12 = () => window.TucuActivarSteps12, S34 = () => window.TucuActivarSteps34;

  let state = null;
  const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;');

  function showErr(msg) {
    state.error = msg || '';
    const el = document.getElementById('activar-error');
    if (el) { el.textContent = state.error; el.classList.toggle('hidden', !state.error); }
  }

  function validateStep(step) {
    if (step === 1) {
      if (!/^\d{4}$/.test(state.adminPin.trim())) return 'Definí un PIN numérico de exactamente 4 dígitos para tu Panel de Administración.';
      if (state.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(state.email.trim())) return 'Si cargás un email, verificá que tenga un formato válido.';
    }
    if (step === 2) {
      if (state.senaMode !== 'sin_sena' && (!Number(state.senaVal) || !state.alias.trim())) return 'Indicá el valor de la seña y tu Alias para recibir transferencias.';
      if (!(state.paymentMethods || []).length) return 'Elegí al menos un medio de pago aceptado en tu local.';
      const activeWa = Sub().getActiveWhatsapp(state);
      if (!D().formatE164Ar(activeWa).e164) return 'Ingresá un número de WhatsApp válido de 10 dígitos (ej. 3815554321).';
    }
    if (step === 3 && state.plan === 'l3') {
      const staff = (state.staff || []).filter((x) => x.name.trim());
      if (!staff.length) return 'Cargá al menos 1 integrante en tu equipo para Plan Equipos.';
    }
    return '';
  }

  function render() {
    const mount = document.getElementById('activar-step-mount');
    if (!mount || !state) return;
    M().renderChrome(state);
    if (state.submitted) { mount.innerHTML = S34().renderSuccess(state); return; }
    const body = ({ 1: S12().renderStep1, 2: S12().renderStep2, 3: S34().renderStep3 }[state.step] || S12().renderStep1)(state);
    const errHtml = `<p id="activar-error" class="${state.error ? '' : 'hidden '}text-xs font-bold text-rose-700 bg-rose-50 border border-rose-200 rounded-2xl px-4 py-2.5 mt-4" role="alert">${esc(state.error)}</p>`;
    mount.innerHTML = body + errHtml + M().renderFooterNav(state);
  }

  function handleInput(e) {
    const t = e.target; if (!t) return;
    showErr('');
    if (t.id === 'act-email') state.email = t.value;
    else if (t.id === 'act-sena-val') state.senaVal = t.value;
    else if (t.id === 'act-alias') state.alias = t.value;
    else if (t.id === 'act-admin-pin') { state.adminPin = t.value.replace(/\D/g, '').slice(0, 4); t.value = state.adminPin; }
    else if (t.id === 'act-cbu') { state.cbu = t.value.replace(/\D/g, '').slice(0, 22); t.value = state.cbu; }
    else if (t.id === 'act-whatsapp') {
      const info = D().formatE164Ar(t.value), badge = document.getElementById('act-wa-e164');
      if (state.inheritedWhatsapp && state.useOtherWhatsapp) state.altWhatsapp = info.digits10;
      else state.whatsapp = info.digits10;
      if (badge) { badge.textContent = info.e164 || '+549...'; badge.className = `text-[11px] tabular-nums font-bold shrink-0 ${info.e164 ? 'text-emerald-700' : 'text-stone-400'}`; }
    } else if (t.dataset.actStName !== undefined) state.staff[Number(t.dataset.actStName)].name = t.value;
    else if (t.dataset.actStSpec !== undefined) state.staff[Number(t.dataset.actStSpec)].spec = t.value;
    else if (t.dataset.actResName !== undefined) state.resources[Number(t.dataset.actResName)] = t.value;
  }

  function handleChange(e) {
    const t = e.target; if (!t) return;
    if (t.id === 'act-sena-mode') { state.senaMode = t.value; render(); }
    else if (t.dataset.actSrvSena !== undefined) state.servicios[Number(t.dataset.actSrvSena)].sena = t.checked;
    else if (t.dataset.actStSched !== undefined) state.staff[Number(t.dataset.actStSched)].sched = t.value;
  }

  async function handleClick(e) {
    const el = e.target, b = (sel) => el.closest(sel);
    if (b('#btn-toggle-pin')) {
      e.preventDefault();
      state.showPin = !state.showPin;
      const inp = document.getElementById('act-admin-pin'), btn = document.getElementById('btn-toggle-pin');
      if (inp) { inp.type = state.showPin ? 'text' : 'password'; inp.focus(); }
      if (btn) btn.textContent = state.showPin ? 'Ocultar' : 'Ver';
      return;
    }
    if (b('[data-act-wa-choice]')) {
      state.useOtherWhatsapp = b('[data-act-wa-choice]').dataset.actWaChoice === 'other';
      return render();
    }
    if (b('[data-act-pm]')) {
      const pm = b('[data-act-pm]').dataset.actPm, cur = [...(state.paymentMethods || [])], idx = cur.indexOf(pm);
      if (idx >= 0) cur.splice(idx, 1); else cur.push(pm);
      state.paymentMethods = cur; return render();
    }
    if (b('[data-act-wa-mode]')) { state.waRemindersMode = b('[data-act-wa-mode]').dataset.actWaMode === 'manual' ? 'manual' : 'central'; return render(); }
    if (b('[data-act-jump-step]')) {
      const target = Math.max(1, Math.min(3, Number(b('[data-act-jump-step]').dataset.actJumpStep) || 1));
      state.error = ''; state.step = target; window.scrollTo({ top: 0, behavior: 'auto' }); return render();
    }
    if (b('#btn-add-staff')) { state.staff.push({ name: '', spec: '', sched: 'Horario general del local' }); return render(); }
    if (b('[data-act-st-del]')) { if (state.staff.length > 1) { state.staff.splice(Number(b('[data-act-st-del]').dataset.actStDel), 1); render(); } return; }
    if (b('#btn-add-resource')) { state.resources.push(''); return render(); }
    if (b('[data-act-res-del]')) { state.resources.splice(Number(b('[data-act-res-del]').dataset.actResDel), 1); render(); return; }
    if (b('#btn-act-prev')) { state.error = ''; state.step = Math.max(1, state.step - 1); window.scrollTo({ top: 0, behavior: 'auto' }); return render(); }
    if (b('#btn-act-next')) {
      const err = validateStep(state.step); if (err) return showErr(err);
      state.error = ''; state.step = Math.min(3, state.step + 1); window.scrollTo({ top: 0, behavior: 'auto' }); return render();
    }
    if (b('#btn-activar-submit')) {
      if (state.submitting) return;
      const err = validateStep(1) || validateStep(2) || validateStep(3);
      if (err) return showErr(err);
      state.submitting = true; state.error = ''; render();
      try {
        const res = await Sub().submitActivation(state);
        state.submitting = false; state.submitted = true; state.waResult = res.waResult;
        window.TucuAnalytics?.track?.('activation_complete', { rubro: state.rubro, plan: state.plan });
        state.provisioned = Boolean(res?.provisioned); state.tenantReady = Boolean(res?.tenantReady); state.portalUrl = res?.portalUrl || '';
        window.scrollTo({ top: 0, behavior: 'auto' }); render(); M().launchConfetti();
      } catch (ex) {
        state.submitting = false; showErr(ex?.message || 'No pudimos guardar tu ficha. Intentá nuevamente.'); render();
      }
    }
  }

  async function init() {
    const qp = new URLSearchParams(window.location.search), slug = (qp.get('s') || qp.get('slug') || '').trim();
    const remote = slug ? await D().fetchRemoteActivation(slug) : null;
    const pre = D().resolvePrefillData(window.location.search, remote);
    const seedSlug = String(slug || pre.slug || '').trim().toLowerCase();
    if (seedSlug.length >= 3) {
      try { localStorage.setItem('tucu_client_seed_v1', JSON.stringify({ slug: seedSlug, comercio: (pre.comercio || '').trim(), updatedAt: new Date().toISOString() })); } catch {}
    }
    state = {
      ...pre, step: 1, showPin: true, useOtherWhatsapp: !pre.inheritedWhatsapp, altWhatsapp: '',
      submitting: false, submitted: false, provisioned: false, tenantReady: false, portalUrl: '', error: '',
      days: S().createDaysFromPrefill(pre.schedule), intervalo: pre.schedule?.intervalo || '30',
      servicios: pre.servicios.map((x) => ({ ...x })), staff: pre.staff.map((x) => ({ ...x })), resources: [...(pre.resources || [])]
    };
    const mount = document.getElementById('activar-step-mount');
    mount?.addEventListener('input', handleInput);
    mount?.addEventListener('change', handleChange);
    mount?.addEventListener('click', handleClick);
    window.TucuActivarApp = { getState: () => state, render, validateStep };
    render();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
