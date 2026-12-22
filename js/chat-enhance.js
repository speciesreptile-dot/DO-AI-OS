/* ============================================================
   DO AI OS — Chat Enhance v13
   - Badge topbar & chat HANYA ONLINE dari verifikasi nyata
   - Format markdown + daftar bernomor yang menempel
   - Sapaan awal jujur mengikuti state
   ============================================================ */
(function () {
  "use strict";

  function escHtml(s) {
    return String(s || "")
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function renderMarkdown(raw) {
    var text = escHtml(raw);
    // Pisahkan daftar bernomor yang menempel: "GROUP.2. Model" -> "GROUP.\n2. Model"
    text = text.replace(/([^\n])\s*(\d+)\.\s+/g, function (m, p1, p2) {
      if (p1 === "\n") return m;
      return p1 + "\n" + p2 + ". ";
    });
    var lines = text.split("\n");
    var out = [];
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i];
      var h = line.match(/^#{1,6}\s+(.*)$/);
      if (h) {
        out.push('<div style="font-weight:700;color:var(--gold-bright);margin:8px 0 3px;">' + h[1] + "</div>");
        continue;
      }
      if (/^\s*[\*\-]\s+/.test(line)) line = line.replace(/^\s*[\*\-]\s+/, "• ");
      line = line.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
      line = line.replace(/(^|[^*])\*([^*\n]+)\*(?!\*)/g, "$1<em>$2</em>");
      line = line.replace(/`([^`]+)`/g, '<code style="background:#222;padding:1px 4px;border-radius:4px;">$1</code>');
      out.push(line);
    }
    return out.join("<br>");
  }

  function getState() {
    if (window.DOAIClient && window.DOAIClient.getVerificationState) {
      return window.DOAIClient.getVerificationState();
    }
    return { verified: false, online: false, configured: false, reason: "Belum diverifikasi" };
  }

  function updateTopBadge() {
    var st = getState();
    var pill = document.querySelector(".topbar .status-pill");
    if (!pill) return;
    if (!st.configured) {
      pill.className = "status-pill status-offline";
      pill.innerHTML = '<span class="dot"></span> DEMO';
      pill.style.borderColor = ""; pill.style.color = "";
    } else if (!st.verified) {
      pill.className = "status-pill status-offline";
      pill.innerHTML = '<span class="dot"></span> CEK...';
    } else if (st.online) {
      pill.className = "status-pill";
      pill.style.borderColor = "rgba(46,204,113,0.45)";
      pill.style.color = "var(--success)";
      pill.innerHTML = '<span class="dot" style="background:var(--success)"></span> AI ONLINE';
    } else {
      pill.className = "status-pill status-offline";
      pill.style.borderColor = "rgba(231,76,60,0.45)";
      pill.style.color = "#f5b7b1";
      pill.innerHTML = '<span class="dot" style="background:var(--danger)"></span> GAGAL';
      pill.title = st.reason || "";
    }
  }

  function updateChatStatusUI() {
    var screen = document.getElementById("screen-chat");
    if (!screen) return;
    var st = getState();
    var pill = screen.querySelector(".chat-status-pill");
    if (pill) {
      if (st.online) {
        pill.className = "chat-status-pill connected";
        pill.innerHTML = '<span class="dot"></span>TERSAMBUNG';
      } else {
        pill.className = "chat-status-pill";
        pill.innerHTML = '<span class="dot"></span>' + (st.configured ? (st.verified ? "GAGAL" : "CEK...") : "DEMO");
      }
    }
    var banner = screen.querySelector(".chat-banner");
    if (banner) {
      var txt;
      if (!st.configured) txt = "Backend AI belum dikonfigurasi. Isi URL backend di Setelan.";
      else if (st.online) txt = "Backend AI terverifikasi merespons. " + (st.model ? "Model: " + st.model : "");
      else txt = "Status: " + (st.reason || "belum terverifikasi");
      banner.innerHTML = "<strong>Status Koneksi:</strong> " + escHtml(txt);
    }
  }

  function fixInitialGreeting() {
    var screen = document.getElementById("screen-chat");
    if (!screen) return;
    var st = getState();
    var bubbles = screen.querySelectorAll(".chat-bubble-assistant");
    for (var i = 0; i < bubbles.length; i++) {
      var b = bubbles[i];
      if (b.dataset.greetFixed === "1") continue;
      var txt = b.textContent || "";
      if (txt.indexOf("Mode Demo (Backend AI belum dikonfigurasi)") !== -1) {
        b.dataset.greetFixed = "1";
        if (st.online) b.textContent = "Halo, backend AI sudah terverifikasi dan siap membantu.";
        else if (st.configured) b.textContent = "Halo, backend sudah diatur tetapi verifikasi AI belum berhasil: " + (st.reason || "cek koneksi") + ".";
        else b.textContent = "Halo, saya asisten mode demo. Backend AI belum dikonfigurasi.";
        b.innerHTML = renderMarkdown(b.textContent);
      }
    }
  }

  function renderAllBubbles() {
    var screen = document.getElementById("screen-chat");
    if (!screen) return;
    var all = screen.querySelectorAll(".chat-bubble-assistant");
    for (var j = 0; j < all.length; j++) {
      var el = all[j];
      if (el.dataset.mdRendered === "1") continue;
      el.dataset.mdRendered = "1";
      el.innerHTML = renderMarkdown(el.textContent || "");
    }
  }

  function refresh() {
    updateTopBadge();
    updateChatStatusUI();
    fixInitialGreeting();
    renderAllBubbles();
  }

  function boot() {
    refresh();
    // Deep verify in background — badge stays "CEK..." until result
    if (window.DOAIClient && window.DOAIClient.checkHealth) {
      window.DOAIClient.checkHealth(true).then(refresh);
    }
    var screens = document.getElementById("screens");
    if (screens && !screens.__chatEnhObs) {
      screens.__chatEnhObs = true;
      var obs = new MutationObserver(function () { refresh(); });
      obs.observe(screens, { childList: true, subtree: true });
    }
  }

  window.addEventListener("do-ai-status-change", refresh);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();

  window.DOChatEnhance = { refresh: refresh, renderMarkdown: renderMarkdown };
})();
