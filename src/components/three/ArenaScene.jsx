"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Bloom, EffectComposer, Noise, Vignette } from "@react-three/postprocessing";
import { BARS } from "@/components/elements/ArenaMark";
import { ARENA_READY, onIntroDone } from "@/utils/introSignal";

/*
 * The Arena, in real time:
 * the TAC mark (ring, horizon, four rising pillars) stands on a polar-grid floor,
 * ringed by a stadium bowl of ~14k crowd lights that fly in from scattered space,
 * swept by volumetric floodlights and finished with bloom.
 */

const S = 2.35; // logo scale in world units (logo is drawn in a -1..1 box)
const LEMON = new THREE.Color("#c8f031");
const ASSEMBLE_S = 3.4;

const ease = (t) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
const range = (v, a, b) => Math.min(1, Math.max(0, (v - a) / (b - a)));

/* ─────────────── Crowd bowl ─────────────── */

const crowdVertex = /* glsl */ `
  attribute vec3 aStart;
  attribute vec3 aColor;
  attribute float aSeed;
  uniform float uTime;
  uniform float uProgress;
  uniform float uPR;
  uniform float uSize;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float delay = aSeed * 0.45;
    float t = clamp((uProgress - delay) / 0.55, 0.0, 1.0);
    t = 1.0 - pow(1.0 - t, 3.0);

    // fly in along a slight spiral
    vec3 p = mix(aStart, position, t);
    float swirl = (1.0 - t) * 2.2;
    p.xz = mat2(cos(swirl), -sin(swirl), sin(swirl), cos(swirl)) * p.xz;

    // the crowd sways once seated
    p.y += sin(uTime * 1.6 + aSeed * 50.0 + position.x * 0.4) * 0.05 * t;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;

    float twinkle = 0.55 + 0.45 * sin(uTime * (1.2 + aSeed * 3.0) + aSeed * 120.0);
    gl_PointSize = uSize * uPR * (0.55 + aSeed * 0.9) / max(-mv.z, 0.5);

    vColor = aColor;
    vAlpha = twinkle * (0.25 + 0.75 * t);
  }
`;

const crowdFragment = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float a = smoothstep(0.5, 0.0, d);
    gl_FragColor = vec4(vColor * 1.8, a * a * vAlpha);
  }
