// Archivo: scripts/verify_bloque2b_lumi_hero.js
// Compuerta Bloque 2B (@Argus): continuidad real intro->idle (alpha bbox), 0 solapamiento Hero y Lumi libre (< 195L)

import fs from 'fs';
import os from 'os';
import path from 'path';
import http from 'http';
import { execSync, spawn } from 'child_process';

const PORT_APP = 4222, PORT_CDP = 9282, BASE = `http://127.0.0.1:${PORT_APP}`;
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const TOUCHED = ['css/landing_lumi.css', 'css/components.css', 'js/components/landing_lumi.js', 'js/components/hero_markup.js'];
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
    await wait(300);
  }
  close() { try { this.ws.close(); } catch {} }
}

function runStatic() {
  console.log('\n=== 1. AUDITORÍA ESTÁTICA (<200L, <180L, <100L, AST) ===');
  const badLen = [], badAst = [];
  for (const rel of [...TOUCHED, 'scripts/verify_bloque2b_lumi_hero.js']) {
    const abs = path.resolve(rel), txt = fs.readFileSync(abs, 'utf8'), lines = txt.trimEnd().split(/\r?\n/);
    const max = rel.endsWith('landing_lumi.js') ? 180 : (rel.endsWith('landing_lumi.css') ? 100 : 200);
    if (lines.length >= max || !/Archivo:/i.test(lines[0])) badLen.push(`${rel}:${lines.length}L`);
    if (rel.endsWith('.js')) { try { execSync(`node --check "${abs}"`, { stdio: 'pipe' }); } catch { badAst.push(rel); } }
  }
  ok(badLen.length === 0 && badAst.length === 0, `Límites de líneas, headers y AST OK (len=${badLen.length}, ast=${badAst.length})`);
}

async function checkHeroLayout(cdp, label, w, h, mob) {
  console.log(`\n=== SUITE ${label} (${w}x${h}) ===`);
  cdp.errors.length = 0; cdp.httpBad.length = 0;
  await cdp.goto('/', w, h, mob);
  const lay = await cdp.evalJs(`(() => {
    const ov = document.documentElement.scrollWidth > window.innerWidth;
    const mount = document.getElementById('hero-mascot-mount')?.getBoundingClientRect();
    const line = document.getElementById('lumi-line-hero')?.getBoundingClientRect();
    const cta = document.getElementById('hero-cta-primary')?.getBoundingClientRect();
    const cards = [1, 2, 3].map(i => document.querySelector(\`[data-hero-float-card="\${i}"]\`)?.getBoundingClientRect());
    const overlap = (a, b) => !(a.right <= b.left + 0.5 || a.left >= b.right - 0.5 || a.bottom <= b.top + 0.5 || a.top >= b.bottom - 0.5);
    const noHit = cards.every(c => c && mount && line && !overlap(c, mount) && !overlap(c, line));
    const sameRow = cards.every(c => Math.abs(c.top - cards[0].top) <= 4);
    const belowMain = cards.every(c => c.top >= line.bottom - 1 && c.top >= cta.bottom - 1);
    const slots = ['hero-mascot-mount', 'lumi-visual-client', 'lumi-visual-admin', 'lumi-visual-pricing'].map(id => {
      const el = document.getElementById(id), cs = el ? getComputedStyle(el) : null;
      return Boolean(cs && cs.borderTopWidth === '0px' && cs.backgroundColor === 'rgba(0, 0, 0, 0)' && cs.boxShadow === 'none' && cs.pointerEvents === 'none');
    });
    return { ov, noHit, sameRow, belowMain, freeAll: slots.every(Boolean), mountW: Math.round(mount.width), mountH: Math.round(mount.height) };
  })()`);
  ok(!lay.ov && lay.noHit && (mob || (lay.sameRow && lay.belowMain)), `${label}: 0 overflow, 0 solapamiento tags/Lumi (mount=${lay.mountW}x${lay.mountH}, sameRow=${lay.sameRow}, belowMain=${lay.belowMain})`);
  ok(lay.freeAll, `${label}: Gate Lumi Libre 4/4 OK (0 bordes/fondo/box-shadow, pointer-events:none)`);
}

