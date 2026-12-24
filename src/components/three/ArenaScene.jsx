"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Bloom, EffectComposer, Noise, ToneMapping, Vignette } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import { ARENA_READY, onIntroDone } from "@/utils/introSignal";
import { U, range, smooth } from "./arena/shared";
import Lights from "./arena/Lights";
import People from "./arena/People";
import Stadium from "./arena/Stadium";

/*
 * The Walk-Out: you are the champion, walking out of the tunnel into a full arena.
 * The intro walks you up to the tunnel mouth; scrolling takes you the rest of the way.
 */

const WALK_S = 4.2;

// Camera keyframes along the scroll: position, where it looks, and lens.
const PATH = [
  { at: 0.0, pos: [0, 2.2, 32], look: [0, 4.4, -17], fov: 50 },
  { at: 0.26, pos: [0, 2.3, 23.5], look: [0, 5.6, -17], fov: 56 },
  { at: 0.5, pos: [0, 7.6, 19.5], look: [0, 7.6, -17], fov: 64 },
  { at: 0.7, pos: [0, 8.4, 17], look: [0, 6.6, -17], fov: 62 },
  { at: 1.0, pos: [0, 6.2, 11], look: [0, 4.2, -9], fov: 54 },
];

function sample(p, key, out) {
  let i = 0;
  while (i < PATH.length - 2 && p > PATH[i + 1].at) i++;
  const a = PATH[i];
  const b = PATH[i + 1];
  const t = smooth(range(p, a.at, b.at));
  if (key === "fov") return THREE.MathUtils.lerp(a.fov, b.fov, t);
  return out.set(...a[key]).lerp(TMP.set(...b[key]), t);
}
const TMP = new THREE.Vector3();

function Director({ progress, still, state }) {
  const { camera, size } = useThree();
  const pos = useMemo(() => new THREE.Vector3(), []);
  const look = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ pointer }, rawDt) => {
    const s = state.current;
    const dt = Math.min(rawDt, 0.1);
    if (!s.announced) {
      s.announced = true;
      window.dispatchEvent(new Event(ARENA_READY));
    }
    if (!still) U.uTime.value += dt;

    // Walk up the tunnel once the doors open. Wall-clock, so slow GPUs still finish on time.
    if (still) s.walk = 1;
    else if (s.started) {
      s.startedAt ??= performance.now();
      s.walk = Math.min(1, (performance.now() - s.startedAt) / (WALK_S * 1000));
    }
    const walk = 1 - Math.pow(1 - s.walk, 2.6);

    // Follow the scroll with some weight, so each step eases in.
    const goal = still ? 0 : progress.get();
    s.p = s.p === null ? goal : s.p + (goal - s.p) * (1 - Math.exp(-dt * 5));
    const p = s.p;

    const portrait = size.width / size.height < 0.9;
    U.uHouse.value = still ? 0.6 : 0.42 + 0.58 * smooth(range(p, 0.14, 0.46));

    sample(p, "pos", pos);
    sample(p, "look", look);
    let fov = sample(p, "fov");
    if (portrait) {
      fov += 16;
      pos.z += (1 - range(p, 0, 0.26)) * 1.5;
    }
    pos.z += (1 - walk) * 21;
    if (!still) {
      // footsteps while in the tunnel, then a slow float
      const step = 1 - range(p, 0.2, 0.34);
      pos.y += Math.sin(pos.z * 2.3) * 0.045 * step + Math.sin(U.uTime.value * 0.5) * 0.08 * (1 - step);
      s.px += (pointer.x - s.px) * (1 - Math.exp(-dt * 3));
      s.py += (pointer.y - s.py) * (1 - Math.exp(-dt * 3));
      const reach = 0.5 + 0.9 * range(p, 0.3, 0.5);
      pos.x += s.px * reach;
      pos.y += s.py * reach * 0.35;
    }
    camera.position.copy(pos);
    camera.lookAt(look);
    camera.fov = fov;

    // Raise the picture while the headline sits underneath it.
    const up = (portrait ? 0.17 : 0.13) * (1 - smooth(range(p, 0.04, 0.24))) * walk + 0.12 * smooth(range(p, 0.72, 1));
    camera.setViewOffset(size.width, size.height, 0, size.height * up, size.width, size.height);
  });
  return null;
}

