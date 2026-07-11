"use client";

import { useState } from "react";
import Link from "next/link";
import type { Story, Spot, SpotIcon } from "../lib/stories";
import {
  IconTrophy,
  IconHome,
  IconUser,
  IconCoin,
  IconMap,
  IconCheck,
  type PixelIconProps,
} from "./PixelIcons";

const SPOT_ICON: Record<SpotIcon, (p: PixelIconProps) => React.ReactElement> = {
  balai: IconTrophy,
  rumah: IconHome,
  warga: IconUser,
  uang: IconCoin,
  info: IconMap,
};

export default function StoryExplorer({ story }: { story: Story }) {
  const [visited, setVisited] = useState<string[]>([]);
  const [active, setActive] = useState<Spot | null>(null);
  const [line, setLine] = useState(0);

  const allVisited = story.spots.every((s) => visited.includes(s.id));

  function openSpot(s: Spot) {
    setActive(s);
    setLine(0);
  }

  function advance() {
    if (!active) return;
    if (line + 1 < active.dialogue.length) {
      setLine(line + 1);
    } else {
      setVisited((v) => (v.includes(active.id) ? v : [...v, active.id]));
      setActive(null);
      setLine(0);
    }
  }

  return (
    <div className="pixel-sky flex flex-1 flex-col items-center px-4 py-6">
      <div className="flex w-full max-w-md flex-col gap-4">
        {/* Header */}
        <div>
          <p className="font-pixel-body text-xl text-white/70">Belajar dulu</p>
          <h1 className="font-pixel text-base text-white [text-shadow:2px_2px_0_#000]">
            {story.title}
          </h1>
          <p className="mt-2 font-pixel-body text-lg text-white/70">
            {story.intro}
          </p>
        </div>

        {/* Progress */}
        <div className="flex items-center gap-2">
          <div className="h-3 flex-1 border-[3px] border-black bg-white">
            <div
              className="h-full bg-green-400 transition-all"
              style={{
                width: `${(visited.length / story.spots.length) * 100}%`,
              }}
            />
          </div>
          <span className="font-pixel text-[9px] text-white">
            {visited.length}/{story.spots.length}
          </span>
        </div>

        {/* Peta desa */}
        <div className="relative h-[340px] w-full overflow-hidden border-[3px] border-black shadow-[5px_5px_0_0_#000]">
          {/* langit + tanah */}
          <div className="absolute inset-0 bg-sky-300" />
          <div className="absolute inset-x-0 bottom-0 h-2/5 bg-green-500" />

          {/* Spot */}
          {story.spots.map((s) => {
            const Icon = SPOT_ICON[s.icon];
            const done = visited.includes(s.id);
            return (
              <button
                key={s.id}
                onClick={() => openSpot(s)}
                className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1"
                style={{ left: `${s.x}%`, top: `${s.y}%` }}
              >
                <span
                  className={`grid h-12 w-12 place-items-center border-[3px] border-black shadow-[3px_3px_0_0_#000] transition-all active:translate-x-[3px] active:translate-y-[3px] active:shadow-none ${
                    done
                      ? "bg-green-400 text-black"
                      : "animate-pulse bg-pixel-yellow text-black"
                  }`}
                >
                  {done ? <IconCheck size={22} /> : <Icon size={22} />}
                </span>
                <span className="border-[2px] border-black bg-white px-1 py-0.5 font-pixel text-[7px] text-black">
                  {s.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Tombol lanjut ke kuis */}
        {allVisited ? (
          <Link href={`/quiz/${story.id}`} className="nb-btn bg-pixel-blue text-white">
            ✓ Uji Pemahaman →
          </Link>
        ) : (
          <p className="border-[3px] border-dashed border-white/40 px-3 py-3 text-center font-pixel text-[9px] text-white/60">
            Kunjungi semua lokasi dulu untuk membuka kuis
          </p>
        )}

        <Link
          href="/roadmap"
          className="text-center font-pixel-body text-lg text-white/60 underline"
        >
          Kembali ke Peta
        </Link>
      </div>

      {/* Dialog overlay */}
      {active && (
        <button
          onClick={advance}
          className="fixed inset-0 z-50 flex cursor-pointer flex-col justify-end bg-black/50 p-4"
          aria-label="Lanjut dialog"
        >
          <div className="mx-auto w-full max-w-md">
            {/* NPC */}
            <div className="mb-2 inline-flex items-center gap-2 border-[3px] border-black bg-pixel-yellow px-3 py-1 font-pixel text-[10px] text-black shadow-[3px_3px_0_0_#000]">
              {active.dialogue[line].speaker}
            </div>
            {/* Kotak dialog */}
            <div className="nb-box p-5 text-left">
              <p className="font-pixel-body text-xl leading-relaxed text-black">
                {active.dialogue[line].text}
              </p>
              <p className="mt-3 text-right font-pixel text-[8px] text-black/50">
                {line + 1 < active.dialogue.length
                  ? "Tap untuk lanjut ▶"
                  : "Tap untuk selesai ✓"}
              </p>
            </div>
          </div>
        </button>
      )}
    </div>
  );
}
