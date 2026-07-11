"use client";

import { usePathname } from "next/navigation";
import TopNav from "./TopNav";
import BottomNav from "./BottomNav";

// Rute "telanjang" tanpa nav (layar masuk / onboarding & mode bermain).
const BARE_ROUTES = ["/"];

export default function AppShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  // Onboarding & saat bermain story / kuis (fullscreen, tanpa nav)
  if (
    BARE_ROUTES.includes(pathname) ||
    pathname.startsWith("/story/") ||
    pathname.startsWith("/quiz/")
  ) {
    return <>{children}</>;
  }

  return (
    <>
      <TopNav />
      <div className="flex flex-1 flex-col pt-14 pb-[76px]">{children}</div>
      <BottomNav />
    </>
  );
}
