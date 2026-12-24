/* ============================================================
   DO AI OS — Chat Enhance v15
   - TIDAK auto-call /api/test-ai saat boot (hemat kuota, cegah macet)
   - Verifikasi nyata hanya terjadi saat user kirim chat
   - Guard signature tetap ada
   ============================================================ */
(function () {
  "use strict";

  var updating = false;
  var observer = null;

  function escHtml(s) {
    return String(s || "")
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function renderMarkdown(raw) {
    var text = escHtml(raw);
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
    var html, cls, border = "", color = "", title = "";
    if (!st.configured) {
      cls = "status-pill status-offline";
      html = '<span class="dot"></span> DEMO';
    } else if (!st.verified) {
      cls = "status-pill status-offline";
      html = '<span class="dot"></span> SIAP';
    } else if (st.online) {
      cls = "status-pill";
      border = "rgba(46,204,113,0.45)";
      color = "var(--success)";
      html = '<span class="dot" style="background:var(--success)"></span> AI ONLINE';
    } else {
      cls = "status-pill status-offline";
      border = "rgba(231,76,60,0.45)";
      color = "#f5b7b1";
      html = '<span class="dot" style="background:var(--danger)"></span> GAGAL';
      title = st.reason || "";
    }
    var sig = cls + "|" + html + "|" + title;
    if (pill.dataset.sig === sig) return;
    pill.dataset.sig = sig;
    pill.className = cls;
    pill.style.borderColor = border;
    pill.style.color = color;
    pill.title = title;
    pill.innerHTML = html;
  }

  function updateChatStatusUI() {
    var screen = document.getElementById("screen-chat");
    if (!screen) return;
    var st = getState();

    var pill = screen.querySelector(".chat-status-pill");
    if (pill) {
      var cls, html;
      if (st.online) {
        cls = "chat-status-pill connected";
        html = '<span class="dot"></span>TERSAMBUNG';
      } else {
        cls = "chat-status-pill";
        html = '<span class="dot"></span>' + (st.configured ? (st.verified ? "GAGAL" : "SIAP") : "DEMO");
      }
      var sig = cls + "|" + html;
      if (pill.dataset.sig !== sig) {
        pill.dataset.sig = sig;
        pill.className = cls;
        pill.innerHTML = html;
      }
    }

    var banner = screen.querySelector(".chat-banner");
    if (banner) {
      var txt;
      if (!st.configured) txt = "Backend AI belum dikonfigurasi. Isi URL backend di Setelan.";
      else if (st.online) txt = "Backend AI terverifikasi merespons. " + (st.model ? "Model: " + st.model : "");
      else txt = "Belum diverifikasi. Kirim pesan chat untuk menguji koneksi AI.";
      var bhtml = "<strong>Status Koneksi:</strong> " + escHtml(txt);
      if (banner.dataset.sig !== bhtml) {
        banner.dataset.sig = bhtml;
        banner.innerHTML = bhtml;
      }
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
        else if (st.configured) b.textContent = "Halo, backend sudah diatur. Kirim pesan untuk menguji koneksi AI.";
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
    if (updating) return;
    updating = true;
    if (observer) observer.disconnect();
    try {
      updateTopBadge();
      updateChatStatusUI();
      fixInitialGreeting();
      renderAllBubbles();
    } finally {
      updating = false;
      var screens = document.getElementById("screens");
      if (observer && screens) observer.observe(screens, { childList: true, subtree: true });
    }
  }

  function boot() {
    var screens = document.getElementById("screens");
    if (screens && !observer) {
      observer = new MutationObserver(function () { refresh(); });
      observer.observe(screens, { childList: true, subtree: true });
    }
    refresh();
    // HANYA cek /health ringan — JANGAN panggil /api/test-ai di sini
    if (window.DOAIClient && window.DOAIClient.checkHealth) {
      window.DOAIClient.checkHealth(false).then(refresh);
    }
  }

  window.addEventListener("do-ai-status-change", refresh);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();

  window.DOChatEnhance = { refresh: refresh, renderMarkdown: renderMarkdown };
})();
