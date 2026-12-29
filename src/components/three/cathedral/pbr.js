import * as THREE from "three";
import { seeded } from "../arena/shared";

/*
 * Surfaces for the cathedral. Each texture is generated here (nothing to download) and packs a whole
 * PBR set into one image: normal in red/green, roughness in blue, colour variation in alpha.
 * They are laid on in world space, so every slab and wall keeps the same real-world grain size.
 */

const SIZE = 256;
const mod = (a, n) => ((a % n) + n) % n;

/** Smooth noise that repeats every `period` cells, so the tiles join without a seam. */
function tiling(seed) {
  const rnd = seeded(seed);
  const table = Float32Array.from({ length: 4096 }, rnd);
  const at = (x, y, px, py) => table[((x === px ? 0 : x) * 71 + (y === py ? 0 : y) * 313) & 4095]; // u and v stay below 1
  return (u, v, px, py = px) => {
    const x = u * px;
    const y = v * py;
    const i = Math.floor(x);
    const j = Math.floor(y);
    const f = (x - i) ** 2 * (3 - 2 * (x - i));
    const g = (y - j) ** 2 * (3 - 2 * (y - j));
    const top = at(i, j, px, py) * (1 - f) + at(i + 1, j, px, py) * f;
    const low = at(i, j + 1, px, py) * (1 - f) + at(i + 1, j + 1, px, py) * f;
    return top * (1 - g) + low * g;
  };
}

/** Distance to the nearest joint of a grid with `nx` by `ny` cells, 0 in the joint and 1 on the slab. */
const joint = (u, v, nx, ny, w) => {
  const e = (t, n) => Math.min(mod(t * n, 1), 1 - mod(t * n, 1)) / n;
  return Math.min(1, Math.min(e(u, nx), e(v, ny)) / w);
};
const cell = (u, v, nx, ny) => Math.abs(Math.sin(Math.floor(u * nx) * 12.9 + Math.floor(v * ny) * 78.2) * 43758.5) % 1;

// Each returns [height, roughness, tone], all 0 to 1
const RECIPES = {
  plaster: (n, u, v) => [n(u, v, 8) * 0.5 + n(u, v, 64) * 0.2, 0.75 + n(u, v, 16) * 0.2, 0.44 + n(u, v, 4) * 0.08 + n(u, v, 32) * 0.05],
  concrete: (n, u, v) => {
    const j = joint(u, v, 2, 2, 0.008);
    return [j * 0.6 + n(u, v, 90) * 0.16 + n(u, v, 24) * 0.15, 0.6 + n(u, v, 20) * 0.35, (0.36 + n(u, v, 3, 12) * 0.16 + n(u, v, 48) * 0.08) * (0.72 + 0.28 * j)];
  },
  metal: (n, u, v) => {
    const j = joint(u, v, 2, 1, 0.006);
    return [j * 0.7 + n(u, v, 4, 128) * 0.05, 0.3 + n(u, v, 6, 90) * 0.3, (0.42 + n(u, v, 5) * 0.08 + cell(u, v, 2, 1) * 0.05) * (0.7 + 0.3 * j)];
  },
  stone: (n, u, v) => {
    const row = Math.floor(v * 4);
    const s = u + (row % 2) * 0.125;
    const j = joint(s, v, 4, 4, 0.007);
    return [j * 0.7 + n(u, v, 64) * 0.12, 0.28 + n(u, v, 12) * 0.4, (0.37 + cell(mod(s, 1), v, 4, 4) * 0.16 + n(u, v, 32) * 0.06) * (0.66 + 0.34 * j)];
  },
  asphalt: (n, u, v) => [n(u, v, 128) * 0.7, 0.75 + n(u, v, 32) * 0.25, 0.34 + n(u, v, 128) * 0.14 + n(u, v, 5) * 0.14],
  grass: (n, u, v) => [n(u, v, 128) * 0.8 + n(u, v, 40) * 0.3, 0.9, 0.28 + n(u, v, 128) * 0.22 + n(u, v, 9) * 0.2],
  wood: (n, u, v) => {
    const grain = n(u, v, 48, 3) * 0.6 + n(u, v, 110, 5) * 0.4;
    return [grain * 0.4, 0.4 + grain * 0.3, 0.32 + grain * 0.32];
  },
};

function pack(kind) {
  const n = tiling(kind.length * 97 + 11);
  const h = new Float32Array(SIZE * SIZE);
  const data = new Uint8Array(SIZE * SIZE * 4);
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const i = y * SIZE + x;
      const [height, rough, tone] = RECIPES[kind](n, x / SIZE, y / SIZE);
      h[i] = height;
      data[i * 4 + 2] = Math.min(255, rough * 255);
      data[i * 4 + 3] = Math.min(255, tone * 255);
    }
  }
  const H = (x, y) => h[mod(y, SIZE) * SIZE + mod(x, SIZE)];
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const i = (y * SIZE + x) * 4;
      data[i] = THREE.MathUtils.clamp(128 + (H(x - 1, y) - H(x + 1, y)) * 300, 0, 255);
      data[i + 1] = THREE.MathUtils.clamp(128 + (H(x, y - 1) - H(x, y + 1)) * 300, 0, 255);
    }
  }
  const t = new THREE.DataTexture(data, SIZE, SIZE);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
}

