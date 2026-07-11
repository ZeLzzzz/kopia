"use client";

import Link from "next/link";
import { IconCheck, IconStar, IconLock } from "../components/PixelIcons";
import { useUser } from "../lib/userStore";

type QuestState = "done" | "current" | "locked";

type Quest = {
  id: string; // id kuis/story terkait
  title: string;
  subtitle: string;
  x: number; // posisi tengah node (px) di dalam kanvas selebar W
};

const W = 360; // lebar kanvas (phone-like)
const NODE = 64; // diameter node
const TOP = 48; // offset node pertama dari atas
const GAP = 132; // jarak vertikal antar node

// 6 checkpoint koperasi (kisah Wulan v2), berkelok (zigzag).
const QUESTS: Quest[] = [
  { id: "apa-itu-koperasi", title: "Mengenal Koperasi", subtitle: "Dimiliki anggota", x: 190 },
  { id: "koperasi-vs-bank", title: "Koperasi vs Bank", subtitle: "Anggota, bukan nasabah", x: 260 },
  { id: "simpanan", title: "Simpanan Anggota", subtitle: "Simpanan pokok & wajib", x: 95 },
  { id: "satu-suara", title: "Satu Suara, Satu Kekuatan", subtitle: "Satu orang, satu suara", x: 245 },
  { id: "profit-sharing", title: "Hari Bagi Hasil", subtitle: "Profit Sharing / SHU", x: 110 },
  { id: "perbandingan-akhir", title: "Perbandingan Akhir", subtitle: "Nasabah vs pemilik", x: 250 },
];

const cy = (i: number) => TOP + NODE / 2 + i * GAP; // titik tengah Y node ke-i
const CANVAS_H = cy(QUESTS.length - 1) + NODE / 2 + 40;

const NODE_STYLE: Record<QuestState, string> = {
  done: "bg-green-400 text-black",
  current: "bg-pixel-yellow text-black animate-pulse",
  locked: "bg-zinc-600 text-white/70",
};

function QuestIcon({ state }: { state: QuestState }) {
  if (state === "done") return <IconCheck size={30} />;
  if (state === "current") return <IconStar size={30} />;
  return <IconLock size={28} />;
}

// Satu segmen kurva (node i -> i+1) sebagai cubic Bézier ala Catmull-Rom.
function curveSegment(pts: { x: number; y: number }[], i: number) {
  const p0 = pts[i - 1] ?? pts[i];
  const p1 = pts[i];
  const p2 = pts[i + 1];
  const p3 = pts[i + 2] ?? pts[i + 1];
  const k = 6; // makin kecil -> belokan makin tajam
  const cp1x = p1.x + (p2.x - p0.x) / k;
  const cp1y = p1.y + (p2.y - p0.y) / k;
  const cp2x = p2.x - (p3.x - p1.x) / k;
  const cp2y = p2.y - (p3.y - p1.y) / k;
  return `M ${p1.x},${p1.y} C ${cp1x},${cp1y} ${cp2x},${cp2y} ${p2.x},${p2.y}`;
}

export default function RoadmapPage() {
  const { completed } = useUser();

  // Status node mengikuti progress tersimpan:
  // sudah lulus -> done, checkpoint berikutnya -> current, sisanya -> locked.
  const firstIncomplete = QUESTS.findIndex((q) => !completed.includes(q.id));
  const stateOf = (i: number): QuestState =>
    completed.includes(QUESTS[i].id)
      ? "done"
      : i === firstIncomplete
        ? "current"
        : "locked";
  const states = QUESTS.map((_, i) => stateOf(i));

  const pts = QUESTS.map((q, i) => ({ x: q.x, y: cy(i) }));

  // Indeks node terakhir yang sudah tercapai (bukan locked)
  let lastReached = 0;
  states.forEach((st, i) => {
    if (st !== "locked") lastReached = i;
  });

  const segs = pts.slice(0, -1).map((_, i) => curveSegment(pts, i));
  const donePath = segs.slice(0, lastReached).join(" ");
  const lockedPath = segs.slice(lastReached).join(" ");

  return (
    <div className="pixel-sky flex flex-1 flex-col items-center px-4 py-12">
      {/* Kanvas peta */}
      <div className="relative" style={{ width: W, height: CANVAS_H }}>
        {/* Garis penghubung melengkung (SVG) */}
        <svg
          className="pointer-events-none absolute inset-0"
          width={W}
          height={CANVAS_H}
          fill="none"
        >
          {lockedPath && (
            <path
              d={lockedPath}
              stroke="#71717a"
              strokeWidth={6}
              strokeLinecap="round"
              strokeDasharray="2 14"
            />
          )}
          {donePath && (
            <path
              d={donePath}
              stroke="#4ade80"
              strokeWidth={6}
              strokeLinecap="round"
            />
          )}
        </svg>

        {/* Node + label */}
        {QUESTS.map((q, i) => {
          const state = states[i];
          const left = q.x - NODE / 2;
          const top = cy(i) - NODE / 2;
          const labelRight = q.x < W / 2; // label di sisi yang lapang
          const locked = state === "locked";
          const href = `/story/${q.id}`;
          const nodeCls = `absolute grid place-items-center border-[4px] border-black font-pixel text-xl shadow-[5px_5px_0_0_#000] transition-transform ${
            locked
              ? "cursor-not-allowed"
              : "cursor-pointer hover:-translate-y-[2px] active:translate-x-[5px] active:translate-y-[5px] active:shadow-none"
          } ${NODE_STYLE[state]}`;
          const nodeStyle = { left, top, width: NODE, height: NODE };
          return (
            <div key={q.title}>
              {/* Node: terbuka -> link; terkunci -> tidak bisa diklik. */}
              {locked ? (
                <div className={nodeCls} style={nodeStyle} aria-label={q.title}>
                  <QuestIcon state={state} />
                </div>
              ) : (
                <Link
                  href={href}
                  className={nodeCls}
                  style={nodeStyle}
                  aria-label={q.title}
                >
                  <QuestIcon state={state} />
                </Link>
              )}

              {/* Label di samping node */}
              <div
                className="nb-box absolute max-w-[150px] px-3 py-2"
                style={{
                  top: cy(i) - 24,
                  ...(labelRight
                    ? { left: q.x + NODE / 2 + 16 }
                    : { right: W - (q.x - NODE / 2) + 16 }),
                }}
              >
                <p className="font-pixel text-[10px] leading-tight text-black">
                  {q.title}
                </p>
                <p className="mt-1 font-pixel-body text-base leading-none text-black/60">
                  {q.subtitle}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
