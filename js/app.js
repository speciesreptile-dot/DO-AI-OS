/* ============================================
   DO AI OS — app.js (Tahap 3)
   Navigasi, Dashboard, Divisi, Tugas, Chat, Setelan
   + Integrasi Penyimpanan Lokal
   ============================================ */

(function () {
    'use strict';

    const divisions = [
        { id: 'ceo',       name: 'AI CEO Office',              icon: '♛', desc: 'Pusat kendali perusahaan',         color: '#d4af37' },
        { id: 'research',  name: 'AI Research & Intelligence', icon: '◎', desc: 'Riset pasar & kompetitor',         color: '#4a9eff' },
        { id: 'product',   name: 'AI Product Development',     icon: '◈', desc: 'Pengembangan produk',              color: '#9c59ff' },
        { id: 'branding',  name: 'AI Branding & Creative',     icon: '✦', desc: 'Identitas merek & konten',         color: '#ff6b9d' },
        { id: 'finance',   name: 'AI Finance',                 icon: '◊', desc: 'Keuangan & anggaran',              color: '#2ecc71' },
        { id: 'marketing', name: 'AI Marketing',               icon: '▲', desc: 'Strategi pemasaran',               color: '#ff9f43' },
        { id: 'sales',     name: 'AI Sales & Customer',        icon: '◉', desc: 'Pelanggan & penjualan',            color: '#00cec9' },
        { id: 'supply',    name: 'AI Supply Chain & Ops',      icon: '⊞', desc: 'Supplier, stok, pengiriman',       color: '#fd79a8' },
        { id: 'legal',     name: 'AI Legal & Compliance',      icon: '§', desc: 'Dokumen & kepatuhan',              color: '#a29bfe' },
        { id: 'tech',      name: 'AI Technology & Automation', icon: '✧', desc: 'Sistem & otomatisasi',             color: '#74b9ff' }
    ];

    const fallbackActivity = [
        { title: 'Sistem diinisialisasi',                   time: 'Baru saja', type: 'info' },
        { title: 'Mode Demo aktif — data contoh digunakan', time: 'Baru saja', type: 'warning' }
    ];

    const stages = [
        { num: 1, name: 'UI Dasar & Navigasi',  status: 'Selesai' },
        { num: 2, name: 'Halaman Divisi AI',    status: 'Selesai' },
        { num: 3, name: 'Penyimpanan Lokal',    status: 'Sedang berjalan', current: true },
        { num: 4, name: 'Sistem AI Chat',       status: 'Menunggu' },
        { num: 5, name: 'Backend Aman',         status: 'Menunggu' },
        { num: 6, name: 'Integrasi Database',   status: 'Menunggu' },
        { num: 7, name: 'Pengujian & Optimasi', status: 'Menunggu' },
        { num: 8, name: 'Kemas ke APK',         status: 'Menunggu' }
    ];

    /* ---------- NAVIGASI ---------- */
    function switchScreen(screenName) {
        document.querySelectorAll('.screen').forEach(function (s) {
            s.classList.remove('active');
        });
        const target = document.getElementById('screen-' + screenName);
        if (target) target.classList.add('active');

        document.querySelectorAll('.nav-item').forEach(function (n) {
            n.classList.toggle('active', n.dataset.screen === screenName);
        });

        const main = document.getElementById('screens');
        if (main) main.scrollTop = 0;

        if (screenName === 'home')      renderHome();
        if (screenName === 'divisions') renderDivisions();
        if (screenName === 'tasks') {
            if (window.TaskManager && typeof window.TaskManager.render === 'function') {
                window.TaskManager.render();
            }
        }
        if (screenName === 'chat')      renderChat();
        if (screenName === 'settings')  renderSettings();
    }

    /* ---------- HOME ---------- */
    function renderHome() {
        const el = document.getElementById('screen-home');
        if (!el) return;

        const activeTasks = (window.DOStorage && window.DOStorage.getActiveTaskCount)
            ? window.DOStorage.getActiveTaskCount()
            : 0;

        const activities = (window.DOStorage && window.DOStorage.getActivity)
            ? window.DOStorage.getActivity()
            : fallbackActivity;

        const summaryData = [
            { label: 'Pemasukan Bulan Ini', value: 'Rp 0', change: '0% • demo' },
            { label: 'Laba Bersih',         value: 'Rp 0', change: '0% • demo' },
            { label: 'Tugas Aktif',         value: String(activeTasks), change: 'tersimpan lokal', clickable: true },
            { label: 'Pesanan Aktif',       value: '0', change: '0 • demo' }
        ];

        el.innerHTML = `
            <div class="hero">
                <div class="hero-label">SISTEM OPERASI BISNIS AI</div>
                <div class="hero-title">Selamat Datang di<br><span class="gold-text">DO AI OS</span></div>
                <div class="hero-sub">Pusat kendali digital DO GROUP</div>
            </div>

            <div class="status-banner">
                <div class="status-banner-icon">●</div>
                <div class="status-banner-text">
                    <div class="status-banner-title">Mode Demo — Offline</div>
                    <div class="status-banner-sub">AI belum terhubung. Data contoh digunakan; tugas disimpan lokal di HP ini.</div>
                </div>
            </div>

            <div class="section-title">Ringkasan Perusahaan</div>
            <div class="summary-grid">
                ${summaryData.map(function (s) {
                    return `
                        <div class="summary-card" ${s.clickable ? 'data-goto="tasks" style="cursor:pointer;"' : ''}>
                            <div class="summary-label">${s.label}</div>
                            <div class="summary-value">${s.value}</div>
                            <div class="summary-change">${s.change}</div>
                        </div>
                    `;
                }).join('')}
            </div>

            <div style="margin-top:12px;">
                <button class="back-btn" data-goto="tasks">✓ Buka Task Manager (Tersimpan Lokal)</button>
            </div>

            <div class="section-title">Divisi AI</div>
            <div class="division-grid">
                ${divisions.slice(0, 5).map(function (d) {
                    return `
                        <button class="division-card-mini" data-division="${d.id}">
                            <div class="division-icon-mini" style="color: ${d.color}">${d.icon}</div>
                            <div class="division-name-mini">${d.name.replace('AI ', '')}</div>
                        </button>
                    `;
                }).join('')}
                <button class="division-card-mini see-all" data-goto="divisions">
                    <div class="division-icon-mini gold-text">→</div>
                    <div class="division-name-mini">Semua 10</div>
                </button>
            </div>

            <div class="section-title">Aktivitas Terkini</div>
            <div class="activity-list">
                ${activities.slice(0, 5).map(function (a) {
                    return `
                        <div class="activity-item">
                            <div class="activity-dot activity-${a.type || 'info'}"></div>
                            <div class="activity-body">
                                <div class="activity-title">${a.title}</div>
                                <div class="activity-time">${a.time}</div>
                            </div>
                        </div>
                    `;
                }).join('')}
            </div>
            <div style="height: 24px;"></div>
        `;
    }

    /* ---------- DIVISI ---------- */
    function renderDivisions() {
        const el = document.getElementById('screen-divisions');
        if (!el) return;
        el.innerHTML = `
            <div class="page-header">
                <div class="page-title">Divisi AI</div>
                <div class="page-sub">10 modul AI DO GROUP</div>
            </div>
            <div class="division-list">
                ${divisions.map(function (d) {
                    return `
                        <button class="division-card" data-division="${d.id}">
                            <div class="division-icon" style="color: ${d.color}; border-color: ${d.color}33;">${d.icon}</div>
                            <div class="division-body">
                                <div class="division-name">${d.name}</div>
                                <div class="division-desc">${d.desc}</div>
                            </div>
                            <div class="division-arrow">›</div>
                        </button>
                    `;
                }).join('')}
            </div>
            <div style="height: 24px;"></div>
        `;
    }

    /* ---------- CHAT (DEMO) ---------- */
    function renderChat() {
        const el = document.getElementById('screen-chat');
        if (!el) return;
        el.innerHTML = `
            <div class="page-header">
                <div class="page-title">AI Assistant</div>
                <div class="page-sub">Demo — belum terhubung ke AI</div>
            </div>

            <div class="chat-notice">
                <div class="chat-notice-icon">!</div>
                <div class="chat-notice-text">
                    <div class="chat-notice-title">AI Belum Aktif</div>
                    <div class="chat-notice-sub">Koneksi ke model AI akan diaktifkan pada Tahap 4 (AI Chat) dan Tahap 5 (Backend aman). Saat ini Anda dapat melihat tampilan percakapan.</div>
                </div>
            </div>

            <div class="chat-messages">
                <div class="chat-message">
                    <div class="chat-avatar">DO</div>
                    <div class="chat-bubble">Selamat datang di DO AI OS. Saya adalah asisten AI Anda, namun saat ini saya berjalan dalam mode demo dan belum terhubung ke model AI sungguhan.</div>
                </div>
                <div class="chat-message">
                    <div class="chat-avatar">DO</div>
                    <div class="chat-bubble">Untuk mengaktifkan AI, Anda perlu menyelesaikan Tahap 4 dan Tahap 5. Sementara itu, Anda dapat menguji tampilan antarmuka percakapan ini.</div>
                </div>
            </div>

            <div class="chat-input-bar">
                <input type="text" class="chat-input" placeholder="Tulis pesan (demo)..." disabled>
                <button class="chat-send" disabled>➤</button>
            </div>
        `;
    }

    /* ---------- KONFIRMASI RESET DATA ---------- */
    function openResetModal() {
        let modal = document.getElementById('reset-modal');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'reset-modal';
            modal.className = 'modal';
            document.body.appendChild(modal);
        }
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <div class="modal-icon" style="color: var(--danger)">!</div>
                    <div class="modal-title">Hapus Semua Data Lokal?</div>
                    <button class="modal-close" id="rs-x">✕</button>
                </div>
                <div class="modal-body">
                    <p class="modal-desc">Semua tugas dan riwayat aktivitas yang tersimpan di perangkat ini akan dihapus permanen. Tindakan ini tidak dapat dibatalkan.</p>
                    <div class="modal-actions">
                        <button class="btn-secondary" id="rs-cancel">Batal</button>
                        <button class="btn-primary" id="rs-ok" style="background: linear-gradient(135deg,#e74c3c,#a93226); color:#fff;">Hapus</button>
                    </div>
                </div>
            </div>
        `;
        modal.classList.add('active');

        function close() { modal.classList.remove('active'); }
        document.getElementById('rs-x').onclick = close;
        document.getElementById('rs-cancel').onclick = close;
        document.getElementById('rs-ok').onclick = function () {
            close();
            if (window.DOStorage && window.DOStorage.clearAllLocalData) {
                window.DOStorage.clearAllLocalData();
            }
            renderSettings();
            window.alert('Semua data lokal berhasil dihapus.');
        };
        modal.onclick = function (e) {
            if (e.target === modal) close();
        };
    }

    /* ---------- SETELAN ---------- */
    function renderSettings() {
        const el = document.getElementById('screen-settings');
        if (!el) return;

        const localAvailable = (window.DOStorage && window.DOStorage.isAvailable)
            ? window.DOStorage.isAvailable()
            : false;

        const totalTasks = (window.DOStorage && window.DOStorage.getTasks)
            ? window.DOStorage.getTasks().length
            : 0;

        el.innerHTML = `
            <div class="page-header">
                <div class="page-title">Setelan</div>
                <div class="page-sub">Konfigurasi aplikasi</div>
            </div>

            <div class="settings-section">
                <div class="settings-section-title">Tentang Aplikasi</div>
                <div class="settings-item">
                    <div class="settings-label">Nama</div>
                    <div class="settings-value">DO AI OS</div>
                </div>
                <div class="settings-item">
                    <div class="settings-label">Perusahaan</div>
                    <div class="settings-value">DO GROUP</div>
                </div>
                <div class="settings-item">
                    <div class="settings-label">Versi</div>
                    <div class="settings-value">1.0.0-stage3</div>
                </div>
                <div class="settings-item">
                    <div class="settings-label">Mode</div>
                    <div class="settings-value">Demo + Lokal</div>
                </div>
            </div>

            <div class="settings-section">
                <div class="settings-section-title">Status Sistem</div>
                <div class="settings-item">
                    <div class="settings-label">AI Backend</div>
                    <div class="settings-value" style="color: var(--warning)">Belum Aktif</div>
                </div>
                <div class="settings-item">
                    <div class="settings-label">Database</div>
                    <div class="settings-value" style="color: var(--warning)">Belum Aktif</div>
                </div>
                <div class="settings-item">
                    <div class="settings-label">Penyimpanan Lokal</div>
                    <div class="settings-value" style="color: ${localAvailable ? 'var(--success)' : 'var(--warning)'}">
                        ${localAvailable ? 'Aktif' : 'Tidak Tersedia'}
                    </div>
                </div>
            </div>

            <div class="settings-section">
                <div class="settings-section-title">Data Lokal (Perangkat Ini)</div>
                <div class="settings-item">
                    <div class="settings-label">Jumlah Tugas Tersimpan</div>
                    <div class="settings-value">${totalTasks}</div>
                </div>
                <div style="padding: 12px 14px;">
                    <button class="danger-btn" id="reset-local-btn">Hapus Semua Data Lokal</button>
                </div>
            </div>

            <div class="settings-section">
                <div class="settings-section-title">Tahap Pembangunan</div>
                <div class="stage-list">
                    ${stages.map(function (s) {
                        return `
                            <div class="stage-item ${s.current ? 'current' : ''}">
                                <span class="stage-num">${s.num}</span>
                                <span class="stage-name">${s.name}</span>
                                <span class="stage-status">${s.status}</span>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>

            <div class="settings-section">
                <div class="settings-section-title">Peringatan</div>
                <div class="settings-warning">
                    Aplikasi ini belum terhubung ke layanan AI. Tugas dan aktivitas tersimpan hanya di perangkat ini (localStorage) dan tidak dikirim ke server.
                </div>
            </div>
            <div style="height: 24px;"></div>
        `;

        const resetBtn = document.getElementById('reset-local-btn');
        if (resetBtn) {
            resetBtn.addEventListener('click', openResetModal);
        }
    }

    /* ---------- EVENT ---------- */
    function setupEvents() {
        document.querySelectorAll('.nav-item').forEach(function (btn) {
            btn.addEventListener('click', function () {
                switchScreen(btn.dataset.screen);
            });
        });

        document.body.addEventListener('click', function (e) {
            const divCard = e.target.closest('[data-division]');
            if (divCard) {
                const id = divCard.dataset.division;
                if (window.DIVISIONS_DATA && window.DIVISIONS_DATA[id]) {
                    return; // ditangani division-view.js
                }
                openLegacyDivision(id);
                return;
            }

            const goto = e.target.closest('[data-goto]');
            if (goto) {
                switchScreen(goto.dataset.goto);
                return;
            }
        });
    }

    /* ---------- FALLBACK MODAL DIVISI LAMA ---------- */
    function openLegacyDivision(divisionId) {
        const d = divisions.find(function (x) { return x.id === divisionId; });
        if (!d) return;
        let modal = document.getElementById('division-modal');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'division-modal';
            modal.className = 'modal';
            document.body.appendChild(modal);
        }
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <div class="modal-icon" style="color: ${d.color}">${d.icon}</div>
                    <div class="modal-title">${d.name}</div>
                    <button class="modal-close" id="modal-close">✕</button>
                </div>
                <div class="modal-body">
                    <p class="modal-desc">${d.desc}</p>
                    <div class="modal-notice">
                        <div class="modal-notice-title">Halaman Divisi</div>
                        <div class="modal-notice-text">Buka file divisions-data.js dan division-view.js untuk tampilan lengkap.</div>
                    </div>
                    <div class="modal-actions">
                        <button class="btn-secondary" id="modal-back">Kembali</button>
                        <button class="btn-primary" id="modal-chat">Tanya AI (Demo)</button>
                    </div>
                </div>
            </div>
        `;
        modal.classList.add('active');
        document.getElementById('modal-close').onclick = function () { modal.classList.remove('active'); };
        document.getElementById('modal-back').onclick = function () { modal.classList.remove('active'); };
        document.getElementById('modal-chat').onclick = function () {
            modal.classList.remove('active');
            switchScreen('chat');
        };
        modal.onclick = function (e) {
            if (e.target === modal) modal.classList.remove('active');
        };
    }

    /* ---------- INIT ---------- */
    function init() {
        if (window.DOStorage && window.DOStorage.isAvailable && window.DOStorage.isAvailable()) {
            window.DOStorage.addActivity('Penyimpanan lokal aktif (Tahap 3)', 'success');
        }
        setupEvents();
        renderHome();
    }

    document.addEventListener('DOMContentLoaded', init);

})();
