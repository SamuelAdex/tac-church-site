"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { church, heroSlides, sundaySchedule } from "@/utils/site";

const SLIDE_MS = 7000;

/** Works out the next Sunday service (or whether one is on now) in West Africa Time. */
function getServiceStatus(nowMs) {
  const { firstStart, lastEnd, utcOffsetHours } = sundaySchedule;
  const offset = utcOffsetHours * 3600_000;
  const local = new Date(nowMs + offset); // read with UTC getters = local church time
  const day = local.getUTCDay();
  const minutes = local.getUTCHours() * 60 + local.getUTCMinutes();
  const start = firstStart.h * 60 + firstStart.m;
  const end = lastEnd.h * 60 + lastEnd.m;

  if (day === 0 && minutes >= start && minutes < end) return { live: true };

  let daysAhead = (7 - day) % 7;
  if (day === 0 && minutes >= end) daysAhead = 7;
  const target = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate() + daysAhead, firstStart.h, firstStart.m) - offset;
  const diff = Math.max(0, target - nowMs);
  return {
    live: false,
    days: Math.floor(diff / 86_400_000),
    hours: Math.floor((diff % 86_400_000) / 3_600_000),
    mins: Math.floor((diff % 3_600_000) / 60_000),
  };
}

function NextService() {
  const [status, setStatus] = useState(null);

  useEffect(() => {
    const tick = () => setStatus(getServiceStatus(Date.now()));
    tick();
    const id = setInterval(tick, 30_000);
    return () => clearInterval(id);
  }, []);

  if (!status) return <div className="h-[4.5rem]" aria-hidden="true" />;

  if (status.live) {
    return (
      <Link href={church.watchLive} target="_blank" rel="noopener noreferrer" className="group flex items-center gap-5">
        <span className="live-dot grid h-3 w-3 place-items-center rounded-full bg-lemon-grad text-lemon" />
        <span>
          <span className="eyebrow block text-lemon">Live now</span>
          <span className="display mt-1 block text-3xl">
            Sunday service <span className="inline-block transition-transform group-hover:translate-x-1">→</span>
          </span>
        </span>
      </Link>
    );
  }

  const units = [
    { v: status.days, l: "Days" },
    { v: status.hours, l: "Hrs" },
    { v: status.mins, l: "Min" },
  ];

  return (
    <Link href="#visit" className="group flex items-end gap-6">
      <span>
        <span className="eyebrow block text-paper/55">Next service</span>
        <span className="mt-1 block text-sm text-paper/80">Sunday · 7:00 AM</span>
      </span>
      <span className="flex items-end gap-4" aria-label={`Starts in ${status.days} days, ${status.hours} hours and ${status.mins} minutes`}>
        {units.map((u) => (
          <span key={u.l} className="text-center">
            <span className="display block text-[2.6rem] leading-none tabular">{String(u.v).padStart(2, "0")}</span>
            <span className="eyebrow mt-1 block !text-[0.55rem] text-paper/50">{u.l}</span>
          </span>
        ))}
      </span>
    </Link>
  );
}

export default function Hero() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const id = setTimeout(() => setActive((i) => (i + 1) % heroSlides.length), SLIDE_MS);
    return () => clearTimeout(id);
  }, [active]);

  return (
    <section id="top" className="grain relative flex min-h-[100svh] flex-col overflow-hidden bg-ink text-paper">
      {/* Slides */}
      <div className="absolute inset-0" aria-hidden="true">
        {heroSlides.map((s, i) => (
          <div
            key={s.src}
            className={`absolute inset-0 transition-opacity duration-[1400ms] ease-out ${i === active ? "opacity-100" : "opacity-0"}`}
          >
            <Image
              key={i === active ? `on-${active}` : `off-${i}`}
              src={s.src}
              alt=""
              fill
              priority={i === 0}
              sizes="100vw"
              className={`object-cover object-[50%_35%] ${i === active ? "kenburns" : ""}`}
            />
          </div>
        ))}
        <div className="absolute inset-0 bg-ink/45" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/30 to-ink/70" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_15%_100%,rgba(200,240,49,0.2),transparent_55%)]" />
        {/* Stadium floodlights */}
        <span className="floodlight left-[-12%] md:left-[-4%]" data-side="left" />
        <span className="floodlight right-[-12%] md:right-[-4%]" data-side="right" />
      </div>

      <div className="shell relative z-10 mt-auto pb-8 pt-36">
        <p className="fade-up">
          <span className="pill border-paper/20 text-paper/85">Welcome to The Arena of Champions</span>
        </p>

        <h1 className="display mt-7 text-mega">
          <span className="line-mask">
            <span className="line-rise" style={{ "--delay": "100ms" }}>
              Raising
            </span>
          </span>
          <span className="line-mask">
            <span className="line-rise" style={{ "--delay": "220ms" }}>
              Champions
            </span>
          </span>
          <span className="line-mask">
            <span className="accent line-rise block text-[0.42em] leading-[1.05] text-lemon-grad" style={{ "--delay": "360ms" }}>
              for global impact.
            </span>
          </span>
        </h1>

        <div className="mt-10 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="fade-up max-w-md" style={{ "--delay": "500ms" }}>
            <p className="text-lg leading-relaxed text-paper/75">
              The church with a difference — pointing people to the life of a champion. There&rsquo;s a seat for you this Sunday.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href={church.watchLive} target="_blank" rel="noopener noreferrer" className="btn-lemon">
                Watch live
              </Link>
              <Link href="#visit" className="btn-line-light">
                Plan your visit
              </Link>
            </div>
          </div>

          <div className="fade-up border-t border-paper/15 pt-6 lg:border-0 lg:pt-0" style={{ "--delay": "650ms" }}>
            <NextService />
          </div>
        </div>

        {/* Slide indicators */}
        <div className="fade-up mt-12 flex items-center gap-6" style={{ "--delay": "800ms" }}>
          <div className="flex flex-1 gap-2">
            {heroSlides.map((s, i) => (
              <button
                key={s.src}
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Show photo ${i + 1}: ${s.caption}`}
                aria-current={i === active}
                className="group relative h-6 flex-1"
              >
                <span className="absolute inset-x-0 top-1/2 h-px bg-paper/20 transition-colors group-hover:bg-paper/40" />
                {i === active && (
                  <span
                    key={active}
                    className="slide-progress absolute inset-x-0 top-1/2 h-px bg-lemon-grad"
                    style={{ "--slide-ms": `${SLIDE_MS}ms` }}
                  />
                )}
                {i < active && <span className="absolute inset-x-0 top-1/2 h-px bg-paper/60" />}
              </button>
            ))}
          </div>
          <p className="eyebrow hidden w-48 text-right text-paper/55 sm:block" aria-live="polite">
            {heroSlides[active].caption}
          </p>
        </div>
      </div>
    </section>
  );
}
