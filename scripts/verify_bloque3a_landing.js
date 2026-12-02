// Archivo: scripts/verify_bloque3a_landing.js
// Compuerta Bloque 3A (@Argus): Hero Lumi hold 2s, Header Mobile, Deck Stories y Planes (< 200L)

import fs from 'fs';
import os from 'os';
import path from 'path';
import http from 'http';
import { execSync, spawn } from 'child_process';

const PORT_APP = 5174, PORT_CDP = 9284, BASE = `http://127.0.0.1:${PORT_APP}`;
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const JS_FILES = [
  'js/main.js', 'js/components/navbar.js', 'js/components/hero_markup.js',
  'js/components/landing_lumi.js', 'js/components/features.js',
  'js/landing_features_deck.js', 'js/components/pricing.js'
];
const ALL_FILES = ['index.html', 'css/landing_lumi.css', 'css/components.css', 'css/landing_sections.css', ...JS_FILES, 'scripts/verify_bloque3a_landing.js'];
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
    for (let i = 0; i < 80; i++) { await wait(50); if (await this.evalJs("Boolean(window.TucuLandingLumi) && Boolean(window.TucuFeaturesDeck)").catch(() => false)) break; }
    return Date.now();
  }
  close() { try { this.ws.close(); } catch {} }
}

function runStatic() {
  console.log('\n=== 1. AUDITORÍA ESTÁTICA (<200L, <180L, AST, NO-UNDEF) ===');
  const badLen = [], badAst = [];
  for (const rel of ALL_FILES) {
    const abs = path.resolve(rel), txt = fs.readFileSync(abs, 'utf8'), lines = txt.trimEnd().split(/\r?\n/);
    const max = rel === 'js/components/landing_lumi.js' ? 180 : (rel === 'css/landing_lumi.css' ? 100 : 200);
    if (lines.length >= max || !/Archivo:/i.test(lines[0])) badLen.push(`${rel}:${lines.length}L`);
    if (rel.endsWith('.js')) {
      try {
        execSync(`node --check "${abs}"`, { stdio: 'pipe' });
        if (rel.startsWith('js/')) new Function(txt.replace(/import\s+[\s\S]*?from\s+['"][^'"]+['"];?/g, '').replace(/\bexport\s+\{[^}]*\};?/g, '').replace(/\bexport\s+(?=(async\s+)?function|const|let|var|class)/g, ''));
      } catch { badAst.push(rel); }
    }
  }
  ok(badLen.length === 0, `Límites de líneas (<200L / <180L / <100L) y headers OK (fallos=${badLen.join(',') || '0'})`);
  ok(badAst.length === 0, `AST node --check y parse ES6 sin errores OK (fallos=${badAst.join(',') || '0'})`);
}

