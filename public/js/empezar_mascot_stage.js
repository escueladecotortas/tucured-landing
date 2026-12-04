// Archivo: public/js/empezar_mascot_stage.js
// Escenario de Lumi Libre v3: 6 gestos WebM VP9 alpha + WebP fallback y pausa 2s en logo Intro (< 185L)

(function (global) {
  const CLIPS = {
    intro: { webm: '/assets/mascot/intro.webm', webp: '/assets/mascot/intro.webp', loop: false, duration: 4000 },
    idle: { webm: '/assets/mascot/idle.webm', webp: '/assets/mascot/idle.webp', loop: true, duration: 0 },
    thinking: { webm: '/assets/mascot/thinking.webm', webp: '/assets/mascot/thinking.webp', loop: true, duration: 0 },
    celebrate: { webm: '/assets/mascot/celebrate.webm', webp: '/assets/mascot/celebrate.webp', loop: false, duration: 2400 },
    wink: { webm: '/assets/mascot/wink.webm', webp: '/assets/mascot/wink.webp', loop: false, duration: 2100 },
    advisor: { webm: '/assets/mascot/advisor.webm', webp: '/assets/mascot/advisor.webp', loop: true, duration: 0 }
  };

  let layer = null, actor = null, posterEl = null, format = null;
  let currentClip = 'idle', currentAnchor = 'header', clipTimer = null, holdTimer = null, clipSeq = 0;
  const mediaPool = new Map();

  function detectFormat() {
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) return 'poster';
    if (format) return format;
    const ua = navigator.userAgent || '';
    const isApple = /iPhone|iPad|iPod|Macintosh/i.test(ua) && !/Chrome|Chromium|Edg/i.test(ua);
    const v = document.createElement('video');
    format = (Boolean(v.canPlayType && v.canPlayType('video/webm; codecs="vp9"')) && !isApple) ? 'webm' : 'webp';
    return format;
  }

  function clearTimers() {
    if (holdTimer) { clearTimeout(holdTimer); holdTimer = null; }
    if (clipTimer) { clearTimeout(clipTimer); clipTimer = null; }
  }

  function createStaticImg(src, key, cls) {
    const img = document.createElement('img');
    img.src = src; img.alt = ''; img.className = cls; img.dataset.clipKey = key;
    return img;
  }

  function ensureLayer() {
    if (!layer || !document.body.contains(layer)) {
      layer = document.getElementById('tucu-mascot-layer');
      if (!layer) {
        layer = document.createElement('div');
        layer.id = 'tucu-mascot-layer';
        layer.setAttribute('aria-hidden', 'true');
        document.body.appendChild(layer);
      }
    }
    if (!actor) {
      actor = document.getElementById('tucu-mascot-actor') || document.createElement('div');
      actor.id = 'tucu-mascot-actor';
    }
    if (!posterEl || posterEl.parentElement !== actor) {
      posterEl = actor.querySelector('[data-clip-key="poster"]') || createStaticImg('/assets/mascot/mascot_poster.webp', 'poster', 'tucu-mascot-media');
      if (posterEl.parentElement !== actor) actor.appendChild(posterEl);
    }
    if (!document.body.contains(actor)) (document.getElementById('tucu-mascot-anchor') || layer).appendChild(actor);
    return layer;
  }

  function switchToWebpFallback() {
    if (format === 'webp') return;
    format = 'webp';
    ensureLayer();
    actor.querySelectorAll('video.tucu-mascot-media').forEach((v) => v.remove());
    mediaPool.clear();
    setClip(currentClip, { anchor: currentAnchor });
  }

  function getOrCreateMedia(name) {
    ensureLayer();
    if (mediaPool.has(name)) {
      const existing = mediaPool.get(name);
      if (existing.parentElement !== actor) actor.appendChild(existing);
      return existing;
    }
    const cfg = CLIPS[name] || CLIPS.idle, fmt = detectFormat();
    if (fmt === 'poster') return posterEl;
    const el = document.createElement(fmt === 'webm' ? 'video' : 'img');
    el.className = 'tucu-mascot-media'; el.dataset.clipKey = name; el.decoding = 'async';
    if (fmt === 'webm') {
      Object.assign(el, { src: cfg.webm, muted: true, playsInline: true, loop: cfg.loop, autoplay: false, preload: 'auto' });
      el.setAttribute('muted', ''); el.setAttribute('playsinline', '');
      el.addEventListener('error', () => { if (el.parentElement === actor) switchToWebpFallback(); });
    } else {
      el.src = cfg.webp; el.alt = '';
    }
    actor.appendChild(el);
    mediaPool.set(name, el);
    return el;
  }

  function dockInto(slotEl) {
    if (!slotEl || !actor) return false;
    actor.classList.remove('is-floating-preview');
    actor.style.width = '100%'; actor.style.height = '100%'; actor.style.transform = '';
    if (actor.parentElement !== slotEl) slotEl.appendChild(actor);
    return true;
  }

  function positionActor(anchorMode) {
    ensureLayer();
    currentAnchor = anchorMode || currentAnchor || 'header';
    if (currentAnchor === 'center' && dockInto(document.getElementById('lumi-intro-media-slot'))) return;
    if (!dockInto(document.getElementById('tucu-mascot-anchor')) && actor.parentElement !== layer) layer.appendChild(actor);
  }

  const schedulePosition = () => requestAnimationFrame(() => positionActor(currentAnchor));

  function activateNode(targetNode) {
    if (!actor || !targetNode || targetNode.parentElement !== actor) return;
    actor.querySelectorAll('.tucu-mascot-media').forEach((node) => {
      const isMatch = node === targetNode;
      node.classList.toggle('is-clip-active', isMatch);
      if (node.tagName === 'VIDEO' && !isMatch) { node.onended = null; node.pause(); }
    });
  }

  function startVideo(el, target, cfg, seq, onEnded) {
    const p = el.play?.();
    if (p?.catch) p.catch((err) => {
      if (err?.name !== 'AbortError' && el.parentElement === actor && (err?.name === 'NotSupportedError' || el.error)) switchToWebpFallback();
    });
    if (!cfg.loop && typeof onEnded === 'function') {
      const done = () => { clearTimers(); el.onended = null; if (clipSeq === seq) onEnded(); };
      el.onended = () => { if (clipSeq === seq && el.ended && el.currentTime > 0.25) done(); };
      const baseMs = (Number.isFinite(el.duration) && el.duration > 0 ? el.duration * 1000 : cfg.duration || 2400) + 400;
      clipTimer = setTimeout(done, target === 'intro' ? Math.max(baseMs, 6000) : Math.min(3200, baseMs));
    }
  }

  function setClip(clipName, opts) {
    const options = opts || {}, seq = ++clipSeq;
    ensureLayer(); clearTimers();
    const target = CLIPS[clipName] ? clipName : 'idle', cfg = CLIPS[target];
    positionActor(options.anchor || 'header');
    currentClip = target;
    const fmt = detectFormat();
    if (fmt === 'poster') { activateNode(posterEl); return; }
    const el = getOrCreateMedia(target);
    if (target === 'intro' && fmt === 'webm') getOrCreateMedia('idle');

    if (el.tagName === 'VIDEO') {
      el.onended = null;
      const holdMs = Number(options.holdMs ?? (target === 'intro' ? 2000 : 0));
      const reveal = (fallbackNode) => {
        if (el.readyState >= 2 && el.videoWidth > 0) activateNode(el);
        else {
          if (fallbackNode) activateNode(fallbackNode);
          const show = () => { if (clipSeq === seq && el.parentElement === actor && format === 'webm') activateNode(el); };
          el.addEventListener('loadeddata', show, { once: true });
          el.addEventListener('canplay', show, { once: true });
        }
      };
      if (target === 'intro' && holdMs > 0) {
        el.pause();
        try { el.currentTime = 0; } catch (_) {}
        reveal(null);
        holdTimer = setTimeout(() => {
          holdTimer = null;
          if (clipSeq !== seq || format !== 'webm') return;
          activateNode(el);
          startVideo(el, target, cfg, seq, options.onEnded);
        }, holdMs);
        return;
      }
      reveal(posterEl);
      try { el.currentTime = 0; } catch (_) {}
      startVideo(el, target, cfg, seq, options.onEnded);
    } else {
      if (!cfg.loop) { el.src = ''; el.src = cfg.webp; }
      activateNode(el);
      if (!cfg.loop && typeof options.onEnded === 'function') clipTimer = setTimeout(options.onEnded, (cfg.duration || 2200) + (target === 'intro' ? 2000 : 0));
    }
  }

  function mountLayer() {
    ensureLayer();
    ['intro', 'idle', 'thinking', 'celebrate', 'wink', 'advisor'].forEach((k) => getOrCreateMedia(k));
    window.addEventListener('resize', schedulePosition, { passive: true });
    window.addEventListener('scroll', schedulePosition, { passive: true });
    positionActor('header');
  }

  global.TucuMascotStage = {
    mountLayer, detectFormat, setClip, positionActor, schedulePosition, switchToWebpFallback,
    getFormat: () => detectFormat(),
    getCurrentClip: () => currentClip
  };
})(window);
