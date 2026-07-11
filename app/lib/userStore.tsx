"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

// State user yang disimpan di localStorage (tanpa backend).
export type UserState = {
  name: string;
  xp: number;
  completed: string[]; // id checkpoint yang sudah lulus kuis
  streak: number; // hari beruntun aktif
  lastActive: string; // YYYY-MM-DD hari terakhir dibuka
};

const DEFAULT: UserState = {
  name: "",
  xp: 0,
  completed: [],
  streak: 0,
  lastActive: "",
};
const KEY = "kopia.user";

// Tanggal lokal -> "YYYY-MM-DD".
export function todayISO(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

// Streak baru saat pemain buka app hari ini: kemarin -> +1, hari sama -> tetap,
// bolong / baru -> mulai 1.
export function bumpStreak(
  streak: number,
  lastActive: string,
  today: string,
): number {
  if (lastActive === today) return Math.max(streak, 1);
  const y = new Date(today + "T00:00:00");
  y.setDate(y.getDate() - 1);
  if (lastActive === todayISO(y)) return streak + 1;
  return 1;
}

// ponytail: self-check (dev only) — tak ada test runner.
if (process.env.NODE_ENV !== "production") {
  if (bumpStreak(5, "2026-07-10", "2026-07-11") !== 6)
    throw new Error("streak: kemarin harus +1");
  if (bumpStreak(5, "2026-07-11", "2026-07-11") !== 5)
    throw new Error("streak: hari sama harus tetap");
  if (bumpStreak(5, "2026-07-01", "2026-07-11") !== 1)
    throw new Error("streak: bolong harus reset ke 1");
  if (bumpStreak(0, "", "2026-07-11") !== 1)
    throw new Error("streak: pemain baru harus 1");
}

type Ctx = UserState & {
  hydrated: boolean; // sudah selesai baca localStorage?
  setName: (name: string) => void;
  completeCheckpoint: (id: string, xp: number) => void;
  reset: () => void;
};

const UserContext = createContext<Ctx | null>(null);

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<UserState>(DEFAULT);
  const [hydrated, setHydrated] = useState(false);

  // Muat dari localStorage sekali di awal
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      // Hidrasi sekali dari localStorage. setState di effect disengaja: render
      // pertama (server & klien) wajib DEFAULT agar tak hydration-mismatch, nilai
      // tersimpan baru dimuat setelah mount. Lazy init tidak SSR-safe.
      const loaded: UserState = raw
        ? { ...DEFAULT, ...JSON.parse(raw) }
        : DEFAULT;
      const today = todayISO();
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setState({
        ...loaded,
        streak: bumpStreak(loaded.streak, loaded.lastActive, today),
        lastActive: today,
      });
    } catch {
      // abaikan kalau gagal parse
    }
    setHydrated(true);
  }, []);

  // Simpan tiap ada perubahan (setelah hydrate)
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      // abaikan kalau storage penuh/diblokir
    }
  }, [state, hydrated]);

  const setName = useCallback(
    (name: string) => setState((s) => ({ ...s, name })),
    [],
  );

  const completeCheckpoint = useCallback(
    (id: string, xp: number) =>
      setState((s) =>
        s.completed.includes(id)
          ? s
          : { ...s, completed: [...s.completed, id], xp: s.xp + xp },
      ),
    [],
  );

  const reset = useCallback(() => setState(DEFAULT), []);

  return (
    <UserContext.Provider
      value={{ ...state, hydrated, setName, completeCheckpoint, reset }}
    >
      {children}
    </UserContext.Provider>
  );
}

export function useUser(): Ctx {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error("useUser harus dipakai di dalam <UserProvider>");
  return ctx;
}
