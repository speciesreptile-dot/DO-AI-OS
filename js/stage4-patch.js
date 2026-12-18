/* ============================================
   DO AI OS — Patch Tahap 4 (Tanpa edit app.js)
   Mengaktifkan Chat interaktif & Setelan Tahap 4
   ============================================ */

(function () {
    'use strict';

    function activateScreen(name) {
        document.querySelectorAll('.screen').forEach(function (s) {
            s.classList.remove('active');
        });
        const target = document.getElementById('screen-' + name);
        if (target) target.classList.add('active');

        document.querySelectorAll('.nav-item').forEach(function (n) {
            n.classList.toggle('active', n.dataset.screen === name);
        });

        const main = document.getElementById('screens');
        if (main) main.scrollTop = 0;
    }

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
                    <p class="modal-desc">Semua tugas dan riwayat aktivitas yang tersimpan di perangkat ini akan dihapus permanen.</p>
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
            renderSettingsStage4();
            window.alert('Data lokal berhasil dihapus.');
        };
        modal.onclick = function (e) {
            if (e.target === modal) close();
        };
    }

    function renderSettingsStage4() {
        const el = document.getElementById('screen-settings');
        if (!el) return;

        const stages = [
            { num: 1, name: 'UI Dasar & Navigasi',  status: 'Selesai' },
            { num: 2, name: 'Halaman Divisi AI',    status: 'Selesai' },
            { num: 3, name: 'Penyimpanan Lokal',    status: 'Selesai' },
            { num: 4, name: 'Sistem AI Chat',       status: 'Sedang berjalan', current: true },
            { num: 5, name: 'Backend Aman',         status: 'Menunggu' },
            { num: 6, name: 'Integrasi Database',   status: 'Menunggu' },
            { num: 7, name: 'Pengujian & Optimasi', status: 'Menunggu' },
            { num: 8, name: 'Kemas ke APK',         status: 'Menunggu' }
        ];

        const localAvailable = (window.DOStorage && window.DOStorage.isAvailable)
            ? window.DOStorage.isAvailable()
            : false;

        const totalTasks = (window.DOStorage && window.DOStorage.getTasks)
            ? window.DOStorage.getTasks().length
            : 0;

        const apiCfg = (window.DOApiConfig && window.DOApiConfig.getConfig)
            ? window.DOApiConfig.getConfig()
            : { backendUrl: '' };
        const backendConfigured = /^https?:\/\//i.test(apiCfg.backendUrl || '');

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
                    <div class="settings-value">1.0.0-stage4</div>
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
                    <div class="settings-value" style="color: ${backendConfigured ? 'var(--info)' : 'var(--warning)'}">
                        ${backendConfigured ? 'URL Terisi (Siap Uji)' : 'Belum Aktif'}
                    </div>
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
                <div class="settings-section-title">Backend AI (Tahap 4–5)</div>
                <div class="settings-item" style="display:block;">
                    <div class="settings-label" style="margin-bottom:6px;">URL Backend Aman (opsional)</div>
                    <input type="url" id="backend-url-input" class="task-input" style="width:100%;"
                           placeholder="https://backend-anda.com"
                           value="${(apiCfg.backendUrl || '').replace(/"/g, '&quot;')}">
                    <div style="display:flex; gap:8px; margin-top:8px;">
                        <button type="button" id="backend-url-save" class="btn-primary" style="flex:1; padding:10px 12px;">Simpan URL</button>
                        <button type="button" id="backend-url-clear" class="btn-secondary" style="flex:1; padding:10px 12px;">Kosongkan</button>
                    </div>
                </div>
                <div class="settings-warning">
                    <strong>Keamanan:</strong> Masukkan hanya alamat URL backend. JANGAN pernah menaruh API key rahasia di kolom ini atau di kode aplikasi depan.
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
                    Aplikasi belum terhubung ke model AI sungguhan. Balasan chat saat ini adalah simulasi status mode demo.
                </div>
            </div>
            <div style="height: 24px;"></div>
        `;

        const resetBtn = document.getElementById('reset-local-btn');
        if (resetBtn) resetBtn.addEventListener('click', openResetModal);

        const urlInput = document.getElementById('backend-url-input');
        const saveBtn = document.getElementById('backend-url-save');
        const clearBtn = document.getElementById('backend-url-clear');

        if (saveBtn) {
            saveBtn.addEventListener('click', function () {
                const raw = (urlInput && urlInput.value ? urlInput.value : '').trim();
                if (raw && !/^https?:\/\//i.test(raw)) {
                    window.alert('URL harus diawali http:// atau https://');
                    return;
                }
                if (window.DOApiConfig && window.DOApiConfig.setBackendUrl) {
                    window.DOApiConfig.setBackendUrl(raw);
                }
                renderSettingsStage4();
                window.alert(raw ? 'URL backend disimpan di perangkat ini.' : 'URL backend dikosongkan.');
            });
        }

        if (clearBtn) {
            clearBtn.addEventListener('click', function () {
                if (window.DOApiConfig && window.DOApiConfig.clearBackendUrl) {
                    window.DOApiConfig.clearBackendUrl();
                }
                renderSettingsStage4();
                window.alert('URL backend dikosongkan.');
            });
        }
    }

    // Intersep klik navigasi untuk Chat & Setelan (fase capture)
    document.addEventListener('click', function (e) {
        const navBtn = e.target.closest('.nav-item');
        const gotoBtn = e.target.closest('[data-goto]');
        const target = navBtn ? navBtn.dataset.screen : (gotoBtn ? gotoBtn.dataset.goto : null);

        if (target === 'chat') {
            e.preventDefault();
            e.stopPropagation();
            e.stopImmediatePropagation();
            activateScreen('chat');
            if (window.DOChat && typeof window.DOChat.render === 'function') {
                window.DOChat.render();
            }
        } else if (target === 'settings') {
            e.preventDefault();
            e.stopPropagation();
            e.stopImmediatePropagation();
            activateScreen('settings');
            renderSettingsStage4();
        }
    }, true);

    window.DOStage4Patch = {
        renderSettings: renderSettingsStage4
    };
})();
