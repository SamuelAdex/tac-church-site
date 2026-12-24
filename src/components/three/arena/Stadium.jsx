"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { BARS, BAR_BASE } from "@/utils/mark";
import { ATMOSPHERE, BOWL_X, PILLARS_Z, STAGE_Z, TUNNEL, U, surface } from "./shared";

// Seating tiers: first row radius and height, then the size of each step.
export const LOWER = { r: 27, y: 2.4, rows: 13, depth: 0.92, rise: 0.5 };
export const UPPER = { r: 38.6, y: 11.6, rows: 14, depth: 0.9, rise: 0.74 };
const RIBBON = { r: 38, y0: 9.5, y1: 11.3 };
const GAP = 0.3; // radians left open where the tunnel comes in

function lathe(points) {
  const g = new THREE.LatheGeometry(points.map(([r, y]) => new THREE.Vector2(r, y)), 128, GAP, Math.PI * 2 - GAP * 2);
  g.scale(BOWL_X, 1, 1);
  return g;
}

function steps({ r, y, rows, depth, rise }) {
  const pts = [];
  for (let i = 0; i < rows; i++) pts.push([r + i * depth, y + i * rise], [r + (i + 1) * depth, y + i * rise]);
  return pts;
}

/* ─────────────── The bowl ─────────────── */

function Bowl() {
  const { seats, roof, rings, seatMat, roofMat, steelMat, trusses } = useMemo(() => {
    const upper = steps(UPPER);
    const [topR, topY] = upper[upper.length - 1];
    const seats = lathe([[LOWER.r - 0.3, 0], [LOWER.r - 0.3, LOWER.y + 0.95], [LOWER.r - 0.1, LOWER.y + 0.95], [LOWER.r - 0.1, LOWER.y], ...steps(LOWER), [RIBBON.r + 1.2, RIBBON.y0], [RIBBON.r, RIBBON.y0], [RIBBON.r, UPPER.y + 0.9], [RIBBON.r + 0.2, UPPER.y + 0.9], [RIBBON.r + 0.2, UPPER.y], ...upper]);
    const roof = lathe([[topR, topY], [topR + 0.5, 27], [44, 30], [24, 33], [0.1, 34]]);

    // steelwork: radial trusses from the back wall to the lighting ring
    const trusses = new THREE.InstancedMesh(new THREE.BoxGeometry(0.35, 0.8, 27), null, 28);
    const o = new THREE.Object3D();
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * Math.PI * 2;
      o.position.set(Math.sin(a) * 37 * BOWL_X, 27, Math.cos(a) * 37);
      o.lookAt(0, 25.4, 0);
      o.updateMatrix();
      trusses.setMatrixAt(i, o.matrix);
    }
    const rings = [23.6, 24.8].map((r, i) => {
      const g = new THREE.TorusGeometry(r, 0.2, 6, 120);
      g.rotateX(Math.PI / 2);
      g.scale(BOWL_X, 1, 1);
      g.translate(0, 25 + i * 0.9, 0);
      return g;
    });
    return { seats, roof, rings, trusses, seatMat: surface("bowl", "#4a4744"), roofMat: surface("bowl", "#1b1a1a"), steelMat: surface("bowl", "#2c2a29") };
  }, []);
  trusses.material = steelMat;

  return (
    <>
      <mesh geometry={seats} material={seatMat} />
      <mesh geometry={roof} material={roofMat} />
      <primitive object={trusses} />
      {rings.map((g, i) => (
        <mesh key={i} geometry={g} material={steelMat} />
      ))}
    </>
  );
}

/* ─────────────── LED ribbon between the tiers ─────────────── */

