/* DO AI OS — Penyempurna Chat (Tahap 7)
   - Format Markdown (**tebal**, ### judul, bullet) jadi rapi
   - Sapaan awal mengikuti status koneksi (bukan Demo jika sudah tersambung)
   - Badge atas berubah "AI Online" saat backend aktif
*/
(function () {
  'use strict';

  function escHtml(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function renderMarkdown(raw) {
    var text = escHtml(raw);
    var lines = text.split('\n');
    var out = [];
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i];
      var heading = line.match(/^#{1,6}\s+(.*)$/);
      if (heading) {
        out.push('<div style="font-weight:700;color:var(--gold-bright);margin:8px 0 3px;">' + heading[1] + '</div>');
        continue;
      }
      if (/^\s*[\*\-]\s+/.test(line)) {
        line = line.replace(/^\s*[\*\-]\s+/, '• ');
      }
      line = line.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
      line = line.replace(/(^|[^*])\*([^*\n]+)\*(?!\*)/g, '$1<em>$2</em>');
      out.push(line);
    }
    return out.join('<br>');
  }

  function backendReady() {
    return !!(window.DOApiConfig && window.DOApiConfig.isConfigured && window.DOApiConfig.isConfigured());
  }

  function enhanceTopBadge() {
    if (!backendReady()) return;
    var pill = document.querySelector('.topbar .status-pill');
    if (pill) {
      pill.classList.remove('status-offline');
      pill.innerHTML = '<span class="dot" style="background:var(--success);"></span> AI Online';
      pill.style.borderColor = 'rgba(46,204,113,0.45)';
      pill.style.color = 'var(--success)';
    }
  }

  function enhanceChatScreen() {
    var screen = document.getElementById('screen-chat');
    if (!screen) return;

    // Perbaiki sapaan lama yang menyebut Demo padahal backend aktif
    if (backendReady()) {
      var bubbles = screen.querySelectorAll('.chat-bubble-assistant');
      for (var i = 0; i < bubbles.length; i++) {
        var b = bubbles[i];
        if (b.dataset.mdDone === '1') continue;
        var txt = b.textContent || '';
        if (txt.indexOf('Mode Demo (Backend AI belum dikonfigurasi)') !== -1) {
          var div = (screen.querySelector('#chat-division-select') && screen.querySelector('#chat-division-select').selectedOptions[0])
            ? screen.querySelector('#chat-division-select').selectedOptions[0].textContent
            : 'AI Assistant';
          b.textContent = 'Halo, saya asisten ' + div + ' di DO AI OS.\n\nStatus saat ini: Backend AI sudah terhubung dan siap membantu. Silakan tulis pertanyaan Anda.';
        }
        b.dataset.mdDone = '1';
        b.innerHTML = renderMarkdown(b.textContent || '');
      }

      // Format semua balasan asisten lainnya
      var all = screen.querySelectorAll('.chat-bubble-assistant');
      for (var j = 0; j < all.length; j++) {
        var el = all[j];
        if (el.dataset.mdRendered === '1') continue;
        el.dataset.mdRendered = '1';
        el.innerHTML = renderMarkdown(el.textContent || '');
      }
    }
  }

  function enhanceAll() {
    enhanceTopBadge();
    enhanceChatScreen();
  }

  function boot() {
    enhanceAll();
    var screens = document.getElementById('screens');
    if (screens && !screens.__chatEnhObs) {
      screens.__chatEnhObs = true;
      var obs = new MutationObserver(function () {
        enhanceAll();
      });
      obs.observe(screens, { childList: true, subtree: true });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  window.DOChatEnhance = { refresh: enhanceAll, renderMarkdown: renderMarkdown };
})();