// Shared by every reflective floor; filled in each frame by Mirror (see mirror.js)
export const REFLECT = {
  uMirror: { value: null },
  uMirrorMatrix: { value: new THREE.Matrix4() },
  uMirrorY: { value: 0 },
  uMirrorOn: { value: 0 },
  uTime: { value: 0 },
};

/**
 * Adds to a standard material: the packed texture (`kind`, repeating every `tile` metres), a planar
 * reflection on level floors (`mirror`: strength seen from straight above), moving water, and the
 * flat sawn face that the cutaway shows (`sawn`).
 */
export function finish(mat, { kind, tile = 4, bump = 1, mirror = 0, blur = 1, water = false, sawn = false }) {
  const map = kind && pack(kind);
  if (map) mat.userData.pack = map;
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, mirror && REFLECT, map && { uPack: { value: map } });
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vAt;")
      .replace(
        "#include <project_vertex>",
        `#include <project_vertex>
        vec4 at4 = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          at4 = instanceMatrix * at4;
        #endif
        vAt = (modelMatrix * at4).xyz;`
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
        varying vec3 vAt;
        ${map ? "uniform sampler2D uPack;" : ""}
        ${mirror ? "uniform sampler2D uMirror; uniform mat4 uMirrorMatrix; uniform float uMirrorY; uniform float uMirrorOn; uniform float uTime;" : ""}`
      )
      .replace(
        "#include <normal_fragment_maps>",
        `#include <normal_fragment_maps>
        vec3 wn = normalize((vec4(normal, 0.0) * viewMatrix).xyz);
        vec2 dent = vec2(0.0);
        ${
          map
            ? `vec3 an = abs(wn);
        bool level = an.y > 0.6;
        bool sideways = an.x > an.z;
        vec2 st = (level ? vAt.xz : (sideways ? vAt.zy : vAt.xy)) / ${tile.toFixed(2)};
        vec4 px = texture2D(uPack, st);
        dent = (px.rg - 0.5) * ${bump.toFixed(2)};
        wn = normalize(wn + (level ? vec3(dent.x, 0.0, dent.y) : (sideways ? vec3(0.0, dent.y, dent.x) : vec3(dent, 0.0))));
        diffuseColor.rgb *= px.a * 1.45 + texture2D(uPack, st * 0.09).a * 0.75;
        #ifdef STANDARD
          roughnessFactor = clamp(roughnessFactor * (0.55 + px.b * 0.75), 0.06, 1.0);
        #endif`
            : ""
        }
        ${
          water
            ? `dent = vec2(sin(vAt.x * 1.7 + uTime * 1.3) + sin(vAt.z * 2.9 - uTime * 1.7), sin(vAt.z * 1.9 + uTime * 1.1) + sin(vAt.x * 3.3 + uTime * 1.9)) * 0.035;
        if (wn.y > 0.9) wn = normalize(wn + vec3(dent.x, 0.0, dent.y));`
            : ""
        }
        normal = normalize((viewMatrix * vec4(wn, 0.0)).xyz);`
      )
      .replace(
        "#include <opaque_fragment>",
        `${
          mirror
            ? `if (uMirrorOn > 0.0 && wn.y > 0.85 && abs(vAt.y - uMirrorY) < 0.45) {
          vec4 q = uMirrorMatrix * vec4(vAt, 1.0);
          vec2 ruv = q.xy / q.w + dent * 0.05;
          float far = ${blur.toFixed(2)} * 0.0035;
          vec3 seen = texture2D(uMirror, ruv).rgb * 0.34
            + (texture2D(uMirror, ruv + vec2(far, far)).rgb + texture2D(uMirror, ruv + vec2(-far, far * 1.6)).rgb
            + texture2D(uMirror, ruv + vec2(far, -far * 1.6)).rgb + texture2D(uMirror, ruv - vec2(far)).rgb) * 0.165;
          float facing = clamp(dot(normalize(cameraPosition - vAt), wn), 0.0, 1.0);
          float share = (${mirror.toFixed(2)} + (0.85 - ${mirror.toFixed(2)}) * pow(1.0 - facing, 4.0)) * uMirrorOn;
          outgoingLight = mix(outgoingLight, min(seen, vec3(6.0)), share);
        }`
            : ""
        }
        #include <opaque_fragment>
        ${sawn ? "if (!gl_FrontFacing) gl_FragColor = vec4(0.62, 0.70, 0.36, 1.0);" : ""}`
      );
  };
  mat.customProgramCacheKey = () => [kind, tile, bump, mirror, blur, water, sawn].join();
  return mat;
}
