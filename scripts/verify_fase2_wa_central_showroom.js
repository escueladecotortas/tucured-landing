// Archivo: scripts/verify_fase2_wa_central_showroom.js
// Compuerta Fase 2 (@Argus): Copy Central WA v1.3, 0 QR/5493815551234, Paridad Showroom Desktop+Mobile (< 200L)

import fs from 'fs';
import os from 'os';
import path from 'path';
import http from 'http';
import { execSync, spawn } from 'child_process';

const PORT_APP = 5174, PORT_CDP = 9299, BASE = `http://127.0.0.1:${PORT_APP}`;
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const TOUCHED = [
  'js/components/faq_accordion.js', 'js/components/features.js', 'js/components/pricing.js',
  'js/components/hero_markup.js', 'js/showcase_v11/showcase_state.js',
  'public/js/empezar/empezar_state.js', 'public/js/empezar/empezar_submit.js',
  'public/js/empezar_checkout_ui.js', 'public/js/empezar_mp_brick.js', 'public/js/empezar_terms_modal.js',
  'public/terminos.html', 'public/js/activar/activar_data.js', 'public/js/activar/activar_app.js',
  'public/js/activar/activar_steps_1_2.js', 'public/js/activar/activar_steps_3_4.js',
  'public/js/miespacio/miespacio_views.js', 'netlify/functions/wa-activation.js',
  'public/js/admin_shared/admin_manual_data_l1.js', 'public/js/admin_shared/admin_manual_data_l2.js',
  'public/js/admin_shared/admin_manual_data_l3.js', 'public/js/admin_shared/admin_wa_templates.js',
  'public/js/admin_shared/admin_shell.js', 'public/js/admin_shared/admin_contacts_manager.js',
  'public/js/admin_shared/admin_weekly_schedule.js', 'public/js/admin_shared/turnero_cover_data.js',
  'public/js/admin_shared/turnero_cover_ui.js', 'public/js/admin_shared/turnero_app.js',
  'public/js/admin_shared/turnero_steps_ui.js', 'public/js/admin_shared/turnero_ticket_inline.js', 'public/turnero.html',
  'public/admin_l1.html', 'public/js/admin_l1/admin_l1_config.js', 'public/js/admin_l1/admin_l1_agenda.js',
  'public/admin_l2.html', 'public/js/admin_l2/admin_l2_baileys_modal.js', 'public/js/admin_l2/admin_l2_config.js',
  'public/js/admin_l2/admin_l2_core.js', 'public/admin_l3.html', 'public/js/admin_l3/view_system.js',
  'scripts/verify_fase2_wa_central_showroom.js'
];
let pass = 0, fail = 0;
const ok = (c, m) => (c ? (pass++, console.log(`  [PASS] ${m}`)) : (fail++, console.error(`  [FAIL] ${m}`)));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const reqJson = (u) => new Promise((res, rej) => http.get(u, (r) => { let d = ''; r.on('data', (c) => d += c); r.on('end', () => res(JSON.parse(d || '{}'))); }).on('error', rej));

class Cdp {
  constructor(ws) { this.ws = new WebSocket(ws); this.id = 0; this.pending = new Map(); this.errors = []; this.httpBad = []; }
  async connect() {
    await new Promise((r, j) => { this.ws.addEventListener('open', r, { once: true }); this.ws.addEventListener('error', j, { once: true }); });
    this.ws.addEventListener('message', (ev) => {
      const m = JSON.parse(ev.data);
      if (m.id && this.pending.has(m.id)) { const p = this.pending.get(m.id); this.pending.delete(m.id); m.error ? p.rej(new Error(m.error.message)) : p.res(m.result); }
      else if (m.method === 'Runtime.exceptionThrown') this.errors.push(m.params?.exceptionDetails?.text || 'Exception');
      else if (m.method === 'Log.entryAdded' && m.params?.entry?.level === 'error' && String(m.params?.entry?.url || '').startsWith(BASE)) this.errors.push(m.params.entry.text);
      else if (m.method === 'Network.responseReceived' && m.params?.response?.url?.startsWith(BASE) && !m.params.response.url.endsWith('/favicon.ico') && m.params.response.status >= 400) this.httpBad.push(`${m.params.response.status} ${m.params.response.url}`);
    });
    await this.send('Page.enable'); await this.send('Runtime.enable'); await this.send('Network.enable'); await this.send('Log.enable');
  }
  send(method, params = {}) { const id = ++this.id; return new Promise((res, rej) => { this.pending.set(id, { res, rej }); this.ws.send(JSON.stringify({ id, method, params })); }); }
  async evalJs(expr) { const r = await this.send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails?.exception?.description || r.exceptionDetails.text || 'Eval error'); return r.result?.value; }
  async goto(u, w = 1280, h = 800, mob = false, waitExpr = 'true') {
    await this.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: mob ? 2 : 1, mobile: mob });
    await this.send('Page.navigate', { url: BASE + u });
    for (let i = 0; i < 80; i++) { await wait(50); if (await this.evalJs(waitExpr).catch(() => false)) break; }
  }
  close() { try { this.ws.close(); } catch {} }
}

