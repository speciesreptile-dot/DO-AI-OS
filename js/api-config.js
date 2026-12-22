(function () {
  'use strict';
  var KEY = 'do_ai_os_api_config_v1';
  var URL_DEFAULT = 'https://do-ai-os-backend.speciesreptile.workers.dev';

  function getConfig() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var p = JSON.parse(raw);
        if (p && typeof p.backendUrl === 'string' && p.backendUrl.indexOf('http') === 0) {
          return { backendUrl: p.backendUrl.replace(/\/+$/, ''), timeoutMs: 60000 };
        }
      }
    } catch (e) {}
    return { backendUrl: URL_DEFAULT, timeoutMs: 60000 };
  }

  function saveConfig(cfg) {
    var url = String((cfg && cfg.backendUrl) || URL_DEFAULT).trim().replace(/\/+$/, '');
    if (!url) url = URL_DEFAULT;
    var out = { backendUrl: url, timeoutMs: 60000 };
    try { localStorage.setItem(KEY, JSON.stringify(out)); } catch (e) {}
    return out;
  }

  window.DOApiConfig = {
    getConfig: getConfig,
    saveConfig: saveConfig,
    setBackendUrl: function (url) { return saveConfig({ backendUrl: url }); },
    clearBackendUrl: function () { return saveConfig({ backendUrl: URL_DEFAULT }); },
    isConfigured: function () { return /^https?:\/\//i.test(getConfig().backendUrl); }
  };

  function injectFixCss() {
    if (document.getElementById('do-db-fix-css')) return;
    var st = document.createElement('style');
    st.id = 'do-db-fix-css';
    st.textContent =
      '.db-form-row { display: flex; gap: 8px; align-items: stretch; }' +
      '.db-form-row > * { flex: 1 1 0 !important; min-width: 0 !important; width: auto !important; }' +
      '.db-input, .db-select {' +
      '  pointer-events: auto !important;' +
      '  -webkit-user-select: text !important;' +
      '  user-select: text !important;' +
      '  touch-action: manipulation;' +
      '  min-height: 44px;' +
      '  font-size: 14px;' +
      '  position: relative;' +
      '  z-index: 2;' +
      '}' +
      '#screen-database { padding-bottom: 90px; }';
    document.head.appendChild(st);
  }

  function isNumericField(el) {
    if (!el) return false;
    if (el.getAttribute('inputmode') === 'numeric') return true;
    var ph = (el.getAttribute('placeholder') || '').toLowerCase();
    return /jumlah|harga|modal|total|stok|qty/.test(ph);
  }

  function sanitizeNumericInputs() {
    var list = document.querySelectorAll('#screen-database input.db-input');
    for (var i = 0; i < list.length; i++) {
      var el = list[i];
      if (isNumericField(el)) {
        var clean = String(el.value || '').replace(/[^0-9]/g, '');
        if (el.value !== clean) el.value = clean;
      }
    }
  }

  function fixDbInputs() {
    var inputs = document.querySelectorAll('#screen-database input.db-input[type="number"]');
    for (var i = 0; i < inputs.length; i++) {
      var el = inputs[i];
      el.setAttribute('type', 'text');
      el.setAttribute('inputmode', 'numeric');
      el.setAttribute('pattern', '[0-9]*');
      el.setAttribute('autocomplete', 'off');
    }
  }

  function setupDbFix() {
    injectFixCss();
    fixDbInputs();

    // Sanitasi langsung saat user mengetik / menempel angka
    document.addEventListener('input', function (e) {
      var el = e.target;
      if (el && el.classList && el.classList.contains('db-input') && isNumericField(el)) {
        var clean = String(el.value || '').replace(/[^0-9]/g, '');
        if (el.value !== clean) el.value = clean;
      }
    }, true);

    // Fokus otomatis saat diketuk
    document.addEventListener('click', function (e) {
      var inp = e.target && e.target.closest ? e.target.closest('.db-input') : null;
      if (inp) {
        try { inp.focus(); } catch (err) {}
      }
    }, true);

    // Sebelum tombol Tambah diklik, pastikan angka bersih
    document.addEventListener('click', function (e) {
      if (e.target && e.target.closest && e.target.closest('#screen-database button')) {
        sanitizeNumericInputs();
      }
    }, true);

    var screens = document.getElementById('screens');
    if (screens && !screens.__dbFixObserver) {
      screens.__dbFixObserver = true;
      var obs = new MutationObserver(function () {
        fixDbInputs();
      });
      obs.observe(screens, { childList: true, subtree: true });
    }
  }

  var V = '?v=10_' + Date.now();

  function loadCss(href) {
    var l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = href + V;
    document.head.appendChild(l);
  }

  function loadJs(src, cb) {
    var s = document.createElement('script');
    s.src = src + V;
    s.onload = cb || function () {};
    s.onerror = function () {
      alert('Gagal memuat: ' + src + '\nPastikan file tersebut sudah ada di GitHub.');
    };
    document.body.appendChild(s);
  }

  function bootStage6() {
    if (window.__stage6Booted) return;
    window.__stage6Booted = true;
    injectFixCss();
    loadCss('css/database.css');
    loadJs('js/cloud-sync.js', function () {
      loadJs('js/database.js', function () {
        loadJs('js/stage6-boot.js', function () {
          setupDbFix();
        });
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootStage6);
  } else {
    bootStage6();
  }
})();
