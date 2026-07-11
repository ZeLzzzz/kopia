"use client";

import Link from "next/link";
import { IconCar, IconCoin, IconStar } from "../components/PixelIcons";
import { LEVELS } from "../lib/demo";
import { useUser } from "../lib/userStore";

const TOTAL_CHECKPOINTS = 6; // jumlah modul berkuis

export default function Dashboard() {
  const { name, xp, completed, streak } = useUser();
  const progress = Math.round((completed.length / TOTAL_CHECKPOINTS) * 100);
  const levelStep = Math.min(LEVELS.length, 1 + completed.length);

  return (
    <div className="pixel-sky flex flex-1 flex-col items-center px-4 py-6">
      <div className="flex w-full max-w-md flex-col gap-4">
        {/* Salam */}
        <div>
          <p className="font-pixel-body text-xl text-white/70">
            Selamat datang kembali,
          </p>
          <h1 className="font-pixel text-base text-white [text-shadow:2px_2px_0_#000]">
            {name || "Co-owner"}
          </h1>
        </div>

        {/* Kartu Level + Progress */}
        <div className="nb-box p-4">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 font-pixel text-[11px] text-black">
              <span className="grid h-7 w-7 place-items-center border-[3px] border-black bg-pixel-yellow text-black shadow-[2px_2px_0_0_#000]">
                <IconStar size={14} />
              </span>
              {LEVELS[levelStep - 1]}
            </span>
            <span className="font-pixel text-[9px] text-black/50">
              Lv {levelStep}/{LEVELS.length}
            </span>
          </div>

          {/* XP / progress bar */}
          <p className="mt-4 font-pixel text-[9px] text-black/60">
            Progress Literasi — {progress}%
          </p>
          <div className="mt-2 h-5 w-full border-[3px] border-black bg-white">
            <div
              className="h-full bg-green-400 transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>

          {/* Jenjang level */}
          <div className="mt-3 flex justify-between font-pixel text-[7px] text-black/40">
            {LEVELS.map((lvl, i) => (
              <span
                key={lvl}
                className={i < levelStep ? "text-pixel-blue" : ""}
              >
                {lvl}
              </span>
            ))}
          </div>
        </div>

        {/* Ajakan gabung koperasi — muncul setelah literasi tuntas 100% */}
        {progress === 100 && (
          <div className="nb-box bg-green-400 p-4">
            <p className="font-pixel text-[11px] leading-tight text-black">
              🎉 Kamu siap jadi Co-Owner!
            </p>
            <p className="mt-2 font-pixel-body text-lg leading-snug text-black/80">
              Kamu sudah paham cara kerja koperasi. Sekarang wujudkan di dunia
              nyata: cari dan gabung koperasi di wilayahmu, mulai berkontribusi,
              dan nikmati hasilnya bareng-bareng.
            </p>
          </div>
        )}

        {/* Statistik pemain */}
        <div className="grid grid-cols-2 gap-4">
          <Stat
            icon={<IconCoin size={18} />}
            label="Total Poin"
            value={`${xp} XP`}
            tone="bg-pixel-yellow"
          />
          <Stat
            icon={<span className="text-base leading-none">🔥</span>}
            label="Streak Harian"
            value={`${streak} hari`}
            tone="bg-orange-400"
          />
        </div>

        {/* CTA lanjut belajar */}
        <Link
          href="/roadmap"
          className="nb-btn bg-pixel-blue text-white"
        >
          <IconCar size={18} /> Lanjut Belajar
        </Link>
      </div>
    </div>
  );
}

function Stat({
  icon,
  label,
  value,
  tone,
  light,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  tone: string;
  light?: boolean;
}) {
  return (
    <div className="nb-box p-3">
      <span
        className={`mb-2 grid h-8 w-8 place-items-center border-[3px] border-black ${tone} ${
          light ? "text-white" : "text-black"
        } shadow-[2px_2px_0_0_#000]`}
      >
        {icon}
      </span>
      <p className="font-pixel text-[8px] leading-tight text-black/55">
        {label}
      </p>
      <p className="mt-1 font-pixel text-[11px] leading-tight text-black">
        {value}
      </p>
    </div>
  );
}