async function checkDesktopAndLumi(cdp) {
  console.log('\n=== 2. SUITE DESKTOP 1280x800 + LUMI TIMING + PLANES ===');
  cdp.errors.length = 0; cdp.httpBad.length = 0;
  const t0 = await cdp.goto('/', 1280, 800, false);
  await wait(300);
  const early = await cdp.evalJs(`(() => {
    const m = document.getElementById('hero-mascot-mount');
    const intro = m?.querySelector('[data-lumi-clip="intro"]');
    const idle = m?.querySelector('[data-lumi-clip="idle"]');
    const poster = m?.querySelector('[data-lumi-clip="poster"]');
    const ci = intro ? getComputedStyle(intro) : null;
    const scale = m ? getComputedStyle(m).getPropertyValue('--lumi-idle-scale').trim() : '';
    const slots = ['hero-mascot-mount', 'lumi-visual-client', 'lumi-visual-admin', 'lumi-visual-pricing'].map(id => {
      const el = document.getElementById(id), cs = el ? getComputedStyle(el) : null;
      return Boolean(cs && cs.borderTopWidth === '0px' && cs.backgroundColor === 'rgba(0, 0, 0, 0)' && cs.boxShadow === 'none' && cs.pointerEvents === 'none');
    });
    return {
      elapsed: ${Date.now() - t0}, clip: m?.dataset?.lumiClip,
      introOp: ci?.opacity, introVis: ci?.visibility, introPaused: intro?.paused, introTime: intro?.currentTime,
      idleOp: idle ? getComputedStyle(idle).opacity : '0', posterOp: poster ? getComputedStyle(poster).opacity : '0',
      scale, free4: slots.every(Boolean), noMicro: !document.getElementById('lumi-line-hero') && !document.body.innerText.includes('Elegí tu rubro abajo')
    };
  })()`);
  ok(early.introOp === '1' && early.introVis === 'visible' && early.introPaused === true && early.introTime < 0.2 && early.idleOp === '0' && early.posterOp === '0', `Lumi Hero t<1500ms pausado en frame 0 sin flash de idle (t=${early.elapsed}ms, paused=${early.introPaused}, idleOp=${early.idleOp})`);
  ok(early.scale === '1.1956' && early.free4 && early.noMicro, `Calibración alpha (${early.scale}), Lumi Libre 4/4 y microtexto eliminado OK`);

  await wait(Math.max(0, 2350 - (Date.now() - t0)));
  const playing = await cdp.evalJs(`(() => {
    const intro = document.querySelector('#hero-mascot-mount [data-lumi-clip="intro"]');
    return { clip: document.getElementById('hero-mascot-mount')?.dataset?.lumiClip, paused: intro?.paused, ct: intro?.currentTime };
  })()`);
  ok(playing.clip === 'intro' && (playing.paused === false || playing.ct > 0.05), `Lumi Hero tras 2000ms arranca intro (paused=${playing.paused}, ct=${playing.ct?.toFixed(2)})`);

  let endState = null;
  for (let i = 0; i < 30; i++) {
    await wait(220);
    endState = await cdp.evalJs(`(() => {
      const m = document.getElementById('hero-mascot-mount'), idle = m?.querySelector('[data-lumi-clip="idle"]'), intro = m?.querySelector('[data-lumi-clip="intro"]');
      return { clip: m?.dataset?.lumiClip, idleOp: idle ? getComputedStyle(idle).opacity : '0', introOp: intro ? getComputedStyle(intro).opacity : '0' };
    })()`);
    if (endState.clip === 'idle' && endState.idleOp === '1') break;
  }
  ok(endState?.clip === 'idle' && endState.idleOp === '1' && endState.introOp === '0', `Transición intro -> idle limpia (${JSON.stringify(endState)})`);

  const desk = await cdp.evalJs(`(() => {
    const ov = document.documentElement.scrollWidth > window.innerWidth;
    const cards = [...document.querySelectorAll('#features-deck-grid [data-deck-card]')].map(el => el.getBoundingClientRect());
    const vis = cards.filter(r => r.width > 0 && r.height > 0);
    const rows = new Set(vis.map(r => Math.round(r.top / 10))).size;
    const pSec = document.getElementById('precios');
    const subOk = pSec?.innerText.includes('Arrancás hoy con tu sistema cargado llave en mano. Sin permanencia y con cambio de plan cuando tu negocio lo necesite.');
    const lumiOk = document.getElementById('lumi-line-pricing')?.textContent.trim() === 'Elegí el plan que mejor calza con tu ritmo hoy — en el siguiente paso armamos tu app juntos en 2 minutos.';
    const noChosen = !pSec?.innerText.includes('Más elegido');
    const plans = [...document.querySelectorAll('[data-plan-card]')].map(el => ({
      id: el.dataset.planCard, accent: el.dataset.planAccent,
      barBg: getComputedStyle(el.querySelector('.wg-plan-bar')).backgroundColor
    }));
    const pricesOk = ['$14.900', '$24.900', '$34.900', '$4.999'].every(s => pSec?.innerText.includes(s));
    const trustOk = document.getElementById('pricing-trust-strip')?.textContent.trim() === 'Hecho en Tucumán · Atención directa por WhatsApp · Sin permanencia';
    return { ov, visCount: vis.length, rows, subOk, lumiOk, noChosen, plans, pricesOk, trustOk };
  })()`);
  ok(!desk.ov && desk.visCount === 6 && desk.rows === 2, `Desktop 0 overflow y Diferenciales 3x2 (cards=${desk.visCount}, rows=${desk.rows})`);
  const expectedColors = ['rgb(217, 119, 6)', 'rgb(234, 88, 12)', 'rgb(15, 118, 110)'];
  const colorsOk = desk.plans.length === 3 && desk.plans.every((p, i) => p.barBg === expectedColors[i]);
  ok(desk.subOk && desk.lumiOk && desk.noChosen && colorsOk && desk.pricesOk && desk.trustOk, `Planes nivelados, copys, 3 acentos y franja inferior OK (colors=${desk.plans.map(p => p.accent).join(',')})`);
}

