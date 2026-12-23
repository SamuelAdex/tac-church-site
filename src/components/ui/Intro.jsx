"use client";

import { useEffect } from "react";
import ArenaMark from "@/components/elements/ArenaMark";

const KEY = "tac-intro-seen";
const TOTAL_MS = 4600; // intro plus the hero entrance it delays

// Runs while the page is still parsing, before first paint, so the overlay never flashes.
// Plays once per browser session, never under reduced motion.
const decide = `try{var d=document.documentElement;if(!d.dataset.intro){var r=window.matchMedia('(prefers-reduced-motion: reduce)').matches;if(r||sessionStorage.getItem('${KEY}')){d.dataset.intro='done'}else{d.dataset.intro='play';sessionStorage.setItem('${KEY}','1')}}}catch(e){}`;

const WORD = "CHAMPIONS";

function finish() {
  document.documentElement.dataset.intro = "done";
}

export default function Intro() {
  useEffect(() => {
    if (document.documentElement.dataset.intro !== "play") return;
    const id = setTimeout(finish, TOTAL_MS);
    return () => clearTimeout(id);
  }, []);

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: decide }} />
      <div className="intro">
        <div className="intro-gate border-b border-lemon/40" data-gate="top" />
        <div className="intro-gate border-t border-lemon/40" data-gate="bottom" />

        <div aria-hidden="true" className="intro-stage absolute inset-0 grid place-items-center overflow-hidden text-paper">
          {/* Floodlights snapping on from the stands */}
          <span
            className="floodlight intro-beam left-[-6%] top-[-30%]"
            style={{ "--beam-from": "-40deg", "--beam-to": "-22deg" }}
          />
          <span
            className="floodlight intro-beam right-[-6%] top-[-30%]"
            style={{ "--beam-from": "40deg", "--beam-to": "22deg" }}
          />

          <div className="relative flex flex-col items-center">
            <span className="absolute left-1/2 top-[min(17vmin,7.5rem)] h-[70vmin] w-[70vmin] -translate-x-1/2 -translate-y-1/2">
              <span className="intro-flash block h-full w-full rounded-full bg-[radial-gradient(circle,rgba(200,240,49,0.45),rgba(85,122,6,0.15)_45%,transparent_70%)]" />
            </span>
            <ArenaMark id="intro" animate className="relative h-[34vmin] w-[34vmin] max-h-60 max-w-60" />
            <p className="intro-sub eyebrow relative mt-8 tracking-[0.5em] text-paper/70">The Arena of</p>
            <p className="display relative mt-2 text-[15vw] leading-[0.85] md:text-[9rem]">
              {WORD.split("").map((c, i) => (
                <span key={i} className="intro-letter text-lemon-grad" style={{ "--i": i }}>
                  {c}
                </span>
              ))}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={finish}
          className="eyebrow absolute bottom-6 right-6 z-10 rounded-full border border-paper/25 px-4 py-2 text-paper/70 transition-colors hover:border-lemon hover:text-lemon"
        >
          Skip
        </button>
      </div>
    </>
  );
}
