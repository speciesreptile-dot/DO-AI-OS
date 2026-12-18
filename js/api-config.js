/* ============================================
   DO AI OS — Konfigurasi Endpoint Backend (Tahap 4)
   PENTING: JANGAN menyimpan API key di file ini!
   Hanya URL backend aman (dibangun pada Tahap 5).
   ============================================ */

(function () {
    'use strict';

    const CONFIG_KEY = 'do_ai_os_api_config_v1';

    let memoryConfig = null;

    function hasStorage() {
        try {
            const k = '__do_cfg_test__';
            window.localStorage.setItem(k, '1');
            window.localStorage.removeItem(k);
            return true;
        } catch (e) {
            return false;
        }
    }

    function getConfig() {
        if (hasStorage()) {
            try {
                const raw = window.localStorage.getItem(CONFIG_KEY);
                if (raw) {
                    const parsed = JSON.parse(raw);
                    if (parsed && typeof parsed === 'object') {
                        return {
                            backendUrl: typeof parsed.backendUrl === 'string' ? parsed.backendUrl : '',
                            timeoutMs: Number(parsed.timeoutMs) > 1000 ? Number(parsed.timeoutMs) : 20000
                        };
                    }
                }
            } catch (e) {
                // abaikan, pakai default
            }
        }
        if (memoryConfig) return memoryConfig;
        return { backendUrl: '', timeoutMs: 20000 };
    }

    function saveConfig(next) {
        const cleanUrl = String((next && next.backendUrl) || '').trim().replace(/\/+$/, '');
        const timeoutMs = Number(next && next.timeoutMs) > 1000 ? Number(next.timeoutMs) : 20000;
        const cfg = { backendUrl: cleanUrl, timeoutMs: timeoutMs };
        if (hasStorage()) {
            try {
                window.localStorage.setItem(CONFIG_KEY, JSON.stringify(cfg));
            } catch (e) {
                memoryConfig = cfg;
            }
        } else {
            memoryConfig = cfg;
        }
        return cfg;
    }

    function setBackendUrl(url) {
        const cur = getConfig();
        cur.backendUrl = url;
        return saveConfig(cur);
    }

    function clearBackendUrl() {
        return saveConfig({ backendUrl: '', timeoutMs: 20000 });
    }

    function isConfigured() {
        const cfg = getConfig();
        return /^https?:\/\//i.test(cfg.backendUrl);
    }

    window.DOApiConfig = {
        getConfig: getConfig,
        saveConfig: saveConfig,
        setBackendUrl: setBackendUrl,
        clearBackendUrl: clearBackendUrl,
        isConfigured: isConfigured
    };
})();
