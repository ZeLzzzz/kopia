// Data kuis per checkpoint. Dummy/local — belum perlu backend.
// 6 checkpoint, mengikuti storyboard "Petualangan Wulan (v2)".

export type Question = {
  q: string;
  options: string[];
  answer: number; // index jawaban benar
  explain: string; // penjelasan singkat (feedback)
};

export type Quiz = {
  id: string;
  title: string;
  intro: string; // materi singkat sebelum kuis
  xp: number; // reward XP saat selesai
  questions: Question[];
};

export const QUIZZES: Record<string, Quiz> = {
  // ---------- CP1 ----------
  "apa-itu-koperasi": {
    id: "apa-itu-koperasi",
    title: "Mengenal Koperasi",
    intro:
      "Koperasi dimiliki oleh anggotanya sendiri — kumpul, patungan, sama-sama punya, sama-sama pakai. Dari obrolan Pak Joko dan Bu Retno, mana yang paling benar?",
    xp: 20,
    questions: [
      {
        q: "Bibit kopi di Kebun Kopi dibeli patungan. Siapa pemiliknya?",
        options: [
          "A. Pak Joko — karena dia paling senior",
          "B. Walikota — karena penguasa kota",
          "C. Seluruh anggota koperasi yang patungan",
          "D. Perusahaan penyewa alat",
        ],
        answer: 2,
        explain:
          "Barang yang dibeli patungan lewat koperasi dimiliki bersama oleh seluruh anggota.",
      },
      {
        q: "Apa bedanya belanja lewat distributor biasa vs lewat koperasi?",
        options: [
          "A. Sama saja — tidak ada bedanya",
          "B. Lewat distributor lebih murah",
          "C. Lewat koperasi untungnya balik ke anggota; lewat distributor lari ke pemilik luar",
          "D. Belanja lewat koperasi gratis",
        ],
        answer: 2,
        explain:
          "Di koperasi kamu pembeli sekaligus pemilik, jadi untung usaha kembali ke anggota.",
      },
    ],
  },

  // ---------- CP2 ----------
  "koperasi-vs-bank": {
    id: "koperasi-vs-bank",
    title: "Koperasi vs Bank",
    intro:
      "Bank dimiliki pemegang saham dan berorientasi laba; koperasi dimiliki anggotanya. Dari Mbak Lisa dan Mas Andi, mana yang paling benar?",
    xp: 20,
    questions: [
      {
        q: "Kalau Wulan nabung di Bank Megah lalu bank untung besar tahun ini, apa yang Wulan dapat?",
        options: [
          "A. Ikut dapat bagian dari untung besar itu",
          "B. Tetap dapat bunga sesuai kesepakatan; untung bank buat pemegang saham",
          "C. Untung bank dibagi rata ke semua nasabah",
          "D. Wulan tidak dapat apa-apa",
        ],
        answer: 1,
        explain:
          "Nasabah hanya berhak atas bunga tetap; sisa keuntungan bank untuk pemegang saham.",
      },
      {
        q: "Apa beda utama kepemilikan antara Bank Megah dan Koperasi Desa Warga?",
        options: [
          "A. Bank dimiliki pemegang saham luar; koperasi dimiliki anggota yang juga pengguna",
          "B. Bank milik pemerintah, koperasi milik swasta",
          "C. Keduanya sama-sama milik nasabah",
          "D. Bank milik nasabah, koperasi milik pegawai",
        ],
        answer: 0,
        explain:
          "Koperasi dari-oleh-untuk anggota; anggota adalah pemilik sekaligus pengguna jasa.",
      },
    ],
  },

  // ---------- CP3 ----------
  simpanan: {
    id: "simpanan",
    title: "Simpanan Anggota",
    intro:
      "Ada Simpanan Pokok (sekali di awal) dan Simpanan Wajib (rutin bulanan). Dari Kak Dini dan Bang Budi, mana yang paling benar?",
    xp: 30,
    questions: [
      {
        q: "Simpanan Pokok dibayar kapan dan sama rata untuk siapa?",
        options: [
          "A. Tiap bulan, jumlahnya beda tiap orang",
          "B. Sekali di awal, jumlahnya sama untuk semua anggota",
          "C. Kalau mau pinjam, jumlah terserah",
          "D. Saat keluar, jumlah diatur ketua",
        ],
        answer: 1,
        explain:
          "Simpanan Pokok dibayar sekali saat mendaftar, nominal sama rata — semua anggota setara.",
      },
      {
        q: "Uang Simpanan Wajib anggota tiap bulan dipakai untuk apa?",
        options: [
          "A. Hangus jadi milik pengurus",
          "B. Jadi gaji pribadi Bang Budi",
          "C. Biaya operasional koperasi, tercatat transparan",
          "D. Disetor ke Bank Megah",
        ],
        answer: 2,
        explain:
          "Simpanan Wajib jadi kas operasional (BBM, perawatan, gaji driver) dan tercatat transparan.",
      },
    ],
  },

  // ---------- CP4 ----------
  "satu-suara": {
    id: "satu-suara",
    title: "Satu Suara, Satu Kekuatan",
    intro:
      "Di koperasi berlaku prinsip satu orang satu suara, dan kekuasaan tertinggi ada di Rapat Anggota. Dari rapat tadi, mana yang paling benar?",
    xp: 30,
    questions: [
      {
        q: "Di Rapat Anggota, ada anggota kaya (simpanan besar) dan anggota baru (simpanan kecil). Hak suara mereka?",
        options: [
          "A. Anggota kaya punya lebih banyak suara",
          "B. Sama: satu anggota, satu suara",
          "C. Anggota baru tidak punya hak suara",
          "D. Hanya pengurus yang boleh voting",
        ],
        answer: 1,
        explain:
          "Besar simpanan tidak menambah suara — setiap anggota punya satu suara yang setara.",
      },
      {
        q: "Siapa pemegang kekuasaan tertinggi di Koperasi Desa Warga?",
        options: [
          "A. Ketua koperasi seorang diri",
          "B. Seluruh anggota lewat Rapat Anggota",
          "C. Anggota dengan simpanan terbesar",
          "D. Pemerintah kota",
        ],
        answer: 1,
        explain:
          "Keputusan tertinggi ada di tangan seluruh anggota melalui Rapat Anggota.",
      },
    ],
  },

  // ---------- CP5 ----------
  "profit-sharing": {
    id: "profit-sharing",
    title: "Hari Bagi Hasil",
    intro:
      "Profit Sharing (dulu SHU) adalah keuntungan koperasi yang dibagikan ke anggota sesuai kontribusi. Dari Pak Surya dan Tante Siska, mana yang paling benar?",
    xp: 40,
    questions: [
      {
        q: "Di akhir tahun, untung koperasi dibawa ke mana?",
        options: [
          "A. 100% buat pengurus dan ketua",
          "B. Disetor ke Bank Megah",
          "C. Dibagikan ke anggota sesuai kontribusi — namanya Profit Sharing",
          "D. Dijadikan dana pribadi pengelola",
        ],
        answer: 2,
        explain:
          "Keuntungan bersih koperasi dibagikan kembali ke anggota sesuai kontribusi masing-masing.",
      },
      {
        q: "Dua faktor yang menentukan besar Profit Sharing yang diterima anggota?",
        options: [
          "A. Jasa Modal (simpanan) dan Jasa Usaha (transaksi)",
          "B. Kedekatan dengan pengurus dan faktor undian",
          "C. Luas usaha dan jumlah karyawan",
          "D. Warna seragam dan tinggi badan",
        ],
        answer: 0,
        explain:
          "Besarnya dihitung dari Jasa Modal (besar simpanan) dan Jasa Usaha (keaktifan transaksi).",
      },
    ],
  },

  // ---------- CP6 ----------
  "perbandingan-akhir": {
    id: "perbandingan-akhir",
    title: "Perbandingan Akhir",
    intro:
      "Kuis terakhir — buktikan kamu paham semua pelajaran Wulan, dari kepemilikan bersama sampai bagi hasil!",
    xp: 50,
    questions: [
      {
        q: "Sepanjang petualangan, Wulan lihat sendiri beda bank vs koperasi. Mana kesimpulan yang paling tepat?",
        options: [
          "A. Koperasi selalu rugi dibanding bank",
          "B. Sebagai anggota aktif, Wulan dapat lebih karena Jasa Modal + Jasa Usaha",
          "C. Bank dan koperasi sama saja",
          "D. Bank juga kasih bagi hasil seperti koperasi",
        ],
        answer: 1,
        explain:
          "Sebagai pemilik yang aktif, anggota menikmati Jasa Modal + Jasa Usaha — bukan sekadar bunga.",
      },
      {
        q: "Dari seluruh pengalaman Wulan, apa untungnya jadi anggota koperasi dibanding nasabah bank?",
        options: [
          "A. Anggota koperasi tidak perlu bayar apa-apa",
          "B. Anggota koperasi ikut memiliki, ikut memutuskan, dan ikut menikmati hasil",
          "C. Bank lebih aman dan koperasi sering bangkrut",
          "D. Tidak ada bedanya",
        ],
        answer: 1,
        explain:
          "Anggota koperasi adalah pemilik: ikut memiliki, memutuskan lewat rapat, dan menikmati hasil.",
      },
    ],
  },
};
