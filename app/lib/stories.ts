// Cerita "jelajah desa" sebelum kuis (gaya Citampi Stories versi ringan).
// Tiap checkpoint = 1 peta dengan beberapa spot yang bisa di-tap.
// Tap spot -> dialog NPC -> materi tersampaikan. Semua spot dikunjungi -> kuis terbuka.
// Tokoh utama cerita: WULAN. Pemain menyaksikan kisah Wulan (nama user tetap milik user).

// me: true -> baris ini diucapkan oleh Wulan (tokoh utama), bukan NPC.
export type DialogueLine = { speaker: string; text: string; me?: boolean };

export type SpotIcon = "balai" | "rumah" | "warga" | "uang" | "info";

export type Spot = {
  id: string;
  label: string;
  icon: SpotIcon;
  sprite?: string; // path gambar NPC di /public, mis. "/npc/warga.png". Kosong -> kotak.
  x: number; // posisi % di peta (0..100)
  y: number;
  dialogue: DialogueLine[];
};

// Kotak penghalang (bangunan), koordinat dalam % dari ukuran map.
export type Rect = { x1: number; y1: number; x2: number; y2: number };

export type Story = {
  id: string; // sama dengan id kuis / checkpoint
  title: string;
  intro: string;
  narasi?: string; // narasi pembuka Narator saat pemain masuk level
  spots: Spot[];
  // Opsional: kalau ada map -> dipakai mode "jalan" (StoryWalk).
  // Kalau tidak -> fallback mode "tap spot" (StoryExplorer).
  map?: string; // path gambar di /public
  mapW?: number; // lebar asli gambar (px)
  mapH?: number; // tinggi asli gambar (px)
  startX?: number; // posisi spawn karakter (% dari map)
  startY?: number;
  blocked?: Rect[]; // MERAH: area yang tidak bisa dilewati (kaki bangunan)
  front?: Rect[]; // BIRU: potongan map digambar DI ATAS pemain (efek "di belakang bangunan")
};

// Semua level pakai peta yang sama. Definisikan sekali, sebar ke tiap cerita.
// Fine-tune blocked/front via DEBUG=true di StoryWalk.
const MAP_KOTA = {
  map: "/maps/mapgame.png",
  mapW: 1536,
  mapH: 1024,
  startX: 32,
  startY: 44, // spawn di jalan antara ladang & bank
  blocked: [
    { x1: 0, y1: 2, x2: 12, y2: 16 }, // kiri-atas: rumah + gerbang + kebun bunga
    { x1: 22, y1: 2, x2: 29, y2: 16 }, // rumah ungu + kebun kanan-atas
    { x1: 30, y1: 2, x2: 57, y2: 25 }, // taman air mancur (tengah-atas)
    { x1: 63, y1: 2, x2: 88, y2: 21 }, // Rumah Makan + area bermain
    { x1: 88, y1: 2, x2: 100, y2: 21 }, // rumah-rumah pojok kanan-atas
    { x1: 0, y1: 29, x2: 16, y2: 53 }, // ladang kopi (kiri-tengah)
    { x1: 17, y1: 33, x2: 26, y2: 44 }, // rumah kayu di belakang Kedai Kelontong
    { x1: 36, y1: 29, x2: 55, y2: 50 }, // Bank Megah
    { x1: 61, y1: 45, x2: 80, y2: 59 }, // Koperasi Desa Warga
    { x1: 62, y1: 55, x2: 73.1, y2: 65 }, // truk
    { x1: 84, y1: 30, x2: 90, y2: 44 }, // rumah kecil atap biru
    { x1: 80, y1: 44, x2: 94, y2: 61 }, // Toko Bakery
    { x1: 16, y1: 53, x2: 28, y2: 61 }, // Kedai Kelontong (badan toko; atap -> front)
    { x1: 0, y1: 58, x2: 7, y2: 68 }, // pohon kiri-tengah
    { x1: 0, y1: 72, x2: 14, y2: 86 }, // Toko Alat
    { x1: 17, y1: 72, x2: 29, y2: 86 }, // Toko Buku
    { x1: 34, y1: 60, x2: 57, y2: 85 }, // taman monumen (tengah-bawah)
    { x1: 63, y1: 72, x2: 78, y2: 88 }, // Apotek
    { x1: 80, y1: 72, x2: 96, y2: 88 }, // Bengkel
    { x1: 0, y1: 92, x2: 100, y2: 100 }, // air/laut bawah
  ],
  front: [
    { x1: 12, y1: 5.5, x2: 22, y2: 10 }, // kiri-atas: rumah + gerbang + kebun bunga
    { x1: 16, y1: 46, x2: 27, y2: 53 }, // atap + papan nama Kedai Kelontong
    { x1: 63, y1: 38, x2: 79, y2: 45 }, // Atap Koperasi Desa Warga
    { x1: 70, y1: 32, x2: 79, y2: 38 }, // Atap Koperasi Desa Warga
    { x1: 80, y1: 69, x2: 96, y2: 72 }, // Bengkel
    { x1: 65.5, y1: 69, x2: 78, y2: 72 }, // Apotek
    { x1: 17, y1: 68.5, x2: 29, y2: 72 }, // Toko Buku
    { x1: 0, y1: 70.5, x2: 13.5, y2: 72 }, // Toko Alat
    { x1: 14.4, y1: 68, x2: 15.5, y2: 72 }, // lampu
    { x1: 30, y1: 68, x2: 31.5, y2: 72 }, // lampu
    { x1: 32.5, y1: 54.5, x2: 36.5, y2: 60 }, // pohon taman bawah kiri
    { x1: 53.5, y1: 54.5, x2: 58, y2: 60 }, // pohon taman bawah kanan
  ],
} satisfies Partial<Story>;

