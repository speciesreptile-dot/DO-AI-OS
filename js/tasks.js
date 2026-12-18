/* ============================================
   DO AI OS — Task Manager (Tahap 3)
   ============================================ */

(function () {
    'use strict';

    let currentFilter = 'all';

    function escapeHtml(str) {
        return String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function showMsg(text) {
        const el = document.getElementById('task-msg');
        if (!el) return;
        el.textContent = text;
        el.classList.add('show');
        clearTimeout(window.__taskMsgTimer);
        window.__taskMsgTimer = setTimeout(function () {
            el.classList.remove('show');
        }, 3000);
    }

    function formatDate(iso) {
        if (!iso) return '';
        const d = new Date(iso);
        if (isNaN(d.getTime())) return '';
        const dd = String(d.getDate()).padStart(2, '0');
        const mm = String(d.getMonth() + 1).padStart(2, '0');
        const hh = String(d.getHours()).padStart(2, '0');
        const mi = String(d.getMinutes()).padStart(2, '0');
        return dd + '/' + mm + ' ' + hh + ':' + mi;
    }

    function openConfirmModal(title, desc, onConfirm) {
        let modal = document.getElementById('task-confirm-modal');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'task-confirm-modal';
            modal.className = 'modal';
            document.body.appendChild(modal);
        }
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <div class="modal-icon" style="color: var(--danger)">!</div>
                    <div class="modal-title">${escapeHtml(title)}</div>
                    <button class="modal-close" id="tc-cancel-x">✕</button>
                </div>
                <div class="modal-body">
                    <p class="modal-desc">${escapeHtml(desc)}</p>
                    <div class="modal-actions">
                        <button class="btn-secondary" id="tc-cancel">Batal</button>
                        <button class="btn-primary" id="tc-ok" style="background: linear-gradient(135deg,#e74c3c,#a93226); color:#fff;">Hapus</button>
                    </div>
                </div>
            </div>
        `;
        modal.classList.add('active');

        function close() {
            modal.classList.remove('active');
        }
        document.getElementById('tc-cancel-x').onclick = close;
        document.getElementById('tc-cancel').onclick = close;
        document.getElementById('tc-ok').onclick = function () {
            close();
            if (typeof onConfirm === 'function') onConfirm();
        };
        modal.onclick = function (e) {
            if (e.target === modal) close();
        };
    }

    function render() {
        const container = document.getElementById('screen-tasks');
        if (!container) return;

        const tasks = window.DOStorage ? window.DOStorage.getTasks() : [];
        const total = tasks.length;
        const done = tasks.filter(function (t) { return t.done; }).length;
        const active = total - done;

        const filtered = tasks.filter(function (t) {
            if (currentFilter === 'active') return !t.done;
            if (currentFilter === 'done') return t.done;
            return true;
        });

        const available = window.DOStorage && window.DOStorage.isAvailable();

        container.innerHTML = `
            <div class="task-hero">
                <div class="task-hero-badge">Tahap 3 • Penyimpanan Lokal</div>
                <div class="task-hero-title">Task Manager</div>
                <div class="task-hero-sub">Data tugas disimpan di perangkat HP ini. Tetap ada meskipun aplikasi atau browser ditutup.</div>
            </div>

            <div class="task-stats">
                <div class="task-stat-card">
                    <div class="task-stat-label">Total</div>
                    <div class="task-stat-value">${total}</div>
                </div>
                <div class="task-stat-card">
                    <div class="task-stat-label">Aktif</div>
                    <div class="task-stat-value task-stat-active">${active}</div>
                </div>
                <div class="task-stat-card">
                    <div class="task-stat-label">Selesai</div>
                    <div class="task-stat-value task-stat-done">${done}</div>
                </div>
            </div>

            <div class="task-form">
                <input type="text" id="task-input" class="task-input" placeholder="Tulis tugas baru..." maxlength="140">
                <button type="button" id="task-add-btn" class="task-add-btn">+ Tambah</button>
            </div>

            <div class="task-toolbar">
                <div class="task-filters">
                    <button type="button" class="task-filter-btn ${currentFilter === 'all' ? 'active' : ''}" data-filter="all">Semua</button>
                    <button type="button" class="task-filter-btn ${currentFilter === 'active' ? 'active' : ''}" data-filter="active">Aktif</button>
                    <button type="button" class="task-filter-btn ${currentFilter === 'done' ? 'active' : ''}" data-filter="done">Selesai</button>
                </div>
                <button type="button" id="task-sample-btn" class="task-sample-btn">+ Contoh</button>
            </div>

            <div id="task-msg" class="task-msg"></div>

            <div class="task-list">
                ${filtered.length === 0
                    ? `<div class="task-empty">
                            ${total === 0
                                ? 'Belum ada tugas tersimpan.<br>Tambahkan tugas di atas atau ketuk "+ Contoh".'
                                : 'Tidak ada tugas untuk filter ini.'}
                       </div>`
                    : filtered.map(function (t) {
                        return `
                            <div class="task-item ${t.done ? 'done' : ''}">
                                <button type="button" class="task-check-btn" data-toggle="${escapeHtml(t.id)}" aria-label="Tandai tugas">
                                    ${t.done ? '✓' : ''}
                                </button>
                                <div class="task-body">
                                    <div class="task-title">${escapeHtml(t.title)}</div>
                                    <div class="task-meta">
                                        ${t.done ? 'Selesai' : 'Aktif'} • ${formatDate(t.createdAt)}
                                    </div>
                                </div>
                                <button type="button" class="task-delete-btn" data-delete="${escapeHtml(t.id)}">Hapus</button>
                            </div>
                        `;
                    }).join('')}
            </div>

            <div class="div-notice">
                <strong>Penyimpanan Perangkat</strong>
                ${available
                    ? 'Penyimpanan lokal (localStorage) aktif. Data tersimpan hanya di browser/HP ini dan tidak dikirim ke server mana pun.'
                    : 'Penyimpanan lokal tidak tersedia di mode ini. Data hanya bertahan sementara selama halaman terbuka.'}
            </div>
        `;

        const input = document.getElementById('task-input');
        const addBtn = document.getElementById('task-add-btn');
        const msgEl = document.getElementById('task-msg');

        function handleAdd() {
            const val = input ? input.value : '';
            const res = window.DOStorage.addTask(val);
            if (!res.ok) {
                if (msgEl) {
                    msgEl.textContent = res.error;
                    msgEl.classList.add('show');
                }
                return;
            }
            currentFilter = 'all';
            render();
            showMsg('Tugas ditambahkan & disimpan di perangkat.');
        }

        if (addBtn) addBtn.addEventListener('click', handleAdd);
        if (input) {
            input.addEventListener('keydown', function (e) {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAdd();
                }
            });
        }

        container.querySelectorAll('.task-filter-btn').forEach(function (btn) {
            btn.addEventListener('click', function () {
                currentFilter = btn.dataset.filter || 'all';
                render();
            });
        });

        const sampleBtn = document.getElementById('task-sample-btn');
        if (sampleBtn) {
            sampleBtn.addEventListener('click', function () {
                const added = window.DOStorage.addSampleTasks();
                render();
                showMsg(added > 0
                    ? 'Menambahkan ' + added + ' tugas contoh (tersimpan lokal).'
                    : 'Tugas contoh sudah ada di daftar.');
            });
        }

        container.querySelectorAll('[data-toggle]').forEach(function (btn) {
            btn.addEventListener('click', function () {
                const id = btn.dataset.toggle;
                window.DOStorage.toggleTask(id);
                render();
                showMsg('Status tugas diperbarui & disimpan.');
            });
        });

        container.querySelectorAll('[data-delete]').forEach(function (btn) {
            btn.addEventListener('click', function () {
                const id = btn.dataset.delete;
                const tasksNow = window.DOStorage.getTasks();
                const item = tasksNow.find(function (t) { return t.id === id; });
                const title = item ? item.title : 'tugas ini';
                openConfirmModal(
                    'Hapus Tugas?',
                    'Tugas "' + title + '" akan dihapus dari penyimpanan lokal. Tindakan ini tidak dapat dibatalkan.',
                    function () {
                        window.DOStorage.deleteTask(id);
                        render();
                        showMsg('Tugas dihapus.');
                    }
                );
            });
        });
    }

    window.TaskManager = {
        render: render
    };
})();
