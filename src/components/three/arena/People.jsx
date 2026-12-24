"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { ATMOSPHERE, BOWL_X, STAGE_Z, U, seeded } from "./shared";
import { LOWER, UPPER } from "./Stadium";

/* ─────────────── Silhouettes, drawn once into a texture ─────────────── */

const CW = 256;
const CH = 512;
const PX = 222; // pixels per metre, so a cell is 1.15 m x 2.3 m
const CELLS = 8;

// Joints are [x from centre, y] in cell pixels, for the figure's right side; mirrored for the left.
const ARMS = {
  up: { elbow: [70, 158], hand: [80, 88] },
  high: { elbow: [57, 142], hand: [46, 72] },
  down: { elbow: [60, 262], hand: [56, 312] },
  clap: { elbow: [66, 246], hand: [14, 222] },
  join: { elbow: [62, 146], hand: [9, 84] },
  wide: { elbow: [88, 186], hand: [112, 124] },
};
const FIGURES = [
  { l: "up", r: "up" },
  { l: "high", r: "high" },
  { l: "down", r: "high" },
  { l: "down", r: "down" },
  { l: "clap", r: "clap", dress: true, hair: "gele" },
  { l: "join", r: "join" },
  { l: "wide", r: "wide", dress: true, hair: "gele" },
  { l: "up", r: "down", dress: true, hair: "bun" },
];

