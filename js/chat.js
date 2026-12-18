/* ============================================
   DO AI OS — AI Chat Manager (Tahap 4)
   UI interaktif, pilih divisi, riwayat lokal,
   percakapan baru, hapus dengan konfirmasi.
   ============================================ */

(function () {
    'use strict';

    const CHATS_KEY = 'do_ai_os_chats_v1';
    const ACTIVE_KEY = 'do_ai_os_chat_active_v1';

    const DIVISION_OPTIONS = [
        { id: 'ceo',       name: 'Umum / AI CEO Office' },
        { id: 'research',  name: 'AI Research & Intelligence' },
        { id: 'product',   name: 'AI Product Development' },
        { id: 'branding',  name: 'AI Branding & Creative' },
        { id: 'finance',   name: 'AI Finance' },
        { id: 'marketing', name: 'AI Marketing' },
        { id: 'sales',     name: 'AI Sales & Customer Relations' },
        { id: 'supply',    name: 'AI Supply Chain & Operations' },
        { id: 'legal',     name: 'AI Legal & Compliance' },
        { id: 'tech',      name: 'AI Technology & Automation' }
    ];

    let sending = false;

    function escapeHtml(str) {
        return String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function nowTime() {
        const d = new Date();
        return String(d.getHours()).padStart(2, '0') + ':' +
               String(d.getMinutes()).padStart(2, '0');
    }

    function loadChats() {
        try {
            const raw = window.localStorage.getItem(CHATS_KEY);
            const parsed = raw ? JSON.parse(raw) : [];
            return Array.isArray(parsed) ? parsed : [];
        } catch (e) {
            return [];
        }
    }

    function saveChats(list) {
        try {
            window.localStorage.setItem(CHATS_KEY, JSON.stringify(list || []));
        } catch (e) {
            // abaikan jika storage penuh/tidak tersedia
        }
    }

    function getActiveId() {
        try {
            return window.localStorage.getItem(ACTIVE_KEY) || '';
        } catch (e) {
            return '';
        }
    }

    function setActiveId(id) {
        try {
            window.localStorage.setItem(ACTIVE_KEY, id || '');
        } catch (e) {
            // abaikan
        }
    }

    function createChatObject(divisionId) {
        const div = DIVISION_OPTIONS.find(function (d) { return d.id === divisionId; }) || DIVISION_OPTIONS[0];
        return {
            id: 'cht_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
            title: 'Percakapan Baru — ' + div.name.replace('Umum / ', ''),
            divisionId: div.id,
            messages: [
                {
                    id: 'msg_' + Date.now() + '_w',
                    role: 'assistant',
                    text: 'Halo, saya asisten ' + div.name + ' di DO AI OS.\n\nStatus saat ini: Mode Demo (Backend AI belum dikonfigurasi). Anda tetap dapat mencoba mengirim pesan; sistem akan memberi tahu status koneksi secara jujur.',
                    time: nowTime()
                }
            ],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
    }

    function ensureChats() {
        let chats = loadChats();
        if (!chats.length) {
            const first = createChatObject('ceo');
            chats = [first];
            saveChats(chats);
            setActiveId(first.id);
        }
        let activeId = getActiveId();
        if (!activeId || !chats.some(function (c) { return c.id === activeId; })) {
            activeId = chats[0].id;
            setActiveId(activeId);
        }
        return { chats: chats, activeId: activeId };
    }

    function getActiveChat(chats, activeId) {
        return chats.find(function (c) { return c.id === activeId; }) || chats[0];
    }

    function logActivity(title, type) {
        if (window.DOStorage && typeof window.DOStorage.addActivity === 'function') {
            window.DOStorage.addActivity(title, type || 'info');
        }
    }

    function openDeleteConfirm(chatTitle, onConfirm) {
        let modal = document.getElementById('chat-del-modal');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'chat-del-modal';
            modal.className = 'modal';
            document.body.appendChild(modal);
        }
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <div class="modal-icon" style="color: var(--danger)">!</div>
                    <div class="modal-title">Hapus Percakapan?</div>
                    <button class="modal-close" id="cd-x">✕</button>
                </div>
                <div class="modal-body">
                    <p class="modal-desc">Percakapan "${escapeHtml(chatTitle)}" akan dihapus permanen dari riwayat lokal HP ini.</p>
                    <div class="modal-actions">
                        <button class="btn-secondary" id="cd-cancel">Batal</button>
                        <button class="btn-primary" id="cd-ok" style="background: linear-gradient(135deg,#e74c3c,#a93226); color:#fff;">Hapus</button>
                    </div>
                </div>
            </div>
        `;
        modal.classList.add('active');
        function close() { modal.classList.remove('active'); }
        document.getElementById('cd-x').onclick = close;
        document.getElementById('cd-cancel').onclick = close;
        document.getElementById('cd-ok').onclick = function () {
            close();
            if (typeof onConfirm === 'function') onConfirm();
        };
        modal.onclick = function (e) {
            if (e.target === modal) close();
        };
    }

    function openHistoryModal(chats, activeId, onSelect) {
        let modal = document.getElementById('chat-hist-modal');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'chat-hist-modal';
            modal.className = 'modal';
            document.body.appendChild(modal);
        }

        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <div class="modal-icon" style="color: var(--gold)">☰</div>
                    <div class="modal-title">Riwayat Percakapan</div>
                    <button class="modal-close" id="ch-x">✕</button>
                </div>
                <div class="modal-body">
                    <div class="chat-hist-list">
                        ${chats.map(function (c) {
                            const div = DIVISION_OPTIONS.find(function (d) { return d.id === c.divisionId; });
                            return `
                                <div class="chat-hist-item" style="${c.id === activeId ? 'border-color: var(--gold-dim);' : ''}">
                                    <div class="chat-hist-info" data-pick="${escapeHtml(c.id)}">
                                        <div class="chat-hist-title">${escapeHtml(c.title)}</div>
                                        <div class="chat-hist-sub">${escapeHtml(div ? div.name : c.divisionId)} • ${c.messages.length} pesan</div>
                                    </div>
                                    <button type="button" class="chat-hist-del" data-del="${escapeHtml(c.id)}">Hapus</button>
                                </div>
                            `;
                        }).join('')}
                    </div>
                </div>
            </div>
        `;
        modal.classList.add('active');

        document.getElementById('ch-x').onclick = function () { modal.classList.remove('active'); };
        modal.onclick = function (e) {
            if (e.target === modal) modal.classList.remove('active');
        };

        modal.querySelectorAll('[data-pick]').forEach(function (el) {
            el.addEventListener('click', function () {
                modal.classList.remove('active');
                onSelect(el.dataset.pick);
            });
        });

        modal.querySelectorAll('[data-del]').forEach(function (btn) {
            btn.addEventListener('click', function () {
                const id = btn.dataset.del;
                const target = chats.find(function (c) { return c.id === id; });
                modal.classList.remove('active');
                openDeleteConfirm(target ? target.title : 'Percakapan', function () {
                    const list = loadChats().filter(function (c) { return c.id !== id; });
                    if (!list.length) {
                        const fresh = createChatObject('ceo');
                        list.push(fresh);
                        setActiveId(fresh.id);
                    } else if (getActiveId() === id) {
                        setActiveId(list[0].id);
                    }
                    saveChats(list);
                    logActivity('Percakapan dihapus (lokal)', 'warning');
                    render();
                });
            });
        });
    }

    function render() {
        const container = document.getElementById('screen-chat');
        if (!container) return;

        const state = ensureChats();
        const chats = state.chats;
        const activeId = state.activeId;
        const chat = getActiveChat(chats, activeId);

        if (!chat) return;

        const division = DIVISION_OPTIONS.find(function (d) { return d.id === chat.divisionId; }) || DIVISION_OPTIONS[0];
        const ready = !!(window.DOAIClient && window.DOAIClient.isReady && window.DOAIClient.isReady());

        container.innerHTML = `
            <div class="chat-top">
                <div class="chat-top-row">
                    <div>
                        <div class="page-title" style="font-size:20px;">AI Assistant</div>
                        <div class="page-sub">Tahap 4 — Antarmuka Chat &amp; Arsitektur API</div>
                    </div>
                    <span class="chat-status-pill ${ready ? 'connected' : ''}">
                        <span class="dot"></span>${ready ? 'Tersambung' : 'Demo'}
                    </span>
                </div>

                <div class="chat-division-row">
                    <select id="chat-division-select" class="chat-select">
                        ${DIVISION_OPTIONS.map(function (d) {
                            return `<option value="${d.id}" ${d.id === chat.divisionId ? 'selected' : ''}>${escapeHtml(d.name)}</option>`;
                        }).join('')}
                    </select>
                    <button type="button" id="chat-new-btn" class="chat-new-btn">+ Baru</button>
                    <button type="button" id="chat-history-btn" class="chat-history-btn">Riwayat</button>
                </div>

                <div class="chat-banner">
                    <strong>Status Koneksi:</strong>
                    ${ready
                        ? 'Backend AI sudah dikonfigurasi di perangkat ini.'
                        : 'Backend AI belum dikonfigurasi. Pesan akan dibalas dengan informasi mode demo (bukan AI sungguhan). API key tidak disimpan di aplikasi depan.'}
                </div>
            </div>

            <div class="chat-body" id="chat-body">
                ${chat.messages.map(function (m) {
                    if (m.role === 'system') {
                        return `<div class="chat-bubble-system">${escapeHtml(m.text)}</div>`;
                    }
                    if (m.role === 'user') {
                        return `
                            <div class="chat-msg-row user">
                                <div>
                                    <div class="chat-bubble-user">${escapeHtml(m.text)}</div>
                                    <div class="chat-msg-meta" style="text-align:right;">Anda • ${escapeHtml(m.time || '')}</div>
                                </div>
                            </div>
                        `;
                    }
                    return `
                        <div class="chat-msg-row">
                            <div class="chat-avatar">DO</div>
                            <div>
                                <div class="chat-bubble-assistant">${escapeHtml(m.text)}</div>
                                <div class="chat-msg-meta">${escapeHtml(division.name)} • ${escapeHtml(m.time || '')}</div>
                            </div>
                        </div>
                    `;
                }).join('')}
                ${sending ? `
                    <div class="chat-msg-row">
                        <div class="chat-avatar">DO</div>
                        <div class="chat-bubble-assistant">Mengetik...</div>
                    </div>
                ` : ''}
            </div>

            <div class="chat-bottom">
                <div class="chat-input-row">
                    <input type="text" id="chat-input-active" class="chat-input-active"
                           placeholder="Tulis pesan untuk ${escapeHtml(division.name)}..." maxlength="2000"
                           ${sending ? 'disabled' : ''}>
                    <button type="button" id="chat-send-active" class="chat-send-active"
                            ${sending ? 'disabled' : ''}>➤</button>
                </div>
            </div>
        `;

        const body = document.getElementById('chat-body');
        if (body) body.scrollTop = body.scrollHeight;

        const selectEl = document.getElementById('chat-division-select');
        if (selectEl) {
            selectEl.addEventListener('change', function () {
                const list = loadChats();
                const cur = list.find(function (c) { return c.id === activeId; });
                if (!cur) return;
                cur.divisionId = selectEl.value;
                const div = DIVISION_OPTIONS.find(function (d) { return d.id === cur.divisionId; });
                if (cur.messages.length <= 1) {
                    cur.title = 'Percakapan Baru — ' + (div ? div.name.replace('Umum / ', '') : 'AI');
                }
                cur.updatedAt = new Date().toISOString();
                saveChats(list);
                render();
            });
        }

        const newBtn = document.getElementById('chat-new-btn');
        if (newBtn) {
            newBtn.addEventListener('click', function () {
                const list = loadChats();
                const fresh = createChatObject(chat.divisionId);
                list.unshift(fresh);
                saveChats(list.slice(0, 25));
                setActiveId(fresh.id);
                logActivity('Percakapan baru dibuat (lokal)', 'info');
                render();
            });
        }

        const histBtn = document.getElementById('chat-history-btn');
        if (histBtn) {
            histBtn.addEventListener('click', function () {
                openHistoryModal(loadChats(), activeId, function (pickedId) {
                    setActiveId(pickedId);
                    render();
                });
            });
        }

        const input = document.getElementById('chat-input-active');
        const sendBtn = document.getElementById('chat-send-active');

        function doSend() {
            if (sending || !input) return;
            const text = input.value.trim();
            if (!text) return;

            sending = true;
            const list = loadChats();
            const cur = list.find(function (c) { return c.id === activeId; });
            if (!cur) { sending = false; return; }

            cur.messages.push({
                id: 'msg_' + Date.now() + '_u',
                role: 'user',
                text: text,
                time: nowTime()
            });
            if (cur.title.indexOf('Percakapan Baru') === 0) {
                cur.title = text.slice(0, 42) + (text.length > 42 ? '...' : '');
            }
            cur.updatedAt = new Date().toISOString();
            saveChats(list);
            render();

            const div = DIVISION_OPTIONS.find(function (d) { return d.id === cur.divisionId; }) || DIVISION_OPTIONS[0];
            const historyForApi = cur.messages.slice(0, -1);

            window.DOAIClient.sendMessage({
                divisionId: div.id,
                divisionName: div.name,
                message: text,
                history: historyForApi
            }).then(function (res) {
                sending = false;
                const latest = loadChats();
                const target = latest.find(function (c) { return c.id === activeId; });
                if (!target) { render(); return; }

                if (!res.ok && res.code === 'BACKEND_NOT_CONFIGURED') {
                    target.messages.push({
                        id: 'msg_' + Date.now() + '_s',
                        role: 'system',
                        text: res.error + ' — ' + (window.DOAIClient.getStatusText ? window.DOAIClient.getStatusText() : 'Demo'),
                        time: nowTime()
                    });
                }

                target.messages.push({
                    id: 'msg_' + Date.now() + '_a',
                    role: 'assistant',
                    text: res.reply || 'Tidak ada balasan.',
                    time: nowTime()
                });
                target.updatedAt = new Date().toISOString();
                saveChats(latest);
                logActivity('Pesan dikirim ke ' + div.name + (res.ok ? ' (AI)' : ' (Demo)'), res.ok ? 'success' : 'warning');
                render();
            });
        }

        if (sendBtn) sendBtn.addEventListener('click', doSend);
        if (input) {
            input.addEventListener('keydown', function (e) {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    doSend();
                }
            });
            if (!sending) {
                setTimeout(function () { input.focus(); }, 80);
            }
        }
    }

    window.DOChat = {
        render: render
    };
})();