async function checkMobile(cdp) {
  console.log('\n=== 3. SUITE MOBILE 375x667 (HEADER, HERO FOLD, DECK STORIES) ===');
  await cdp.goto('/', 375, 667, true);
  await wait(350);
  const mob = await cdp.evalJs(`(() => {
    const ov = document.documentElement.scrollWidth > window.innerWidth;
    const ctaNav = document.getElementById('nav-cta-mobile-bar')?.getBoundingClientRect();
    const toggle = document.getElementById('mobile-menu-toggle')?.getBoundingClientRect();
    const logo = document.querySelector('header a img')?.getBoundingClientRect();
    const noNavHit = ctaNav && toggle && logo && ctaNav.width > 0 && ctaNav.right <= toggle.left + 1 && logo.right <= ctaNav.left + 1;
    const tags = [1, 2, 3].map(i => document.querySelector(\`[data-hero-float-card="\${i}"]\`)?.getBoundingClientRect());
    const sameRow = tags.every(t => t && Math.abs(t.top - tags[0].top) <= 4);
    const heroCta = document.getElementById('hero-cta-primary')?.getBoundingClientRect();
    document.getElementById('certezas')?.scrollIntoView({ block: 'center' });
    return { ov, noNavHit, ctaHref: document.getElementById('nav-cta-mobile-bar')?.getAttribute('href'), sameRow, heroCtaBottom: Math.round(heroCta?.bottom || 999) };
  })()`);
  ok(!mob.ov && mob.noNavHit && mob.ctaHref === '/empezar.html', `Mobile Header CTA Activar $4.999 visible sin solapamiento y 0 overflow (href=${mob.ctaHref})`);
  ok(mob.sameRow && mob.heroCtaBottom <= 667, `Mobile Hero 3 tags en fila horizontal y CTA en 1er pantallazo (bottom=${mob.heroCtaBottom}px <= 667px)`);

  await wait(350);
  const deck1 = await cdp.evalJs(`(() => {
    const vis = [...document.querySelectorAll('#features-deck-grid [data-deck-card]')].filter(el => getComputedStyle(el).display !== 'none').length;
    const bars = [...document.querySelectorAll('[data-deck-bar]')].filter(el => el.getBoundingClientRect().width > 0).length;
    return { vis, bars, counter: document.querySelector('[data-deck-counter]')?.textContent.trim() };
  })()`);
  ok(deck1.vis === 1 && deck1.bars === 6 && deck1.counter === '1 / 6', `Deck Mobile: 1 card visible, 6 barras y contador 1/6 (vis=${deck1.vis}, bars=${deck1.bars})`);

  await cdp.evalJs(`document.querySelector('[data-deck-next]').click()`);
  await wait(80);
  const c2 = await cdp.evalJs(`document.querySelector('[data-deck-counter]')?.textContent.trim()`);
  await cdp.evalJs(`document.querySelector('[data-deck-bar="3"]').click()`);
  await wait(80);
  const c4 = await cdp.evalJs(`document.querySelector('[data-deck-counter]')?.textContent.trim()`);
  await cdp.evalJs(`(() => {
    const g = document.getElementById('features-deck-grid');
    g.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: 300, clientY: 200 }));
    g.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, clientX: 120, clientY: 205 }));
  })()`);
  await wait(80);
  const c5 = await cdp.evalJs(`document.querySelector('[data-deck-counter]')?.textContent.trim()`);
  await wait(4800);
  const c6 = await cdp.evalJs(`document.querySelector('[data-deck-counter]')?.textContent.trim()`);
  ok(c2 === '2 / 6' && c4 === '4 / 6' && c5 === '5 / 6' && c6 === '6 / 6', `Deck controles manuales, swipe y auto-avance 4500ms OK (${c2} -> ${c4} -> ${c5} -> ${c6})`);
  ok(cdp.errors.length === 0 && cdp.httpBad.length === 0, `0 errores consola y 0 HTTP >=400 en Desktop+Mobile (err=${cdp.errors.length}, http=${cdp.httpBad.length})`);
}

async function main() {
  runStatic();
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'tucured-b3a-'));
  let chr, cdp;
  try {
    chr = spawn(CHROME, [`--remote-debugging-port=${PORT_CDP}`, `--user-data-dir=${prof}`, '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', 'about:blank'], { stdio: 'ignore' });
    let wsUrl = '';
    for (let i = 0; i < 30; i++) { await wait(200); try { const list = await reqJson(`http://127.0.0.1:${PORT_CDP}/json/list`); const t = list.find((x) => x.type === 'page'); if (t?.webSocketDebuggerUrl) { wsUrl = t.webSocketDebuggerUrl; break; } } catch {} }
    cdp = new Cdp(wsUrl); await cdp.connect();
    await checkDesktopAndLumi(cdp);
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
