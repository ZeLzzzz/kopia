# 🎮 KOPIA

**Platform edukasi koperasi untuk gen-Z & Alpha.** Belajar literasi koperasi lewat game bergaya 8-bit: jelajahi peta kota, ngobrol sama warga, dan uji pemahaman lewat kuis.

Pemain menyaksikan kisah **Wulan** — dari nggak tahu apa itu koperasi, sampai jadi anggota (co-owner) yang menerima bagi hasil.

## ✨ Fitur

- 🗺️ **Story walk** — jalan di peta kota (keyboard/D-pad), hampiri NPC, dan simak dialognya.
- 📝 **Kuis per checkpoint** — 6 checkpoint, materi bertahap dari "apa itu koperasi" sampai "profit sharing".
- 🎯 **Roadmap belajar** — jalur berkelok; checkpoint terbuka berurutan.
- 🔥 **Progress & streak** — XP dan streak harian tersimpan otomatis di perangkat.
- 🎵 Musik latar + video intro, tanpa backend.

## 🧠 Materi (6 checkpoint)

| # | Topik | Inti |
|---|---|---|
| 1 | Mengenal Koperasi | Dimiliki anggota, patungan & bersama |
| 2 | Koperasi vs Bank | Anggota, bukan sekadar nasabah |
| 3 | Simpanan Anggota | Simpanan Pokok & Simpanan Wajib |
| 4 | Satu Suara, Satu Kekuatan | Satu orang, satu suara |
| 5 | Hari Bagi Hasil | Profit Sharing / SHU |
| 6 | Perbandingan Akhir | Nasabah vs pemilik |

## 🛠️ Tech

- **Next.js 16** (App Router) + **React** + **TypeScript**
- **Tailwind CSS** — gaya pixel/neo-brutalism (font *Press Start 2P* & *VT323*)
- **Tanpa backend / database** — semua konten data statis (TypeScript), progres pemain di `localStorage`.

## 🚀 Menjalankan

```bash
npm install
npm run dev      # http://localhost:3000
```

Perintah lain:

```bash
npm run build    # build produksi
npm run start    # serve hasil build
npm run lint     # eslint
```

## 📁 Struktur singkat

```
app/
  page.tsx            # onboarding (route /)
  dashboard/          # home: level, progress, streak
  roadmap/            # peta jalur belajar
  story/[id]/         # story walk per checkpoint
  quiz/[id]/          # kuis per checkpoint
  lib/
    stories.ts        # dialog + peta + posisi NPC per checkpoint
    quizzes.ts        # soal + XP per checkpoint
    userStore.tsx     # state pemain (localStorage)
  components/          # StoryWalk, QuizRunner, nav, dll
public/
  maps/ characters/ npc/ audio/ video/   # aset game
```

## ➕ Menambah checkpoint

Satu `id` mengikat story + kuis + node roadmap. Untuk menambah checkpoint:

1. Tambah entri di `STORIES` (`app/lib/stories.ts`) dan `QUIZZES` (`app/lib/quizzes.ts`) dengan `id` yang sama.
2. Tambah node ke `QUESTS` di `app/roadmap/page.tsx` (urutan array = urutan terbuka).
3. Naikkan `TOTAL_CHECKPOINTS` di `app/dashboard/page.tsx`.

> Semua level memakai satu peta (`MAP_KOTA` di `stories.ts`). Untuk menyetel area penghalang (blocked) & oklusi (front), set `DEBUG = true` di `app/components/StoryWalk.tsx`.

## 📝 Catatan

UI, komentar, dan konten sengaja berbahasa Indonesia. Istilah/estimasi finansial di sini bersifat **simulasi edukatif**, bukan produk keuangan nyata.
