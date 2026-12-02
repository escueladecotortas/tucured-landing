// Archivo: scripts/verify_bloque2_lumi.js
// Compuerta mecanica Bloque 2 (@Argus): Lumi libre (4 slots), reactividad, pausa viewport y copy limpio (< 195L)

import fs from 'fs';
import os from 'os';
import path from 'path';
import http from 'http';
import { execSync, spawn } from 'child_process';

const PORT_APP = 4221, PORT_CDP = 9281, BASE = `http://127.0.0.1:${PORT_APP}`;
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const FORBIDDEN_COPY = /0%\s*comisi[oó]n|sin\s+comisiones|seg[uú]n\s+el\s+tama[nñ]o\s+de\s+tu\s+local|tu\s+p[aá]gina\s+de\s+turnos\s+lista/i;
const TOUCHED = [
  'index.html', 'css/landing_lumi.css', 'css/components.css',
  'js/components/landing_lumi.js', 'js/components/hero_markup.js', 'js/components/hero.js',
  'js/components/pricing.js', 'js/showcase_v11/showcase_v2_ui.js',
  'js/showcase_v11/showcase_admin_ui.js', 'js/showcase_v11/showcase_controller.js', 'js/main.js'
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
      else if (m.method === 'Log.entryAdded' && m.params?.entry?.level === 'error') this.errors.push(m.params.entry.text);
      else if (m.method === 'Network.responseReceived' && m.params?.response?.url?.startsWith(BASE) && !m.params.response.url.endsWith('/favicon.ico') && m.params.response.status >= 400) this.httpBad.push(`${m.params.response.status} ${m.params.response.url}`);
    });
    await this.send('Page.enable'); await this.send('Runtime.enable'); await this.send('Network.enable'); await this.send('Log.enable');
  }
  send(method, params = {}) { const id = ++this.id; return new Promise((res, rej) => { this.pending.set(id, { res, rej }); this.ws.send(JSON.stringify({ id, method, params })); }); }
  async evalJs(expr) { const r = await this.send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.text || 'Eval error'); return r.result?.value; }
  async goto(u, w = 1280, h = 800, mob = false) {
    await this.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: mob ? 2 : 1, mobile: mob });
    await this.send('Page.navigate', { url: BASE + u });
    for (let i = 0; i < 40; i++) { await wait(120); if (await this.evalJs("document.readyState === 'complete' && Boolean(window.TucuLandingLumi)").catch(() => false)) break; }
    await wait(350);
  }
  close() { try { this.ws.close(); } catch {} }
}

function runStatic() {
  console.log('\n=== 1. AUDITORÍA ESTÁTICA (<200L, <180L, <100L, AST, COPY LIMPIO) ===');
  const badLen = [], badAst = [], badCopy = [];
  for (const rel of [...TOUCHED, 'scripts/verify_bloque2_lumi.js']) {
    const abs = path.resolve(rel), txt = fs.readFileSync(abs, 'utf8'), lines = txt.trimEnd().split(/\r?\n/);
    const max = rel.endsWith('landing_lumi.js') ? 180 : (rel.endsWith('landing_lumi.css') ? 100 : 200);
    if (lines.length >= max || !/Archivo:/i.test(lines[0])) badLen.push(`${rel}:${lines.length}L`);
    if (rel.endsWith('.js')) { try { execSync(`node --check "${abs}"`, { stdio: 'pipe' }); } catch { badAst.push(rel); } }
    if (!rel.startsWith('scripts/') && FORBIDDEN_COPY.test(txt)) badCopy.push(rel);
  }
  ok(badLen.length === 0 && badAst.length === 0, `Límites de líneas, headers y AST OK (len=${badLen.length}, ast=${badAst.length})`);
  ok(badCopy.length === 0, `Gate Copy Limpio: 0 frases descartadas (fallos=${badCopy.length})`);
}

