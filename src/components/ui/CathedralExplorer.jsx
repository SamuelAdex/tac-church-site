"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { Component, useCallback, useEffect, useRef, useState } from "react";
import { TbArrowLeft, TbArrowRight, TbMinus, TbMoon, TbPlus, TbSun } from "react-icons/tb";
import cathedral from "@/public/assets/img/cathedral.jpg";
import Modal from "@/components/elements/Modal";
import SupportUsButton from "@/components/elements/SupportBtn";
import { stops } from "@/utils/cathedral";
import { cld } from "@/utils/site";

// three.js only ever runs in the browser.
const CathedralScene = dynamic(() => import("@/components/three/CathedralScene"), { ssr: false });

// Shown on the auditorium's big screens
const SCREENS = [
  cld("v1748796521/FB_IMG_1748600940909_rdtzlu.jpg", { extra: "c_fill,ar_16:9,g_north", w: 1024 }),
  cld("v1748796492/FB_IMG_1748600278734_sgh3uj.jpg", { extra: "c_fill,ar_16:9,g_north", w: 1024 }),
];

/** Without WebGL the page shows a still of the model; reading and giving still work. */
class SceneBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFail();
  }
  render() {
    return this.state.failed ? <Image src={cathedral} alt="" fill sizes="100vw" className="object-cover" /> : this.props.children;
  }
}

// Blurring over a moving picture is slow on phones, so they get a darker plain panel
const glass = "border border-paper/15 bg-ink/80 text-paper md:bg-ink/70 md:backdrop-blur-md";

