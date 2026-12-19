const SYS = {
  ceo: "Anda AI CEO Office DO GROUP. Bantu analisis, prioritas, laporan, rekomendasi. Keputusan akhir milik pemilik.",
  finance: "Anda AI Finance DO GROUP. Bantu catatan, anggaran, simulasi. TIDAK transaksi otomatis tanpa persetujuan pemilik.",
  legal: "Anda AI Legal DO GROUP. WAJIB nyatakan DO AI OS BUKAN pengacara dan bukan nasihat hukum resmi. Sarankan konsultasi advokat berlisensi.",
  marketing: "Anda AI Marketing DO GROUP. Bantu strategi, konten, promosi. Tidak publikasi otomatis tanpa izin.",
  sales: "Anda AI Sales DO GROUP. Bantu pelanggan, prospek, penjualan. Tidak kirim pesan tanpa izin pemilik."
};

export default {
  async fetch(req, env) {
    const h = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Content-Type": "application/json"
    };
    const j = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: h });
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: h });
    if (req.method === "GET") return j({ ok: true, service: "DO AI OS Secure Backend", configured: !!env.AI_API_KEY, provider: "gemini" });
    if (req.method === "POST") {
      try {
        const b = await req.json();
        const msg = String(b.message || "").trim();
        if (!msg) return j({ error: "Pesan kosong." }, 400);
        if (!env.AI_API_KEY) return j({ error: "AI_API_KEY belum diatur." }, 500);
        const sys = SYS[b.divisionId] || "Anda asisten AI DO AI OS milik DO GROUP. Bantu pemilik secara jujur, ringkas, praktis. Jangan klaim melakukan tindakan nyata tanpa persetujuan pemilik.";
        const models = ["gemini-flash-lite-latest", "gemini-2.5-flash-lite", "gemini-flash-latest", "gemini-2.0-flash-lite"];
        let err = "Gagal menghubungi AI.";
        for (const m of models) {
          const u = `https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent?key=${env.AI_API_KEY}`;
          const body = {
            systemInstruction: { parts: [{ text: sys }] },
            contents: [{ role: "user", parts: [{ text: msg.slice(0, 1500) }] }],
            generationConfig: { temperature: 0.7, maxOutputTokens: 600, thinkingConfig: { thinkingBudget: 0 } }
          };
          let r = await fetch(u, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
          let d = await r.json();
          if (r.status === 400) {
            delete body.generationConfig.thinkingConfig;
            r = await fetch(u, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
            d = await r.json();
          }
          if (r.ok) {
            const text = d.candidates?.[0]?.content?.parts?.map(p => p.text || "").join("").trim();
            if (text) return j({ reply: text, model: m });
          }
          err = `HTTP ${r.status} (${m}): ${d.error?.message || "Gagal"}`;
        }
        return j({ error: err }, 502);
      } catch (e) {
        return j({ error: e.message || "Error backend." }, 500);
      }
    }
    return j({ error: "Endpoint tidak ada." }, 404);
  }
};