async function checkSlotInViewport(cdp, visualId, scrollTargetId, expectedClip) {
  await cdp.evalJs(`document.getElementById(${JSON.stringify(scrollTargetId)})?.scrollIntoView({ block: 'center', behavior: 'instant' })`);
  for (let i = 0; i < 35; i++) {
    const res = await cdp.evalJs(`(() => {
      const el = document.getElementById(${JSON.stringify(visualId)});
      if (!el) return null;
      const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
      const wrap = el.closest('.wg-lumi-slot'), wcs = wrap ? getComputedStyle(wrap) : null;
      const active = el.querySelector('.wg-lumi-media.is-active');
      const acs = active ? getComputedStyle(active) : null;
      const decoded = active ? (active.tagName === 'VIDEO' ? active.readyState >= 2 : active.naturalWidth > 0) : false;
      const freeStyle = (s) => s && s.borderTopWidth === '0px' && s.borderRightWidth === '0px' && s.borderBottomWidth === '0px' && s.borderLeftWidth === '0px' && s.backgroundColor === 'rgba(0, 0, 0, 0)' && s.boxShadow === 'none';
      return {
        w: r.width, h: r.height, op: acs?.opacity, pe: cs.pointerEvents, decoded,
        freeVisual: freeStyle(cs), freeWrap: wcs ? freeStyle(wcs) : true,
        clip: el.dataset.lumiClip || '', tag: active?.tagName || '', playing: active?.tagName === 'VIDEO' ? !active.paused : true
      };
    })()`);
    if (res && res.decoded && res.op === '1' && res.clip === expectedClip && res.tag === 'VIDEO' && res.playing) return res;
    await wait(160);
  }
  return await cdp.evalJs(`(() => {
    const el = document.getElementById(${JSON.stringify(visualId)});
    const r = el?.getBoundingClientRect() || {}, cs = el ? getComputedStyle(el) : null;
    const active = el?.querySelector('.wg-lumi-media.is-active');
    return { w: r.width || 0, h: r.height || 0, op: active ? getComputedStyle(active).opacity : '0', pe: cs?.pointerEvents, decoded: false, freeVisual: false, freeWrap: false, clip: el?.dataset?.lumiClip || '', tag: active?.tagName || '' };
  })()`);
}

async function runViewportSuite(cdp, label, w, h, mob) {
  console.log(`\n=== SUITE ${label} (${w}x${h}) ===`);
  cdp.errors.length = 0; cdp.httpBad.length = 0;
  await cdp.goto('/', w, h, mob);
  const base = await cdp.evalJs(`({ ov: document.documentElement.scrollWidth > window.innerWidth, cleanCopy: !${FORBIDDEN_COPY.toString()}.test(document.body.innerText) })`);
  ok(!base.ov && base.cleanCopy, `${label}: 0 overflow horizontal y copy limpio`);

  const slotsCheck = [];
  for (const [vId, sId, expClip] of [
    ['hero-mascot-mount', 'hero-mascot-mount', 'intro'],
    ['lumi-visual-client', 'lumi-slot-client', 'advisor'],
    ['lumi-visual-admin', 'lumi-slot-admin', 'advisor'],
    ['lumi-visual-pricing', 'lumi-slot-pricing', 'celebrate']
  ]) {
    const r = await checkSlotInViewport(cdp, vId, sId, expClip);
    slotsCheck.push({ vId, ...r });
  }
  const visOk = slotsCheck.every((s) => s.w >= 60 && s.h >= 60 && s.op === '1' && s.pe === 'none' && s.decoded && s.tag === 'VIDEO');
  const freeOk = slotsCheck.every((s) => s.freeVisual && s.freeWrap);
  ok(visOk, `${label}: 4/4 slots VIDEO decodificados, activos y pointer-events:none (${slotsCheck.map(s => `${s.vId}:${Math.round(s.w)}x${Math.round(s.h)}[${s.clip}:${s.tag}]`).join(', ')})`);
  ok(freeOk, `${label}: Gate Lumi Libre (0 bordes, 0 background, 0 box-shadow en los 4 slots)`);

  // Reactividad Showroom Cliente
  await cdp.evalJs(`document.getElementById('lumi-slot-client')?.scrollIntoView({ block: 'center', behavior: 'instant' })`);
  await wait(150);
  await cdp.evalJs(`document.getElementById('showroom-rubro-btn-estetica')?.click()`);
  await wait(120);
  const cEst = await cdp.evalJs(`({ line: document.getElementById('lumi-line-client')?.innerText?.trim(), clip: document.getElementById('lumi-visual-client')?.dataset?.lumiClip })`);
  await cdp.evalJs(`document.getElementById('showroom-rubro-btn-deportes')?.click()`);
  await wait(120);
  const cDep = await cdp.evalJs(`({ line: document.getElementById('lumi-line-client')?.innerText?.trim(), clip: document.getElementById('lumi-visual-client')?.dataset?.lumiClip })`);
  ok(cEst.line.includes('Portada propia') && cEst.clip === 'wink' && cDep.line.includes('Reservan cancha') && cDep.clip === 'wink', `${label}: Reactividad Cliente OK (est=${cEst.clip}:'${cEst.line.slice(0,22)}', dep=${cDep.clip}:'${cDep.line.slice(0,22)}')`);

  // Reactividad Showroom Admin
  await cdp.evalJs(`document.getElementById('lumi-slot-admin')?.scrollIntoView({ block: 'center', behavior: 'instant' })`);
  await wait(150);
  await cdp.evalJs(`document.getElementById('btn-showroom-level-l2')?.click()`);
  await wait(120);
  const aL2 = await cdp.evalJs(`({ line: document.getElementById('lumi-line-admin')?.innerText?.trim(), clip: document.getElementById('lumi-visual-admin')?.dataset?.lumiClip })`);
  await cdp.evalJs(`document.getElementById('btn-showroom-level-l3')?.click()`);
  await wait(120);
  const aL3 = await cdp.evalJs(`({ line: document.getElementById('lumi-line-admin')?.innerText?.trim(), clip: document.getElementById('lumi-visual-admin')?.dataset?.lumiClip })`);
  ok(aL2.line.includes('Plan Gestión') && aL2.clip === 'thinking' && aL3.line.includes('Plan Equipos') && aL3.clip === 'wink', `${label}: Reactividad Admin OK (Gestión=thinking, Equipos=wink)`);

  // Gate Rendimiento Viewport: Hero paused cuando #precios esta visible
  await cdp.evalJs(`document.getElementById('lumi-slot-pricing')?.scrollIntoView({ block: 'center', behavior: 'instant' })`);
  let perf = { heroPaused: false, pricingPlaying: false, pvCount: 0 };
  for (let i = 0; i < 15; i++) {
    await wait(120);
    perf = await cdp.evalJs(`(() => {
      const hv = [...document.querySelectorAll('#hero-mascot-mount video')];
      const pv = [...document.querySelectorAll('#lumi-visual-pricing video')];
      return { heroPaused: hv.length > 0 && hv.every(v => v.paused), pricingPlaying: pv.some(v => !v.paused), pvCount: pv.length };
    })()`);
    if (perf.heroPaused && perf.pricingPlaying) break;
  }
  ok(perf.heroPaused && perf.pricingPlaying, `${label}: Gate Viewport Pause OK (heroPaused=${perf.heroPaused}, pricingPlaying=${perf.pricingPlaying}, pvCount=${perf.pvCount})`);
  ok(cdp.errors.length === 0 && cdp.httpBad.length === 0, `${label}: 0 errores consola y 0 HTTP >=400 (err=${cdp.errors.length}, http=${cdp.httpBad.length})`);
}

