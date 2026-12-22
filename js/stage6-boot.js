/* DO AI OS — Boot Tahap 6 (versi aman, tanpa infinite loop) */
(function () {
  'use strict';

  var updating = false;
  var observer = null;

  function ensureScreen() {
    var screens = document.getElementById('screens');
    if (!screens) return;
    if (!document.getElementById('screen-database')) {
      var sec = document.createElement('section');
      sec.className = 'screen';
      sec.id = 'screen-database';
      screens.appendChild(sec);
    }
  }

  function openDatabase() {
    ensureScreen();
    document.querySelectorAll('.screen').forEach(function (s) { s.classList.remove('active'); });
    var sec = document.getElementById('screen-database');
    if (sec) sec.classList.add('active');
    var main = document.getElementById('screens');
    if (main) main.scrollTop = 0;
    if (window.DODatabase) window.DODatabase.render();
  }

  function setText(el, val) {
    if (el && el.textContent !== val) el.textContent = val;
  }

  function updateHome() {
    if (updating) return;
    var home = document.getElementById('screen-home');
    if (!home || !window.DODatabase) return;

    updating = true;
    if (observer) observer.disconnect();

    try {
      var db = window.DODatabase.load();
      var fin = window.DODatabase.calcFinance(db);
      var activeOrders = db.orders.filter(function (o) { return o.status !== 'Selesai'; }).length;

      var cards = home.querySelectorAll('.summary-card');
      if (cards.length >= 4) {
        var v0 = cards[0].querySelector('.summary-value');
        var c0 = cards[0].querySelector('.summary-change');
        setText(v0, 'Rp ' + fin.income.toLocaleString('id-ID'));
        setText(c0, 'dari database lokal');

        var v1 = cards[1].querySelector('.summary-value');
        var c1 = cards[1].querySelector('.summary-change');
        setText(v1, 'Rp ' + fin.profit.toLocaleString('id-ID'));
        setText(c1, 'pemasukan - pengeluaran');

        var v3 = cards[3].querySelector('.summary-value');
        var c3 = cards[3].querySelector('.summary-change');
        setText(v3, String(activeOrders));
        setText(c3, 'pesanan belum selesai');
      }

      if (!home.querySelector('[data-goto="database"]')) {
        var btns = home.querySelector('.back-btn');
        if (btns && btns.parentElement) {
          var b = document.createElement('button');
          b.className = 'back-btn';
          b.setAttribute('data-goto', 'database');
          b.textContent = '🗄 Database Usaha (Tahap 6)';
          btns.parentElement.insertBefore(b, btns.nextSibling);
        }
      }
    } finally {
      updating = false;
      if (observer && home) {
        observer.observe(home, { childList: true, subtree: true });
      }
    }
  }

  function boot() {
    ensureScreen();
    var home = document.getElementById('screen-home');
    if (home) {
      if (!observer) {
        observer = new MutationObserver(function () { updateHome(); });
      }
      observer.disconnect();
      observer.observe(home, { childList: true, subtree: true });
      updateHome();
    }
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-goto="database"]');
    if (t) {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      openDatabase();
    }
  }, true);

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  window.DOStage6 = { openDatabase: openDatabase, updateHome: updateHome };
})();