// Sprite NPC (dipakai ulang di checkpoint yang berbeda).
const SPRITE = {
  pakJoko: "/characters/npccontoh.png",
  buRetno: "/characters/buretno.png",
  mbakLisa: "/npc/mbak-lisa.png",
  masAndi: "/npc/mas-andi.png",
  kakDini: "/npc/kak-dini.png",
  bangBudi: "/npc/bang-budi.png",
  pakSurya: "/npc/pak-surya.png",
  tanteSiska: "/npc/tante-siska.png",
};

export const STORIES: Record<string, Story> = {
  // ---------- CP1 ----------
  "apa-itu-koperasi": {
    id: "apa-itu-koperasi",
    title: "Kota Koperasi",
    intro: "Kunjungi 2 tempat untuk memahami apa itu koperasi.",
    narasi:
      "Wulan baru sampai di gerbang bertuliskan \"Kota Koperasi\". Warga sibuk dagang, bertani, dan ngopi, tapi semua saling bantu. Wulan jalan ke utara menuju Kebun Kopi, di sana beberapa petani sedang bagi-bagi bibit kopi dari satu karung besar.",
    ...MAP_KOTA,
    spots: [
      {
        id: "pak-joko",
        label: "Pak Joko",
        icon: "rumah",
        sprite: SPRITE.pakJoko,
        x: 28, // di kebun kopi, samping rumah tani
        y: 36,
        dialogue: [
          { speaker: "Pak Joko", text: "Hei Wulan! Sudah lama nggak ketemu. Mumpung kamu di sini, lihat bibit ini? Dibeli patungan sama petani lain. Kita nggak beli sendiri karena mahal, makanya beli bareng biar murah." },
          { speaker: "Wulan", text: "Jadi ini bukan milik Bapak pribadi?", me: true },
          { speaker: "Pak Joko", text: "Bukan! Ini milik kita semua yang gabung di Koperasi Desa Warga. Semua anggota berhak pakai." },
          { speaker: "Pak Joko", text: "Inilah intinya koperasi: kumpul, patungan, sama-sama punya, sama-sama pakai." },
          { speaker: "Wulan", text: "Jadi beli keperluan kebun nggak perlu sendiri, ya, Pak?", me: true },
          { speaker: "Pak Joko", text: "Tepat! Koperasi bikin yang berat jadi ringan, lho, Wulan." },
        ],
      },
      {
        id: "bu-retno",
        label: "Bu Retno",
        icon: "rumah",
        sprite: SPRITE.buRetno,
        x: 22, // depan Kedai Kelontong
        y: 64,
        dialogue: [
          { speaker: "Bu Retno", text: "Wulan, udah besar ya kamu. Lihat dua nota ini, satu dari distributor luar, satu lewat koperasi." },
          { speaker: "Wulan", text: "Loh, harganya sama. Terus bedanya apa?", me: true },
          { speaker: "Bu Retno", text: "Ini bedanya: kalau dari distributor, untungnya buat pemilik luar. Tapi kalau dari koperasi, untungnya balik ke aku sebagai anggota." },
          { speaker: "Wulan", text: "Jadi kalau belanja lewat koperasi, aku sekalian 'nabung'?", me: true },
          { speaker: "Bu Retno", text: "Bener banget! Karena di sini kamu bukan cuma pembeli, tapi juga pemilik." },
        ],
      },
    ],
  },

  // ---------- CP2 ----------
  "koperasi-vs-bank": {
    id: "koperasi-vs-bank",
    title: "Koperasi vs Bank",
    intro: "Bandingkan bank dan koperasi lewat 2 orang.",
    narasi:
      "Di pusat kota, Wulan melihat dua tempat bersebelahan: gedung kaca megah \"Bank Megah\", dan kantor \"Koperasi Desa Warga\". Wulan penasaran, lebih enak menyimpan uang di bank atau di koperasi, ya? Mampir dulu, ah.",
    ...MAP_KOTA,
    spots: [
      {
        id: "mbak-lisa",
        label: "Mbak Lisa",
        icon: "uang",
        sprite: SPRITE.mbakLisa,
        x: 46, // depan Bank Megah
        y: 53,
        dialogue: [
          { speaker: "Mbak Lisa", text: "Selamat datang! Mau nabung, Mbak? Bisa, bakal dapat bunga tiap tahun." },
          { speaker: "Wulan", text: "Kalau bank untung besar, saya dapat lebihnya nggak?", me: true },
          { speaker: "Mbak Lisa", text: "Nggak, dong. Bank ini punya pemegang saham. Untung berapa pun, hak nasabah cuma bunga tetap. Sisanya buat mereka." },
          { speaker: "Wulan", text: "Jadi saya cuma nasabah, bukan pemilik?", me: true },
          { speaker: "Mbak Lisa", text: "Betul. Kami penyedia jasa, Mbak jadi konsumen." },
        ],
      },
      {
        id: "mas-andi",
        label: "Mas Andi",
        icon: "balai",
        sprite: SPRITE.masAndi,
        x: 87, // depan Toko Bakery
        y: 63,
        dialogue: [
          { speaker: "Wulan", text: "Mas Andi! Apa kabar?", me: true },
          { speaker: "Mas Andi", text: "Wulan! Sehat, dong. Baru dari bank, ya? Di bank tuh nggak lebih menguntungkan daripada koperasi, lho. Di koperasi, selain bunga, ada Profit Sharing di akhir tahun." },
          { speaker: "Wulan", text: "Profit Sharing? Dapatnya gimana?", me: true },
          { speaker: "Mas Andi", text: "Tergantung seberapa aktif kamu. Karena kita yang punya koperasi, untung dibagi ke anggota, bukan ke pemilik luar." },
          { speaker: "Wulan", text: "Jadi intinya, bank buat pemegang saham, koperasi buat anggota, gitu?", me: true },
          { speaker: "Mas Andi", text: "Betul, Wulan. Mampir sekalian, yuk!" },
        ],
      },
    ],
  },

  // ---------- CP3 ----------
  simpanan: {
    id: "simpanan",
    title: "Simpanan Anggota",
    intro: "Pelajari simpanan anggota di koperasi.",
    narasi:
      "Setelah dipikir-pikir, perkataan Mas Andi ada benarnya. Wulan akhirnya mau gabung jadi anggota Koperasi Desa Warga. Di halaman koperasi, ada mobil koperasi dan seorang driver sedang sibuk bongkar muat barang.",
    ...MAP_KOTA,
    spots: [
      {
        id: "kak-dini",
        label: "Kak Dini",
        icon: "info",
        sprite: SPRITE.kakDini,
        x: 77, // loket depan Koperasi Desa Warga
        y: 62,
        dialogue: [
          { speaker: "Kak Dini", text: "Halo Wulan, mau daftar anggota baru? Kalau iya, siapin Simpanan Pokok, dibayar sekali buat jadi anggota. Nominalnya sama untuk semua orang, kok." },
          { speaker: "Wulan", text: "Sama rata? Nggak peduli aku pengusaha besar atau kecil, Kak?", me: true },
          { speaker: "Kak Dini", text: "Sama rata. Semua anggota setara. Nggak bisa ditarik selama kamu aktif, ya, ini jadi modal dasar koperasi." },
          { speaker: "Wulan", text: "Aman nggak uangku?", me: true },
          { speaker: "Kak Dini", text: "Aman, tercatat rapi, kok. Kalau keluar nanti bisa diambil." },
        ],
      },
      {
        id: "bang-budi",
        label: "Bang Budi",
        icon: "uang",
        sprite: SPRITE.bangBudi,
        x: 60, // depan Koperasi, samping mobil koperasi
        y: 63,
        dialogue: [
          { speaker: "Wulan", text: "Wah, lagi ngapain, Bang Budi?", me: true },
          { speaker: "Bang Budi", text: "Wulan, lagi sibuk! Ini aku anter pesanan anggota. Ada pupuk buat Pak Joko, tepung buat Mas Andi. Semua diantar pakai mobil koperasi." },
          { speaker: "Wulan", text: "Wah, mobilnya dibiayai dari mana?", me: true },
          { speaker: "Bang Budi", text: "Dari kas koperasi, isinya Simpanan Wajib yang kamu bayar tiap bulan. Dari situlah BBM, perawatan mobil, gaji driver, semua transparan." },
          { speaker: "Wulan", text: "Jadi uang bulananku beneran kepakai buat operasional?", me: true },
          { speaker: "Bang Budi", text: "Iya! Dan tercatat semua. Nggak hilang, bisa diambil kalau keluar." },
        ],
      },
    ],
  },

  // ---------- CP4 ----------
  "satu-suara": {
    id: "satu-suara",
    title: "Satu Suara, Satu Kekuatan",
    intro: "Ikuti Rapat Anggota dan pahami hak suara.",
    narasi:
      "Beberapa minggu kemudian, Rapat Anggota digelar untuk memutuskan pembelian mesin roasting baru. Wulan, yang sudah resmi jadi anggota, ikut diundang. Begitu masuk balai rapat, dia bertemu lagi dengan Pak Joko dan Bu Retno.",
    ...MAP_KOTA,
    spots: [
      {
        id: "pak-joko",
        label: "Pak Joko",
        icon: "rumah",
        sprite: SPRITE.pakJoko,
        x: 60, // balai rapat depan Koperasi
        y: 63,
        dialogue: [
          { speaker: "Pak Joko", text: "Wulan, sini duduk! Hari ini kan rapat anggota, kita bakal voting mau beli mesin roasting kopi baru yang mana, nih? tapi Ada dua pilihan. yang canggih tapi boros, atau yang sederhana tapi irit." },
          { speaker: "Wulan", text: "Hmm, tunggu. Kalau voting, berarti suara Bapak paling dominan, dong? Kan simpanan Bapak paling besar.", me: true },
          { speaker: "Pak Joko", text: "Nggak! Suaraku tetap satu, sama kayak suaramu. Di koperasi, semua anggota setara saat voting." },
          { speaker: "Wulan", text: "Jadi banyaknya simpanan nggak ngaruh?", me: true },
          { speaker: "Pak Joko", text: "Iya! Ini keadilan koperasi: satu orang, satu suara." },
        ],
      },
      {
        id: "bu-retno",
        label: "Bu Retno",
        icon: "rumah",
        sprite: SPRITE.buRetno,
        x: 77, // balai rapat, sisi Koperasi
        y: 62,
        dialogue: [
          { speaker: "Bu Retno", text: "Sesuai yang dijelasin sama Pak Joko, di Rapat Anggota, keputusan ada di tangan kita semua. Ketua pun suaranya cuma satu." },
          { speaker: "Wulan", text: "Jadi juragan paling kaya pun nggak bisa maksa, dong? Haha.", me: true },
          { speaker: "Bu Retno", text: "Nggak bisa, dong. Semua keputusan, mulai dari beli alat, atur simpanan, sampai bagi untung, ditentukan bareng di sini." },
          { speaker: "Wulan", text: "Hmm, hak suaraku sama dengan yang lain, ya?", me: true },
          { speaker: "Bu Retno", text: "Hooh, Wulan. Kamu sudah resmi jadi pemilik, atau bahasa kerennya Co-Owner. Yaudah, yuk, kita voting!" },
        ],
      },
    ],
  },

  // ---------- CP5 ----------
  "profit-sharing": {
    id: "profit-sharing",
    title: "Hari Bagi Hasil",
    intro: "Rayakan pembagian hasil (Profit Sharing).",
    narasi:
      "Wulan sudah beberapa bulan jadi anggota aktif, rajin bayar simpanan wajib dan belanja lewat koperasi. Hari ini seluruh kota penuh senyum, karena hari ini Rapat Anggota Tahunan (RAT), hari pembagian Profit Sharing!",
    ...MAP_KOTA,
    spots: [
      {
        id: "pak-surya",
        label: "Pak Surya",
        icon: "warga",
        sprite: SPRITE.pakSurya,
        x: 40, // podium alun-alun (utara taman monumen)
        y: 57,
        dialogue: [
          { speaker: "Pak Surya", text: "Selamat pagi! Tahun ini koperasi kita untung besar. Di koperasi, ini disebut Profit Sharing, dulu namanya SHU, biar kedengeran keren aja, hehe." },
          { speaker: "Wulan", text: "Untungnya nggak diam-diam masuk kantong pengurus, kan?", me: true },
          { speaker: "Pak Surya", text: "Jelas nggak. Semua dibagikan ke anggota sesuai kontribusi. Beda dengan perusahaan biasa." },
          { speaker: "Wulan", text: "Waah! Jadi saya dapat bagian?", me: true },
          { speaker: "Pak Surya", text: "Tentu, karena kamu anggota aktif." },
        ],
      },
      {
        id: "tante-siska",
        label: "Tante Siska",
        icon: "warga",
        sprite: SPRITE.tanteSiska,
        x: 75, // depan Rumah Makan
        y: 24,
        dialogue: [
          { speaker: "Tante Siska", text: "Wulan, lihat amplopku! Ini jatah Profit Sharing aku tahun ini. Mau tau cara hitungnya?" },
          { speaker: "Tante Siska", text: "Dari 2 hal: Jasa Modal (seberapa besar simpanan) dan Jasa Usaha (seberapa aktif transaksi)." },
          { speaker: "Wulan", text: "Jadi makin besar simpanan dan makin sering belanja, makin besar, kan?", me: true },
          { speaker: "Tante Siska", text: "100 buat kamu! Koperasi sejatinya menghargai anggota yang aktif. Makin kamu manfaatin, makin besar yang balik." },
          { speaker: "Wulan", text: "Berarti aku juga bisa dapet gitu kalau rajin, ya?", me: true },
        ],
      },
    ],
  },

  // ---------- CP6 ----------
  "perbandingan-akhir": {
    id: "perbandingan-akhir",
    title: "Perbandingan Akhir",
    intro: "Bandingkan hasil akhir: nasabah vs pemilik.",
    narasi:
      "Amplop Profit Sharing sudah di tangan Wulan. Sebelum pulang, dia keliling kota, mampir ke dua tempat yang jadi awal petualangannya. Waktunya bandingin hasil.",
    ...MAP_KOTA,
    spots: [
      {
        id: "mas-andi",
        label: "Mas Andi",
        icon: "balai",
        sprite: SPRITE.masAndi,
        x: 87, // depan Toko Bakery
        y: 63,
        dialogue: [
          { speaker: "Mas Andi", text: "Wulan! Dapat Profit Sharing? Bandingin sama bank tadi, bank cuma kasih bunga kecil. Di sini kamu dapat Jasa Modal + Jasa Usaha." },
          { speaker: "Wulan", text: "Jauh banget bedanya?", me: true },
          { speaker: "Mas Andi", text: "Jelas! Karena di bank kamu cuma nasabah, di koperasi kamu pemilik. Untung dibagi bareng." },
          { speaker: "Wulan", text: "Jadi kuncinya aktif transaksi?", me: true },
          { speaker: "Mas Andi", text: "Tepat! Makin kamu manfaatin, makin besar yang balik. Mantap, kan?" },
        ],
      },
      {
        id: "mbak-lisa",
        label: "Mbak Lisa",
        icon: "uang",
        sprite: SPRITE.mbakLisa,
        x: 46, // depan Bank Megah
        y: 53,
        dialogue: [
          { speaker: "Mbak Lisa", text: "Wulan! Dengar kamu dapat Profit Sharing?" },
          { speaker: "Wulan", text: "Iya, Mbak. Seberapa pun bank untung, nasabah tetap dapat bunga kecil. Di koperasi, hasilnya lebih.", me: true },
          { speaker: "Mbak Lisa", text: "Nah, itu bedanya. Bank buat pemegang saham luar, koperasi buat anggotanya." },
          { speaker: "Wulan", text: "Jadi pilihannya: jadi nasabah atau jadi pemilik?", me: true },
          { speaker: "Mbak Lisa", text: "Tepat. Kamu sudah paham." },
        ],
      },
    ],
  },
};
