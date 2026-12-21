/* DO AI OS — Database Usaha (Tahap 6) */
(function () {
  'use strict';
  var DB_KEY = 'do_ai_os_company_db_v1';
  var activeTab = 'ringkasan';

  var EMPTY = {
    finance: [],
    customers: [],
    suppliers: [],
    products: [],
    stock: [],
    orders: []
  };

  function esc(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function load() {
    try {
      var raw = localStorage.getItem(DB_KEY);
      if (!raw) return JSON.parse(JSON.stringify(EMPTY));
      var p = JSON.parse(raw);
      return {
        finance: Array.isArray(p.finance) ? p.finance : [],
        customers: Array.isArray(p.customers) ? p.customers : [],
        suppliers: Array.isArray(p.suppliers) ? p.suppliers : [],
        products: Array.isArray(p.products) ? p.products : [],
        stock: Array.isArray(p.stock) ? p.stock : [],
        orders: Array.isArray(p.orders) ? p.orders : []
      };
    } catch (e) {
      return JSON.parse(JSON.stringify(EMPTY));
    }
  }

  function save(db) {
    try { localStorage.setItem(DB_KEY, JSON.stringify(db)); } catch (e) {}
  }

  function rupiah(n) {
    var num = Number(n) || 0;
    return 'Rp ' + num.toLocaleString('id-ID');
  }

  function calcFinance(db) {
    var income = 0, expense = 0;
    (db.finance || []).forEach(function (f) {
      var a = Number(f.amount) || 0;
      if (f.type === 'income') income += a;
      else expense += a;
    });
    return { income: income, expense: expense, profit: income - expense };
  }

  function showMsg(t) {
    var el = document.getElementById('db-msg');
    if (!el) return;
    el.textContent = t;
    el.classList.add('show');
    clearTimeout(window.__dbMsgT);
    window.__dbMsgT = setTimeout(function () { el.classList.remove('show'); }, 3000);
  }

  function confirmDel(title, cb) {
    var m = document.getElementById('db-confirm-modal');
    if (!m) {
      m = document.createElement('div');
      m.id = 'db-confirm-modal';
      m.className = 'modal';
      document.body.appendChild(m);
    }
    m.innerHTML = '<div class="modal-content"><div class="modal-header"><div class="modal-icon" style="color:var(--danger)">!</div><div class="modal-title">Hapus Data?</div><button class="modal-close" id="dbd-x">✕</button></div><div class="modal-body"><p class="modal-desc">"' + esc(title) + '" akan dihapus permanen.</p><div class="modal-actions"><button class="btn-secondary" id="dbd-c">Batal</button><button class="btn-primary" id="dbd-ok" style="background:linear-gradient(135deg,#e74c3c,#a93226);color:#fff;">Hapus</button></div></div></div>';
    m.classList.add('active');
    function close() { m.classList.remove('active'); }
    document.getElementById('dbd-x').onclick = close;
    document.getElementById('dbd-c').onclick = close;
    document.getElementById('dbd-ok').onclick = function () { close(); cb(); };
  }

  function render() {
    var screen = document.getElementById('screen-database');
    if (!screen) return;
    var db = load();
    var fin = calcFinance(db);
    var activeOrders = db.orders.filter(function (o) { return o.status !== 'Selesai'; }).length;

    screen.innerHTML = '' +
      '<button class="back-btn" id="db-back">← Kembali ke Home</button>' +
      '<div class="page-header"><div class="page-title">Database Usaha</div><div class="page-sub">Tahap 6 — Data Lokal + Sinkron Cloud KV</div></div>' +
      '<div class="db-sync-box"><strong>Status Cloud Sync (KV)</strong><span id="db-kv-status">Memeriksa koneksi KV...</span><div class="db-sync-actions"><button type="button" class="db-btn" id="db-upload-btn">⬆ Sinkron ke Cloud</button><button type="button" class="db-btn-sec" id="db-download-btn">⬇ Ambil dari Cloud</button></div></div>' +
      '<div id="db-msg" class="db-msg"></div>' +
      '<div class="db-stats">' +
        '<div class="db-stat"><div class="db-stat-l">Pemasukan</div><div class="db-stat-v" style="color:var(--success)">' + rupiah(fin.income) + '</div></div>' +
        '<div class="db-stat"><div class="db-stat-l">Pengeluaran</div><div class="db-stat-v" style="color:var(--danger)">' + rupiah(fin.expense) + '</div></div>' +
        '<div class="db-stat"><div class="db-stat-l">Laba Bersih</div><div class="db-stat-v" style="color:var(--gold-bright)">' + rupiah(fin.profit) + '</div></div>' +
        '<div class="db-stat"><div class="db-stat-l">Pesanan Aktif</div><div class="db-stat-v">' + activeOrders + '</div></div>' +
      '</div>' +
      '<div class="db-tabs">' +
        ['ringkasan','keuangan','pelanggan','supplier','produk','stok','pesanan'].map(function (t) {
          return '<button type="button" class="db-tab ' + (activeTab === t ? 'active' : '') + '" data-dbtab="' + t + '">' + t.toUpperCase() + '</button>';
        }).join('') +
      '</div>' +
      '<div id="db-content"></div>';

    document.getElementById('db-back').onclick = function () {
      if (window.DOApp && window.DOApp.switchScreen) window.DOApp.switchScreen('home');
      else {
        document.querySelectorAll('.screen').forEach(function (s) { s.classList.remove('active'); });
        var h = document.getElementById('screen-home');
        if (h) h.classList.add('active');
      }
    };

    screen.querySelectorAll('[data-dbtab]').forEach(function (b) {
      b.onclick = function () { activeTab = b.dataset.dbtab; render(); };
    });

    document.getElementById('db-upload-btn').onclick = function () {
      showMsg('Mengunggah ke Cloud KV...');
      window.DOCloudSync.upload(load()).then(function (res) {
        showMsg(res && res.ok ? 'Berhasil sinkron ke Cloud KV.' : ('Gagal upload: ' + (res && res.error || 'Unknown')));
      });
    };

    document.getElementById('db-download-btn').onclick = function () {
      confirmDel('Ambil dari Cloud (menimpa data lokal)', function () {
        window.DOCloudSync.download().then(function (res) {
          if (res && res.ok && res.value) {
            save(res.value);
            showMsg('Data cloud berhasil diambil & disimpan lokal.');
            render();
          } else {
            showMsg('Cloud belum punya data atau KV belum diikat.');
          }
        });
      });
    };

    window.DOCloudSync.checkDb().then(function (st) {
      var el = document.getElementById('db-kv-status');
      if (!el) return;
      if (st && st.ok && st.dbBound) el.textContent = 'Terhubung — Cloudflare KV (DO_DB) siap dipakai.';
      else el.textContent = 'Cloud KV belum diikat (DO_DB). Data tetap aman tersimpan lokal di HP ini.';
    });

    renderTab(db, fin);
  }

  function renderTab(db, fin) {
    var c = document.getElementById('db-content');
    if (!c) return;

    if (activeTab === 'ringkasan') {
      c.innerHTML = '<div class="db-item"><div><div class="db-item-title">Ringkasan Database Perusahaan</div><div class="db-item-sub">' +
        'Keuangan: ' + db.finance.length + ' transaksi<br>Pelanggan: ' + db.customers.length +
        ' • Supplier: ' + db.suppliers.length + '<br>Produk: ' + db.products.length +
        ' • Stok: ' + db.stock.length + ' • Pesanan: ' + db.orders.length +
        '</div></div></div>';
      return;
    }

    if (activeTab === 'keuangan') {
      c.innerHTML = '<div class="db-form"><div class="db-form-row">' +
        '<select id="f-type" class="db-select"><option value="income">Pemasukan</option><option value="expense">Pengeluaran</option></select>' +
        '<input id="f-amount" class="db-input" type="number" placeholder="Jumlah (Rp)"></div>' +
        '<input id="f-title" class="db-input" placeholder="Keterangan (mis. Penjualan produk)">' +
        '<button type="button" class="db-btn" id="f-add">+ Tambah Transaksi</button></div>' +
        '<div class="db-list">' + db.finance.map(function (f) {
          return '<div class="db-item"><div><div class="db-item-title">' + esc(f.title) + '</div><div class="db-item-sub">' +
            (f.type === 'income' ? 'Pemasukan' : 'Pengeluaran') + ' • ' + rupiah(f.amount) + '</div></div>' +
            '<button class="db-del" data-del-fin="' + esc(f.id) + '">Hapus</button></div>';
        }).join('') + '</div>';

      document.getElementById('f-add').onclick = function () {
        var amount = Number(document.getElementById('f-amount').value) || 0;
        var title = document.getElementById('f-title').value.trim();
        if (!title || amount <= 0) return showMsg('Isi keterangan dan jumlah > 0.');
        var d = load();
        d.finance.unshift({ id: 'fin_' + Date.now(), type: document.getElementById('f-type').value, amount: amount, title: title });
        save(d); render();
      };
      c.querySelectorAll('[data-del-fin]').forEach(function (b) {
        b.onclick = function () {
          confirmDel('Transaksi', function () {
            var d = load();
            d.finance = d.finance.filter(function (x) { return x.id !== b.dataset.delFin; });
            save(d); render();
          });
        };
      });
      return;
    }

    if (activeTab === 'pelanggan') {
      c.innerHTML = '<div class="db-form"><input id="c-name" class="db-input" placeholder="Nama pelanggan">' +
        '<input id="c-phone" class="db-input" placeholder="No. HP / kontak">' +
        '<button type="button" class="db-btn" id="c-add">+ Tambah Pelanggan</button></div>' +
        '<div class="db-list">' + db.customers.map(function (x) {
          return '<div class="db-item"><div><div class="db-item-title">' + esc(x.name) + '</div><div class="db-item-sub">' + esc(x.phone || '-') + '</div></div>' +
            '<button class="db-del" data-del-c="' + esc(x.id) + '">Hapus</button></div>';
        }).join('') + '</div>';
      document.getElementById('c-add').onclick = function () {
        var n = document.getElementById('c-name').value.trim();
        if (!n) return showMsg('Nama pelanggan wajib diisi.');
        var d = load(); d.customers.unshift({ id: 'cus_' + Date.now(), name: n, phone: document.getElementById('c-phone').value.trim() });
        save(d); render();
      };
      c.querySelectorAll('[data-del-c]').forEach(function (b) {
        b.onclick = function () { confirmDel('Pelanggan', function () { var d = load(); d.customers = d.customers.filter(function (x) { return x.id !== b.dataset.delC; }); save(d); render(); }); };
      });
      return;
    }

    if (activeTab === 'supplier') {
      c.innerHTML = '<div class="db-form"><input id="s-name" class="db-input" placeholder="Nama supplier">' +
        '<input id="s-item" class="db-input" placeholder="Barang / layanan">' +
        '<button type="button" class="db-btn" id="s-add">+ Tambah Supplier</button></div>' +
        '<div class="db-list">' + db.suppliers.map(function (x) {
          return '<div class="db-item"><div><div class="db-item-title">' + esc(x.name) + '</div><div class="db-item-sub">' + esc(x.item || '-') + '</div></div>' +
            '<button class="db-del" data-del-s="' + esc(x.id) + '">Hapus</button></div>';
        }).join('') + '</div>';
      document.getElementById('s-add').onclick = function () {
        var n = document.getElementById('s-name').value.trim();
        if (!n) return showMsg('Nama supplier wajib diisi.');
        var d = load(); d.suppliers.unshift({ id: 'sup_' + Date.now(), name: n, item: document.getElementById('s-item').value.trim() });
        save(d); render();
      };
      c.querySelectorAll('[data-del-s]').forEach(function (b) {
        b.onclick = function () { confirmDel('Supplier', function () { var d = load(); d.suppliers = d.suppliers.filter(function (x) { return x.id !== b.dataset.delS; }); save(d); render(); }); };
      });
      return;
    }

    if (activeTab === 'produk') {
      c.innerHTML = '<div class="db-form"><input id="p-name" class="db-input" placeholder="Nama produk">' +
        '<div class="db-form-row"><input id="p-price" class="db-input" type="number" placeholder="Harga jual"><input id="p-cost" class="db-input" type="number" placeholder="Modal"></div>' +
        '<button type="button" class="db-btn" id="p-add">+ Tambah Produk</button></div>' +
        '<div class="db-list">' + db.products.map(function (x) {
          return '<div class="db-item"><div><div class="db-item-title">' + esc(x.name) + '</div><div class="db-item-sub">Harga: ' + rupiah(x.price) + ' • Modal: ' + rupiah(x.cost) + '</div></div>' +
            '<button class="db-del" data-del-p="' + esc(x.id) + '">Hapus</button></div>';
        }).join('') + '</div>';
      document.getElementById('p-add').onclick = function () {
        var n = document.getElementById('p-name').value.trim();
        if (!n) return showMsg('Nama produk wajib diisi.');
        var d = load(); d.products.unshift({ id: 'prd_' + Date.now(), name: n, price: Number(document.getElementById('p-price').value) || 0, cost: Number(document.getElementById('p-cost').value) || 0 });
        save(d); render();
      };
      c.querySelectorAll('[data-del-p]').forEach(function (b) {
        b.onclick = function () { confirmDel('Produk', function () { var d = load(); d.products = d.products.filter(function (x) { return x.id !== b.dataset.delP; }); save(d); render(); }); };
      });
      return;
    }

    if (activeTab === 'stok') {
      c.innerHTML = '<div class="db-form"><input id="st-name" class="db-input" placeholder="Nama barang">' +
        '<input id="st-qty" class="db-input" type="number" placeholder="Jumlah stok">' +
        '<button type="button" class="db-btn" id="st-add">+ Tambah Stok</button></div>' +
        '<div class="db-list">' + db.stock.map(function (x) {
          return '<div class="db-item"><div><div class="db-item-title">' + esc(x.name) + '</div><div class="db-item-sub">Stok: ' + esc(x.qty) + '</div></div>' +
            '<button class="db-del" data-del-st="' + esc(x.id) + '">Hapus</button></div>';
        }).join('') + '</div>';
      document.getElementById('st-add').onclick = function () {
        var n = document.getElementById('st-name').value.trim();
        if (!n) return showMsg('Nama barang wajib diisi.');
        var d = load(); d.stock.unshift({ id: 'stk_' + Date.now(), name: n, qty: Number(document.getElementById('st-qty').value) || 0 });
        save(d); render();
      };
      c.querySelectorAll('[data-del-st]').forEach(function (b) {
        b.onclick = function () { confirmDel('Stok', function () { var d = load(); d.stock = d.stock.filter(function (x) { return x.id !== b.dataset.delSt; }); save(d); render(); }); };
      });
      return;
    }

    if (activeTab === 'pesanan') {
      c.innerHTML = '<div class="db-form"><input id="o-cus" class="db-input" placeholder="Nama pelanggan">' +
        '<input id="o-item" class="db-input" placeholder="Barang / pesanan">' +
        '<div class="db-form-row"><input id="o-total" class="db-input" type="number" placeholder="Total (Rp)">' +
        '<select id="o-status" class="db-select"><option value="Baru">Baru</option><option value="Proses">Proses</option><option value="Selesai">Selesai</option></select></div>' +
        '<button type="button" class="db-btn" id="o-add">+ Tambah Pesanan</button></div>' +
        '<div class="db-list">' + db.orders.map(function (x) {
          return '<div class="db-item"><div><div class="db-item-title">' + esc(x.customer) + ' — ' + esc(x.item) + '</div><div class="db-item-sub">' +
            rupiah(x.total) + ' • Status: ' + esc(x.status) + '</div></div>' +
            '<button class="db-del" data-del-o="' + esc(x.id) + '">Hapus</button></div>';
        }).join('') + '</div>';
      document.getElementById('o-add').onclick = function () {
        var cus = document.getElementById('o-cus').value.trim();
        var item = document.getElementById('o-item').value.trim();
        if (!cus || !item) return showMsg('Nama pelanggan & barang wajib diisi.');
        var d = load(); d.orders.unshift({ id: 'ord_' + Date.now(), customer: cus, item: item, total: Number(document.getElementById('o-total').value) || 0, status: document.getElementById('o-status').value });
        save(d); render();
      };
      c.querySelectorAll('[data-del-o]').forEach(function (b) {
        b.onclick = function () { confirmDel('Pesanan', function () { var d = load(); d.orders = d.orders.filter(function (x) { return x.id !== b.dataset.delO; }); save(d); render(); }); };
      });
    }
  }

  window.DODatabase = {
    render: render,
    calcFinance: calcFinance,
    load: load
  };
})();