async function main() {
  runStatic();
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'tucured-b2-'));
  let srv, chr, cdp;
  try {
    srv = spawn('cmd.exe', ['/c', 'npx', 'vite', 'preview', '--port', String(PORT_APP), '--host', '127.0.0.1'], { stdio: 'ignore' });
    for (let i = 0; i < 30; i++) { await wait(200); try { const r = await fetch(BASE); if (r.ok) break; } catch {} }
    chr = spawn(CHROME, [`--remote-debugging-port=${PORT_CDP}`, `--user-data-dir=${prof}`, '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', 'about:blank'], { stdio: 'ignore' });
    let wsUrl = '';
    for (let i = 0; i < 30; i++) { await wait(200); try { const list = await reqJson(`http://127.0.0.1:${PORT_CDP}/json/list`); const t = list.find((x) => x.type === 'page'); if (t?.webSocketDebuggerUrl) { wsUrl = t.webSocketDebuggerUrl; break; } } catch {} }
    cdp = new Cdp(wsUrl); await cdp.connect();
    await runViewportSuite(cdp, 'DESKTOP', 1280, 800, false);
    await runViewportSuite(cdp, 'MOBILE', 375, 667, true);
  } finally {
    cdp?.close();
    try { if (chr?.pid) execSync(`taskkill /PID ${chr.pid} /T /F`, { stdio: 'ignore' }); } catch {}
    try { if (srv?.pid) execSync(`taskkill /PID ${srv.pid} /T /F`, { stdio: 'ignore' }); } catch {}
    try { fs.rmSync(prof, { recursive: true, force: true }); } catch {}
  }
  console.log(`\nRESUMEN: ${pass} PASS / ${fail} FAIL`);
  process.exit(fail === 0 ? 0 : 1);
}

main().catch((e) => { console.error(e); process.exit(1); });