function drawRibbon(canvas, texture) {
  const ctx = canvas.getContext("2d");
  const family = getComputedStyle(document.body).getPropertyValue("--font-display") || getComputedStyle(document.documentElement).getPropertyValue("--font-display") || "Impact";
  const paint = () => {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = "#050504";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.font = `800 92px ${family}, Impact, sans-serif`;
    ctx.textBaseline = "middle";
    const parts = [
      ["RAISING CHAMPIONS", "#c8f031"],
      ["THE ARENA OF CHAMPIONS", "#fff4e2"],
    ];
    const total = parts.reduce((w, [t]) => w + ctx.measureText(t).width + 190, 0);
    ctx.scale(canvas.width / total, 1);
    let x = 95;
    for (const [t, c] of parts) {
      ctx.fillStyle = c;
      ctx.fillText(t, x, canvas.height / 2 + 5);
      x += ctx.measureText(t).width + 95;
      ctx.fillRect(x - 8, canvas.height / 2 - 8, 16, 16);
      x += 95;
    }
    texture.needsUpdate = true;
  };
  paint();
  document.fonts?.load(`800 92px ${family}`).then(paint, () => {});
}

function Ribbon() {
  const { geometry, material } = useMemo(() => {
    const h = RIBBON.y1 - RIBBON.y0;
    const geometry = new THREE.CylinderGeometry(RIBBON.r - 0.08, RIBBON.r - 0.08, h, 128, 1, true, GAP, Math.PI * 2 - GAP * 2);
    geometry.scale(BOWL_X, 1, 1);
    geometry.translate(0, RIBBON.y0 + h / 2, 0);
    const canvas = document.createElement("canvas");
    canvas.width = 2048;
    canvas.height = 128;
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    map.wrapS = THREE.RepeatWrapping;
    map.anisotropy = 8;
    drawRibbon(canvas, map);
    const material = new THREE.ShaderMaterial({
      uniforms: { ...U, uMap: { value: map } },
      vertexShader: `varying vec2 vUv; varying vec3 vW; void main(){ vUv=uv; vW=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.); }`,
      fragmentShader: `${ATMOSPHERE}
        uniform sampler2D uMap; varying vec2 vUv; varying vec3 vW;
        void main(){
          vec3 c = texture2D(uMap, vec2((1.0 - vUv.x) * 9.0 + uTime * 0.03, vUv.y)).rgb;
          gl_FragColor = vec4(atmosphere(c * (0.7 + 0.7 * uHouse), vW), 1.0);
        }`,
      side: THREE.BackSide,
    });
    return { geometry, material };
  }, []);
  return <mesh geometry={geometry} material={material} />;
}

/* ─────────────── Big screens with the real church on them ─────────────── */

function Screens({ images }) {
  const { material, frame } = useMemo(
    () => ({
      frame: surface("bowl", "#141312"),
      material: new THREE.ShaderMaterial({
        uniforms: { ...U, uA: { value: null }, uB: { value: null }, uOn: { value: 0 } },
        vertexShader: `varying vec2 vUv; varying vec3 vW; void main(){ vUv=uv; vW=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.); }`,
        fragmentShader: `${ATMOSPHERE}
          uniform sampler2D uA; uniform sampler2D uB; uniform float uOn; varying vec2 vUv; varying vec3 vW;
          void main(){
            float k = smoothstep(0.42, 0.58, 0.5 + 0.5 * sin(uTime * 0.45));
            float push = 0.04 * sin(uTime * 0.12);
            vec2 uv = (vUv - 0.5) * (0.94 - push) + 0.5;
            vec3 c = mix(texture2D(uA, uv).rgb, texture2D(uB, uv).rgb, k);
            gl_FragColor = vec4(atmosphere(c * 1.15 * uOn, vW), 1.0);
          }`,
      }),
    }),
    []
  );

  useEffect(() => {
    let alive = true;
    const loader = new THREE.TextureLoader();
    Promise.all(images.map((src) => loader.loadAsync(src))).then(
      ([a, b]) => {
        if (!alive) return;
        for (const t of [a, b]) t.colorSpace = THREE.SRGBColorSpace;
        material.uniforms.uA.value = a;
        material.uniforms.uB.value = b;
        material.userData.on = true;
      },
      () => {} // no photos: the screens simply stay dark
    );
    return () => {
      alive = false;
    };
  }, [images, material]);

  useFrame((_, dt) => {
    const u = material.uniforms.uOn;
    if (material.userData.on) u.value = Math.min(1, u.value + dt * 0.8);
  });

  return [-1, 1].map((s) => (
    <group key={s} position={[s * 15.5, 17.2, -23]} rotation={[0.08, -s * 0.32, 0]}>
      <mesh material={material}>
        <planeGeometry args={[12.4, 7]} />
      </mesh>
      <mesh material={frame} position={[0, 0, -0.2]}>
        <boxGeometry args={[12.8, 7.4, 0.3]} />
      </mesh>
      {[-4, 4].map((x) => (
        <mesh key={x} material={frame} position={[x, 7.4, -0.2]}>
          <boxGeometry args={[0.08, 8, 0.08]} />
        </mesh>
      ))}
    </group>
  ));
}

