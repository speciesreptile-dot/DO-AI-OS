/* ============================================
   DO AI OS — Penyimpanan Lokal (Tahap 3)
   Menggunakan localStorage (data tetap di perangkat)
   ============================================ */

(function () {
    'use strict';

    const KEYS = {
        TASKS: 'do_ai_os_tasks_v1',
        ACTIVITY: 'do_ai_os_activity_v1'
    };

    let memoryFallback = {
        tasks: [],
        activity: null
    };

    function storageAvailable() {
        try {
            const testKey = '__do_ai_os_test__';
            window.localStorage.setItem(testKey, '1');
            window.localStorage.removeItem(testKey);
            return true;
        } catch (e) {
            return false;
        }
    }

    function readRaw(key) {
        if (storageAvailable()) {
            try {
                return window.localStorage.getItem(key);
            } catch (e) {
                return null;
            }
        }
        return null;
    }

    function writeRaw(key, value) {
        if (storageAvailable()) {
            try {
                window.localStorage.setItem(key, value);
                return true;
            } catch (e) {
                return false;
            }
        }
        return false;
    }

    function defaultActivity() {
        const now = 'Baru saja';
        return [
            { title: 'Penyimpanan lokal aktif', time: now, type: 'success' },
            { title: 'Mode Demo — AI belum terhubung', time: now, type: 'warning' },
            { title: 'Sistem DO AI OS diinisialisasi', time: now, type: 'info' }
        ];
    }

    function getTasks() {
        const raw = readRaw(KEYS.TASKS);
        if (!raw) {
            if (!storageAvailable()) return memoryFallback.tasks.slice();
            return [];
        }
        try {
            const parsed = JSON.parse(raw);
            return Array.isArray(parsed) ? parsed : [];
        } catch (e) {
            return [];
        }
    }

    function saveTasks(tasks) {
        const list = Array.isArray(tasks) ? tasks : [];
        if (!storageAvailable()) {
            memoryFallback.tasks = list.slice();
            return false;
        }
        return writeRaw(KEYS.TASKS, JSON.stringify(list));
    }

    function getActivity() {
        const raw = readRaw(KEYS.ACTIVITY);
        if (!raw) {
            const def = defaultActivity();
            saveActivity(def);
            return def;
        }
        try {
            const parsed = JSON.parse(raw);
            return Array.isArray(parsed) && parsed.length ? parsed : defaultActivity();
        } catch (e) {
            return defaultActivity();
        }
    }

    function saveActivity(list) {
        const arr = Array.isArray(list) ? list : [];
        if (!storageAvailable()) {
            memoryFallback.activity = arr.slice();
            return false;
        }
        return writeRaw(KEYS.ACTIVITY, JSON.stringify(arr));
    }

    function addActivity(title, type) {
        const list = getActivity();
        const now = new Date();
        const timeStr =
            String(now.getHours()).padStart(2, '0') + ':' +
            String(now.getMinutes()).padStart(2, '0');
        list.unshift({
            title: title,
            time: 'Hari ini, ' + timeStr,
            type: type || 'info'
        });
        saveActivity(list.slice(0, 30));
    }

    function addTask(title) {
        const clean = String(title || '').trim();
        if (!clean) {
            return { ok: false, error: 'Judul tugas tidak boleh kosong.' };
        }
        const tasks = getTasks();
        const task = {
            id: 'tsk_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
            title: clean.slice(0, 140),
            done: false,
            createdAt: new Date().toISOString()
        };
        tasks.unshift(task);
        saveTasks(tasks);
        addActivity('Tugas ditambahkan: ' + task.title, 'info');
        return { ok: true, task: task };
    }

    function toggleTask(id) {
        const tasks = getTasks();
        const item = tasks.find(function (t) { return t.id === id; });
        if (!item) return { ok: false };
        item.done = !item.done;
        saveTasks(tasks);
        addActivity(
            (item.done ? 'Tugas selesai: ' : 'Tugas dibuka kembali: ') + item.title,
            item.done ? 'success' : 'info'
        );
        return { ok: true, task: item };
    }

    function deleteTask(id) {
        const tasks = getTasks();
        const item = tasks.find(function (t) { return t.id === id; });
        if (!item) return { ok: false };
        const next = tasks.filter(function (t) { return t.id !== id; });
        saveTasks(next);
        addActivity('Tugas dihapus: ' + item.title, 'warning');
        return { ok: true, task: item };
    }

    function addSampleTasks() {
        const tasks = getTasks();
        const samples = [
            'Tinjau ringkasan pemasukan & pengeluaran minggu ini',
            'Susun 3 prioritas utama perusahaan',
            'Periksa stok barang dan daftar supplier'
        ];
        let added = 0;
        samples.forEach(function (title) {
            const exists = tasks.some(function (t) { return t.title === title; });
            if (!exists) {
                tasks.push({
                    id: 'tsk_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
                    title: title,
                    done: false,
                    createdAt: new Date().toISOString()
                });
                added++;
            }
        });
        saveTasks(tasks);
        if (added > 0) {
            addActivity('Menambahkan ' + added + ' tugas contoh', 'info');
        }
        return added;
    }

    function clearAllLocalData() {
        saveTasks([]);
        saveActivity(defaultActivity());
        return true;
    }

    function getActiveTaskCount() {
        return getTasks().filter(function (t) { return !t.done; }).length;
    }

    window.DOStorage = {
        isAvailable: storageAvailable,
        getTasks: getTasks,
        saveTasks: saveTasks,
        addTask: addTask,
        toggleTask: toggleTask,
        deleteTask: deleteTask,
        addSampleTasks: addSampleTasks,
        clearAllLocalData: clearAllLocalData,
        getActiveTaskCount: getActiveTaskCount,
        getActivity: getActivity,
        addActivity: addActivity
    };
})();
