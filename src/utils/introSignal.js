"use client";

import { useEffect, useState } from "react";

// The homepage intro marks <html data-intro="play"> before first paint (see Intro.jsx).
// Anything that should wait for the gates to open listens here.
const EVENT = "tac:intro-done";

export function isIntroDone() {
  return typeof document === "undefined" ? false : document.documentElement.dataset.intro !== "play";
}

export function finishIntro() {
  if (isIntroDone()) return;
  document.documentElement.dataset.intro = "done";
  window.dispatchEvent(new Event(EVENT));
}

export function onIntroDone(cb) {
  if (isIntroDone()) {
    cb();
    return () => {};
  }
  window.addEventListener(EVENT, cb, { once: true });
  return () => window.removeEventListener(EVENT, cb);
}

export function useIntroDone() {
  const [done, setDone] = useState(false);
  useEffect(() => onIntroDone(() => setDone(true)), []);
  return done;
}

// The 3D arena announces when its first frame is on screen, so the intro can hand over.
export const ARENA_READY = "tac:arena-ready";
