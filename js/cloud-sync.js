/* DO AI OS — Cloud Sync KV (Tahap 6) */
(function () {
  'use strict';
  var DB_KEY = 'do_ai_os_company_db_v1';

  function baseUrl() {
    return (window.DOApiConfig && window.DOApiConfig.getConfig)
      ? (window.DOApiConfig.getConfig().backendUrl || '').replace(/\/+$/, '')
      : '';
  }

  function checkDb() {
    var b = baseUrl();
    if (!b) return Promise.resolve({ ok: false, dbBound: false, error: 'URL backend kosong.' });
    return fetch(b + '/', { method: 'GET' })
      .then(function (r) { return r.json(); })
      .then(function (d) { return { ok: !!d.ok, dbBound: !!d.dbBound, configured: !!d.configured }; })
      .catch(function (e) { return { ok: false, dbBound: false, error: e.message || 'Gagal terhubung' }; });
  }

  function upload(value) {
    var b = baseUrl();
    if (!b) return Promise.resolve({ ok: false, error: 'URL backend kosong.' });
    return fetch(b + '/api/db', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key: DB_KEY, value: value })
    }).then(function (r) { return r.json(); })
      .catch(function (e) { return { ok: false, error: e.message || 'Gagal upload' }; });
  }

  function download() {
    var b = baseUrl();
    if (!b) return Promise.resolve({ ok: false, error: 'URL backend kosong.' });
    return fetch(b + '/api/db?key=' + encodeURIComponent(DB_KEY), { method: 'GET' })
      .then(function (r) { return r.json(); })
      .catch(function (e) { return { ok: false, error: e.message || 'Gagal download' }; });
  }

  window.DOCloudSync = {
    checkDb: checkDb,
    upload: upload,
    download: download
  };
})();