`;

function buildCrowd(count) {
  const positions = new Float32Array(count * 3);
  const starts = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const seeds = new Float32Array(count);
  const palette = ["#c8f031", "#e2ff63", "#9cc90f", "#d9ff4a", "#fff3d6", "#ffe9b8"].map((c) => new THREE.Color(c));
  const tiers = 30;
  const gap = 0.75; // radians left open toward the camera, like an amphitheatre

  for (let i = 0; i < count; i++) {
    const tier = Math.floor(Math.pow(Math.random(), 0.8) * tiers);
    const r = 8.5 + tier * 0.42 + (Math.random() - 0.5) * 0.05;
    const a = gap + Math.random() * (Math.PI * 2 - gap * 2) + Math.PI / 2;
    positions[i * 3] = Math.cos(a) * r;
    positions[i * 3 + 1] = -3.1 + tier * 0.3 + (Math.random() - 0.5) * 0.03;
    positions[i * 3 + 2] = Math.sin(a) * r;

    const u = Math.random() * Math.PI * 2;
    const v = Math.acos(2 * Math.random() - 1);
    const sr = 26 + Math.random() * 40;
    starts[i * 3] = Math.sin(v) * Math.cos(u) * sr;
    starts[i * 3 + 1] = Math.cos(v) * sr * 0.6 + 8;
    starts[i * 3 + 2] = Math.sin(v) * Math.sin(u) * sr;

    const c = palette[Math.random() < 0.72 ? Math.floor(Math.random() * 4) : 4 + Math.floor(Math.random() * 2)];
    colors.set([c.r, c.g, c.b], i * 3);
    seeds[i] = Math.random();
  }

  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  g.setAttribute("aStart", new THREE.BufferAttribute(starts, 3));
  g.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
  g.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
  return g;
}

function Crowd({ count, clock }) {
  const geometry = useMemo(() => buildCrowd(count), [count]);
  const gl = useThree((s) => s.gl);
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: crowdVertex,
        fragmentShader: crowdFragment,
        uniforms: {
          uTime: { value: 0 },
          uProgress: { value: 0 },
          uPR: { value: gl.getPixelRatio() },
          uSize: { value: 70 },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [gl]
  );

  useFrame((state) => {
    material.uniforms.uTime.value = state.clock.elapsedTime;
    material.uniforms.uProgress.value = clock.current.progress;
  });

  return <points geometry={geometry} material={material} frustumCulled={false} />;
}

/* ─────────────── The mark ─────────────── */

function useGlowMaterial(intensity) {
  return useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: LEMON,
        emissive: LEMON,
        emissiveIntensity: intensity,
        metalness: 0.4,
        roughness: 0.35,
        toneMapped: false,
      }),
    [intensity]
  );
}

function Mark({ clock }) {
  const group = useRef();
  const ring = useRef();
  const bars = useRef([]);
  const arc = useRef();
  const ringMat = useGlowMaterial(2.4);
  const arcMat = useGlowMaterial(2.8);

  const arcGeometry = useMemo(() => {
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(-0.84 * S, -0.43 * S, 0),
      new THREE.Vector3(0, -0.12 * S, 0),
      new THREE.Vector3(0.85 * S, -0.4 * S, 0)
    );
    return new THREE.TubeGeometry(curve, 120, 0.034 * S, 16, false);
  }, []);

  const barGeometries = useMemo(
    () =>
      BARS.map(([x1, x2, tl, tr]) => {
        const base = 0.28;
        const shape = new THREE.Shape();
        shape.moveTo(x1 * S, 0);
        shape.lineTo(x2 * S, 0);
        shape.lineTo(x2 * S, (base - tr) * S);
        shape.lineTo(x1 * S, (base - tl) * S);
        shape.closePath();
        const g = new THREE.ExtrudeGeometry(shape, { depth: 0.22, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.015, bevelSegments: 2 });
        g.translate(0, 0, -0.11);
        return g;
      }),
    []
  );
  const barMats = useMemo(
    () =>
      [1.2, 1.5, 1.85, 2.3].map(
        (e) =>
          new THREE.MeshStandardMaterial({
            color: new THREE.Color("#b9e324"),
            emissive: LEMON,
            emissiveIntensity: e,
            metalness: 0.5,
            roughness: 0.3,
            toneMapped: false,
          })
      ),
    []
  );

  useFrame((state) => {
    const p = clock.current.progress;
    const t = state.clock.elapsedTime;

    // ring spins in and settles
    const rp = ease(range(p, 0.15, 0.6));
    ring.current.scale.setScalar(0.4 + rp * 0.6);
    ring.current.rotation.y = (1 - rp) * Math.PI * 3;
    ringMat.opacity = rp;
    ringMat.transparent = rp < 1;

    // horizon draws left to right
    const ap = ease(range(p, 0.4, 0.72));
    arcGeometry.setDrawRange(0, Math.floor(arcGeometry.index.count * ap));

    // pillars rise one after another
    bars.current.forEach((b, i) => {
      if (!b) return;
      const bp = ease(range(p, 0.55 + i * 0.07, 0.8 + i * 0.07));
      b.scale.y = Math.max(0.0001, bp);
    });

    // idle float + follow the pointer a little
    if (!clock.current.still) {
      group.current.position.y = clock.current.markY + Math.sin(t * 0.8) * 0.08;
      group.current.rotation.y = THREE.MathUtils.lerp(group.current.rotation.y, state.pointer.x * 0.35, 0.04);
      group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, -state.pointer.y * 0.12, 0.04);
    } else {
      group.current.position.y = clock.current.markY;
    }
    group.current.position.x = clock.current.markX;
  });

  return (
    <group ref={group}>
      <mesh ref={ring} material={ringMat}>
        <torusGeometry args={[0.969 * S, 0.031 * S, 24, 220]} />
      </mesh>
      <mesh ref={arc} geometry={arcGeometry} material={arcMat} />
      {barGeometries.map((g, i) => (
        <mesh key={i} ref={(el) => (bars.current[i] = el)} geometry={g} material={barMats[i]} position={[0, -0.28 * S, 0]} />
      ))}
      <pointLight color="#d9ff4a" intensity={18} distance={9} position={[0, 0, 1.5]} />
    </group>
  );
}

/* ─────────────── Floor ─────────────── */

function makeGlowTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const ctx = c.getContext("2d");
  const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, "rgba(200,240,49,0.9)");
  g.addColorStop(0.35, "rgba(140,190,10,0.35)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

function Floor({ clock }) {
  const grid = useMemo(() => {
    const g = new THREE.PolarGridHelper(8, 24, 10, 96, "#c8f031", "#5e8209");
    g.material.transparent = true;
    g.material.opacity = 0;
    g.material.depthWrite = false;
    return g;
  }, []);
  const glow = useMemo(() => makeGlowTexture(), []);
  const glowMat = useRef();
  const glowMesh = useRef();

  useFrame(() => {
    if (glowMesh.current) glowMesh.current.position.x = clock.current.markX;
    const p = ease(range(clock.current.progress, 0.05, 0.5));
    grid.material.opacity = p * 0.22;
    if (glowMat.current) glowMat.current.opacity = p * 0.9;
  });

  return (
    <group position={[0, -3.15, 0]}>
      <primitive object={grid} />
      <mesh ref={glowMesh} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <planeGeometry args={[11, 11]} />
        <meshBasicMaterial ref={glowMat} map={glow} transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </mesh>
    </group>
  );
}

/* ─────────────── Floodlights ─────────────── */

// Volumetric beam: an open cone, brightest at the lamp, soft at its edges.
// Every term is clamped before pow() so no pixel can turn NaN and smear through the bloom.
const beamVertex = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vNormal = normalize(mat3(modelMatrix) * normal);
    vView = normalize(cameraPosition - wp.xyz);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;
const beamFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    float facing = clamp(abs(dot(normalize(vNormal), normalize(vView))), 0.0, 1.0);
    float along = clamp(vUv.y, 0.0, 1.0);
    float a = pow(facing, 2.2) * pow(along, 1.6) * uOpacity;
    gl_FragColor = vec4(uColor * a, a);
  }
`;

