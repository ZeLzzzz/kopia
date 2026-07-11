"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { Story, Spot } from "../lib/stories";

const SCALE = 0.8; // tampilkan map pada 80% ukuran asli
const SPEED = 1.8; // px per frame
const PR = 11; // setengah ukuran kotak pemain
const THRESHOLD = 95; // jarak untuk bisa "Masuk"
const DEBUG = false; // true -> tampilkan kotak penghalang (untuk fine-tune posisi)

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

type Dir = { up: boolean; down: boolean; left: boolean; right: boolean };
type Facing = "idle" | "up" | "down" | "left" | "right";
type Anim = { facing: Facing; frame: number };

// Frame per arah. left/right pakai frame samping yang sama (kiri di-flip CSS).
const side = ["/characters/walk-1.png", "/characters/walk-2.png", "/characters/walk-3.png"];
const SPRITES: Record<Facing, string[]> = {
  idle: ["/characters/idle.png"],
  down: ["/characters/front-1.png", "/characters/front-2.png", "/characters/front-3.png", "/characters/front-4.png"],
  up: ["/characters/back-1.png", "/characters/back-2.png", "/characters/back-3.png", "/characters/back-4.png"],
  left: side,
  right: side,
};

// Pilih frame sprite berikutnya berdasar arah. Kiri/kanan menang atas naik/turun
// (samping lebih enak dibaca saat diagonal); diam / dialog -> idle depan.
// frame naik terus (mod 12 = kelipatan 3 & 4) lalu render ambil modulo panjang set.
function nextAnim(prev: Anim, d: Dir, paused: boolean): Anim {
  const facing: Facing = paused
    ? "idle"
    : d.left !== d.right
      ? d.left
        ? "left"
        : "right"
      : d.up
        ? "up"
        : d.down
          ? "down"
          : "idle";
  if (facing === "idle") {
    return prev.facing === "idle" && prev.frame === 0 ? prev : { facing: "idle", frame: 0 };
  }
  return { facing, frame: prev.facing === facing ? (prev.frame + 1) % 12 : 0 };
}

// ponytail: self-check (dev only) — tak ada test runner, ini yang gagal kalau
// logika pilih-frame rusak.
if (process.env.NODE_ENV !== "production") {
  const idle: Anim = { facing: "idle", frame: 0 };
  const none: Dir = { up: false, down: false, left: false, right: false };
  if (nextAnim(idle, none, false) !== idle) throw new Error("nextAnim: diam harus idle");
  if (nextAnim(idle, { ...none, up: true }, false).facing !== "up")
    throw new Error("nextAnim: jalan atas harus hadap belakang");
  if (nextAnim(idle, { ...none, down: true }, false).facing !== "down")
    throw new Error("nextAnim: jalan bawah harus hadap depan");
  if (nextAnim(idle, { ...none, left: true, up: true }, false).facing !== "left")
    throw new Error("nextAnim: diagonal -> horizontal menang");
  if (nextAnim({ facing: "right", frame: 1 }, { ...none, right: true }, false).frame !== 2)
    throw new Error("nextAnim: kaki harus cycle saat jalan");
  if (nextAnim({ facing: "up", frame: 1 }, { ...none, up: true }, true).facing !== "idle")
    throw new Error("nextAnim: saat dialog harus idle");
}

