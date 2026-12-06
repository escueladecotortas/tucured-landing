// Archivo: public/js/admin_l2/admin_l2_baileys_modal.js
// Modal Informativo Canal Oficial de Avisos Tucu Red L2 (< 45 líneas)

(function (global) {
  function openChannelModal() {
    const m = document.getElementById('wa-channel-info-modal');
    if (m) { m.classList.remove('hidden'); m.classList.add('flex'); }
  }

  function closeChannelModal() {
    const m = document.getElementById('wa-channel-info-modal');
    if (m) { m.classList.add('hidden'); m.classList.remove('flex'); }
  }

  function sendTestNotice() {
    closeChannelModal();
    global.adminL2Core?.showToast('Aviso de prueba enviado desde Central Tucu Red (Demo)');
  }

  function init() {
    document.getElementById('btn-open-wa-channel-modal')?.addEventListener('click', openChannelModal);
    document.getElementById('btn-close-wa-channel-modal')?.addEventListener('click', closeChannelModal);
    document.getElementById('btn-wa-channel-done')?.addEventListener('click', closeChannelModal);
    document.getElementById('btn-wa-channel-test')?.addEventListener('click', sendTestNotice);
  }

  const api = { openChannelModal, closeChannelModal, sendTestNotice, init };
  global.adminL2WaChannelModal = api;
  global.adminL2BaileysModal = api;
})(typeof window !== 'undefined' ? window : global);
