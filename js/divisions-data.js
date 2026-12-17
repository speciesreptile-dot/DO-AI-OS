/* ============================================
   DO AI OS — Data Lengkap 10 Divisi AI (Tahap 2)
   ============================================ */

window.DIVISIONS_DATA = {
    ceo: {
        id: 'ceo',
        name: 'AI CEO Office',
        icon: '♛',
        color: '#d4af37',
        subtitle: 'Pusat kendali perusahaan, laporan, prioritas, dan rekomendasi strategis.',
        metrics: [
            { label: 'Prioritas Aktif', value: '0' },
            { label: 'Laporan Bulanan', value: '0' }
        ],
        modules: [
            { name: 'Laporan Eksekutif', desc: 'Ringkasan performa perusahaan' },
            { name: 'Atur Prioritas', desc: 'Urutan tugas penting harian' },
            { name: 'Analisis Perkembangan', desc: 'Pantau progres antar divisi' },
            { name: 'Rekomendasi', desc: 'Saran keputusan berbasis data' }
        ],
        tasks: [
            'Tinjau ringkasan pemasukan & pengeluaran',
            'Tetapkan 3 prioritas utama minggu ini',
            'Evaluasi laporan divisi Marketing & Sales'
        ],
        notice: 'AI CEO Office membantu analisis dan rekomendasi. Keputusan akhir tetap sepenuhnya di tangan pemilik perusahaan.'
    },

    research: {
        id: 'research',
        name: 'AI Research & Intelligence',
        icon: '◎',
        color: '#4a9eff',
        subtitle: 'Riset pasar, kompetitor, supplier, tren harga, dan penyimpanan sumber.',
        metrics: [
            { label: 'Sumber Riset', value: '0' },
            { label: 'Laporan', value: '0' }
        ],
        modules: [
            { name: 'Riset Pasar', desc: 'Analisis kebutuhan & peluang' },
            { name: 'Riset Kompetitor', desc: 'Profil & keunggulan pesaing' },
            { name: 'Riset Supplier', desc: 'Evaluasi calon pemasok' },
            { name: 'Analisis Harga & Tren', desc: 'Pantau pergerakan harga' },
            { name: 'Arsip Sumber', desc: 'Simpan tautan & referensi' }
        ],
        tasks: [
            'Kumpulkan data harga pasar terkini',
            'Catat 3 kompetitor utama',
            'Simpan sumber informasi penting'
        ],
        notice: 'Pada Tahap 2, data riset masih berupa contoh tampilan. Penyimpanan permanen diaktifkan pada Tahap 3 dan koneksi AI pada Tahap 4.'
    },

    product: {
        id: 'product',
        name: 'AI Product Development',
        icon: '◈',
        color: '#9c59ff',
        subtitle: 'Riset produk, pengembangan, analisis biaya produksi, dan ide produk baru.',
        metrics: [
            { label: 'Produk Aktif', value: '0' },
            { label: 'Konsep Baru', value: '0' }
        ],
        modules: [
            { name: 'Riset Produk', desc: 'Validasi kebutuhan produk' },
            { name: 'Pengembangan Produk', desc: 'Rencana pengembangan bertahap' },
            { name: 'Analisis Biaya Produksi', desc: 'Hitung estimasi komponen biaya' },
            { name: 'Ide Produk Baru', desc: 'Eksplorasi konsep & varian' }
        ],
        tasks: [
            'Hitung estimasi biaya produksi awal',
            'Dokumentasikan 2 ide produk baru',
            'Tinjau kesiapan pengembangan produk'
        ],
        notice: 'Analisis biaya di sini bersifat simulasi perencanaan dan tidak melakukan pembelian otomatis.'
    },

    branding: {
        id: 'branding',
        name: 'AI Branding & Creative',
        icon: '✦',
        color: '#ff6b9d',
        subtitle: 'Identitas merek, ide desain, strategi branding, dan konsep iklan/konten.',
        metrics: [
            { label: 'Aset Merek', value: '0' },
            { label: 'Konsep Kreatif', value: '0' }
        ],
        modules: [
            { name: 'Identitas Merek', desc: 'Nilai, tone, dan karakter brand' },
            { name: 'Ide Desain', desc: 'Konsep visual & kemasan' },
            { name: 'Strategi Branding', desc: 'Posisi merek di pasar' },
            { name: 'Konsep Iklan & Konten', desc: 'Ide pesan promosi' }
        ],
        tasks: [
            'Tetapkan panduan warna & logo',
            'Buat 3 konsep konten promosi',
            'Rapikan pesan utama merek'
        ],
        notice: 'Semua materi kreatif dihasilkan sebagai draf awal untuk ditinjau pemilik sebelum dipublikasikan.'
    },

    finance: {
        id: 'finance',
        name: 'AI Finance',
        icon: '◊',
        color: '#2ecc71',
        subtitle: 'Pencatatan pemasukan, pengeluaran, perhitungan laba, anggaran, dan laporan.',
        metrics: [
            { label: 'Pemasukan (Demo)', value: 'Rp 0' },
            { label: 'Pengeluaran (Demo)', value: 'Rp 0' },
            { label: 'Laba Bersih', value: 'Rp 0' }
        ],
        modules: [
            { name: 'Pemasukan', desc: 'Catat uang masuk' },
            { name: 'Pengeluaran', desc: 'Catat biaya operasional' },
            { name: 'Hitung Keuntungan', desc: 'Pemasukan dikurangi pengeluaran' },
            { name: 'Anggaran Perusahaan', desc: 'Rencana alokasi biaya' },
            { name: 'Laporan Keuangan', desc: 'Ringkasan keuangan berkala' }
        ],
        tasks: [
            'Catat transaksi pemasukan contoh',
            'Tinjau anggaran bulanan',
            'Periksa selisih laba bersih'
        ],
        notice: 'Tidak ada transaksi keuangan otomatis. Semua pencatatan dan keputusan finansial memerlukan persetujuan pemilik.'
    },

    marketing: {
        id: 'marketing',
        name: 'AI Marketing',
        icon: '▲',
        color: '#ff9f43',
        subtitle: 'Strategi pemasaran, kalender konten, ide promosi, dan analisis kampanye.',
        metrics: [
            { label: 'Kampanye Aktif', value: '0' },
            { label: 'Jadwal Konten', value: '0' }
        ],
        modules: [
            { name: 'Strategi Pemasaran', desc: 'Rencana saluran & target pasar' },
            { name: 'Kalender Konten', desc: 'Jadwal unggahan berkala' },
            { name: 'Ide Promosi', desc: 'Penawaran & paket promo' },
            { name: 'Analisis Kampanye', desc: 'Evaluasi performa promosi' }
        ],
        tasks: [
            'Susun kalender konten mingguan',
            'Siapkan 2 ide promosi',
            'Tinjau target kampanye utama'
        ],
        notice: 'Tidak ada publikasi iklan atau pengiriman pesan promosi otomatis tanpa izin pemilik.'
    },

    sales: {
        id: 'sales',
        name: 'AI Sales & Customer Relations',
        icon: '◉',
        color: '#00cec9',
        subtitle: 'Pengelolaan pelanggan, catatan prospek, bantuan jawaban, dan analisis penjualan.',
        metrics: [
            { label: 'Pelanggan', value: '0' },
            { label: 'Prospek', value: '0' },
            { label: 'Pesanan', value: '0' }
        ],
        modules: [
            { name: 'Pelanggan', desc: 'Daftar & riwayat pelanggan' },
            { name: 'Catatan Prospek', desc: 'Calon pembeli potensial' },
            { name: 'Bantuan Jawaban', desc: 'Draf balasan pertanyaan pelanggan' },
            { name: 'Analisis Penjualan', desc: 'Ringkasan performa penjualan' }
        ],
        tasks: [
            'Tindak lanjuti prospek baru',
            'Siapkan draf jawaban pertanyaan umum',
            'Tinjau ringkasan penjualan'
        ],
        notice: 'Sistem tidak akan mengirim pesan ke pelanggan tanpa izin dan persetujuan pemilik.'
    },

    supply: {
        id: 'supply',
        name: 'AI Supply Chain & Operations',
        icon: '⊞',
        color: '#fd79a8',
        subtitle: 'Data supplier, manajemen stok, pemantauan pesanan, dan pengiriman.',
        metrics: [
            { label: 'Supplier', value: '0' },
            { label: 'Item Stok', value: '0' },
            { label: 'Pesanan Proses', value: '0' }
        ],
        modules: [
            { name: 'Data Supplier', desc: 'Kontak & syarat pemasok' },
            { name: 'Manajemen Stok', desc: 'Catatan persediaan barang' },
            { name: 'Pemantauan Pesanan', desc: 'Status pesanan berjalan' },
            { name: 'Pengiriman', desc: 'Pantau status pengiriman' }
        ],
        tasks: [
            'Periksa daftar stok menipis',
            'Catat data supplier utama',
            'Tinjau pesanan yang sedang diproses'
        ],
        notice: 'Tidak ada pemesanan barang atau penghubungan supplier otomatis tanpa persetujuan pemilik.'
    },

    legal: {
        id: 'legal',
        name: 'AI Legal & Compliance',
        icon: '§',
        color: '#a29bfe',
        subtitle: 'Pemeriksaan dokumen awal, daftar persyaratan usaha, pengingat kepatuhan, dan analisis risiko.',
        metrics: [
            { label: 'Dokumen', value: '0' },
            { label: 'Pengingat', value: '0' }
        ],
        modules: [
            { name: 'Pemeriksaan Dokumen', desc: 'Daftar poin penting dokumen' },
            { name: 'Persyaratan Usaha', desc: 'Checklist legalitas dasar' },
            { name: 'Pengingat Kepatuhan', desc: 'Jadwal perpanjangan & laporan' },
            { name: 'Analisis Risiko Hukum', desc: 'Identifikasi risiko awal' }
        ],
        tasks: [
            'Cek daftar persyaratan usaha',
            'Tinjau pengingat kepatuhan',
            'Catat dokumen yang perlu ditinjau'
        ],
        warning: 'PENTING: DO AI OS BUKAN pengacara dan tidak memberikan nasihat hukum resmi. Modul ini hanya alat bantu administrasi dan referensi awal. Konsultasikan keputusan hukum dengan advokat/profesional berlisensi.'
    },

    tech: {
        id: 'tech',
        name: 'AI Technology & Automation',
        icon: '✧',
        color: '#74b9ff',
        subtitle: 'Pengelolaan sistem, rencana integrasi, pemantauan otomatisasi, dan dokumentasi teknis.',
        metrics: [
            { label: 'Status Sistem', value: 'Demo' },
            { label: 'Otomatisasi', value: '0' }
        ],
        modules: [
            { name: 'Pengelolaan Sistem', desc: 'Status komponen aplikasi' },
            { name: 'Rencana Integrasi', desc: 'Peta integrasi API & layanan' },
            { name: 'Pemantauan Otomatisasi', desc: 'Pantau proses otomatis' },
            { name: 'Dokumentasi Teknis', desc: 'Catatan arsitektur & panduan' }
        ],
        tasks: [
            'Dokumentasikan arsitektur Tahap 2',
            'Rencanakan backend aman Tahap 5',
            'Catat kebutuhan API online Tahap 4'
        ],
        notice: 'Semua integrasi API dan layanan berbayar harus melalui backend aman dan persetujuan pemilik.'
    }
};
