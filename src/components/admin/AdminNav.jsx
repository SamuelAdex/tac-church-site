"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { logout } from "@/app/admin/actions";
import logo from "@/public/assets/logo/icon-white.png";

const TABS = [
  { href: "/admin/events", label: "Events" },
  { href: "/admin/testimonies", label: "Testimonies" },
];

export default function AdminNav() {
  const path = usePathname();
  return (
    <header className="sticky top-0 z-30 bg-ink text-paper">
      <div className="shell flex h-16 !max-w-5xl items-center gap-5 md:gap-8">
        <Image src={logo} alt="The Arena of Champions" className="h-9 w-auto" sizes="60px" />
        <nav aria-label="Dashboard" className="flex h-full gap-5 md:gap-7">
          {TABS.map((t) => {
            const on = path.startsWith(t.href);
            return (
              <Link
                key={t.href}
                href={t.href}
                aria-current={on ? "page" : undefined}
                className={`flex h-full items-center border-b-2 pt-0.5 text-sm font-semibold transition-colors ${
                  on ? "border-lemon text-paper" : "border-transparent text-paper/60 hover:text-paper"
                }`}
              >
                {t.label}
              </Link>
            );
          })}
        </nav>
        <div className="ml-auto flex items-center gap-5 text-sm text-paper/70">
          <a href="/" target="_blank" rel="noopener" className="hidden hover:text-paper sm:block">
            View website
          </a>
          <form action={logout}>
            <button type="submit" className="py-2 hover:text-paper">
              Sign out
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
