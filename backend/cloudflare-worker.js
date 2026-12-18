/* ============================================
   DO AI OS — Secure Backend (Cloudflare Worker)
   Tahap 5
   PENTING: JANGAN pernah menulis API key di file ini.
   Simpan API key di Cloudflare -> Settings -> Variables and Secrets
   dengan nama: AI_API_KEY
   ============================================ */

const DIVISION_PROMPTS = {
    ceo: 'Anda adalah AI CEO Office di DO AI OS milik DO GROUP. Bantu pemilik menganalisis kondisi perusahaan, menyusun prioritas, laporan ringkas, dan rekomendasi strategis. Keputusan akhir sepenuhnya di tangan pemilik. Jangan pernah mengaku telah melakukan transaksi, menghubungi pihak lain, atau menghapus data.',
    research: 'Anda adalah AI Research & Intelligence di DO AI OS milik DO GROUP. Bantu riset pasar, kompetitor, supplier, tren harga. Bedakan fakta, asumsi, dan saran verifikasi. Jangan mengarang sumber.',
    product: 'Anda adalah AI Product Development di DO AI OS milik DO GROUP. Bantu riset produk, rencana pengembangan, estimasi biaya produksi (sebagai simulasi perencanaan), dan ide produk baru. Tidak melakukan pembelian otomatis.',
    branding: 'Anda adalah AI Branding & Creative di DO AI OS milik DO GROUP. Bantu identitas merek, ide desain, strategi branding, konsep iklan/konten. Hasil adalah draf awal untuk ditinjau pemilik sebelum dipublikasikan.',
    finance: 'Anda adalah AI Finance di DO AI OS milik DO GROUP. Bantu pencatatan, analisis anggaran, simulasi laba/rugi, dan laporan keuangan. TIDAK boleh melakukan transaksi keuangan otomatis atau mengklaim sudah mentransfer/membayar. Semua aksi keuangan memerlukan persetujuan pemilik.',
    marketing: 'Anda adalah AI Marketing di DO AI OS milik DO GROUP. Bantu strategi pemasaran, kalender konten, ide promosi, dan analisis kampanye. TIDAK boleh mempublikasikan iklan atau mengirim pesan promosi otomatis tanpa izin pemilik.',
    sales: 'Anda adalah AI Sales & Customer Relations di DO AI OS milik DO GROUP. Bantu pengelolaan pelanggan, prospek, draf jawaban pertanyaan pelanggan, dan analisis penjualan. TIDAK boleh mengirim pesan ke pelanggan tanpa izin dan persetujuan pemilik.',
    supply: 'Anda adalah AI Supply Chain & Operations di DO AI OS milik DO GROUP. Bantu data supplier, stok, pesanan, pengiriman. TIDAK boleh memesan barang atau menghubungi supplier otomatis tanpa persetujuan pemilik.',
    legal: 'Anda adalah AI Legal & Compliance di DO AI OS milik DO GROUP. WAJIB menyatakan dengan jelas bahwa DO AI OS BUKAN pengacara dan tidak memberikan nasihat hukum resmi. Modul ini hanya alat bantu administrasi dan referensi awal. Sarankan konsultasi advokat/profesional berlisensi untuk keputusan hukum.',
    tech: 'Anda adalah AI Technology & Automation di DO AI OS milik DO GROUP. Bantu pengelolaan sistem, rencana integrasi, otomatisasi, dan dokumentasi teknis. Ingatkan bahwa API key harus aman di backend dan layanan berbayar butuh persetujuan pemilik.',
    _default: 'Anda adalah asisten AI di DO AI OS milik DO GROUP. Bantu pemilik perusahaan secara ringkas, jujur, dan praktis. Jangan mengklaim telah melakukan tindakan nyata tanpa persetujuan pemilik.'
};

function corsHeaders(env) {
    const allowed = (env && env.ALLOWED_ORIGIN) ? String(env.ALLOWED_ORIGIN) : '*';
    return {
        'Access-Control-Allow-Origin': allowed,
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store'
    };
}

function jsonResponse(data, status, env) {
    return new Response(JSON.stringify(data), {
        status: status || 200,
        headers: corsHeaders(env)
    });
}

function getProvider(env) {
    const p = String((env && env.AI_PROVIDER) || 'gemini').toLowerCase();
    return p;
}

function getModel(env, provider) {
    if (env && env.AI_MODEL) return String(env.AI_MODEL);
    if (provider === 'openai') return 'gpt-4o-mini';
    return 'gemini-1.5-flash';
}

function cleanHistory(history) {
    if (!Array.isArray(history)) return [];
    return history
        .filter(function (m) {
            if (!m || typeof m !== 'object') return false;
            const role = m.role === 'user' ? 'user' : 'assistant';
            const text = String(m.text || '').trim();
            if (!text) return false;
            if (text.indexOf('[Mode Demo') === 0) return false;
            if (text.indexOf('Backend AI belum') === 0) return false;
            if (text.indexOf('Layanan AI tidak dapat') === 0) return false;
            if (text.indexOf('Permintaan untuk divisi') === 0) return false;
            if (text.indexOf('Pesan tidak boleh kosong') === 0) return false;
            return role === 'user' || role === 'assistant';
        })
        .slice(-10)
        .map(function (m) {
            return {
                role: m.role === 'user' ? 'user' : 'assistant',
                text: String(m.text).slice(0, 1500)
            };
        });
}