export default function CathedralExplorer() {
  const [index, setIndex] = useState(null); // set once the address has been read
  const [night, setNight] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [fading, setFading] = useState(false);
  const [giveOpen, setGiveOpen] = useState(false);
  const pins = useRef({});
  const zoom = useRef(0);
  const dock = useRef(null);
  const stop = stops[index ?? 0];

  // /cathedral#auditorium opens straight in the auditorium
  useEffect(() => {
    const read = () => setIndex(Math.max(0, stops.findIndex((s) => `#${s.id}` === window.location.hash)));
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);

  const go = useCallback((i) => {
    const next = (i + stops.length) % stops.length;
    setIndex(next);
    window.history.replaceState(window.history.state, "", next ? `#${stops[next].id}` : window.location.pathname);
  }, []);

  // keep the chosen place in view in the dock
  useEffect(() => {
    const el = dock.current?.querySelector("[aria-current=true]");
    if (el) dock.current.scrollTo({ left: el.offsetLeft - (dock.current.clientWidth - el.offsetWidth) / 2, behavior: "smooth" });
  }, [index]);

  const onReady = useCallback(() => setReady(true), []);
  const closeGive = useCallback(() => setGiveOpen(false), []);
  const round = `${glass} grid h-11 w-11 place-items-center rounded-full text-lg transition-colors hover:bg-paper hover:text-ink`;

  return (
    <main data-lenis-prevent className="fixed inset-0 overflow-hidden bg-ink text-paper">
      <h1 className="sr-only">The Cathedral Project: explore the church building in 3D</h1>

      <div className="absolute inset-0" role="img" aria-label={`3D model of the cathedral. Now showing: ${stop.title}. ${stop.text}`}>
        {index !== null && (
          <SceneBoundary onFail={() => (setFailed(true), setReady(true))}>
            <CathedralScene stopId={stop.id} night={night} screens={SCREENS} pins={pins} zoom={zoom} paused={giveOpen} onReady={onReady} onFade={setFading} />
          </SceneBoundary>
        )}
      </div>

      {/* labels pinned to the model */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {stops.map((s, i) =>
          s.pin ? (
            <div key={s.id} ref={(el) => (pins.current[s.id] = el)} data-on="0" className="pin absolute left-0 top-0">
              <button type="button" onClick={() => go(i)} className={`${glass} pin-label`}>
                <span className="h-1.5 w-1.5 rounded-full bg-lemon" aria-hidden="true" />
                {s.label}
              </button>
            </div>
          ) : null
        )}
      </div>

      {/* scrims keep the menu and the words readable over a bright sky */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-ink/75 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-96 bg-gradient-to-t from-ink/95 via-ink/60 to-transparent md:h-72 md:from-ink/85 md:via-ink/35" />
      <div className="pointer-events-none absolute bottom-0 left-0 h-[26rem] w-[44rem] max-w-full bg-[radial-gradient(ellipse_at_0%_100%,rgba(11,10,9,0.8),transparent_70%)]" />

      <div className={`pointer-events-none absolute inset-0 grid place-items-center bg-ink transition-opacity duration-[400ms] ${fading ? "opacity-100" : "opacity-0"}`}>
        {/* only seen when a slower phone needs a moment to prepare the next place */}
        <p aria-hidden="true" className={`display text-display-sm transition-opacity ${fading ? "opacity-100 delay-700 duration-300" : "opacity-0 duration-0"}`}>
          Opening the doors…
        </p>
      </div>

      {/* view controls */}
      {!failed && (
        <div className="absolute right-4 top-24 flex flex-col gap-2 sm:right-6 lg:right-10">
          {["out", "cut"].includes(stop.zone) && (
            <button type="button" className={round} onClick={() => setNight((v) => !v)} aria-label={night ? "Switch to daylight" : "Switch to night"} title={night ? "Day" : "Night"}>
              {night ? <TbSun aria-hidden="true" /> : <TbMoon aria-hidden="true" />}
            </button>
          )}
          <button type="button" className={round} onClick={() => (zoom.current -= 0.32)} aria-label="Zoom in">
            <TbPlus aria-hidden="true" />
          </button>
          <button type="button" className={round} onClick={() => (zoom.current += 0.32)} aria-label="Zoom out">
            <TbMinus aria-hidden="true" />
          </button>
        </div>
      )}

      <div className="pointer-events-none absolute inset-x-0 bottom-0 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <div className="flex items-end justify-between gap-6 px-4 sm:px-6 lg:px-10">
          <div key={stop.id} className="fade-up max-w-md" aria-live="polite">
            <p className="display text-[2rem] leading-[0.95] sm:text-display-md">{stop.title}</p>
            <p className="mt-2 text-sm leading-relaxed text-paper/80 sm:text-base">{stop.text}</p>
            <p className="mt-2 text-xs text-paper/60">Concept model. Details may change as the design develops.</p>
          </div>
          <div className="pointer-events-auto hidden shrink-0 gap-2 md:flex">
            <button type="button" className={round} onClick={() => go(index - 1)} aria-label="Previous place">
              <TbArrowLeft aria-hidden="true" />
            </button>
            <button type="button" className={round} onClick={() => go(index + 1)} aria-label="Next place">
              <TbArrowRight aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="pointer-events-auto mt-4 flex flex-col gap-3 px-4 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-10">
          <nav ref={dock} aria-label="Places in the cathedral" className={`${glass} no-scrollbar relative flex min-w-0 overflow-x-auto rounded-full p-1`}>
            {stops.map((s, i) => (
              <button
                key={s.id}
                type="button"
                onClick={() => go(i)}
                aria-current={i === index}
                className={`shrink-0 whitespace-nowrap rounded-full px-4 py-2.5 text-[0.8rem] font-semibold transition-colors ${
                  i === index ? "bg-paper text-ink" : "text-paper/80 hover:text-paper"
                }`}
              >
                {s.label}
              </button>
            ))}
          </nav>
          <button type="button" onClick={() => setGiveOpen(true)} className="btn-lemon shrink-0">
            Give to the building
          </button>
        </div>
      </div>

      <div
        className={`absolute inset-0 grid place-items-center bg-ink transition-[opacity,visibility] duration-1000 ${ready ? "invisible opacity-0" : "opacity-100"}`}
        role="status"
      >
        {!ready && <p className="display animate-pulse text-display-sm">Raising the walls…</p>}
      </div>

      <Modal isOpen={giveOpen} onCloseModal={closeGive} label="Give to the church building project" panelClassName="bg-paper text-ink">
        <SupportUsButton setIsPaymentModal={setGiveOpen} building />
      </Modal>
    </main>
  );
}
