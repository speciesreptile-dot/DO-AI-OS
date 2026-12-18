/* ============================================
   DO AI OS — Klien AI (Tahap 4)
   Tidak berisi API key. Hanya memanggil backend aman.
   Jika backend belum dikonfigurasi, status jujur: offline/demo.
   ============================================ */

(function () {
    'use strict';

    function isReady() {
        return !!(window.DOApiConfig && window.DOApiConfig.isConfigured());
    }

    function getStatusText() {
        if (isReady()) return 'Backend Terkonfigurasi';
        return 'Belum Terhubung (Demo)';
    }

    function sendMessage(options) {
        const opts = options || {};
        const divisionId = opts.divisionId || 'ceo';
        const divisionName = opts.divisionName || 'AI Assistant';
        const message = String(opts.message || '').trim();
        const history = Array.isArray(opts.history) ? opts.history : [];

        if (!message) {
            return Promise.resolve({
                ok: false,
                code: 'EMPTY_MESSAGE',
                reply: '',
                error: 'Pesan tidak boleh kosong.'
            });
        }

        if (!isReady()) {
            const demoReply =
                '[Mode Demo — Backend AI belum aktif]\n\n' +
                'Permintaan untuk divisi "' + divisionName + '" belum dapat dikirim ke model AI sungguhan.\n\n' +
                'Arsitektur chat sudah siap. Untuk mengaktifkan AI online, selesaikan Tahap 5 (Backend aman) lalu isi URL Backend AI di Setelan.\n\n' +
                'Catatan keamanan: API key hanya boleh disimpan di backend, bukan di aplikasi depan.';

            return new Promise(function (resolve) {
                setTimeout(function () {
                    resolve({
                        ok: false,
                        code: 'BACKEND_NOT_CONFIGURED',
                        unconfigured: true,
                        reply: demoReply,
                        error: 'Backend AI belum dikonfigurasi.'
                    });
                }, 350);
            });
        }

        const cfg = window.DOApiConfig.getConfig();
        const endpoint = cfg.backendUrl.replace(/\/+$/, '') + '/api/chat';
        const payload = {
            divisionId: divisionId,
            divisionName: divisionName,
            message: message,
            history: history.slice(-12).map(function (m) {
                return {
                    role: m.role === 'user' ? 'user' : 'assistant',
                    text: String(m.text || '').slice(0, 2000)
                };
            })
        };

        const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
        const timer = controller
            ? setTimeout(function () { controller.abort(); }, cfg.timeoutMs || 20000)
            : null;

        const fetchOpts = {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        };
        if (controller) fetchOpts.signal = controller.signal;

        return fetch(endpoint, fetchOpts)
            .then(function (res) {
                if (timer) clearTimeout(timer);
                if (!res.ok) {
                    return res.text().then(function (t) {
                        throw new Error('HTTP ' + res.status + (t ? ' — ' + t.slice(0, 120) : ''));
                    });
                }
                return res.json();
            })
            .then(function (data) {
                const reply = data && (data.reply || data.message || data.content);
                if (!reply || typeof reply !== 'string') {
                    throw new Error('Respons backend tidak berisi teks balasan.');
                }
                return {
                    ok: true,
                    code: 'OK',
                    reply: reply.trim(),
                    error: ''
                };
            })
            .catch(function (err) {
                if (timer) clearTimeout(timer);
                const msg = err && err.name === 'AbortError'
                    ? 'Waktu permintaan habis (timeout).'
                    : (err && err.message ? err.message : 'Gagal menghubungi backend.');

                return {
                    ok: false,
                    code: 'REQUEST_FAILED',
                    reply: 'Layanan AI tidak dapat dihubungi.\n\nDetail: ' + msg + '\n\nPastikan backend aman (Tahap 5) aktif dan URL di Setelan benar.',
                    error: msg
                };
            });
    }

    window.DOAIClient = {
        isReady: isReady,
        getStatusText: getStatusText,
        sendMessage: sendMessage
    };
})();
