"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { Quiz } from "../lib/quizzes";
import { IconCheck, IconClose, IconStar, IconCoin } from "./PixelIcons";
import { useUser } from "../lib/userStore";

type Phase = "intro" | "quiz" | "done";

// Ambang lulus. Dengan kuis 2 soal, ini berarti harus benar keduanya.
const PASS_RATIO = 0.6;

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="pixel-sky flex flex-1 flex-col px-4 py-6">
      <div className="mx-auto flex w-full max-w-md flex-col gap-4">{children}</div>
    </div>
  );
}

export default function QuizRunner({ quiz }: { quiz: Quiz }) {
  const [phase, setPhase] = useState<Phase>("intro");
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [correct, setCorrect] = useState(0);
  const { completeCheckpoint } = useUser();

  const total = quiz.questions.length;
  const minCorrect = Math.ceil(total * PASS_RATIO); // benar minimal untuk lulus
  const passed = correct >= minCorrect;

  // Simpan progress HANYA kalau lulus (idempotent di store). Jawaban salah
  // semua -> tidak dapat XP & checkpoint tidak terbuka.
  useEffect(() => {
    if (phase === "done" && passed) completeCheckpoint(quiz.id, quiz.xp);
  }, [phase, passed, quiz.id, quiz.xp, completeCheckpoint]);

  const question = quiz.questions[idx];
  const answered = selected !== null;

  function choose(i: number) {
    if (answered) return;
    setSelected(i);
    if (i === question.answer) setCorrect((c) => c + 1);
  }

  function next() {
    if (idx + 1 < total) {
      setIdx(idx + 1);
      setSelected(null);
    } else {
      setPhase("done");
    }
  }

  function restart() {
    setIdx(0);
    setSelected(null);
    setCorrect(0);
    setPhase("quiz");
  }

  // ---------- MATERI SINGKAT ----------
  if (phase === "intro") {
    return (
      <Shell>
        <div className="nb-box p-5">
          <p className="font-pixel text-[9px] text-pixel-blue">MATERI SINGKAT</p>
          <h1 className="mt-2 font-pixel text-sm text-black">{quiz.title}</h1>
          <p className="mt-4 font-pixel-body text-lg leading-relaxed text-black/80">
            {quiz.intro}
          </p>
        </div>
        <button
          onClick={() => setPhase("quiz")}
          className="nb-btn bg-pixel-blue text-white"
        >
          Mulai Kuis ({total} soal)
        </button>
        <Link
          href="/roadmap"
          className="text-center font-pixel-body text-lg text-white/70 underline"
        >
          Kembali ke Peta
        </Link>
      </Shell>
    );
  }

  // ---------- SELESAI ----------
  if (phase === "done") {
    // LULUS -> dapat XP & checkpoint terbuka
    if (passed) {
      return (
        <Shell>
          <div className="nb-box flex flex-col items-center gap-3 p-6 text-center">
            <span className="animate-bounce text-green-500">
              <IconStar size={48} />
            </span>
            <h1 className="font-pixel text-base text-black">Checkpoint Selesai!</h1>
            <p className="font-pixel-body text-xl text-black/70">
              Benar {correct} dari {total} soal
            </p>
            <span className="flex items-center gap-2 border-[3px] border-black bg-pixel-yellow px-4 py-2 font-pixel text-xs text-black shadow-[3px_3px_0_0_#000]">
              <IconCoin size={16} /> +{quiz.xp} XP
            </span>
          </div>
          <Link href="/roadmap" className="nb-btn bg-pixel-blue text-white">
            Lanjut ke Peta
          </Link>
        </Shell>
      );
    }

    // BELUM LULUS -> tanpa XP, ulangi kuis
    return (
      <Shell>
        <div className="nb-box flex flex-col items-center gap-3 p-6 text-center">
          <span className="text-red-500">
            <IconClose size={44} />
          </span>
          <h1 className="font-pixel text-base text-black">Belum Lulus</h1>
          <p className="font-pixel-body text-xl text-black/70">
            Benar {correct} dari {total} soal
          </p>
          <p className="font-pixel-body text-lg text-black/60">
            Perlu benar minimal {minCorrect} soal untuk lanjut. Belum dapat XP —
            coba lagi, kamu pasti bisa!
          </p>
        </div>
        <button onClick={restart} className="nb-btn bg-pixel-blue text-white">
          Ulangi Kuis
        </button>
        <Link
          href="/roadmap"
          className="text-center font-pixel-body text-lg text-white/70 underline"
        >
          Kembali ke Peta
        </Link>
      </Shell>
    );
  }

  // ---------- KUIS ----------
  const progress = ((idx + (answered ? 1 : 0)) / total) * 100;
  const isCorrect = selected === question.answer;

  return (
    <Shell>
      {/* Progress bar */}
      <div className="flex items-center gap-2">
        <div className="h-3 flex-1 border-[3px] border-black bg-white">
          <div
            className="h-full bg-green-400 transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>
        <span className="font-pixel text-[9px] text-white">
          {idx + 1}/{total}
        </span>
      </div>

      {/* Soal */}
      <div className="nb-box p-5">
        <h2 className="font-pixel text-[11px] leading-relaxed text-black">
          {question.q}
        </h2>
      </div>

      {/* Pilihan */}
      <div className="flex flex-col gap-3">
        {question.options.map((opt, i) => {
          const isAnswer = i === question.answer;
          const isSelected = i === selected;
          let tone = "bg-white text-black";
          if (answered && isAnswer) tone = "bg-green-400 text-black";
          else if (answered && isSelected) tone = "bg-red-400 text-black";
          else if (answered) tone = "bg-white text-black/40";
          return (
            <button
              key={i}
              onClick={() => choose(i)}
              disabled={answered}
              className={`flex items-center justify-between gap-2 border-[3px] border-black px-4 py-3 text-left font-pixel-body text-lg shadow-[4px_4px_0_0_#000] transition-all ${
                !answered
                  ? "active:translate-x-[4px] active:translate-y-[4px] active:shadow-none"
                  : ""
              } ${tone}`}
            >
              <span>{opt}</span>
              {answered && isAnswer && <IconCheck size={18} />}
              {answered && isSelected && !isAnswer && <IconClose size={16} />}
            </button>
          );
        })}
      </div>

      {/* Feedback */}
      {answered && (
        <div
          className={`border-[3px] border-black p-4 shadow-[4px_4px_0_0_#000] ${
            isCorrect ? "bg-green-200" : "bg-red-200"
          }`}
        >
          <p className="font-pixel text-[10px] text-black">
            {isCorrect ? "✓ Benar!" : "✗ Belum tepat"}
          </p>
          <p className="mt-2 font-pixel-body text-lg text-black/80">
            {question.explain}
          </p>
          <button
            onClick={next}
            className="nb-btn mt-4 w-full bg-pixel-blue text-white"
          >
            {idx + 1 < total ? "Lanjut" : "Selesai"}
          </button>
        </div>
      )}
    </Shell>
  );
}