const BEAM_LEN = 22;

function Floodlight({ position, phase, clock }) {
  const beam = useRef();
  const target = useMemo(() => new THREE.Vector3(), []);
  const geometry = useMemo(() => {
    const g = new THREE.ConeGeometry(4.2, BEAM_LEN, 48, 1, true);
    g.translate(0, -BEAM_LEN / 2, 0); // tip at the lamp
    g.rotateX(-Math.PI / 2); // shine along +Z so lookAt aims it
    return g;
  }, []);
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: beamVertex,
        fragmentShader: beamFragment,
        uniforms: { uColor: { value: new THREE.Color("#d9ff4a") }, uOpacity: { value: 0 } },
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      }),
    []
  );

  useFrame((state) => {
    const on = ease(range(clock.current.progress, 0.3 + phase * 0.05, 0.55 + phase * 0.05));
    const t = clock.current.still ? 0 : state.clock.elapsedTime;
    target.set(clock.current.markX + Math.sin(t * 0.35 + phase * 1.7) * 4, -3, Math.cos(t * 0.28 + phase) * 3);
    beam.current.lookAt(target);
    material.uniforms.uOpacity.value = on * 0.34;
  });

  return (
    <group position={position}>
      <mesh ref={beam} geometry={geometry} material={material} frustumCulled={false} />
      <mesh>
        <sphereGeometry args={[0.18, 16, 16]} />
        <meshBasicMaterial color="#f4ffc2" toneMapped={false} />
      </mesh>
    </group>
  );
}

/* ─────────────── Camera ─────────────── */

