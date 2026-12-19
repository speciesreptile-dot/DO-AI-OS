(function () {
    'use strict';
    const KEY = 'do_ai_os_api_config_v1';
    const DEFAULT_URL = 'https://do-ai-os-backend.speciesreptile.workers.dev';

    function getConfig() {
        try {
            const raw = localStorage.getItem(KEY);
            if (raw) {
                const p = JSON.parse(raw);
                if (p && typeof p.backendUrl === 'string' && p.backendUrl) {
                    return { backendUrl: p.backendUrl, timeoutMs: 60000 };
                }
            }
        } catch (e) {}
        return { backendUrl: DEFAULT_URL, timeoutMs: 60000 };
    }

    function saveConfig(cfg) {
        const clean = String((cfg && cfg.backendUrl) || '').trim().replace(/\/+$/, '');
        const out = { backendUrl: clean || DEFAULT_URL, timeoutMs: 60000 };
        try { localStorage.setItem(KEY, JSON.stringify(out)); } catch (e) {}
        return out;
    }

    function setBackendUrl(url) {
        return saveConfig({ backendUrl: url });
    }

    function clearBackendUrl() {
        return saveConfig({ backendUrl: DEFAULT_URL });
    }

    function isConfigured() {
        return /^https?:\/\//i.test(getConfig().backendUrl);
    }

    window.DOApiConfig = {
        getConfig: getConfig,
        saveConfig: saveConfig,
        setBackendUrl: setBackendUrl,
        clearBackendUrl: clearBackendUrl,
        isConfigured: isConfigured
    };
})();
