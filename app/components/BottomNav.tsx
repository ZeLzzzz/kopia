"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconHome, IconMap, type PixelIconProps } from "./PixelIcons";

type NavItem = {
  href: string;
  label: string;
  Icon: (p: PixelIconProps) => React.ReactElement;
};

const ITEMS: NavItem[] = [
  { href: "/dashboard", label: "Home", Icon: IconHome },
  { href: "/roadmap", label: "Learn", Icon: IconMap },
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-50 border-t-[3px] border-black bg-white">
      <ul className="mx-auto flex max-w-md items-stretch justify-around">
        {ITEMS.map(({ href, label, Icon }) => {
          const active = pathname === href;
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex flex-col items-center gap-1 py-2 ${
                  active ? "text-black" : "text-black/55"
                }`}
              >
                {/* Kotak ikon: timbul + kuning saat aktif (neo-brutalism) */}
                <span
                  className={`grid place-items-center border-[3px] px-3 py-1 transition-all duration-100 ${
                    active
                      ? "-translate-y-1 border-black bg-pixel-yellow shadow-[3px_3px_0_0_#000]"
                      : "border-transparent"
                  }`}
                >
                  <Icon size={22} />
                </span>
                <span className="font-pixel text-[8px] leading-none">
                  {label}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