export default function StoryWalk({ story }: { story: Story }) {
  const MAP_W = (story.mapW ?? 1672) * SCALE;
  const MAP_H = (story.mapH ?? 941) * SCALE;

  const viewportRef = useRef<HTMLDivElement>(null);
  const [vp, setVp] = useState({ w: 0, h: 0 });

  const [pos, setPos] = useState(() => ({
    x: ((story.startX ?? 50) / 100) * MAP_W,
    y: ((story.startY ?? 50) / 100) * MAP_H,
  }));
  const dir = useRef<Dir>({ up: false, down: false, left: false, right: false });
  const [anim, setAnim] = useState<Anim>({ facing: "idle", frame: 0 });

  const [narasiOpen, setNarasiOpen] = useState(!!story.narasi);
  const audioRef = useRef<HTMLAudioElement>(null);
  const playMusic = () => {
    const a = audioRef.current;
    if (a) {
      a.volume = 0.35;
      a.play().catch(() => {}); // diabaikan kalau browser blokir autoplay
    }
  };
  useEffect(() => {
    playMusic();
  }, []);

  const [visited, setVisited] = useState<string[]>([]);
  const [active, setActive] = useState<Spot | null>(null);
  const [line, setLine] = useState(0);
  const activeRef = useRef<Spot | null>(null);
  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  // Ukur viewport (responsif)
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const measure = () => setVp({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Loop gerak (dengan collision per-sumbu agar bisa nyusur tembok)
  useEffect(() => {
    // Konversi zona penghalang (% -> px)
    const rects = (story.blocked ?? []).map((r) => ({
      x1: (r.x1 / 100) * MAP_W,
      y1: (r.y1 / 100) * MAP_H,
      x2: (r.x2 / 100) * MAP_W,
      y2: (r.y2 / 100) * MAP_H,
    }));
    const blockedAt = (x: number, y: number) =>
      rects.some(
        (r) =>
          x > r.x1 - PR && x < r.x2 + PR && y > r.y1 - PR && y < r.y2 + PR,
      );

    let raf = 0;
    const loop = () => {
      const d = dir.current;
      if (!activeRef.current && (d.up || d.down || d.left || d.right)) {
        setPos(({ x, y }) => {
          let nx = x;
          let ny = y;
          if (d.up) ny -= SPEED;
          if (d.down) ny += SPEED;
          if (d.left) nx -= SPEED;
          if (d.right) nx += SPEED;

          // Cek per-sumbu: kalau sumbu X kena tembok batalkan X saja, dst.
          let fx = x;
          let fy = y;
          if (!blockedAt(nx, y)) fx = nx;
          if (!blockedAt(fx, ny)) fy = ny;

          return {
            x: clamp(fx, PR, MAP_W - PR),
            y: clamp(fy, PR, MAP_H - PR),
          };
        });
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [MAP_W, MAP_H, story.blocked]);

  // Animasi sprite: putar frame kaki ~7fps saat jalan horizontal.
  useEffect(() => {
    const id = setInterval(
      () => setAnim((a) => nextAnim(a, dir.current, !!activeRef.current)),
      140,
    );
    return () => clearInterval(id);
  }, []);

  // Keyboard (panah / WASD)
  useEffect(() => {
    const KEYS: Record<string, keyof Dir> = {
      ArrowUp: "up",
      KeyW: "up",
      ArrowDown: "down",
      KeyS: "down",
      ArrowLeft: "left",
      KeyA: "left",
      ArrowRight: "right",
      KeyD: "right",
    };
    const onDown = (e: KeyboardEvent) => {
      const k = KEYS[e.code];
      if (k) {
        dir.current[k] = true;
        e.preventDefault();
      }
    };
    const onUp = (e: KeyboardEvent) => {
      const k = KEYS[e.code];
      if (k) dir.current[k] = false;
    };
    window.addEventListener("keydown", onDown);
    window.addEventListener("keyup", onUp);
    return () => {
      window.removeEventListener("keydown", onDown);
      window.removeEventListener("keyup", onUp);
    };
  }, []);

  // Safety: lepas semua tombol saat pointer dilepas / window blur
  useEffect(() => {
    const clear = () => {
      dir.current = { up: false, down: false, left: false, right: false };
    };
    window.addEventListener("pointerup", clear);
    window.addEventListener("blur", clear);
    return () => {
      window.removeEventListener("pointerup", clear);
      window.removeEventListener("blur", clear);
    };
  }, []);

  const spotPx = (s: Spot) => ({
    x: (s.x / 100) * MAP_W,
    y: (s.y / 100) * MAP_H,
  });

  // Urutan dialog dikunci sesuai storyboard: NPC ke-i baru muncul kalau semua
  // NPC sebelumnya sudah diajak ngobrol. Yang belum terbuka disembunyikan.
  const isAvailable = (i: number) =>
    story.spots.slice(0, i).every((s) => visited.includes(s.id));

  const near =
    !active &&
    story.spots.find((s, i) => {
      if (!isAvailable(i)) return false;
      const p = spotPx(s);
      return Math.hypot(p.x - pos.x, p.y - pos.y) < THRESHOLD;
    });

  const offsetX = vp.w ? clamp(vp.w / 2 - pos.x, vp.w - MAP_W, 0) : 0;
  const offsetY = vp.h ? clamp(vp.h / 2 - pos.y, vp.h - MAP_H, 0) : 0;

  function openSpot(s: Spot) {
    setActive(s);
    setLine(0);
  }
  function advance() {
    const a = activeRef.current;
    if (!a) return;
    if (line + 1 < a.dialogue.length) {
      setLine(line + 1);
    } else {
      setVisited((v) => (v.includes(a.id) ? v : [...v, a.id]));
      setActive(null);
      setLine(0);
    }
  }

  const allVisited = story.spots.every((s) => visited.includes(s.id));
  const press = (k: keyof Dir, v: boolean) => () => {
    dir.current[k] = v;
  };

  return (
    <div className="pixel-sky flex flex-1 flex-col px-4 py-4">
      {/* Musik latar, looping selama di dalam level */}
      <audio ref={audioRef} src="/audio/meadow.mp3" loop preload="auto" />
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col gap-3">
        <div>
          <h1 className="font-pixel text-sm text-white [text-shadow:2px_2px_0_#000]">
            {story.title}
          </h1>
          <p className="mt-1 font-pixel-body text-base text-white/70">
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

        {/* VIEWPORT */}
        <div
          ref={viewportRef}
          className="relative min-h-0 w-full flex-1 touch-none select-none overflow-hidden border-[4px] border-black bg-black shadow-[5px_5px_0_0_#000]"
        >
          {/* World (map + npc + player) */}
          <div
            className="absolute left-0 top-0"
            style={{
              width: MAP_W,
              height: MAP_H,
              transform: `translate(${offsetX}px, ${offsetY}px)`,
              backgroundImage: `url(${story.map})`,
              backgroundSize: "100% 100%",
            }}
          >
            {/* Debug: MERAH = blocked (tak bisa dilewati), BIRU = front (di belakang bangunan) */}
            {DEBUG &&
              [
                ...(story.blocked ?? []).map((r) => ({ r, tone: "red" as const })),
                ...(story.front ?? []).map((r) => ({ r, tone: "blue" as const })),
              ].map(({ r, tone }, i) => (
                <div
                  key={`dbg-${tone}-${i}`}
                  className={`pointer-events-none absolute z-30 border-2 ${
                    tone === "red"
                      ? "border-red-500 bg-red-500/20"
                      : "border-blue-500 bg-blue-500/20"
                  }`}
                  style={{
                    left: `${r.x1}%`,
                    top: `${r.y1}%`,
                    width: `${r.x2 - r.x1}%`,
                    height: `${r.y2 - r.y1}%`,
                  }}
                />
              ))}

            {/* NPC: sprite kalau ada `sprite`, kalau tidak kotak berdenyut.
                NPC yang belum gilirannya (urutan storyboard) belum dimunculkan. */}
            {story.spots.map((s, i) => {
              if (!isAvailable(i)) return null;
              const p = spotPx(s);
              const done = visited.includes(s.id);
              return (
                <div
                  key={s.id}
                  className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1"
                  style={{ left: p.x, top: p.y }}
                >
                  {s.sprite ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={s.sprite}
                      alt=""
                      draggable={false}
                      className={`pointer-events-none h-12 w-auto ${done ? "opacity-50" : "animate-pulse"}`}
                    />
                  ) : (
                    <span
                      className={`block h-5 w-5 border-[3px] border-black ${
                        done ? "bg-green-400" : "animate-pulse bg-red-500"
                      }`}
                    />
                  )}
                  <span className="whitespace-nowrap border-[2px] border-black bg-white px-1 font-pixel text-[7px] text-black">
                    {s.label}
                  </span>
                </div>
              );
            })}

            {/* Player (sprite) — kaki di titik `pos` (anchor bawah-tengah) */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={SPRITES[anim.facing][anim.frame % SPRITES[anim.facing].length]}
              alt=""
              draggable={false}
              className="pointer-events-none absolute z-10 h-12 w-auto"
              style={{
                left: pos.x,
                top: pos.y,
                transform: `translate(-50%, -82%) scaleX(${anim.facing === "left" ? -1 : 1})`,
              }}
            />

            {/* Foreground: potong ulang map di zona `front` dan taruh DI ATAS pemain
                (z-20) supaya pemain tampak berjalan di belakang bangunan. */}
            {(story.front ?? []).map((r, i) => (
              <div
                key={`front-${i}`}
                className="pointer-events-none absolute z-20"
                style={{
                  left: `${r.x1}%`,
                  top: `${r.y1}%`,
                  width: `${r.x2 - r.x1}%`,
                  height: `${r.y2 - r.y1}%`,
                  backgroundImage: `url(${story.map})`,
                  backgroundSize: `${MAP_W}px ${MAP_H}px`,
                  backgroundPosition: `-${(r.x1 / 100) * MAP_W}px -${(r.y1 / 100) * MAP_H}px`,
                }}
              />
            ))}
          </div>

          {/* Prompt "Masuk" */}
          {near && (
            <button
              onClick={() => openSpot(near)}
              className="absolute left-1/2 top-3 -translate-x-1/2 border-[3px] border-black bg-pixel-yellow px-3 py-1 font-pixel text-[9px] text-black shadow-[3px_3px_0_0_#000]"
            >
              💬 Ngobrol: {near.label}
            </button>
          )}

          {/* D-PAD */}
          <div className="absolute bottom-3 left-1/2 grid -translate-x-1/2 grid-cols-3 grid-rows-3 gap-1">
            <span />
            <DPadBtn label="▲" k="up" press={press} />
            <span />
            <DPadBtn label="◀" k="left" press={press} />
            <span />
            <DPadBtn label="▶" k="right" press={press} />
            <span />
            <DPadBtn label="▼" k="down" press={press} />
            <span />
          </div>
        </div>

        <p className="text-center font-pixel text-[8px] text-white/50">
          D-pad / panah keyboard untuk berjalan. Dekati warga lalu tekan
          &quot;Ngobrol&quot;.
        </p>

        {/* Gate ke kuis */}
        {allVisited ? (
          <Link
            href={`/quiz/${story.id}`}
            className="nb-btn bg-pixel-blue text-white"
          >
            ✓ Uji Pemahaman →
          </Link>
        ) : (
          <p className="border-[3px] border-dashed border-white/40 px-3 py-2 text-center font-pixel text-[9px] text-white/60">
            Ngobrol dengan semua warga untuk membuka kuis
          </p>
        )}
        <Link
          href="/roadmap"
          className="text-center font-pixel-body text-lg text-white/60 underline"
        >
          Kembali ke Peta
        </Link>
      </div>

      {/* Narator: narasi pembuka saat pemain masuk level */}
      {narasiOpen && story.narasi && (
        <button
          onClick={() => {
            setNarasiOpen(false);
            playMusic();
          }}
          className="fixed inset-0 z-50 flex flex-col justify-center bg-black/70 p-4"
          aria-label="Mulai"
        >
          <div className="mx-auto w-full max-w-md">
            <div className="mb-2 inline-flex items-center gap-2 border-[3px] border-black bg-pixel-yellow px-3 py-1 font-pixel text-[10px] text-black shadow-[3px_3px_0_0_#000]">
              Narator
            </div>
            <div className="nb-box w-full bg-white p-5 text-left">
              <p className="font-pixel-body text-xl leading-relaxed text-black">
                {story.narasi}
              </p>
              <p className="mt-3 text-right font-pixel text-[8px] text-black/50">
                Tap untuk mulai ▶
              </p>
            </div>
          </div>
        </button>
      )}

      {/* Dialog overlay */}
      {active && (
        <button
          onClick={advance}
          className="fixed inset-0 z-50 flex flex-col justify-end bg-black/50 p-4"
          aria-label="Lanjut dialog"
        >
          <div
            className={`mx-auto flex w-full max-w-md flex-col ${
              active.dialogue[line].me ? "items-end" : "items-start"
            }`}
          >
            <div
              className={`mb-2 inline-flex items-center gap-2 border-[3px] border-black px-3 py-1 font-pixel text-[10px] shadow-[3px_3px_0_0_#000] ${
                active.dialogue[line].me
                  ? "bg-pixel-blue text-white"
                  : "bg-pixel-yellow text-black"
              }`}
            >
              {active.dialogue[line].speaker}
            </div>
            <div
              className={`nb-box w-[90%] p-5 text-left ${
                active.dialogue[line].me ? "bg-sky-100" : "bg-white"
              }`}
            >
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

function DPadBtn({
  label,
  k,
  press,
}: {
  label: string;
  k: keyof Dir;
  press: (k: keyof Dir, v: boolean) => () => void;
}) {
  return (
    <button
      onPointerDown={(e) => {
        e.preventDefault();
        press(k, true)();
      }}
      onPointerUp={(e) => {
        e.preventDefault();
        press(k, false)();
      }}
      onPointerLeave={press(k, false)}
      onPointerCancel={press(k, false)}
      onContextMenu={(e) => e.preventDefault()}
      className="grid h-10 w-10 place-items-center border-[3px] border-black bg-white font-pixel text-xs text-black shadow-[2px_2px_0_0_#000] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
    >
      {label}
    </button>
  );
}
