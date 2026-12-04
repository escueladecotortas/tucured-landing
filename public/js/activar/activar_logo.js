// Archivo: public/js/activar/activar_logo.js
// Subida de logo con curación fondo oscuro (logoBg), confirmación verde y loader working.webm bloqueante (< 130L)

window.TucuActivarLogo = (function () {
  let currentFile = null, currentUrl = '', currentBg = '#FFFFFF', currentSolid = false, uploading = false;
  const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

  function revokeUrl() {
    if (currentUrl && currentUrl.startsWith('blob:')) { try { URL.revokeObjectURL(currentUrl); } catch {} }
  }

  function hydrate(url = '', bg = '#FFFFFF', solid = false) {
    currentUrl = url || '';
    currentBg = bg || '#FFFFFF';
    currentSolid = Boolean(solid || (currentBg.toUpperCase() !== '#FFFFFF'));
  }

  function paint(containerEl, errMsg = '') {
    if (!containerEl) return;
    if (uploading) {
      const ld = window.TucuLumiWorkingLoader?.renderMarkup?.({ id: 'act-logo-loader', message: 'Optimizando y validando tu logo…' }) || '<span>Optimizando y validando tu logo…</span>';
      containerEl.innerHTML = `<div id="act-logo-uploading" aria-busy="true" class="p-4 rounded-2xl bg-white/85 border border-orange-200 space-y-2">${ld}<input id="act-logo-input" type="file" accept="image/png,image/jpeg,image/webp" disabled class="hidden" /></div>`;
      return;
    }
    const errHtml = errMsg ? `<p id="act-logo-error" class="text-[11px] font-bold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">${esc(errMsg)}</p>` : '';
    if (currentUrl) {
      const thumbCls = currentSolid ? 'object-cover p-0 border-stone-900/15' : 'object-contain bg-white p-1 border-emerald-200';
      const subTxt = currentSolid ? 'Fondo integrado automáticamente para tu app.' : 'Listo para mostrarse sobre blanco en tu app.';
      containerEl.innerHTML = `<div class="space-y-2">
        <div id="act-logo-confirmed" class="p-3.5 rounded-2xl bg-[#ECFDF5] border border-[#10B981] space-y-2.5">
          <div class="flex items-center gap-3">
            <img id="act-logo-preview" src="${esc(currentUrl)}" data-logo-bg="${esc(currentBg)}" style="background-color:${esc(currentBg)}" alt="Logo del comercio" class="w-12 h-12 rounded-xl border shrink-0 ${thumbCls}" />
            <div class="min-w-0 flex-1 space-y-0.5">
              <div class="flex items-center gap-1.5"><span class="w-5 h-5 rounded-full bg-[#10B981] text-white inline-flex items-center justify-center text-[11px] font-bold shrink-0">✓</span><span class="text-xs font-extrabold text-emerald-900">Logo cargado y optimizado</span></div>
              <span class="block text-[11px] text-emerald-800/90 leading-snug">${subTxt}</span>
            </div>
          </div>
          <div class="flex items-center justify-end gap-2">
            <label for="act-logo-input" class="px-3 py-1.5 rounded-xl bg-white border border-emerald-300 text-[11px] font-bold text-emerald-800 hover:bg-emerald-50 cursor-pointer">Cambiar</label>
            <button type="button" id="btn-logo-clear" class="px-3 py-1.5 rounded-xl text-[11px] font-bold text-rose-600 hover:bg-rose-50 cursor-pointer">Quitar</button>
          </div>
          <input id="act-logo-input" type="file" accept="image/png,image/jpeg,image/webp" class="hidden" />
        </div>${errHtml}</div>`;
    } else {
      containerEl.innerHTML = `<div class="p-3.5 rounded-2xl bg-white/80 border border-[#E2D8CB] space-y-2">
        <div class="flex items-center justify-between gap-2"><span class="text-xs font-bold text-stone-800">Logo del local (opcional · mín. 300px)</span></div>
        <label for="act-logo-input" class="wg-btn-secondary w-full py-2.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer">Subir mi logo</label>
        <input id="act-logo-input" type="file" accept="image/png,image/jpeg,image/webp" class="hidden" />
        ${errHtml}
      </div>`;
    }
    bindEvents(containerEl);
  }

  function bindEvents(containerEl) {
    const inp = containerEl.querySelector('#act-logo-input');
    inp?.addEventListener('change', async () => {
      const file = inp.files?.[0];
      if (!file || uploading) return;
      uploading = true; paint(containerEl);
      try {
        const proc = window.TucuEmpezarImageProcessor;
        if (!proc?.processImage) throw new Error('Procesador de imágenes no disponible.');
        const res = await proc.processImage('logo', file);
        revokeUrl();
        currentFile = res.file; currentUrl = res.url; currentBg = res.logoBg || '#FFFFFF'; currentSolid = Boolean(res.logoSolid);
        uploading = false;
        containerEl._onLogoChange?.({ url: currentUrl, logoBg: currentBg, logoSolid: currentSolid, file: currentFile });
        paint(containerEl);
      } catch (err) {
        uploading = false;
        paint(containerEl, err?.message || 'No pudimos optimizar la imagen.');
      }
    });
    containerEl.querySelector('#btn-logo-clear')?.addEventListener('click', () => {
      revokeUrl(); currentFile = null; currentUrl = ''; currentBg = '#FFFFFF'; currentSolid = false;
      containerEl._onLogoChange?.({ url: '', logoBg: '#FFFFFF', logoSolid: false, file: null });
      paint(containerEl);
    });
  }

  function mount(containerEl, onChange) {
    if (!containerEl) return;
    containerEl._onLogoChange = onChange;
    paint(containerEl);
  }

  return {
    hydrate, mount,
    getLogoInfo: () => ({ file: currentFile, url: currentUrl, logoBg: currentBg, logoSolid: currentSolid }),
    getLogoFile: () => currentFile
  };
})();
