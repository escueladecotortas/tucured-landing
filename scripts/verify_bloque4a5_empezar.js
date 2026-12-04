// Archivo: scripts/verify_bloque4a5_empezar.js
// Compuerta Bloque 4A-5 (@Argus): working.webm transparente, P2 sin portada adelantada y loaders bloqueantes P4/P5 (< 200L)

import fs from 'fs';
import os from 'os';
import path from 'path';
import http from 'http';
import { execSync, spawn } from 'child_process';

const PORT_APP = 5174, PORT_CDP = 9290, BASE = `http://127.0.0.1:${PORT_APP}`;
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const EDIT_JS = [
  'public/js/admin_shared/lumi_working_loader.js', 'public/js/empezar/empezar_state.js',
  'public/js/empezar/empezar_events.js', 'public/js/empezar_preview_styles.js',
  'public/js/empezar_micro_steps.js', 'public/js/empezar_tagline_assist.js', 'public/js/empezar/empezar_app.js'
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
  async goto(u, w = 1280, h = 800, mob = false) {
    await this.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: mob ? 2 : 1, mobile: mob });
    await this.send('Page.navigate', { url: BASE + u });
    for (let i = 0; i < 80; i++) { await wait(50); if (await this.evalJs("Boolean(window.TucuEmpezarApp)").catch(() => false)) break; }
  }
  close() { try { this.ws.close(); } catch {} }
}

function runStatic() {
  console.log('\n=== 1. AUDITORÍA ESTÁTICA (<200L, AST, WORKING.WEBM, CERO LUMI_LOOP.MP4) ===');
  const badLen = [], badAst = [];
  for (const rel of ['public/empezar.html', ...EDIT_JS, 'scripts/verify_bloque4a5_empezar.js']) {
    const abs = path.resolve(rel), txt = fs.readFileSync(abs, 'utf8'), lines = txt.trimEnd().split(/\r?\n/);
    if (lines.length >= 200 || !/Archivo:/i.test(lines[0])) badLen.push(`${rel}:${lines.length}L`);
    if (rel.endsWith('.js')) {
      try { execSync(`node --check "${abs}"`, { stdio: 'pipe' }); if (rel.startsWith('public/')) new Function(txt); }
      catch { badAst.push(rel); }
    }
  }
  const wPath = path.resolve('public/assets/mascot/working.webm');
  const wSize = fs.existsSync(wPath) ? fs.statSync(wPath).size : 0;
  const walk = (d) => !fs.existsSync(d) ? [] : fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
  const leaked = [...walk('public'), ...walk('dist')].filter((f) => /Lumi_loop\.mp4/i.test(f));
  ok(badLen.length === 0 && badAst.length === 0, `Todos <200L, header Archivo: y AST OK (len=${badLen.join(',') || '0'}, ast=${badAst.join(',') || '0'})`);
  ok(wSize > 10000 && wSize < 300000 && leaked.length === 0, `working.webm presente (${Math.round(wSize / 1024)} KB) y 0 copias de Lumi_loop.mp4 en public/dist OK`);
}