async function checkIntroToIdleContinuity(cdp) {
  console.log('\n=== GATE CONTINUIDAD REAL intro -> idle (DESKTOP 1280x800) ===');
  await cdp.goto('/', 1280, 800, false);
  const startClip = await cdp.evalJs(`document.getElementById('hero-mascot-mount')?.dataset?.lumiClip`);
  const metrics = await cdp.evalJs(`(async () => {
    function scanAlpha(source, w, h) {
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const ctx = c.getContext('2d'); ctx.drawImage(source, 0, 0, w, h);
      const d = ctx.getImageData(0, 0, w, h).data;
      let minX = w, minY = h, maxX = -1, maxY = -1;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 16) {
        if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y;
      }
      return { w, h, minX, maxX, minY, maxY, bw: maxX - minX + 1, bh: maxY - minY + 1, cx: (minX + maxX) / 2, cy: (minY + maxY) / 2 };
    }
    async function sample(url, timeFn) {
      const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.src = url;
      await new Promise((res, rej) => { v.onloadeddata = res; v.onerror = rej; v.load(); });
      v.currentTime = Math.max(0, Math.min(v.duration - 0.01, timeFn(v.duration)));
      await new Promise(res => { v.onseeked = res; });
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      return scanAlpha(v, v.videoWidth, v.videoHeight);
    }
    function project(box, boxW, boxH, tfStr) {
      const s = Math.min(boxW / box.w, boxH / box.h), ox = (boxW - box.w * s) / 2, oy = (boxH - box.h * s) / 2;
      let sw = box.bw * s, sh = box.bh * s, sx = ox + box.cx * s, sy = oy + box.cy * s;
      if (tfStr && tfStr !== 'none') {
        const m = new DOMMatrix(tfStr);
        const dx = sx - boxW / 2, dy = sy - boxH / 2;
        sx = boxW / 2 + m.a * dx + m.c * dy + m.e;
        sy = boxH / 2 + m.b * dx + m.d * dy + m.f;
        sw *= Math.hypot(m.a, m.b); sh *= Math.hypot(m.c, m.d);
      }
      return { sw: +sw.toFixed(2), sh: +sh.toFixed(2), sx: +sx.toFixed(2), sy: +sy.toFixed(2) };
    }
    const mount = document.getElementById('hero-mascot-mount'), mr = mount.getBoundingClientRect();
    const idleNode = mount.querySelector('[data-lumi-clip="idle"]');
    const tf = idleNode ? getComputedStyle(idleNode).transform : 'none';
    const bIntro = await sample('/assets/mascot/intro.webm', d => d - 0.05);
    const bIdle = await sample('/assets/mascot/idle.webm', () => 0.02);
    const pIntro = project(bIntro, mr.width, mr.height, 'none');
    const pIdle = project(bIdle, mr.width, mr.height, tf);
    const wDiff = Math.abs(pIntro.sw - pIdle.sw) / pIntro.sw * 100;
    const hDiff = Math.abs(pIntro.sh - pIdle.sh) / pIntro.sh * 100;
    const dx = Math.abs(pIntro.sx - pIdle.sx), dy = Math.abs(pIntro.sy - pIdle.sy);
    return { bIntro, bIdle, pIntro, pIdle, tf, wDiff: +wDiff.toFixed(2), hDiff: +hDiff.toFixed(2), dx: +dx.toFixed(2), dy: +dy.toFixed(2) };
  })()`);
  console.log('  [INFO] Medición alpha + proyección:', JSON.stringify({ pIntro: metrics.pIntro, pIdle: metrics.pIdle, wDiffPct: metrics.wDiff, hDiffPct: metrics.hDiff, dxPx: metrics.dx, dyPx: metrics.dy }));
  ok(metrics.wDiff <= 5 && metrics.hDiff <= 5 && metrics.dx <= 8 && metrics.dy <= 8, `Continuidad geométrica intro->idle OK (wDiff=${metrics.wDiff}%, hDiff=${metrics.hDiff}%, dx=${metrics.dx}px, dy=${metrics.dy}px)`);

  await wait(3000);
  const midClip = await cdp.evalJs(`document.getElementById('hero-mascot-mount')?.dataset?.lumiClip`);
  let endClip = midClip;
  for (let i = 0; i < 20; i++) {
    endClip = await cdp.evalJs(`document.getElementById('hero-mascot-mount')?.dataset?.lumiClip`);
    if (endClip === 'idle') break;
    await wait(200);
  }
  ok(startClip === 'intro' && midClip === 'intro' && endClip === 'idle', `Transición natural completa intro(>3.3s)->idle OK (${startClip} -> ${midClip} -> ${endClip})`);
  ok(cdp.errors.length === 0 && cdp.httpBad.length === 0, `0 errores consola y 0 HTTP >=400 (err=${cdp.errors.length}, http=${cdp.httpBad.length})`);
}

async function main() {
  runStatic();
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'tucured-b2b-'));
  let srv, chr, cdp;
  try {
    srv = spawn('cmd.exe', ['/c', 'npx', 'vite', 'preview', '--port', String(PORT_APP), '--host', '127.0.0.1'], { stdio: 'ignore' });
    for (let i = 0; i < 30; i++) { await wait(200); try { const r = await fetch(BASE); if (r.ok) break; } catch {} }
    chr = spawn(CHROME, [`--remote-debugging-port=${PORT_CDP}`, `--user-data-dir=${prof}`, '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', 'about:blank'], { stdio: 'ignore' });
    let wsUrl = '';
    for (let i = 0; i < 30; i++) { await wait(200); try { const list = await reqJson(`http://127.0.0.1:${PORT_CDP}/json/list`); const t = list.find((x) => x.type === 'page'); if (t?.webSocketDebuggerUrl) { wsUrl = t.webSocketDebuggerUrl; break; } } catch {} }
    cdp = new Cdp(wsUrl); await cdp.connect();
    await checkHeroLayout(cdp, 'DESKTOP', 1280, 800, false);
    await checkHeroLayout(cdp, 'MOBILE', 375, 667, true);
    await checkIntroToIdleContinuity(cdp);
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
