/* ============================================
   DO AI OS — Tampilan Halaman Kerja Divisi (Tahap 2)
   ============================================ */

(function () {
    'use strict';

    function showToast(message) {
        const toast = document.getElementById('div-toast');
        if (!toast) return;
        toast.textContent = message;
        toast.classList.add('show');
        clearTimeout(window.__divToastTimer);
        window.__divToastTimer = setTimeout(function () {
            toast.classList.remove('show');
        }, 3500);
    }

    function openDivisionDetail(divisionId) {
        const data = window.DIVISIONS_DATA && window.DIVISIONS_DATA[divisionId];
        if (!data) return;

        const container = document.getElementById('screen-division-detail');
        if (!container) return;

        const warningHtml = data.warning
            ? `<div class="div-warning"><strong>Peringatan Hukum & Kepatuhan</strong>${data.warning}</div>`
            : '';

        const noticeHtml = data.notice
            ? `<div class="div-notice"><strong>Catatan Sistem</strong>${data.notice}</div>`
            : '';

        container.innerHTML = `
            <button class="back-btn" id="div-back-btn">← Kembali ke Divisi</button>

            <div class="div-hero">
                <div class="div-hero-icon" style="color: ${data.color}; border-color: ${data.color}55;">${data.icon}</div>
                <div class="div-hero-body">
                    <div class="div-hero-badge">Tahap 2 • UI Modul</div>
                    <div class="div-hero-title">${data.name}</div>
                    <div class="div-hero-sub">${data.subtitle}</div>
                </div>
            </div>

            ${warningHtml}
            ${noticeHtml}

            <div class="section-title">Ringkasan Modul</div>
            <div class="div-metrics">
                ${data.metrics.map(function (m) {
                    return `
                        <div class="div-metric-card">
                            <div class="div-metric-label">${m.label}</div>
                            <div class="div-metric-value">${m.value}</div>
                        </div>
                    `;
                }).join('')}
            </div>

            <div class="section-title">Fitur & Alat Modul</div>
            <div id="div-toast" class="div-toast"></div>
            <div class="div-modules-grid">
                ${data.modules.map(function (mod) {
                    return `
                        <button class="div-module-card" data-module-name="${mod.name}">
                            <div class="div-module-name">${mod.name}</div>
                            <div class="div-module-desc">${mod.desc}</div>
                            <div class="div-module-tag">Demo UI</div>
                        </button>
                    `;
                }).join('')}
            </div>

            <div class="section-title">Rencana Tugas Awal (Contoh)</div>
            <div class="div-task-list">
                ${data.tasks.map(function (task) {
                    return `
                        <div class="div-task-item">
                            <div class="div-task-box"></div>
                            <div>${task}</div>
                        </div>
                    `;
                }).join('')}
            </div>

            <button class="div-chat-cta" id="div-goto-chat">Tanya Divisi Ini di AI Assistant (Demo)</button>
        `;

        // Pindah layar
        document.querySelectorAll('.screen').forEach(function (s) {
            s.classList.remove('active');
        });
        container.classList.add('active');

        // Tandai tab "Divisi" di navigasi bawah
        document.querySelectorAll('.nav-item').forEach(function (n) {
            n.classList.toggle('active', n.dataset.screen === 'divisions');
        });

        const screens = document.getElementById('screens');
        if (screens) screens.scrollTop = 0;

        // Tombol kembali
        const backBtn = document.getElementById('div-back-btn');
        if (backBtn) {
            backBtn.addEventListener('click', function () {
                const divTab = document.querySelector('.nav-item[data-screen="divisions"]');
                if (divTab) divTab.click();
            });
        }

        // Klik kartu modul (demo)
        container.querySelectorAll('.div-module-card').forEach(function (card) {
            card.addEventListener('click', function () {
                const name = card.dataset.moduleName || 'Modul';
                showToast('Modul "' + name + '" adalah tampilan Tahap 2. Fungsinya diaktifkan pada Tahap 3 (Data Lokal) dan Tahap 4 (AI Chat).');
            });
        });

        // Tombol ke Chat
        const chatBtn = document.getElementById('div-goto-chat');
        if (chatBtn) {
            chatBtn.addEventListener('click', function () {
                const chatTab = document.querySelector('.nav-item[data-screen="chat"]');
                if (chatTab) chatTab.click();
            });
        }
    }

    // Intersep klik pada kartu divisi (Home maupun daftar Divisi)
    document.addEventListener('click', function (e) {
        const card = e.target.closest('[data-division]');
        if (!card) return;
        const id = card.dataset.division;
        if (window.DIVISIONS_DATA && window.DIVISIONS_DATA[id]) {
            e.preventDefault();
            e.stopPropagation();
            openDivisionDetail(id);
        }
    }, true);

    window.DivisionView = {
        open: openDivisionDetail
    };
})();