async function checkDesktop(cdp) {
  console.log('\n=== 2. DESKTOP 1280x800 (ALPHA WORKING.WEBM, P2 NEUTRO, LOADERS P4/P5) ===');
  cdp.errors.length = 0; cdp.httpBad.length = 0;
  await cdp.goto('/empezar.html', 1280, 800, false);
  await cdp.evalJs('localStorage.clear(); sessionStorage.clear();');
  await cdp.goto('/empezar.html', 1280, 800, false);
  await wait(250);
  await cdp.evalJs(`document.getElementById('btn-skip-lumi-intro')?.click()`);
  await wait(250);

  const webmRes = await cdp.evalJs(`(async () => {
    const v = document.createElement('video');
    v.src = '/assets/mascot/working.webm'; v.muted = true; v.playsInline = true; v.preload = 'auto';
    await new Promise((res, rej) => { v.onloadeddata = res; v.onerror = rej; v.load(); });
    v.currentTime = 0.6;
    await new Promise((res) => { v.onseeked = res; setTimeout(res, 200); });
    const cv = document.createElement('canvas'); cv.width = v.videoWidth; cv.height = v.videoHeight;
    const cx = cv.getContext('2d'); cx.drawImage(v, 0, 0);
    const px = (x, y) => cx.getImageData(x, y, 1, 1).data[3];
    const full = cx.getImageData(0, 0, cv.width, cv.height).data; let opq = 0;
    for (let i = 3; i < full.length; i += 4) if (full[i] > 200) opq++;
    return { rs: v.readyState, w: v.videoWidth, h: v.videoHeight, opq, corners: [px(0, 0), px(v.videoWidth - 1, 0), px(0, v.videoHeight - 1), px(v.videoWidth - 1, v.videoHeight - 1)] };
  })()`);
  ok(webmRes.rs >= 2 && webmRes.w > 0 && webmRes.opq > 5000 && webmRes.corners.every((a) => a <= 2), `working.webm decodifica (${webmRes.w}x${webmRes.h}, opq=${webmRes.opq}, rs=${webmRes.rs}) esquinas transparentes a<=2 (${webmRes.corners.join(',')}) OK`);

  const p2p3 = await cdp.evalJs(`(async () => {
    const s = window.TucuEmpezarApp.getState(); s.comercio = 'Atelier Gris'; s.step = 2; window.TucuEmpezarApp.renderAll();
    document.querySelector('[data-emp-rubro="servicios"]')?.click();
    document.querySelector('[data-emp-spec="Técnico"]')?.click();
    const p2Id = s.coverId, p2Neutral = document.querySelector('#empezar-live-preview img')?.dataset?.neutralBackdrop;
    const p2Cta = document.getElementById('preview-cta-btn')?.innerText || '';
    document.getElementById('btn-emp-next')?.click();
    await new Promise(r => setTimeout(r, 150));
    const covBtn = document.querySelector('[data-emp-cover-id]'); covBtn?.click();
    const p3Id = s.coverId, p3Media = Boolean(document.querySelector('#empezar-live-preview [data-neutral-backdrop="0"], #empezar-live-preview video'));
    return { p2Id, p2Neutral, p2Cta, p3Id, p3Media };
  })()`);
  ok(p2p3.p2Id === '' && p2p3.p2Neutral === '1' && p2p3.p2Cta.length > 0 && p2p3.p3Id && p2p3.p3Media, `Paso 2 sin portada adelantada (neutral=${p2p3.p2Neutral}, coverId="${p2p3.p2Id}") y Paso 3 carga media (${p2p3.p3Id}) OK`);

  const p4 = await cdp.evalJs(`(async () => {
    const s = window.TucuEmpezarApp.getState(); s.step = 4; window.TucuEmpezarApp.renderAll();
    window.TUCU_SKIP_MODERATION = false;
    const origFetch = window.fetch.bind(window);
    window.fetch = async (u, o) => {
      if (String(u).includes('/api/media/moderate')) { await new Promise(r => setTimeout(r, 650)); return new Response(JSON.stringify({ safe: true }), { status: 200, headers: { 'Content-Type': 'application/json' } }); }
      return origFetch(u, o);
    };
    const cv = document.createElement('canvas'); cv.width = 360; cv.height = 360;
    const cx = cv.getContext('2d'); cx.fillStyle = '#0F766E'; cx.fillRect(0, 0, 360, 360); cx.fillStyle = '#FFF'; cx.fillRect(90, 140, 180, 80);
    const blob = await new Promise(r => cv.toBlob(r, 'image/png'));
    const dt = new DataTransfer(); dt.items.add(new File([blob], 'logo.png', { type: 'image/png' }));
    const inp = document.getElementById('emp-logo-input'); inp.files = dt.files; inp.dispatchEvent(new Event('change', { bubbles: true }));
    let seenBusy = false, loaderFree = false, msgOk = false;
    for (let i = 0; i < 20; i++) {
      const box = document.getElementById('emp-logo-uploading'), ld = document.getElementById('emp-logo-loader'), vid = ld?.querySelector('video');
      if (box?.getAttribute('aria-busy') === 'true' && document.getElementById('emp-logo-input')?.disabled && vid) {
        const cs = getComputedStyle(vid); seenBusy = true;
        loaderFree = cs.borderTopWidth === '0px' && cs.backgroundColor === 'rgba(0, 0, 0, 0)' && cs.boxShadow === 'none';
        msgOk = /Optimizando y validando tu logo/i.test(ld.innerText || '');
        break;
      }
      await new Promise(r => setTimeout(r, 60));
    }
    for (let i = 0; i < 40; i++) { if (document.getElementById('emp-logo-confirmed')) break; await new Promise(r => setTimeout(r, 80)); }
    window.fetch = origFetch;
    return { seenBusy, loaderFree, msgOk, done: Boolean(document.getElementById('emp-logo-confirmed')), gone: !document.getElementById('emp-logo-loader') };
  })()`);
  ok(p4.seenBusy && p4.loaderFree && p4.msgOk && p4.done && p4.gone, `Paso 4 loader bloqueante (working.webm Lumi Libre) visible durante moderación y sustituido por confirmación verde OK`);

  const p5 = await cdp.evalJs(`(async () => {
    const s = window.TucuEmpezarApp.getState(); s.step = 5; s.taglineTab = 'ai'; s.bajada = ''; window.TucuEmpezarApp.renderAll();
    const origReq = window.TucuEmpezarTaglineAssist.requestAiTagline;
    window.TucuEmpezarTaglineAssist.requestAiTagline = async () => { await new Promise(r => setTimeout(r, 600)); return { ok: true, tagline: 'Tu servicio técnico de confianza', remaining: 4, source: 'test' }; };
    document.getElementById('btn-emp-ai-run')?.click();
    await new Promise(r => setTimeout(r, 90));
    const btn = document.getElementById('btn-emp-ai-run'), ld = document.getElementById('emp-ai-loader'), vid = ld?.querySelector('video');
    const mid = { dis: Boolean(btn?.disabled), busy: btn?.getAttribute('aria-busy') === 'true', txt: ld?.innerText || '', src: vid?.getAttribute('src') || '' };
    for (let i = 0; i < 30; i++) { if (!document.getElementById('emp-ai-loader')) break; await new Promise(r => setTimeout(r, 70)); }
    window.TucuEmpezarTaglineAssist.requestAiTagline = origReq;
    return { mid, val: document.getElementById('emp-bajada')?.value || '', gone: !document.getElementById('emp-ai-loader') };
  })()`);
  ok(p5.mid.dis && p5.mid.busy && /Creando tu frase/i.test(p5.mid.txt) && p5.mid.src.includes('working.webm') && p5.gone && p5.val === 'Tu servicio técnico de confianza', `Paso 5 loader IA bloqueante ("Creando tu frase…") visible, luego oculto y frase cargada OK`);
}