/* ─────────────── Stage, and the logo as architecture ─────────────── */

const K = 17; // metres per logo unit
const lift = (x) => 1.9 * (1 - (x / 15) * (x / 15)); // the logo's horizon line

function Monument() {
  const { pillars, horizon, line, stoneMat, lineMat, backMat } = useMemo(() => {
    const pillars = BARS.map(([x1, x2, tl, tr]) => {
      const a = (x1 + 0.033) * K;
      const b = (x2 + 0.033) * K;
      const s = new THREE.Shape();
      s.moveTo(a, 0);
      s.lineTo(b, 0);
      s.lineTo(b, 1.6 + (BAR_BASE - tr) * K);
      s.lineTo(a, 1.6 + (BAR_BASE - tl) * K);
      s.closePath();
      const g = new THREE.ExtrudeGeometry(s, { depth: 2.4, bevelEnabled: false });
      g.translate(0, 0, PILLARS_Z - 2.4);
      return { g, m: surface("pillar", "#b9b1a4", [a, b]) };
    });
    const h = new THREE.Shape();
    h.moveTo(-15, 0);
    const pts = [];
    for (let i = 0; i <= 48; i++) {
      const x = -15 + (30 * i) / 48;
      h.lineTo(x, lift(x));
      pts.push(new THREE.Vector3(x, lift(x) + 0.05, PILLARS_Z + 1.6));
    }
    h.closePath();
    const horizon = new THREE.ExtrudeGeometry(h, { depth: 5.6, bevelEnabled: false });
    horizon.translate(0, 0, PILLARS_Z - 4);
    const line = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 96, 0.07, 6);
    return {
      pillars,
      horizon,
      line,
      stoneMat: surface("bowl", "#6b655d"),
      lineMat: new THREE.MeshBasicMaterial({ color: new THREE.Color("#c8f031").multiplyScalar(2), toneMapped: false }),
      backMat: new THREE.ShaderMaterial({
        vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
        fragmentShader: `varying vec2 vUv; void main(){ vec2 p=(vUv-0.5)*2.0; float a=pow(clamp(1.0-length(p),0.0,1.0),2.0); gl_FragColor=vec4(vec3(1.0,0.80,0.52)*a*0.6,a); }`,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    };
  }, []);

  return (
    <>
      {/* light behind the pillars, so they stand out as a shape from the far end of the tunnel */}
      <mesh material={backMat} position={[0.4, 8.5, PILLARS_Z - 3.2]}>
        <planeGeometry args={[30, 27]} />
      </mesh>
      {pillars.map(({ g, m }, i) => (
        <mesh key={i} geometry={g} material={m} />
      ))}
      <mesh geometry={horizon} material={stoneMat} />
      <mesh geometry={line} material={lineMat} />
    </>
  );
}

function StageAndFloor() {
  const { stage, floor } = useMemo(() => ({ stage: surface("stage", "#57514a"), floor: surface("floor", "#1c1a18") }), []);
  return (
    <>
      <mesh material={floor} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -6]}>
        <planeGeometry args={[80, 60]} />
      </mesh>
      <mesh material={stage} position={[0, 0.275, STAGE_Z]}>
        <cylinderGeometry args={[6.6, 6.6, 0.55, 96]} />
      </mesh>
      <mesh material={stage} position={[0, 0.55, STAGE_Z]}>
        <cylinderGeometry args={[5.4, 5.4, 1.1, 96]} />
      </mesh>
    </>
  );
}

