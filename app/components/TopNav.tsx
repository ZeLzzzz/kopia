"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  IconCoin,
  IconMenu,
  IconClose,
  IconHome,
  IconMap,
  IconUser,
  IconCar,
  type PixelIconProps,
} from "./PixelIcons";
import { useUser } from "../lib/userStore";

type MenuItem = {
  href: string;
  label: string;
  Icon: (p: PixelIconProps) => React.ReactElement;
};

const MENU: MenuItem[] = [
  { href: "/dashboard", label: "Dashboard", Icon: IconHome },
  { href: "/roadmap", label: "Learning Map", Icon: IconMap },
  { href: "/profile", label: "Profile", Icon: IconUser },
];

export default function TopNav() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const { xp } = useUser();

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b-[3px] border-black bg-white">
      <div className="mx-auto flex h-14 max-w-md items-center justify-between px-3">
        {/* Logo */}
        <Link href="/dashboard" className="flex items-center gap-2" onClick={() => setOpen(false)}>
          <span className="grid h-8 w-8 place-items-center border-[3px] border-black bg-pixel-yellow text-black shadow-[3px_3px_0_0_#000]">
            <IconCar size={16} />
          </span>
          <span className="font-pixel text-sm text-black">KOPIA</span>
        </Link>

        {/* Info + tombol menu */}
        <div className="flex items-center gap-2">
          {/* Poin XP */}
          <span className="flex items-center gap-1 border-[3px] border-black bg-pixel-yellow px-2 py-1 font-pixel text-[10px] text-black shadow-[2px_2px_0_0_#000]">
            <IconCoin size={14} />
            {xp}
          </span>
          {/* Hamburger */}
          <button
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            className="grid h-9 w-9 place-items-center border-[3px] border-black bg-white text-black shadow-[3px_3px_0_0_#000] transition-all active:translate-x-[3px] active:translate-y-[3px] active:shadow-none"
          >
            {open ? <IconClose size={16} /> : <IconMenu size={16} />}
          </button>
        </div>
      </div>

      {/* Panel menu dropdown */}
      {open && (
        <>
          {/* overlay penutup */}
          <button
            className="fixed inset-0 top-14 -z-10 cursor-default bg-black/40"
            aria-hidden
            onClick={() => setOpen(false)}
          />
          <nav className="mx-auto max-w-md border-t-[3px] border-black bg-white p-3">
            <ul className="flex flex-col gap-2">
              {MENU.map(({ href, label, Icon }) => {
                const active = pathname === href;
                return (
                  <li key={href}>
                    <Link
                      href={href}
                      onClick={() => setOpen(false)}
                      aria-current={active ? "page" : undefined}
                      className={`flex items-center gap-3 border-[3px] border-black px-3 py-2 font-pixel text-[11px] shadow-[3px_3px_0_0_#000] transition-all active:translate-x-[3px] active:translate-y-[3px] active:shadow-none ${
                        active ? "bg-pixel-blue text-white" : "bg-white text-black"
                      }`}
                    >
                      <Icon size={20} />
                      {label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </>
      )}
    </header>
  );
}
