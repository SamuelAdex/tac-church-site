"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { Component, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion, useScroll, useTransform } from "framer-motion";
import Magnetic from "@/components/elements/Magnetic";
import { church, cld, photos, sundaySchedule } from "@/utils/site";
import { ARENA_READY, useIntroDone } from "@/utils/introSignal";

// three.js only ever runs in the browser, and only loads once the page is interactive.
const ArenaScene = dynamic(() => import("@/components/three/ArenaScene"), { ssr: false });

const EASE = [0.16, 1, 0.3, 1];

// Shown on the arena's big screens
const SCREENS = [
  cld("v1748796521/FB_IMG_1748600940909_rdtzlu.jpg", { trim: 0.2, w: 1024 }),
  cld("v1748796492/FB_IMG_1748600278734_sgh3uj.jpg", { trim: 0.2, w: 1024 }),
];

/** If WebGL is unavailable the hero shows a real photo of the house instead of crashing. */
class SceneBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    window.dispatchEvent(new Event(ARENA_READY)); // don't keep the intro waiting
  }
  render() {
    return this.state.failed ? <Image src={photos.worshipWide} alt="" fill sizes="100vw" className="object-cover" /> : this.props.children;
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

/** A caption that holds for one stretch of the walk. Hidden ones can't be clicked or tabbed to. */
function Beat({ progress, at, className = "", children }) {
  const [a, b, c, d] = at;
  const opacity = useTransform(progress, [a, b, c, d], [0, 1, 1, d > 1 ? 1 : 0]);
  const y = useTransform(progress, [a, b, c, d], [50, 0, 0, d > 1 ? 0 : -50]);
  const visibility = useTransform(opacity, (o) => (o < 0.02 ? "hidden" : "visible"));
  return (
    <motion.div style={{ opacity, y, visibility }} className={`absolute inset-x-0 z-10 motion-reduce:hidden ${className}`}>
      {children}
    </motion.div>
  );
}

/**
 * The Walk-Out. The section is a tall scroll track with the arena pinned inside it:
 * tunnel and headline → out into the crowd → the place on the stage that is yours.
 */
export default function Hero() {
  const ref = useRef(null);
  const introDone = useIntroDone();
  const [sceneOn, setSceneOn] = useState(false);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const textY = useTransform(scrollYProgress, [0, 0.16], [0, -90]);
  const textOpacity = useTransform(scrollYProgress, [0.02, 0.15], [1, 0]);
  const textVisibility = useTransform(textOpacity, (o) => (o < 0.02 ? "hidden" : "visible"));

  useEffect(() => {
    const on = () => setSceneOn(true);
    window.addEventListener(ARENA_READY, on);
    return () => window.removeEventListener(ARENA_READY, on);
  }, []);

  return (
    <section ref={ref} id="top" className="relative h-[380vh] bg-ink text-paper motion-reduce:h-auto">
      <div className="sticky top-0 h-[100svh] min-h-[36rem] overflow-hidden">
        {/* Light at the end of the tunnel, while three.js loads */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_38%,rgba(255,214,163,0.22),transparent_45%)]" aria-hidden="true" />

        <SceneBoundary>
          <ArenaScene
            progress={scrollYProgress}
            screens={SCREENS}
            className={`absolute inset-0 transition-opacity duration-[900ms] ease-out ${sceneOn ? "opacity-100" : "opacity-0"}`}
          />
        </SceneBoundary>

        {/* Legibility: darken under the words only */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-ink via-ink/55 to-transparent" aria-hidden="true" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-ink/70 to-transparent" aria-hidden="true" />

        {/* 1. In the tunnel */}
        <motion.div
          style={{ y: textY, opacity: textOpacity, visibility: textVisibility }}
          className="absolute inset-x-0 bottom-0 z-10 motion-reduce:!visible motion-reduce:!transform-none motion-reduce:!opacity-100"
        >
          <motion.div
            initial="hidden"
            animate={introDone ? "show" : "hidden"}
            variants={{ show: { transition: { staggerChildren: 0.14, delayChildren: 1.5 } } }}
            className="shell pb-8 md:pb-10"
          >
            <motion.p variants={fadeV} className="eyebrow text-center text-paper/80">
              Welcome to The Arena of Champions
            </motion.p>

            <h1
              className="display mt-4 text-center whitespace-nowrap text-[clamp(3.6rem,20vw,9rem)] leading-[0.84] md:text-[clamp(5rem,11.6vw,12.5rem)]"
              aria-label="Raising Champions for global impact."
            >
              <span className="flex flex-col items-center justify-center md:flex-row md:gap-[0.2em]">
                <motion.span className="block" variants={{ show: { transition: { staggerChildren: 0.12 } } }}>
                  <Word text="Raising" />
                </motion.span>
                <motion.span className="block" variants={{ show: { transition: { staggerChildren: 0.12 } } }}>
                  <Word text="Champions" />
                </motion.span>
              </span>
              <span className="line-mask !mb-[-0.06em]" aria-hidden="true">
                <motion.span variants={lineV} className="accent text-lemon-grad block pb-[0.22em] text-[0.4em] leading-[1.1]">
                  for global impact.
                </motion.span>
              </span>
            </h1>

            <motion.div variants={fadeV} className="mt-6 flex flex-col items-center gap-6 md:mt-4 md:flex-row md:items-end md:justify-between">
              <div className="flex flex-wrap justify-center gap-3">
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
              <p className="eyebrow hidden items-center gap-3 text-paper/70 motion-reduce:!hidden lg:flex" aria-hidden="true">
                <span className="relative h-8 w-px overflow-hidden bg-paper/20">
                  <motion.span
                    className="absolute inset-x-0 top-0 h-1/2 bg-lemon"
                    animate={{ y: ["-100%", "220%"] }}
                    transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
                  />
                </span>
                Scroll to walk out
              </p>
              <NextService />
            </motion.div>
          </motion.div>
        </motion.div>

        {/* 2. Out into the crowd */}
        <Beat progress={scrollYProgress} at={[0.38, 0.46, 0.6, 0.68]} className="bottom-0">
          <div className="shell pb-14 md:pb-16">
            <p className="display text-display-xl">
              You don&rsquo;t walk <span className="accent text-lemon-grad">alone.</span>
            </p>
            <p className="mt-5 max-w-md text-lg leading-relaxed text-paper/85">
              &ldquo;We are surrounded by so great a cloud of witnesses.&rdquo;
              <span className="eyebrow mt-2 block text-paper/60">Hebrews 12:1</span>
            </p>
          </div>
        </Beat>

        {/* 3. The place on the stage */}
        <Beat progress={scrollYProgress} at={[0.8, 0.9, 1, 1.01]} className="bottom-0">
          <div className="shell flex flex-col gap-7 pb-14 md:flex-row md:items-end md:justify-between md:pb-16">
            <h2 className="display text-display-xl">
              There&rsquo;s a place
              <span className="block">
                for you <span className="accent text-lemon-grad">this Sunday.</span>
              </span>
            </h2>
            <Link href="#visit" className="btn-lemon shrink-0 self-start md:mb-3 md:self-auto">
              Take your place
            </Link>
          </div>
        </Beat>
      </div>
    </section>
  );
}
