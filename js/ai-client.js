/* ============================================================
   DO AI OS — AI Client v13
   - Status ONLINE hanya setelah verifikasi nyata
   - /health hanya "backend terjangkau", BUKAN bukti Gemini
   - Error terstruktur, timeout 45s
   ============================================================ */
(function () {
  "use strict";

  var state = {
    verified: false,
    online: false,
    configured: false,
    reason: "Belum diverifikasi",
    lastCheck: 0,
    model: ""
  };

  function copy(o) { return JSON.parse(JSON.stringify(o)); }

  function getBaseUrl() {
    if (!window.DOApiConfig || !window.DOApiConfig.getConfig) return "";
    var c = window.DOApiConfig.getConfig();
    return String((c && c.backendUrl) || "").replace(/\/+$/, "");
  }

  function getTimeoutMs() {
    if (window.DOApiConfig && window.DOApiConfig.getConfig) {
      var c = window.DOApiConfig.getConfig();
      return Math.max(15000, Number(c.timeoutMs) || 45000);
    }
    return 45000;
  }

  function isUrlConfigured() { return /^https?:\/\//i.test(getBaseUrl()); }
  function isReady() { return state.verified && state.online; }
  function getVerificationState() { return copy(state); }

  function getStatusText() {
    if (!state.configured) return "Belum Terhubung (URL Kosong)";
    if (!state.verified) return "URL Terisi (Belum Diuji)";
    if (state.online) return "Terhubung (Terverifikasi)";
    return "Gagal: " + state.reason;
  }

  function notifyStatus() {
    try {
      window.dispatchEvent(new CustomEvent("do-ai-status-change", { detail: copy(state) }));
    } catch (e) {}
  }

  async function fetchT(url, opts, ms) {
    var ctrl = new AbortController();
    var t = setTimeout(function () { ctrl.abort(); }, ms);
    try {
      return await fetch(url, Object.assign({}, opts || {}, { signal: ctrl.signal }));
    } finally {
      clearTimeout(t);
    }
  }

  async function checkHealth(deep) {
    var base = getBaseUrl();
    state.configured = isUrlConfigured();
    state.lastCheck = Date.now();

    if (!state.configured) {
      state.verified = true; state.online = false;
      state.reason = "URL backend kosong";
      notifyStatus(); return copy(state);
    }

    // Step 1: /health (fast, does NOT prove Gemini)
    try {
      var r = await fetchT(base + "/health", { method: "GET" }, 8000);
      if (!r.ok) {
        state.verified = true; state.online = false;
        state.reason = "Health HTTP " + r.status;
        notifyStatus(); return copy(state);
      }
      var d = await r.json().catch(function () { return null; });
      if (!d || !d.configured) {
        state.verified = true; state.online = false;
        state.reason = "AI_API_KEY belum diatur";
        notifyStatus(); return copy(state);
      }
    } catch (e) {
      state.verified = true; state.online = false;
      state.reason = (e && e.name === "AbortError") ? "Health timeout" : "Backend tidak terjangkau";
      notifyStatus(); return copy(state);
    }

    if (!deep) {
      // Shallow: backend OK but AI not yet proven
      state.verified = true;
      state.online = false;
      state.reason = "Backend OK, AI belum teruji";
      notifyStatus(); return copy(state);
    }

    // Step 2: deep verify via /api/test-ai
    try {
      var r2 = await fetchT(base + "/api/test-ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: "ping" })
      }, Math.min(25000, getTimeoutMs()));
      var d2 = await r2.json().catch(function () { return null; });
      if (r2.ok && d2 && d2.ok) {
        state.verified = true; state.online = true;
        state.reason = "Terverifikasi: " + (d2.model || "AI");
        state.model = d2.model || "";
      } else {
        state.verified = true; state.online = false;
        state.reason = (d2 && d2.error) ? String(d2.error).slice(0, 150) : ("Tes AI HTTP " + r2.status);
      }
    } catch (e) {
      state.verified = true; state.online = false;
      state.reason = (e && e.name === "AbortError") ? "Tes AI timeout" : "Tes AI gagal";
    }
    notifyStatus();
    return copy(state);
  }

  async function sendMessage(options) {
    var o = options || {};
    var divisionId = o.divisionId || "ceo";
    var divisionName = o.divisionName || "AI Assistant";
    var message = String(o.message || "").trim();
    var history = Array.isArray(o.history) ? o.history : [];

    if (!message) return { ok: false, code: "EMPTY_MESSAGE", reply: "", error: "Pesan tidak boleh kosong." };

    var base = getBaseUrl();
    if (!/^https?:\/\//i.test(base)) {
      return {
        ok: false, code: "BACKEND_NOT_CONFIGURED",
        reply: "Backend AI belum dikonfigurasi.\n\nIsi URL Backend Aman di menu Setelan terlebih dahulu.",
        error: "URL backend kosong."
      };
    }

    try {
      var res = await fetchT(base + "/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          divisionId: divisionId,
          divisionName: divisionName,
          message: message,
          history: history.slice(-10).map(function (m) {
            return { role: m.role === "user" ? "user" : "assistant", text: String(m.text || "").slice(0, 1500) };
          })
        })
      }, getTimeoutMs());

      var data = await res.json().catch(function () { return null; });

      if (res.ok && data && data.ok && data.reply) {
        state.verified = true; state.online = true;
        state.reason = "Chat OK" + (data.model ? " (" + data.model + ")" : "");
        state.model = data.model || state.model;
        state.lastCheck = Date.now();
        notifyStatus();
        return { ok: true, code: "OK", reply: data.reply, error: "", model: data.model || "" };
      }

      var errMsg = (data && data.error) ? data.error : ("HTTP " + res.status);
      state.verified = true; state.online = false;
      state.reason = String(errMsg).slice(0, 160);
      state.lastCheck = Date.now();
      notifyStatus();
      return {
        ok: false, code: (data && data.code) || "REQUEST_FAILED",
        reply: "Layanan AI gagal memberi jawaban.\n\nDetail: " + errMsg,
        error: errMsg
      };
    } catch (e) {
      var isTimeout = e && e.name === "AbortError";
      var msg = isTimeout
        ? "Waktu permintaan habis (timeout " + Math.round(getTimeoutMs() / 1000) + " detik)."
        : (e && e.message ? e.message : "Gagal menghubungi backend.");
      state.verified = true; state.online = false;
      state.reason = msg.slice(0, 160);
      state.lastCheck = Date.now();
      notifyStatus();
      return {
        ok: false, code: isTimeout ? "TIMEOUT" : "NETWORK_ERROR",
        reply: "Layanan AI tidak dapat dihubungi.\n\nDetail: " + msg,
        error: msg
      };
    }
  }

  window.DOAIClient = {
    isReady: isReady,
    isUrlConfigured: isUrlConfigured,
    getStatusText: getStatusText,
    getVerificationState: getVerificationState,
    checkHealth: function (deep) { return checkHealth(Boolean(deep)); },
    sendMessage: sendMessage
  };
})();
