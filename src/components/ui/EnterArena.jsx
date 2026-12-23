"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import ArenaMark from "@/components/elements/ArenaMark";
import { photos } from "@/utils/site";

const clamp = (v) => Math.min(1, Math.max(0, v));
const ease = (t) => 1 - Math.pow(1 - t, 3);
const range = (p, a, b) => clamp((p - a) / (b - a));

/**
 * "Step into the Arena": a sticky scroll scene. The logo's ring becomes a portal
 * that opens from a small circle to the whole screen, the pillars rise inside it,
 * "THE" and "ARENA" part like gates, and "of Champions" lands on the far side.
 */
export default function EnterArena() {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const set = (p) => {
      const s = el.style;
      s.setProperty("--rise", ease(range(p, 0.02, 0.26)).toFixed(4));
      for (let i = 0; i < 4; i++) s.setProperty(`--b${i}`, ease(range(p, 0.04 + i * 0.05, 0.2 + i * 0.05)).toFixed(4));
      s.setProperty("--open", ease(range(p, 0.24, 0.72)).toFixed(4));
      s.setProperty("--final", ease(range(p, 0.68, 0.9)).toFixed(4));
      el.dataset.final = p > 0.75 ? "on" : "off";
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.dataset.static = "true";
      set(1);
      return;
    }

    let frame = 0;
    let visible = false;
    const update = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      const travel = r.height - window.innerHeight;
      set(travel > 0 ? clamp(-r.top / travel) : 1);
    };
    const onScroll = () => {
      if (visible && !frame) frame = requestAnimationFrame(update);
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) onScroll();
    });
    io.observe(el);
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <section ref={ref} className="enter-arena relative h-[320vh] bg-ink text-paper" aria-labelledby="enter-arena-title">
      <div className="bg-ink-lemon grain sticky top-0 h-[100svh] overflow-hidden">
        {/* The portal: the photo seen through the logo's ring */}
        <div className="arena-portal absolute inset-0">
          <Image src={photos.worshipWide} alt="" fill sizes="100vw" className="arena-portal-img object-cover" />
          <div className="absolute inset-0 bg-ink/30" />
          <div className="arena-portal-dim absolute inset-0 bg-gradient-to-t from-ink via-ink/60 to-ink/20" />
        </div>

        {/* Glowing rim that travels with the portal edge */}
        <span className="arena-rim pointer-events-none absolute left-1/2 top-1/2 rounded-full" aria-hidden="true" />

        {/* Pillars and horizon rising inside the portal */}
        <ArenaMark
          id="portal"
          ring={false}
          className="arena-portal-mark pointer-events-none absolute left-1/2 top-1/2"
          barStyle={(i) => ({ transform: `scaleY(var(--b${i}, 0))` })}
        />

        {/* The gates: THE ... ARENA */}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center md:flex-row" aria-hidden="true">
          <span className="arena-word arena-word-l display text-transparent [-webkit-text-stroke:2px_#f1ece4] text-[22vw] leading-none md:text-[15vw]">The</span>
          <span className="block h-[46vmin] w-[46vmin] shrink-0 md:h-[50vmin] md:w-[50vmin]" />
          <span className="arena-word arena-word-r display text-[22vw] leading-none md:text-[15vw]">Arena</span>
        </div>
        <p className="arena-kicker eyebrow pointer-events-none absolute inset-x-0 top-24 text-center text-paper/60 md:top-28">
          Scroll · Step inside
        </p>

        {/* The far side */}
        <div className="arena-final absolute inset-0 flex items-end">
          <div className="shell w-full pb-16 md:pb-24">
            <p className="pill border-paper/25 text-paper/85">You&rsquo;ve arrived</p>
            <h2 id="enter-arena-title" className="display mt-6 text-display-xl leading-[0.85]">
              The Arena
              <span className="accent text-lemon-grad block text-[0.55em] leading-[1.1]">of Champions.</span>
            </h2>
            <div className="mt-8 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <p className="max-w-md text-lg leading-relaxed text-paper/75">
                Every Sunday, a house full of ordinary people being raised into champions — in faith, in purpose, in life.
              </p>
              <Link href="#visit" className="btn-lemon self-start md:self-auto">
                Take your seat this Sunday
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