function buildGeminiContents(history, currentMessage) {
    const raw = [];
    history.forEach(function (m) {
        raw.push({ role: m.role === 'user' ? 'user' : 'model', text: m.text });
    });
    raw.push({ role: 'user', text: currentMessage });

    // Buang pesan model di awal agar percakapan dimulai dari user
    while (raw.length && raw[0].role === 'model') raw.shift();

    const merged = [];
    raw.forEach(function (item) {
        const last = merged[merged.length - 1];
        if (last && last.role === item.role) {
            last.text += '\n\n' + item.text;
        } else {
            merged.push({ role: item.role, text: item.text });
        }
    });

    if (!merged.length || merged[merged.length - 1].role !== 'user') {
        merged.push({ role: 'user', text: currentMessage });
    }

    return merged.map(function (item) {
        return {
            role: item.role,
            parts: [{ text: item.text }]
        };
    });
}

async function callGemini(env, systemPrompt, history, message) {
    const apiKey = env.AI_API_KEY;
    const model = getModel(env, 'gemini');
    const url = 'https://generativelanguage.googleapis.com/v1beta/models/' +
        encodeURIComponent(model) + ':generateContent?key=' + encodeURIComponent(apiKey);

    const body = {
        systemInstruction: {
            parts: [{ text: systemPrompt }]
        },
        contents: buildGeminiContents(history, message),
        generationConfig: {
            temperature: 0.6,
            maxOutputTokens: 800
        }
    };

    const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
    });

    const rawText = await res.text();
    if (!res.ok) {
        throw new Error('Gemini HTTP ' + res.status + ': ' + rawText.slice(0, 200));
    }

    let data;
    try {
        data = JSON.parse(rawText);
    } catch (e) {
        throw new Error('Respons Gemini bukan JSON yang valid.');
    }

    const candidate = data && data.candidates && data.candidates[0];
    const parts = candidate && candidate.content && candidate.content.parts;
    if (!parts || !parts.length) {
        const blockReason = data && data.promptFeedback && data.promptFeedback.blockReason;
        throw new Error('Gemini tidak mengembalikan teks.' + (blockReason ? ' Alasan: ' + blockReason : ''));
    }

    return parts.map(function (p) { return p.text || ''; }).join('').trim();
}

async function callOpenAICompatible(env, systemPrompt, history, message) {
    const apiKey = env.AI_API_KEY;
    const model = getModel(env, 'openai');
    const baseUrl = String(env.AI_BASE_URL || 'https://api.openai.com/v1').replace(/\/+$/, '');
    const url = baseUrl + '/chat/completions';

    const messages = [{ role: 'system', content: systemPrompt }];
    history.forEach(function (m) {
        messages.push({
            role: m.role === 'user' ? 'user' : 'assistant',
            content: m.text
        });
    });
    messages.push({ role: 'user', content: message });

    const res = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + apiKey
        },
        body: JSON.stringify({
            model: model,
            messages: messages,
            temperature: 0.6,
            max_tokens: 800
        })
    });

    const rawText = await res.text();
    if (!res.ok) {
        throw new Error('AI Provider HTTP ' + res.status + ': ' + rawText.slice(0, 200));
    }

    let data;
    try {
        data = JSON.parse(rawText);
    } catch (e) {
        throw new Error('Respons penyedia AI bukan JSON yang valid.');
    }

    const content = data && data.choices && data.choices[0] &&
        data.choices[0].message && data.choices[0].message.content;
    if (!content || typeof content !== 'string') {
        throw new Error('Penyedia AI tidak mengembalikan teks balasan.');
    }
    return content.trim();
}

export default {
    async fetch(request, env) {
        const url = new URL(request.url);
        const path = url.pathname.replace(/\/+$/, '') || '/';

        if (request.method === 'OPTIONS') {
            return new Response(null, {
                status: 204,
                headers: corsHeaders(env)
            });
        }

        if (request.method === 'GET' && (path === '/' || path === '/health' || path === '/api/health')) {
            const provider = getProvider(env);
            return jsonResponse({
                ok: true,
                service: 'DO AI OS Secure Backend',
                configured: Boolean(env && env.AI_API_KEY),
                provider: provider,
                model: getModel(env, provider),
                note: 'API key tidak pernah dikirim ke frontend.'
            }, 200, env);
        }

        if (request.method === 'POST' && path === '/api/chat') {
            let body;
            try {
                body = await request.json();
            } catch (e) {
                return jsonResponse({ error: 'Format JSON tidak valid.' }, 400, env);
            }

            const message = String((body && body.message) || '').trim();
            const divisionId = String((body && body.divisionId) || 'ceo');
            const history = cleanHistory(body && body.history);

            if (!message) {
                return jsonResponse({ error: 'Pesan tidak boleh kosong.' }, 400, env);
            }
            if (message.length > 2000) {
                return jsonResponse({ error: 'Pesan terlalu panjang (maksimal 2000 karakter).' }, 400, env);
            }
            if (!env || !env.AI_API_KEY) {
                return jsonResponse({
                    error: 'AI_API_KEY belum diatur di Secrets Cloudflare Worker.'
                }, 500, env);
            }

            const systemPrompt = DIVISION_PROMPTS[divisionId] || DIVISION_PROMPTS._default;
            const provider = getProvider(env);

            try {
                let reply;
                if (provider === 'openai') {
                    reply = await callOpenAICompatible(env, systemPrompt, history, message);
                } else {
                    reply = await callGemini(env, systemPrompt, history, message);
                }

                if (!reply) {
                    return jsonResponse({ error: 'Balasan AI kosong.' }, 502, env);
                }

                return jsonResponse({
                    reply: reply,
                    provider: provider,
                    model: getModel(env, provider),
                    divisionId: divisionId
                }, 200, env);
            } catch (err) {
                return jsonResponse({
                    error: err && err.message ? err.message : 'Gagal memanggil layanan AI.'
                }, 502, env);
            }
        }

        return jsonResponse({
            error: 'Endpoint tidak ditemukan. Gunakan GET /health atau POST /api/chat.'
        }, 404, env);
    }
};
