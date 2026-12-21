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

  var V = '?v=7_' + Date.now();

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
    loadCss('css/database.css');
    loadJs('js/cloud-sync.js', function () {
      loadJs('js/database.js', function () {
        loadJs('js/stage6-boot.js');
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootStage6);
  } else {
    bootStage6();
  }
})();
