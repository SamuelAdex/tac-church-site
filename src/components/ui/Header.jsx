"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { church, logos } from "@/utils/site";

const NAV = [
  { href: "/#about", label: "About" },
  { href: "/#visit", label: "Services" },
  { href: "/#events", label: "Events" },
  { href: "/school-of-ministry", label: "School of Ministry" },
  { href: "/#give", label: "Give" },
];

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const solid = scrolled && !open;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-[background-color,color,box-shadow] duration-500 ${
        solid ? "bg-bone/90 text-ink shadow-[0_1px_0_rgba(20,17,15,0.08)] backdrop-blur-md" : "bg-transparent text-paper"
      }`}
    >
      <div className="shell flex h-[4.5rem] items-center justify-between gap-6">
        <Link href="/" className="relative z-50 flex items-center gap-3" aria-label={`${church.name} — home`}>
          <Image
            src={solid ? logos.dark : logos.light}
            alt=""
            width={44}
            height={44}
            className="h-10 w-10 object-contain"
            priority
          />
          <span className={`hidden leading-none sm:block ${open ? "text-paper" : ""}`}>
            <span className="block font-serif text-[1.05rem] tracking-tight">The Arena of Champions</span>
            <span className="eyebrow mt-1 block !text-[0.6rem] opacity-60">Home of Champions</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-9 lg:flex" aria-label="Main">
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} className="text-[0.8rem] font-medium tracking-wide opacity-80 transition-opacity hover:opacity-100">
              {item.label}
            </Link>
          ))}
          <Link href="/#prayer" className={solid ? "btn-ink !py-2.5" : "btn-peach !py-2.5"}>
            Prayer request
          </Link>
        </nav>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="relative z-50 -mr-2 flex h-11 w-11 items-center justify-center lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
        >
          <span className="relative block h-3 w-6">
            <span
              className={`absolute left-0 h-px w-6 bg-current transition-transform duration-500 ease-out-expo ${
                open ? "top-1.5 rotate-45 text-paper" : "top-0"
              }`}
            />
            <span
              className={`absolute left-0 h-px w-6 bg-current transition-transform duration-500 ease-out-expo ${
                open ? "top-1.5 -rotate-45 text-paper" : "top-3"
              }`}
            />
          </span>
        </button>
      </div>

      {/* Mobile menu */}
      <div
        id="mobile-menu"
        className={`grain fixed inset-0 z-40 flex flex-col bg-ink text-paper transition-[opacity,visibility] duration-500 lg:hidden ${
          open ? "visible opacity-100" : "invisible opacity-0"
        }`}
      >
        <nav className="shell relative z-10 mt-28 flex flex-col" aria-label="Mobile">
          {[...NAV, { href: "/#prayer", label: "Prayer request" }].map((item, i) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className={`flex items-baseline gap-5 border-b border-paper/10 py-4 font-serif text-[2.1rem] font-light leading-none transition-[opacity,transform] duration-700 ease-out-expo ${
                open ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
              }`}
              style={{ transitionDelay: open ? `${120 + i * 50}ms` : "0ms" }}
            >
              <span className="eyebrow tabular text-peach">{String(i + 1).padStart(2, "0")}</span>
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="shell relative z-10 mt-auto pb-10 text-sm text-paper/60">
          <p>{church.address.line1}</p>
          <p>{church.address.line2}</p>
        </div>
      </div>
    </header>
  );
}