function limb(ctx, [x1, y1], r1, [x2, y2], r2) {
  const a = Math.atan2(y2 - y1, x2 - x1) + Math.PI / 2;
  const c = Math.cos(a);
  const s = Math.sin(a);
  ctx.beginPath();
  ctx.moveTo(x1 + c * r1, y1 + s * r1);
  ctx.lineTo(x2 + c * r2, y2 + s * r2);
  ctx.lineTo(x2 - c * r2, y2 - s * r2);
  ctx.lineTo(x1 - c * r1, y1 - s * r1);
  ctx.fill();
  for (const [x, y, r] of [[x1, y1, r1], [x2, y2, r2]]) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawArm(ctx, side, pose) {
  const { elbow, hand } = ARMS[pose];
  const S = [side * 39, 208];
  const E = [side * elbow[0], elbow[1]];
  const H = [side * hand[0], hand[1]];
  limb(ctx, S, 14, E, 10.5);
  limb(ctx, E, 10.5, H, 6.5);
  const a = Math.atan2(H[1] - E[1], H[0] - E[0]);
  const palm = [H[0] + Math.cos(a) * 9, H[1] + Math.sin(a) * 9];
  limb(ctx, H, 6.5, palm, 8);
  if (pose === "down" || pose === "clap") return;
  for (let i = 0; i < 4; i++) {
    const f = a + (i - 1.5) * 0.17;
    const from = [palm[0] + Math.cos(a + Math.PI / 2) * (i - 1.5) * 4, palm[1] + Math.sin(a + Math.PI / 2) * (i - 1.5) * 4];
    limb(ctx, from, 2.6, [from[0] + Math.cos(f) * 19, from[1] + Math.sin(f) * 19], 1.9);
  }
  const th = a - side * 0.95;
  limb(ctx, palm, 3, [palm[0] + Math.cos(th) * 15, palm[1] + Math.sin(th) * 15], 2.2);
}

function drawFigure(ctx, { l, r, dress, hair }) {
  // head, neck
  ctx.beginPath();
  ctx.ellipse(0, 151, 19, 25, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-9.5, 168, 19, 24);
  if (hair === "gele") {
    ctx.beginPath();
    ctx.moveTo(-21, 146);
    ctx.bezierCurveTo(-46, 128, -34, 98, -6, 108);
    ctx.bezierCurveTo(8, 92, 42, 100, 36, 124);
    ctx.bezierCurveTo(34, 138, 26, 144, 21, 148);
    ctx.fill();
  } else if (hair === "bun") {
    ctx.beginPath();
    ctx.ellipse(0, 144, 24, 26, 0, 0, Math.PI * 2);
    ctx.ellipse(2, 114, 13, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // torso
  const sh = dress ? 42 : 48;
  const waist = dress ? 27 : 34;
  const hip = dress ? 40 : 37;
  ctx.beginPath();
  ctx.moveTo(-9, 178);
  ctx.bezierCurveTo(-14, 192, -sh + 8, 190, -sh, 206);
  ctx.bezierCurveTo(-sh, 232, -waist, 246, -waist, 266);
  ctx.bezierCurveTo(-waist, 284, -hip, 292, -hip, 314);
  ctx.lineTo(hip, 314);
  ctx.bezierCurveTo(hip, 292, waist, 284, waist, 266);
  ctx.bezierCurveTo(waist, 246, sh, 232, sh, 206);
  ctx.bezierCurveTo(sh - 8, 190, 14, 192, 9, 178);
  ctx.fill();

  if (dress) {
    ctx.beginPath();
    ctx.moveTo(-hip, 312);
    ctx.bezierCurveTo(-hip - 4, 360, -50, 420, -54, 462);
    ctx.lineTo(54, 462);
    ctx.bezierCurveTo(50, 420, hip + 4, 360, hip, 312);
    ctx.fill();
    for (const s of [-1, 1]) limb(ctx, [s * 16, 455], 9, [s * 15, 502], 7);
  } else {
    for (const s of [-1, 1]) {
      limb(ctx, [s * 19, 318], 19, [s * 21, 410], 14);
      limb(ctx, [s * 21, 410], 14, [s * 22, 494], 10);
      limb(ctx, [s * 22, 500], 8, [s * 30, 503], 7);
    }
  }
  drawArm(ctx, -1, l);
  drawArm(ctx, 1, r);
}

function makeAtlas() {
  const c = document.createElement("canvas");
  c.width = CW * CELLS;
  c.height = CH;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#fff";
  FIGURES.forEach((f, i) => {
    ctx.save();
    ctx.translate(CW * (i + 0.5), 0);
    drawFigure(ctx, f);
    ctx.restore();
  });
  const t = new THREE.CanvasTexture(c);
  t.anisotropy = 4;
  return t;
}

/* ─────────────── Where everyone stands ─────────────── */

const CLOTHES = ["#d8d2c6", "#7d1f2e", "#17324a", "#0f4a46", "#c08a2a", "#3a2350", "#1d1d20", "#a9b8c4", "#5b2a1a", "#e6e1d6"].map(
  (c) => new THREE.Color(c)
);

function placePeople(density) {
  const rnd = seeded(77);
  const list = [];
  const add = (x, y, z, floor, pose) =>
    list.push({ x, y, z, floor, pose: pose ?? Math.floor(rnd() * CELLS), s: 0.92 + rnd() * 0.16, seed: rnd(), c: CLOTHES[Math.floor(rnd() * CLOTHES.length)] });

  // stands
  for (const tier of [LOWER, UPPER]) {
    for (let row = 0; row < tier.rows; row++) {
      const r = tier.r + (row + 0.45) * tier.depth;
      const y = tier.y + row * tier.rise;
      const n = Math.floor(((Math.PI * 2 * r * 1.1) / 0.56) * density);
      for (let i = 0; i < n; i++) {
        if (rnd() < 0.05) continue; // a few empty seats
        const a = ((i + rnd() * 0.5) / n) * Math.PI * 2;
        const z = Math.cos(a) * r;
        if (z > 16) continue; // behind the tunnel mouth: never on camera
        if (Math.abs(((a * 12) / Math.PI) % 1) < 0.045) continue; // stairways
        add(Math.sin(a) * r * BOWL_X, y, z, 0);
      }
    }
  }

  // floor, leaving the aisle and the stage clear
  for (let z = 19; z > -3; z -= 1.05) {
    for (let x = -24; x <= 24; x += 0.82) {
      const px = x + (rnd() - 0.5) * 0.4;
      const pz = z + (rnd() - 0.5) * 0.5;
      if (Math.abs(px) < 2.6 || Math.hypot(px, pz - STAGE_Z) < 8.2) continue;
      if (Math.hypot(px / BOWL_X, pz) > 25.5) continue;
      add(px, 0, pz, 1);
    }
  }
  // the welcome team at the tunnel mouth
  add(-3.15, 0, 23, 1, 4);
  add(3.2, 0, 22.6, 1, 0);
  add(-3.5, 0, 21.4, 1, 1);
  add(3.6, 0, 21, 1, 7);

  // Drawn back to front, so soft edges blend properly without sorting every frame.
  return list.sort((a, b) => a.z - b.z);
}

const vertex = /* glsl */ `
  attribute vec3 iPos;
  attribute vec4 iData; // cell, scale, seed, on the floor?
  attribute vec3 iTint;
  uniform float uTime;
  varying vec2 vUv;
  varying vec2 vCell;
  varying vec3 vW;
  varying vec3 vTint;
  varying float vFloor;
  varying float vShade;
  varying float vNear;
  void main() {
    vec3 toCam = cameraPosition - iPos;
    vec3 right = normalize(vec3(toCam.z, 0.0, -toCam.x));
    float s = iData.y;
    float beat = uTime * (1.5 + iData.z * 0.5) + iData.z * 40.0;
    float lift = smoothstep(0.35, 1.0, uv.y);
    float x = position.x * 1.15 * s + sin(beat) * 0.07 * lift;
    float y = uv.y * 2.3 * s + abs(sin(beat)) * 0.035;
    vec3 w = iPos + right * x + vec3(0.0, y, 0.0);
    vW = w;
    vUv = uv;
    vCell = vec2((iData.x + uv.x) / ${CELLS}.0, uv.y);
    vTint = iTint;
    vFloor = iData.w;
    vShade = 0.35 + 0.65 * fract(iData.z * 7.31);
    vNear = smoothstep(1.2, 3.2, length(toCam.xz));
    gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
  }
`;

const fragment = /* glsl */ `
  ${ATMOSPHERE}
  uniform sampler2D uAtlas;
  varying vec2 vUv;
  varying vec2 vCell;
  varying vec3 vW;
  varying vec3 vTint;
  varying float vFloor;
  varying float vShade;
  varying float vNear;
  void main() {
    float a = texture2D(uAtlas, vCell).a;
    float alpha = a * vNear;
    if (alpha < 0.02) discard;
    vec3 skin = vec3(0.17, 0.085, 0.05);
    vec3 base = mix(vTint, skin, smoothstep(0.63, 0.66, vUv.y));
    vec3 l = KEY - vW;
    float key = 170.0 / (dot(l, l) + 170.0);
    // Stands face the stage, so the light catches them; the floor is seen from behind, as silhouettes.
    vec3 front = base * (WARM * 1.6 * key * vShade + (0.03 + 0.34 * uHouse) * vShade);
    vec3 back = base * (0.03 + 0.07 * uHouse);
    vec3 col = mix(front, back, vFloor);
    // light spilling over heads, shoulders and hands
    float rim = clamp(a - texture2D(uAtlas, vCell + vec2(0.0, 0.007)).a, 0.0, 1.0) * 0.55
              + clamp(a - texture2D(uAtlas, vCell + vec2(0.0, 0.017)).a, 0.0, 1.0) * 0.45;
    rim *= smoothstep(0.25, 0.7, vUv.y);
    col += WARM * rim * mix(0.5, 2.0, vFloor) * (key + 0.18 * uHouse);
    gl_FragColor = vec4(atmosphere(col, vW), alpha);
  }
`;

export default function People({ density = 1 }) {
  const mesh = useMemo(() => {
    const people = placePeople(density);
    const n = people.length;
    const pos = new Float32Array(n * 3);
    const data = new Float32Array(n * 4);
    const tint = new Float32Array(n * 3);
    people.forEach((p, i) => {
      pos.set([p.x, p.y, p.z], i * 3);
      data.set([p.pose, p.s, p.seed, p.floor], i * 4);
      tint.set([p.c.r, p.c.g, p.c.b], i * 3);
    });
    const g = new THREE.InstancedBufferGeometry();
    const plane = new THREE.PlaneGeometry(1, 1);
    g.index = plane.index;
    g.setAttribute("position", plane.attributes.position);
    g.setAttribute("uv", plane.attributes.uv);
    g.setAttribute("iPos", new THREE.InstancedBufferAttribute(pos, 3));
    g.setAttribute("iData", new THREE.InstancedBufferAttribute(data, 4));
    g.setAttribute("iTint", new THREE.InstancedBufferAttribute(tint, 3));
    g.instanceCount = n;
    const m = new THREE.ShaderMaterial({
      uniforms: { ...U, uAtlas: { value: makeAtlas() } },
      vertexShader: vertex,
      fragmentShader: fragment,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const o = new THREE.Mesh(g, m);
    o.frustumCulled = false;
    o.renderOrder = 1;
    return o;
  }, [density]);

  useEffect(
    () => () => {
      mesh.geometry.dispose();
      mesh.material.uniforms.uAtlas.value.dispose();
      mesh.material.dispose();
    },
    [mesh]
  );

  return <primitive object={mesh} />;
}