/** Drops the resolution a notch if the device can't keep up, rather than letting the walk stutter. */
function KeepSmooth({ state, onSlow }) {
  const s = useRef({ n: 0, t: 0, slow: 0 });
  useFrame((_, dt) => {
    // Loading and the opening walk are always uneven, and a long gap means a background tab
    if (state.current.walk < 1 || dt > 0.25) return;
    const c = s.current;
    c.n += 1;
    c.t += dt;
    if (c.n < 60) return;
    c.slow = c.t / c.n > 1 / 38 ? c.slow + 1 : 0;
    c.n = c.t = 0;
    if (c.slow < 2) return;
    c.slow = 0;
    onSlow();
  });
  return null;
}

/**
 * Weak GPUs can drop the WebGL context. Three.js can't fully rebuild this scene in place, so
 * start a fresh one at lower quality; if that is lost too, give up and let the hero show its photo.
 */
function WatchContext({ onLost }) {
  const gl = useThree((s) => s.gl);
  useEffect(() => {
    const el = gl.domElement;
    let live = true;
    // R3F drops the context itself when it unmounts, after this cleanup has run
    const lost = () => live && onLost();
    el.addEventListener("webglcontextlost", lost);
    return () => {
      live = false;
      el.removeEventListener("webglcontextlost", lost);
    };
  }, [gl, onLost]);
  return null;
}

export default function ArenaScene({ className = "", progress, screens }) {
  const wrap = useRef(null);
  const [visible, setVisible] = useState(true);
  const [device, setDevice] = useState(null);
  const [dpr, setDpr] = useState(1);
  const [losses, setLosses] = useState(0);
  const onLost = useCallback(() => setLosses((n) => n + 1), []);
  const state = useRef({ walk: 0, p: null, px: 0, py: 0, started: false });

  useEffect(() => {
    const mobile = window.innerWidth < 768;
    setDevice({ mobile, still: window.matchMedia("(prefers-reduced-motion: reduce)").matches });
    setDpr(Math.min(window.devicePixelRatio || 1, mobile ? 1.6 : 1.75));
    const off = onIntroDone(() => (state.current.started = true));
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "100px" });
    io.observe(wrap.current);
    return () => {
      off();
      io.disconnect();
    };
  }, []);

  if (losses > 1) throw new Error("WebGL context lost twice"); // caught by the hero's SceneBoundary
  const light = device?.mobile || losses > 0;

  return (
    <div ref={wrap} className={className} aria-hidden="true">
      {device && (
        <Canvas
          key={losses}
          frameloop={visible ? "always" : "never"}
          dpr={losses ? Math.min(dpr, 1) : dpr}
          gl={{ antialias: false, powerPreference: "high-performance", alpha: false, stencil: false }}
          camera={{ fov: 50, near: 0.1, far: 160, position: [0, 2.2, 53] }}
          onCreated={({ gl }) => gl.setClearColor("#0b0a09")}
          eventSource={document.body}
          eventPrefix="client"
          style={{ pointerEvents: "none" }}
        >
          <WatchContext onLost={onLost} />
          <Director progress={progress} still={device.still} state={state} />
          <KeepSmooth state={state} onSlow={() => setDpr((d) => Math.max(0.85, d - 0.3))} />
          <Stadium screens={screens} />
          <People density={light ? 0.65 : 1} />
          <Lights mobile={light} still={device.still} />
          <EffectComposer key={dpr} multisampling={light ? 2 : 4} disableNormalPass>
            <Bloom mipmapBlur intensity={0.75} luminanceThreshold={0.85} luminanceSmoothing={0.3} radius={0.72} />
            <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
            <Noise opacity={0.03} />
            <Vignette offset={0.25} darkness={0.6} />
          </EffectComposer>
        </Canvas>
      )}
    </div>
  );
}