function listFiles(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) listFiles(p, out);
    else if (/\.(js|html|css|json)$/i.test(ent.name)) out.push(p);
  }
  return out;
}

async function runStatic() {
  console.log('\n=== 1. AUDITORÍA ESTÁTICA (<200L, AST, HIGIENE 0 QR/5493815551234, WA-ACTIVATION) ===');
  const badLen = [], badAst = [];
  for (const rel of TOUCHED) {
    const abs = path.resolve(rel), txt = fs.readFileSync(abs, 'utf8'), lines = txt.trimEnd().split(/\r?\n/);
    if (lines.length >= 200 || !/Archivo:/i.test(lines[0])) badLen.push(`${rel}:${lines.length}L`);
    if (rel.endsWith('.js')) { try { execSync(`node --check "${abs}"`, { stdio: 'pipe' }); } catch { badAst.push(rel); } }
  }
  ok(badLen.length === 0 && badAst.length === 0, `Todos <200L y AST OK (len=${badLen.join(',') || '0'}, ast=${badAst.join(',') || '0'})`);

  const prodFiles = [path.resolve('index.html'), ...listFiles(path.resolve('js')), ...listFiles(path.resolve('public')), ...listFiles(path.resolve('netlify'))];
  const rx = /5493815551234|QR_SVG|Simular Vinculación|Dispositivos vinculados/;
  const dirty = prodFiles.filter(f => rx.test(fs.readFileSync(f, 'utf8'))).map(f => path.relative(process.cwd(), f));
  ok(dirty.length === 0 && !fs.existsSync(path.resolve('js/simulators.js')), `0 residuos (5493815551234/QR_SVG/Simular Vinculación/Dispositivos vinculados) y simulators.js eliminado (dirty=${dirty.join(',') || '0'})`);

  const mod = await import(`../netlify/functions/wa-activation.js?t=${Date.now()}`);
  const msg = mod.buildActivationMessages({ comercio: 'Brava', slug: 'brava', plan: 'l1', tenantReady: true }, '5493815554321');
  ok(/central oficial de Tucu Red/i.test(msg.merchantMsg) && !/desde tu WhatsApp/i.test(msg.merchantMsg), 'wa-activation.js usa central oficial Tucu Red');

  const cbHtmls = ['public/turnero.html', 'public/admin_l1.html', 'public/admin_l2.html', 'public/admin_l3.html'];
  const cbBad = cbHtmls.filter(rel => {
    const h = fs.readFileSync(path.resolve(rel), 'utf8');
    return !h.includes('?v=20261215') || /(?:src="\/js\/|href="\/css\/)[^"]+"/.test(h.replace(/\?v=20261215/g, '?_CB_') && h.replace(/(?:src="\/js\/|href="\/css\/)[^"]+\?v=20261215"/g, ''));
  });
  ok(cbBad.length === 0, `Cache-busting ?v=20261215 completo en turnero/admin L1-L3 (bad=${cbBad.join(',') || '0'})`);
}

async function checkPages(cdp, vpName, w, h, mob) {
  console.log(`\n=== 2. ${vpName} ${w}x${h} (LANDING, T&C v1.3, ACTIVAR, TURNERO, ADMINS L1/L2/L3) ===`);
  await cdp.goto('/', w, h, mob, 'Boolean(document.getElementById("faq"))');
  await wait(250);
  const land = await cdp.evalJs(`(() => {
    const dets = document.querySelectorAll('#faq details'); if (dets[6]) dets[6].open = true;
    return {
      ov: document.documentElement.scrollWidth > window.innerWidth,
      hero: document.getElementById('app-hero')?.innerText || '',
      feat: document.getElementById('app-features')?.innerText || '',
      pric: document.getElementById('app-pricing')?.innerText || '',
      faq: document.getElementById('faq')?.innerText || ''
    };
  })()`);
  ok(!land.ov && /sin vincular tu celular/i.test(land.hero + land.feat + land.pric) && /central oficial de WhatsApp de Tucu Red/i.test(land.faq) && !/1 a 25|Vinculás tu línea/i.test(land.faq), `${vpName}: Landing sin overflow y copy Central WA OK (ov=${land.ov})`);

  await cdp.goto('/empezar.html', w, h, mob, 'Boolean(window.TucuEmpezarTermsModal)');
  const emp = await cdp.evalJs(`(() => { window.TucuEmpezarTermsModal.open(); const m = document.getElementById('emp-terms-modal')?.innerText || ''; return { ov: document.documentElement.scrollWidth > window.innerWidth, m }; })()`);
  ok(!emp.ov && /v1\.3/.test(emp.m) && /central oficial de WhatsApp de Tucu Red/i.test(emp.m) && !/1 a 25/.test(emp.m), `${vpName}: /empezar.html T&C v1.3 OK`);

  await cdp.goto('/terminos.html#whatsapp', w, h, mob, 'Boolean(document.getElementById("whatsapp"))');
  const tc = await cdp.evalJs(`({ ov: document.documentElement.scrollWidth > window.innerWidth, txt: document.body.innerText })`);
  ok(!tc.ov && /v1\.3/i.test(tc.txt) && /central oficial de WhatsApp de Tucu Red/i.test(tc.txt) && !/1 a 25/.test(tc.txt), `${vpName}: /terminos.html v1.3 espejo OK`);

  await cdp.goto('/activar.html?s=qa-test', w, h, mob, 'Boolean(window.TucuActivarApp)');
  const act = await cdp.evalJs(`(() => {
    const s = window.TucuActivarApp.getState(); s.step = 2; window.TucuActivarApp.render();
    const cards = [...document.querySelectorAll('[data-act-wa-mode]')].map(b => b.dataset.actWaMode);
    const cenOn = document.querySelector('[data-act-wa-mode="central"]')?.getAttribute('aria-pressed') === 'true';
    return { ov: document.documentElement.scrollWidth > window.innerWidth, cards, cenOn, txt: document.body.innerText };
  })()`);
  ok(!act.ov && act.cards.join(',') === 'central,manual' && act.cenOn && !/baileys/i.test(act.txt), `${vpName}: /activar.html Paso 2 (central default + manual) OK`);

  await cdp.goto('/turnero.html?rubro=peluqueria&level=l1', w, h, mob, 'Boolean(window.TucuTurneroApp)');
  await wait(200);
  const trnCov = await cdp.evalJs(`(() => {
    const st = document.getElementById('cover-status-line'), cs = getComputedStyle(document.body);
    return {
      ov: document.documentElement.scrollWidth > window.innerWidth, openAttr: st?.getAttribute('data-open-status'), line: st?.innerText || '',
      locked: document.documentElement.classList.contains('tucu-cover-locked') && document.body.classList.contains('tucu-cover-locked'),
      mobLockOk: cs.overflowY === 'hidden' && cs.overscrollBehaviorY === 'none' && document.documentElement.scrollHeight <= window.innerHeight
    };
  })()`);
  const trn = await cdp.evalJs(`(async () => {
    const btn = document.getElementById('btn-cover-reservar'); if (btn && getComputedStyle(btn).display !== 'none') btn.click(); else window.TucuTurneroApp.enterBooking();
    await new Promise(r => setTimeout(r, 260));
    const unlocked = !document.documentElement.classList.contains('tucu-cover-locked') && !document.body.classList.contains('tucu-cover-locked') && getComputedStyle(document.body).overflowY !== 'hidden' && document.body.style.overflow === '';
    const s1 = document.querySelectorAll('[data-srv-id]').length, sl1 = document.querySelectorAll('[data-time-slot]').length;
    const secondSrv = document.querySelectorAll('[data-srv-id]')[1]; if (secondSrv) secondSrv.click();
    window.TucuTurneroApp.goStep(2);
    const bEl = document.getElementById('inp-client-birthday');
    let bdayOk = Boolean(!document.getElementById('inp-client-bday-day') && !document.getElementById('inp-client-bday-month') && bEl && bEl.type === 'text' && bEl.inputMode === 'numeric' && bEl.maxLength === 5 && bEl.placeholder === 'DD/MM');
    if (bEl) { bEl.value = '1507'; bdayOk = bdayOk && window.TucuStepsUI.formatBirthdayInput(bEl) === '15/07' && window.TucuStepsUI.readBirthdayInputs() === '15/07' && window.TucuStepsUI.validateBirthday('15/07').ok && !window.TucuStepsUI.validateBirthday('31/02').ok; }
    return { ov: document.documentElement.scrollWidth > window.innerWidth, unlocked, s1, sl1, bdayOk };
  })()`);
  ok(!trnCov.ov && trnCov.locked && (!mob || trnCov.mobLockOk) && ['open', 'closed'].includes(trnCov.openAttr) && /^(Abierto|Cerrado)/i.test(trnCov.line) && trn.unlocked && trn.s1 > 0 && trn.sl1 > 0 && trn.bdayOk && !trn.ov, `${vpName}: /turnero.html portada mobile lock + scroll restore + TZ Tucumán + input DD/MM OK`);

  for (const [url, waitEx, prep, fn] of [
    ['/admin_l1.html?embed=true&rubro=peluqueria', 'Boolean(window.adminL1Core && window.adminL1Config && document.getElementById("cfg-wa-number"))', 'adminL1Core.switchView("configuracion"); adminL1Config.switchConfigTab("wa");', 'adminL1Config.openChannelModal(); const t = document.getElementById("waChannelModal")?.innerText || ""; adminL1Config.closeChannelModal(); return t;'],
    ['/admin_l2.html?embed=true&rubro=estetica', 'Boolean(window.adminL2Core && window.adminL2Config && document.getElementById("cfg-wa-number"))', 'adminL2Core.switchMainView("config"); adminL2Config.switchConfigTab("wa");', 'adminL2Config.openChannelModal(); const t = document.getElementById("wa-channel-info-modal")?.innerText || ""; adminL2Config.closeChannelModal(); return t;'],
    ['/admin_l3.html?embed=true&rubro=barberia', 'Boolean(window.AdminL3Core && window.AdminL3System)', 'AdminL3Core.switchTab("system"); AdminL3System.switchConfigTab("wa");', 'AdminL3System.openChannelModal(); const t = document.getElementById("l3-wa-channel-modal")?.innerText || ""; AdminL3System.closeChannelModal(); return t;']
  ]) {
    await cdp.goto(url, w, h, mob, waitEx);
    await wait(200);
    const adm = await cdp.evalJs(`(() => { ${prep} const modalTxt = (function(){ ${fn} })(); return { ov: document.documentElement.scrollWidth > window.innerWidth, pill: document.getElementById('wa-status-pill')?.innerText || '', waVal: document.getElementById('cfg-wa-number')?.value || '', pre: document.getElementById('cfg-preview-1a')?.innerText || '', modalTxt }; })()`);
    ok(!adm.ov && /Central Tucu Red/i.test(adm.pill) && adm.waVal === '381 000-0000' && /Canal Oficial de Avisos Tucu Red/i.test(adm.modalTxt) && !/Dispositivos vinculados/i.test(adm.modalTxt) && /Aviso automático enviado vía Tucu Red/i.test(adm.pre) && /wa\.me\/5493810000000/.test(adm.pre), `${vpName}: ${url.split('?')[0]} Canal Oficial + plantilla WA OK (ov=${adm.ov}, wa=${adm.waVal}, pre=${Boolean(adm.pre)})`);
  }
}

async function main() {
  await runStatic();
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'tucured-f2-'));
  let chr, cdp;
  try {
    chr = spawn(CHROME, [`--remote-debugging-port=${PORT_CDP}`, `--user-data-dir=${prof}`, '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', 'about:blank'], { stdio: 'ignore' });
    let wsUrl = '';
    for (let i = 0; i < 30; i++) { await wait(200); try { const list = await reqJson(`http://127.0.0.1:${PORT_CDP}/json/list`); const t = list.find((x) => x.type === 'page'); if (t?.webSocketDebuggerUrl) { wsUrl = t.webSocketDebuggerUrl; break; } } catch {} }
    cdp = new Cdp(wsUrl); await cdp.connect();
    await checkPages(cdp, 'DESKTOP', 1280, 800, false);
    await checkPages(cdp, 'MOBILE', 375, 667, true);
    ok(cdp.errors.length === 0 && cdp.httpBad.length === 0, `0 errores consola y 0 HTTP >=400 (err=${cdp.errors.length}:${cdp.errors.join('|')}, http=${cdp.httpBad.length}:${cdp.httpBad.join('|')})`);
  } finally {
    cdp?.close();
    try { if (chr?.pid) execSync(`taskkill /PID ${chr.pid} /T /F`, { stdio: 'ignore' }); } catch {}
    try { fs.rmSync(prof, { recursive: true, force: true }); } catch {}
  }
  console.log(`\nRESUMEN: ${pass} PASS / ${fail} FAIL`);
  process.exit(fail === 0 ? 0 : 1);
}
main().catch((e) => { console.error(e); process.exit(1); });