function CameraRig({ clock }) {
  const { camera, size } = useThree();
  const target = useMemo(() => new THREE.Vector3(), []);
  const look = useMemo(() => new THREE.Vector3(), []);

  useFrame((state) => {
    const wide = size.width / size.height > 1.1;
    clock.current.markX = wide ? 4.3 : 0;
    clock.current.markY = wide ? 0.4 : 5.2;

    const p = ease(range(clock.current.progress, 0, 0.95));
    const scroll = clock.current.scroll;
    const baseZ = wide ? 13 : 23;

    // fly down from high above into the stands, then dive at the ring on scroll
    const x = THREE.MathUtils.lerp(-6, 0, p) + (clock.current.still ? 0 : state.pointer.x * 1.1);
    const y = THREE.MathUtils.lerp(18, 1.2, p) + (clock.current.still ? 0 : state.pointer.y * 0.6) - scroll * 1.5;
    const z = THREE.MathUtils.lerp(30, baseZ, p) - scroll * (baseZ - 5);
    target.set(x, y, z);
    camera.position.lerp(target, clock.current.still ? 1 : 0.08);
    // aim at the centre so the mark sits off to the side of the headline; drift onto it as you dive
    look.set(scroll * clock.current.markX * 0.9, clock.current.markY * 0.3, 0);
    camera.lookAt(look);
  });
  return null;
}

/* ─────────────── Driver ─────────────── */

function Driver({ clock, still }) {
  const announced = useRef(false);
  useFrame((state) => {
    if (!announced.current) {
      announced.current = true;
      window.dispatchEvent(new Event(ARENA_READY));
    }
    if (still) {
      clock.current.progress = 1;
    } else if (clock.current.started) {
      // wall-clock, so slow GPUs finish on time instead of in slow motion
      clock.current.startedAt ??= performance.now();
      clock.current.progress = Math.min(1, (performance.now() - clock.current.startedAt) / (ASSEMBLE_S * 1000));
    }
    const h = window.innerHeight || 1;
    clock.current.scroll = Math.min(1, Math.max(0, window.scrollY / h));
    state.gl.domElement.style.opacity = String(1 - clock.current.scroll * 0.6);
  });
  return null;
}

export default function ArenaScene({ className = "" }) {
  const wrap = useRef(null);
  const [visible, setVisible] = useState(true);
  const [still, setStill] = useState(false);
  const [mobile, setMobile] = useState(false);
  const clock = useRef({ progress: 0, started: false, scroll: 0, still: false, markX: 3.6, markY: 0.4 });

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    clock.current.still = reduce;
    setStill(reduce);
    setMobile(window.innerWidth < 768);
    const off = onIntroDone(() => (clock.current.started = true));
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "100px" });
    io.observe(wrap.current);
    return () => {
      off();
      io.disconnect();
    };
  }, []);

  return (
    <div ref={wrap} className={className} aria-hidden="true">
      <Canvas
        frameloop={visible ? "always" : "never"}
        dpr={[1, mobile ? 1.5 : 1.75]}
        gl={{ antialias: false, powerPreference: "high-performance", alpha: false }}
        camera={{ fov: 40, near: 0.1, far: 200, position: [-6, 18, 30] }}
        onCreated={({ gl, scene }) => {
          gl.setClearColor("#0b0a09");
          scene.fog = new THREE.FogExp2("#0b0a09", 0.028);
        }}
      >
        <Driver clock={clock} still={still} />
        <CameraRig clock={clock} />
        <ambientLight intensity={0.15} />
        <Mark clock={clock} />
        <Crowd count={mobile ? 8000 : 18000} clock={clock} />
        <Floor clock={clock} />
        <Floodlight position={[-9, 10, -6]} phase={0} clock={clock} />
        <Floodlight position={[9, 10, -6]} phase={1} clock={clock} />
        {!mobile && <Floodlight position={[0, 11, -11]} phase={2} clock={clock} />}
        <EffectComposer multisampling={0} disableNormalPass>
          <Bloom mipmapBlur intensity={1.15} luminanceThreshold={0.22} luminanceSmoothing={0.35} radius={0.75} />
          <Noise opacity={0.035} />
          <Vignette offset={0.22} darkness={0.85} />
        </EffectComposer>
      </Canvas>
    </div>
  );
}
