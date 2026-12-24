"use client";

import { animate, motion, useMotionValue, useTransform } from "framer-motion";
import { useEffect, useState } from "react";
import { BARS } from "@/components/elements/ArenaMark";
import { ARENA_READY, finishIntro } from "@/utils/introSignal";

const KEY = "tac-intro-seen";
const EASE = [0.16, 1, 0.3, 1];
const GATE = [0.76, 0, 0.24, 1];
const MIN_MS = 2600; // long enough to read, short enough not to annoy
const MAX_MS = 7000; // never hold the page hostage to a slow GPU

// Runs while the page is still parsing, before first paint, so the overlay never flashes.
// Plays once per browser session, never under reduced motion.
const decide = `try{var d=document.documentElement;if(!d.dataset.intro){var r=window.matchMedia('(prefers-reduced-motion: reduce)').matches;if(r||sessionStorage.getItem('${KEY}')){d.dataset.intro='done'}else{d.dataset.intro='play';sessionStorage.setItem('${KEY}','1')}}}catch(e){}`;

const WORD = "CHAMPIONS";

export default function Intro() {
  const [phase, setPhase] = useState("load"); // load → exit → gone
  const count = useMotionValue(0);
  const label = useTransform(count, (v) => String(Math.round(v)).padStart(3, "0"));

  useEffect(() => {
    if (document.documentElement.dataset.intro !== "play") {
      setPhase("gone");
      return;
    }
    const t0 = performance.now();
    let ready = false;
    // Count steadily toward 90 while three.js loads; the last 10 wait for the first frame.
    const creep = animate(count, 90, { duration: 2.2, ease: "easeOut" });
    const go = () => {
      creep.stop();
      animate(count, 100, { duration: 0.5, ease: "easeOut" });
      setTimeout(() => setPhase((p) => (p === "load" ? "exit" : p)), 550);
    };
    const onReady = () => {
      if (ready) return;
      ready = true;
      setTimeout(go, Math.max(0, MIN_MS - (performance.now() - t0)));
    };
    window.addEventListener(ARENA_READY, onReady);
    const cap = setTimeout(onReady, MAX_MS);
    return () => {
      creep.stop();
      clearTimeout(cap);
      window.removeEventListener(ARENA_READY, onReady);
    };
  }, [count]);

  useEffect(() => {
    if (phase !== "exit") return;
    // the arena starts assembling as the gates part
    finishIntro();
    const id = setTimeout(() => setPhase("gone"), 1300);
    return () => clearTimeout(id);
  }, [phase]);

  const exiting = phase === "exit";

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: decide }} />
      {phase !== "gone" && (
        <div className="intro" data-exiting={exiting ? "" : undefined}>
          <motion.div
            className="absolute inset-x-0 top-0 h-[50.5%] border-b border-lemon/40 bg-ink"
            animate={exiting ? { y: "-100%" } : { y: 0 }}
            transition={{ duration: 1.1, ease: GATE, delay: 0.15 }}
          />
          <motion.div
            className="absolute inset-x-0 bottom-0 h-[50.5%] border-t border-lemon/40 bg-ink"
            animate={exiting ? { y: "100%" } : { y: 0 }}
            transition={{ duration: 1.1, ease: GATE, delay: 0.15 }}
          />

          <motion.div
            aria-hidden="true"
            className="absolute inset-0 grid place-items-center overflow-hidden text-paper"
            animate={exiting ? { opacity: 0, scale: 1.15, filter: "blur(12px)" } : { opacity: 1, scale: 1, filter: "blur(0px)" }}
            transition={{ duration: 0.6, ease: "easeIn" }}
          >
            <div className="relative flex flex-col items-center">
              <motion.span
                className="absolute left-1/2 top-[min(17vmin,7.5rem)] -ml-[35vmin] -mt-[35vmin] h-[70vmin] w-[70vmin] rounded-full bg-[radial-gradient(circle,rgba(200,240,49,0.4),rgba(85,122,6,0.12)_45%,transparent_70%)]"
                initial={{ opacity: 0, scale: 0.4 }}
                animate={{ opacity: [0, 1, 0.6], scale: 1 }}
                transition={{ duration: 1.4, ease: EASE, delay: 1.2 }}
              />

              <svg viewBox="-1.05 -1.05 2.1 2.1" className="relative h-[34vmin] max-h-60 w-[34vmin] max-w-60">
                <defs>
                  <linearGradient id="intro-g" x1="0" y1="-1" x2="0" y2="1" gradientUnits="userSpaceOnUse">
                    <stop offset="0" stopColor="#ecff8f" />
                    <stop offset="0.5" stopColor="#c8f031" />
                    <stop offset="1" stopColor="#6e9608" />
                  </linearGradient>
                </defs>
                {/* drawn with an overshooting dash: Chrome measures pathLength on arcs slightly short */}
                <motion.path
                  d="M 0 -0.969 A 0.969 0.969 0 1 1 0 0.969 A 0.969 0.969 0 1 1 0 -0.969"
                  fill="none"
                  stroke="url(#intro-g)"
                  strokeWidth="0.062"
                  pathLength="1"
                  strokeDasharray="1.15 1.15"
                  initial={{ strokeDashoffset: 1.15 }}
                  animate={{ strokeDashoffset: 0 }}
                  transition={{ duration: 1.1, ease: [0.65, 0, 0.35, 1] }}
                />
                <motion.path
                  d="M -0.84 0.43 Q 0 0.12 0.85 0.4"
                  fill="none"
                  stroke="url(#intro-g)"
                  strokeWidth="0.065"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.8, ease: [0.65, 0, 0.35, 1], delay: 0.45 }}
                />
                {BARS.map(([x1, x2, tl, tr], i) => (
                  <motion.polygon
                    key={i}
                    points={`${x1},0.28 ${x1},${tl} ${x2},${tr} ${x2},0.28`}
                    fill="url(#intro-g)"
                    style={{ transformBox: "fill-box", transformOrigin: "50% 100%" }}
                    initial={{ scaleY: 0 }}
                    animate={{ scaleY: 1 }}
                    transition={{ duration: 0.8, ease: EASE, delay: 0.75 + i * 0.11 }}
                  />
                ))}
              </svg>

              <motion.p
                className="eyebrow relative mt-8 tracking-[0.5em] text-paper/70"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: EASE, delay: 1.1 }}
              >
                The Arena of
              </motion.p>
              <p className="display relative mt-2 text-[15vw] leading-[0.85] md:text-[9rem]">
                {WORD.split("").map((c, i) => (
                  <motion.span
                    key={i}
                    className="text-lemon-grad inline-block"
                    initial={{ opacity: 0, y: "0.5em", filter: "blur(8px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    transition={{ duration: 0.7, ease: EASE, delay: 1.2 + i * 0.045 }}
                  >
                    {c}
                  </motion.span>
                ))}
              </p>
            </div>

            <div className="absolute bottom-6 left-6 flex items-baseline gap-3 md:bottom-8 md:left-8">
              <motion.span className="display text-5xl leading-none tabular text-paper md:text-7xl">{label}</motion.span>
              <span className="eyebrow text-paper/45">Entering the arena</span>
            </div>
          </motion.div>

          <button
            type="button"
            onClick={() => setPhase("exit")}
            className="eyebrow absolute bottom-6 right-6 z-10 rounded-full border border-paper/25 px-4 py-2 text-paper/70 transition-colors hover:border-lemon hover:text-lemon md:bottom-8 md:right-8"
          >
            Skip
          </button>
        </div>
      )}
    </>
  );
}