/* ─────────────── The tunnel ─────────────── */

function wallText(text) {
  const c = document.createElement("canvas");
  c.width = 2048;
  c.height = 256;
  const t = new THREE.CanvasTexture(c);
  t.anisotropy = 8;
  const ctx = c.getContext("2d");
  const family = getComputedStyle(document.body).getPropertyValue("--font-display") || "Impact";
  const paint = () => {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.font = `800 250px ${family}, Impact, sans-serif`;
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#fff";
    ctx.scale(c.width / (ctx.measureText(text).width + 20), 1);
    ctx.fillText(text, 10, 142);
    t.needsUpdate = true;
  };
  paint();
  document.fonts?.load(`800 250px ${family}`).then(paint, () => {});
  return t;
}

function Tunnel() {
  const { shell, ribs, mat, ribMat, sign } = useMemo(() => {
    const { halfWidth: w, height: h, mouth, back } = TUNNEL;
    const len = back - mouth;
    const shell = new THREE.BoxGeometry(w * 2, h, len);
    // open the end that faces the arena
    const idx = Array.from(shell.index.array);
    shell.setIndex(idx.filter((_, i) => Math.floor(i / 6) !== 5));
    shell.translate(0, h / 2, mouth + len / 2);

    const ribs = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 0.5), null, 27);
    const o = new THREE.Object3D();
    let i = 0;
    for (let k = 0; k < 9; k++) {
      const z = mouth + 0.25 + k * 4;
      for (const [x, y, sx, sy] of [[-w + 0.12, h / 2, 0.24, h], [w - 0.12, h / 2, 0.24, h], [0, h - 0.2, w * 2, 0.4]]) {
        o.position.set(x, y, z);
        o.scale.set(sx, sy, 1);
        o.updateMatrix();
        ribs.setMatrixAt(i++, o.matrix);
      }
    }
    const sign = new THREE.ShaderMaterial({
      uniforms: { uMap: { value: wallText("HOME OF CHAMPIONS") } },
      vertexShader: `varying vec2 vUv; varying vec3 vW; void main(){ vUv=uv; vW=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.); }`,
      fragmentShader: `uniform sampler2D uMap; varying vec2 vUv; varying vec3 vW;
        void main(){ float a = texture2D(uMap, vUv).a; float d = vW.z - 24.0;
          gl_FragColor = vec4(vec3(1.0,0.86,0.68) * (0.05 + 9.0 / (d*d + 22.0)), a * 0.9); }`,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    });
    return { shell, ribs, sign, mat: surface("tunnel", "#7c7670"), ribMat: surface("tunnel", "#4d4945") };
  }, []);
  ribs.material = ribMat;

  return (
    <>
      <mesh geometry={shell} material={mat} />
      <primitive object={ribs} />
      {[-1, 1].map((s) => (
        <mesh key={s} material={sign} position={[s * (TUNNEL.halfWidth - 0.03), 2.75, 38]} rotation={[0, -s * Math.PI * 0.5, 0]}>
          <planeGeometry args={[9.6, 1.7]} />
        </mesh>
      ))}
    </>
  );
}

export default function Stadium({ screens }) {
  return (
    <>
      <Tunnel />
      <Bowl />
      <Ribbon />
      <StageAndFloor />
      <Monument />
      <Screens images={screens} />
    </>
  );
}
