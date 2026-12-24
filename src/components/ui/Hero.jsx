"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { Component, useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import Magnetic from "@/components/elements/Magnetic";
import { church, sundaySchedule } from "@/utils/site";
import { ARENA_READY, useIntroDone } from "@/utils/introSignal";

// three.js only ever runs in the browser, and only loads once the page is interactive.
const ArenaScene = dynamic(() => import("@/components/three/ArenaScene"), { ssr: false });

const EASE = [0.16, 1, 0.3, 1];

/** If WebGL is unavailable the hero keeps its static glow instead of crashing. */
class SceneBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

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


const lineV = {
  hidden: { y: "105%" },
  show: { y: "0%", transition: { duration: 1.25, ease: EASE } },
};
const letterV = {
  hidden: { y: "110%", rotate: 8 },
  show: { y: "0%", rotate: 0, transition: { duration: 1.1, ease: EASE } },
};
const fadeV = {
  hidden: { opacity: 0, y: 24, filter: "blur(10px)" },
  show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 1.1, ease: EASE } },
};

function Word({ text }) {
  return (
    <span className="line-mask" aria-hidden="true">
      <motion.span className="inline-block" variants={{ show: { transition: { staggerChildren: 0.045 } } }}>
        {text.split("").map((c, i) => (
          <motion.span key={i} className="inline-block origin-bottom-left" variants={letterV}>
            {c}
          </motion.span>
        ))}
      </motion.span>
    </span>
  );
}

export default function Hero() {
  const ref = useRef(null);
  const introDone = useIntroDone();
  const [sceneOn, setSceneOn] = useState(false);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const textY = useTransform(scrollYProgress, [0, 1], [0, -180]);
  const textOpacity = useTransform(scrollYProgress, [0, 0.65], [1, 0]);

  useEffect(() => {
    const on = () => setSceneOn(true);
    window.addEventListener(ARENA_READY, on);
    return () => window.removeEventListener(ARENA_READY, on);
  }, []);

  return (
    <section ref={ref} id="top" className="relative flex min-h-[100svh] flex-col overflow-hidden bg-ink text-paper">
      {/* Static glow: shown while three.js loads, and kept if WebGL is unavailable */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_45%,rgba(200,240,49,0.18),transparent_55%)]" aria-hidden="true" />

      <SceneBoundary>
        <ArenaScene
          className={`absolute inset-0 transition-opacity duration-[1500ms] ease-out ${sceneOn ? "opacity-100" : "opacity-0"}`}
        />
      </SceneBoundary>

      {/* Legibility: darken behind the words, leave the arena bright */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink via-ink/10 to-ink/40" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-0 hidden bg-gradient-to-r from-ink/75 via-ink/15 to-transparent lg:block" aria-hidden="true" />

      <motion.div
        style={{ y: textY, opacity: textOpacity }}
        initial="hidden"
        animate={introDone ? "show" : "hidden"}
        variants={{ show: { transition: { staggerChildren: 0.14, delayChildren: 0.9 } } }}
        className="shell relative z-10 mt-auto pb-10 pt-[46svh] md:pt-36"
      >
        <motion.p variants={fadeV}>
          <span className="pill border-paper/20 bg-ink/30 text-paper/85 backdrop-blur-sm">Welcome to The Arena of Champions</span>
        </motion.p>

        <h1 className="display mt-7 text-mega" aria-label="Raising Champions for global impact.">
          <motion.span className="block" variants={{ show: { transition: { staggerChildren: 0.12 } } }}>
            <Word text="Raising" />
          </motion.span>
          <motion.span className="block" variants={{ show: { transition: { staggerChildren: 0.12 } } }}>
            <Word text="Champions" />
          </motion.span>
          <span className="line-mask" aria-hidden="true">
            <motion.span variants={lineV} className="accent text-lemon-grad block text-[0.42em] leading-[1.05]">
              for global impact.
            </motion.span>
          </span>
        </h1>

        <div className="mt-10 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <motion.div variants={fadeV} className="max-w-md">
            <p className="text-lg leading-relaxed text-paper/75">
              The church with a difference — pointing people to the life of a champion. There&rsquo;s a seat for you this Sunday.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Magnetic>
                <Link href={church.watchLive} target="_blank" rel="noopener noreferrer" className="btn-lemon">
                  Watch live
                </Link>
              </Magnetic>
              <Magnetic>
                <Link href="#visit" className="btn-line-light backdrop-blur-sm">
                  Plan your visit
                </Link>
              </Magnetic>
            </div>
          </motion.div>

          <motion.div variants={fadeV} className="border-t border-paper/15 pt-6 lg:border-0 lg:pt-0">
            <NextService />
          </motion.div>
        </div>

        <motion.div variants={fadeV} className="mt-12 flex items-center gap-4 text-paper/50" aria-hidden="true">
          <span className="relative h-10 w-px overflow-hidden bg-paper/15">
            <motion.span
              className="absolute inset-x-0 top-0 h-1/2 bg-lemon-grad"
              animate={{ y: ["-100%", "220%"] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
            />
          </span>
          <span className="eyebrow">Scroll into the arena</span>
        </motion.div>
      </motion.div>
    </section>
  );
}
