// Data dummy demo user (PRD §9). Dipakai bareng oleh TopNav & Dashboard
// supaya angka konsisten. Belum ada backend — cukup local state/JSON.

export type DemoUser = {
  contribution: number; // kontribusi virtual (Rp)
  rate: number; // rate simulasi
  participation: number; // faktor partisipasi
};

export const LEVELS = ["New Co-owner", "Smart Co-owner", "Community Builder"];

export const demoUser: DemoUser = {
  contribution: 50000,
  rate: 0.05,
  participation: 1.4,
};

// Formula simulasi edukatif (PRD §7): Kontribusi × Rate × Faktor Partisipasi
export function profitEstimate(u: DemoUser): number {
  return Math.round(u.contribution * u.rate * u.participation);
}

export function rupiah(n: number): string {
  return `Rp${n.toLocaleString("id-ID")}`;
}