async function checkMobile(cdp) {
  console.log('\n=== 3. MOBILE 375x667 (0 OVERFLOW, P2 NEUTRO Y LOADER COMPACTO) ===');
  await cdp.goto('/empezar.html', 375, 667, true);
  await cdp.evalJs('localStorage.clear(); sessionStorage.clear();');
  await cdp.goto('/empezar.html', 375, 667, true);
  await wait(250);
  await cdp.evalJs(`document.getElementById('btn-skip-lumi-intro')?.click()`);
  await wait(250);
  const m = await cdp.evalJs(`(() => {
    const ov = () => document.documentElement.scrollWidth > window.innerWidth, s = window.TucuEmpezarApp.getState();
    s.step = 2; window.TucuEmpezarApp.renderAll(); document.querySelector('[data-emp-rubro="servicios"]')?.click();
    const ov2 = ov(), neutral2 = document.querySelector('#emp-mobile-preview-mount img, #empezar-live-preview img')?.dataset?.neutralBackdrop === '1';
    s.step = 4; s.logoUploading = true; window.TucuEmpezarApp.renderAll();
    const ov4 = ov(), hasLd = Boolean(document.getElementById('emp-logo-loader'));
    s.logoUploading = false;
    return { ov2, ov4, neutral2, hasLd };
  })()`);
  ok(!m.ov2 && !m.ov4 && m.neutral2 && m.hasLd, `Mobile 375x667 P2 neutro (${m.neutral2}), loader P4 (${m.hasLd}) y 0 overflow OK`);
  ok(cdp.errors.length === 0 && cdp.httpBad.length === 0, `0 errores consola y 0 HTTP >=400 locales (err=${cdp.errors.length}, http=${cdp.httpBad.length})`);
}

async function main() {
  runStatic();
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'tucured-b4a5-'));
  let chr, cdp;
  try {
    chr = spawn(CHROME, [`--remote-debugging-port=${PORT_CDP}`, `--user-data-dir=${prof}`, '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', 'about:blank'], { stdio: 'ignore' });
    let wsUrl = '';
    for (let i = 0; i < 30; i++) { await wait(200); try { const list = await reqJson(`http://127.0.0.1:${PORT_CDP}/json/list`); const t = list.find((x) => x.type === 'page'); if (t?.webSocketDebuggerUrl) { wsUrl = t.webSocketDebuggerUrl; break; } } catch {} }
    cdp = new Cdp(wsUrl); await cdp.connect();
    await checkDesktop(cdp);
    await checkMobile(cdp);
  } finally {
    cdp?.close();
    try { if (chr?.pid) execSync(`taskkill /PID ${chr.pid} /T /F`, { stdio: 'ignore' }); } catch {}
    try { fs.rmSync(prof, { recursive: true, force: true }); } catch {}
  }
  console.log(`\nRESUMEN: ${pass} PASS / ${fail} FAIL`);
  process.exit(fail === 0 ? 0 : 1);
}

main().catch((e) => { console.error(e); process.exit(1); });
