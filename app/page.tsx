"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { IconCar } from "./components/PixelIcons";
import { useUser } from "./lib/userStore";

export default function Onboarding() {
  const { name, hydrated, setName, reset } = useUser();
  const router = useRouter();
  const [input, setInput] = useState("");

  // Hindari kedip sebelum localStorage terbaca
  if (!hydrated) {
    return <div className="pixel-sky flex flex-1" />;
  }

  function start() {
    const n = input.trim();
    if (!n) return;
    setName(n);
    router.push("/dashboard");
  }

  return (
    <div className="relative flex flex-1 flex-col items-center justify-center gap-8 overflow-hidden px-6 py-16 text-center">
      {/* Video latar + overlay gelap tipis biar teks tetap terbaca */}
      <video
        src="/video/intro.mp4"
        autoPlay
        muted
        loop
        playsInline
        className="absolute inset-0 -z-20 h-full w-full object-cover"
      />
      <div className="absolute inset-0 -z-10 bg-black/40" />

      {/* Logo */}
      <div className="flex items-center gap-3">
        <span className="grid h-12 w-12 place-items-center border-[4px] border-black bg-pixel-yellow text-black shadow-[4px_4px_0_0_#000]">
          <IconCar size={26} />
        </span>
        <span className="font-pixel text-2xl text-white [text-shadow:3px_3px_0_#000]">
          KOPIA
        </span>
      </div>

      {name ? (
        /* ---------- USER KEMBALI ---------- */
        <>
          <div className="max-w-md">
            <h1 className="font-pixel text-lg leading-relaxed text-pixel-yellow [text-shadow:2px_2px_0_#000]">
              Selamat datang kembali,
              <br />
              {name}!
            </h1>
            <p className="mt-4 font-pixel-body text-xl text-white/80">
              Progress kamu tersimpan. Lanjut belajar koperasi, yuk.
            </p>
          </div>
          <div className="flex w-full max-w-xs flex-col gap-3">
            <Link href="/dashboard" className="nb-btn bg-pixel-blue text-white">
              ▶ Lanjutkan
            </Link>
            <button
              onClick={reset}
              className="nb-btn bg-white text-black"
            >
              Mulai dari awal
            </button>
          </div>
        </>
      ) : (
        /* ---------- USER BARU ---------- */
        <>
          <div className="max-w-md">
            <h1 className="font-pixel text-xl leading-relaxed text-pixel-yellow [text-shadow:2px_2px_0_#000]">
              Koperasi, tapi versi generasi masa depan.
            </h1>
            <p className="mt-5 font-pixel-body text-xl text-white/80">
              Siapa nama kamu, calon Co-owner?
            </p>
          </div>

          <div className="flex w-full max-w-xs flex-col gap-3">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && start()}
              maxLength={20}
              placeholder="Nama kamu"
              className="nb-input text-center"
              autoFocus
            />
            <button
              onClick={start}
              disabled={!input.trim()}
              className="nb-btn bg-pixel-blue text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              ▶ Mulai Perjalanan
            </button>
            <Link href="/roadmap" className="nb-btn bg-white text-black">
              Lihat Cara Kerja
            </Link>
          </div>
        </>
      )}

      <p className="font-pixel text-[8px] text-white/40">
        Data tersimpan di perangkatmu • Simulasi edukatif
      </p>
    </div>
  );
}
