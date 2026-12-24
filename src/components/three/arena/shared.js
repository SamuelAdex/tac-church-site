import * as THREE from "three";

/*
 * World layout, in metres. The camera walks along -Z.
 *   z 60..24   the tunnel, under the stands
 *   z 24       the tunnel mouth
 *   z 19..0    the crowd on the floor, split by the aisle
 *   z -7       the stage
 *   z -17      the four pillars
 */
export const TUNNEL = { halfWidth: 4.2, height: 5.6, mouth: 24, back: 60 };
export const STAGE_Z = -7;
export const PILLARS_Z = -17;
export const BOWL_X = 1.2; // the bowl is an oval: wider than it is deep

export const ease = (t) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
export const smooth = (t) => t * t * (3 - 2 * t);
export const range = (v, a, b) => Math.min(1, Math.max(0, (v - a) / (b - a)));

// One set of uniforms shared by every material, updated once per frame by the Driver.
export const U = {
  uTime: { value: 0 },
  uHouse: { value: 0 }, // house lights, 0 = only the stage is lit
};

// Repeatable randomness, so the crowd is the same on every visit.
export function seeded(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** Haze that glows around the stage. Every surface uses it, which is what ties the scene together. */
export const ATMOSPHERE = /* glsl */ `
  uniform float uTime;
  uniform float uHouse;
  const vec3 WARM = vec3(1.0, 0.80, 0.58);
  const vec3 KEY = vec3(0.0, 6.0, -10.0);

  vec3 atmosphere(vec3 col, vec3 w) {
    vec3 d = w - cameraPosition;
    float len = max(length(d), 0.001);
    vec3 rd = d / len;
    float t = clamp(dot(KEY - cameraPosition, rd), 0.0, len);
    float m = length(cameraPosition + rd * t - KEY);
    float f = 1.0 - exp(-len * 0.0125);
    // cool in the far air, warm around the stage
    vec3 haze = vec3(0.006, 0.008, 0.010) + vec3(0.010, 0.016, 0.021) * uHouse + WARM * 0.21 * exp(-m * m / 95.0) + WARM * 0.05 * exp(-m * m / 500.0);
    return mix(col, haze, f);
  }
`;

// 3D noise from one texture read (the second channel is the next slice up), instead of eight
// hashes per lookup. The concrete and floor use a lot of it, and phones feel the difference.
const SLICE = [37, 239];
let noiseTexture;
function getNoise() {
  if (noiseTexture) return noiseTexture;
  const rnd = seeded(9);
  const r = Uint8Array.from({ length: 65536 }, () => rnd() * 256);
  const data = new Uint8Array(65536 * 4);
  for (let y = 0; y < 256; y++) {
    for (let x = 0; x < 256; x++) {
      const i = y * 256 + x;
      data[i * 4] = r[i];
      data[i * 4 + 1] = r[((y + SLICE[1]) % 256) * 256 + ((x + SLICE[0]) % 256)];
      data[i * 4 + 3] = 255;
    }
  }
  noiseTexture = new THREE.DataTexture(data, 256, 256);
  noiseTexture.wrapS = noiseTexture.wrapT = THREE.RepeatWrapping;
  noiseTexture.minFilter = noiseTexture.magFilter = THREE.LinearFilter;
  noiseTexture.needsUpdate = true;
  return noiseTexture;
}

const NOISE = /* glsl */ `
  uniform sampler2D uNoise;
  float noise(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    vec2 uv = mod(i.xy + vec2(${SLICE[0]}.0, ${SLICE[1]}.0) * i.z, 256.0) + f.xy;
    vec2 s = texture2D(uNoise, (uv + 0.5) / 256.0).rg;
    return mix(s.x, s.y, f.z);
  }
  float fbm(vec3 p) { return noise(p) * 0.55 + noise(p * 2.1) * 0.3 + noise(p * 4.3) * 0.15; }
`;

const surfaceVertex = /* glsl */ `
  varying vec3 vW;
  void main() {
    vec4 p = vec4(position, 1.0);
    #ifdef USE_INSTANCING
      p = instanceMatrix * p;
    #endif
    vec4 w = modelMatrix * p;
    vW = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;

const surfaceHead = /* glsl */ `
  varying vec3 vW;
  uniform vec3 uBase;
  uniform vec2 uEdge;
  const vec3 LEMON = vec3(0.58, 0.87, 0.03);

  // Light in the bowl: the shaft on the stage, its bounce, and the house lights above.
  vec3 arenaLight(vec3 w, vec3 n) {
    float r = length(w.xz - vec2(0.0, float(${STAGE_Z.toFixed(1)})));
    vec3 shaft = WARM * 9.0 * exp(-pow(r / 3.1, 4.0)) * max(n.y, 0.0);
    vec3 l = KEY - w;
    float d2 = dot(l, l);
    vec3 bounce = WARM * 1.15 * (0.35 + 0.65 * max(dot(n, l) / sqrt(d2), 0.0)) * 140.0 / (d2 + 140.0);
    vec3 house = vec3(1.0, 0.93, 0.84) * (0.55 + 0.45 * n.y) * (0.03 + 0.17 * uHouse);
    return shaft + bounce + house;
  }
`;

const BODIES = {
  // Seating, walls, roof
  bowl: /* glsl */ `
    col *= arenaLight(vW, n);
  `,
  // Polished floor with LED strips down the aisle, leading to the stage
  floor: /* glsl */ `
    vec3 lit = col * arenaLight(vW, n);
    vec3 rn = normalize(n + (vec3(noise(vW * 5.0), 0.0, noise(vW * 5.0 + 9.0)) - vec3(0.5, 0.0, 0.5)) * 0.05);
    vec3 R = reflect(normalize(vW - cameraPosition), rn);
    float t = max(dot(KEY - vW, R), 0.0);
    float m = length(vW + R * t - KEY);
    float fres = 0.12 + 0.88 * pow(1.0 - clamp(dot(-normalize(vW - cameraPosition), n), 0.0, 1.0), 4.0);
    lit += WARM * 0.9 * fres * exp(-m * m / 26.0);
    float strip = smoothstep(0.075, 0.035, abs(abs(vW.x) - 2.05)) * step(-1.0, vW.z) * step(vW.z, 24.0);
    float spill = exp(-abs(abs(vW.x) - 2.05) * 3.0) * step(-1.0, vW.z);
    col = lit + (LEMON * 0.35 + WARM * 0.75) * (strip * 2.4 + spill * 0.12);
  `,
  // The stage: a place marked out in light
  stage: /* glsl */ `
    float r = length(vW.xz - vec2(0.0, float(${STAGE_Z.toFixed(1)})));
    col *= arenaLight(vW, n);
    float top = step(0.9, n.y);
    col += LEMON * 3.2 * top * smoothstep(0.07, 0.03, abs(r - 2.3)) ;
    col += LEMON * 0.10 * top * exp(-abs(r - 2.3) * 2.5);
    col += WARM * 1.6 * (1.0 - top) * smoothstep(0.05, 0.02, abs(fract(vW.y / 0.55 + 0.12) - 0.12) * 0.55);
  `,
  // The logo's pillars as pale stone, lit from the ground
  pillar: /* glsl */ `
    float h = max(vW.y - 1.0, 0.0);
    float seam = smoothstep(0.03, 0.0, abs(fract(vW.y / 2.4) - 0.5) * 2.4 - 1.17);
    col *= 0.8 + 0.2 * seam;
    col *= arenaLight(vW, n) * 0.6 + WARM * (2.6 * exp(-h / 5.0) + 0.75);
    float side = min(abs(vW.x - uEdge.x), abs(uEdge.y - vW.x));
    col += LEMON * 1.5 * smoothstep(0.10, 0.05, side) * step(0.5, n.z);
  `,
  // Concrete tunnel lit only by its mouth, with a true reflection of the opening in the wet floor
  tunnel: /* glsl */ `
    vec3 M = vec3(0.0, 2.8, float(${TUNNEL.mouth.toFixed(1)}));
    vec3 l = M - vW;
    float d2 = dot(l, l);
    float diff = max(dot(n, l) / sqrt(d2), 0.0);
    float isFloor = step(0.9, n.y);
    float isCeil = step(0.9, -n.y);
    float isWall = (1.0 - isFloor) * (1.0 - isCeil);

    // shutter-board joints, tie holes, and a painted band along the wall
    float joint = smoothstep(0.02, 0.0, abs(fract(vW.z / 2.4) - 0.5) * 2.4 - 1.185) ;
    float course = smoothstep(0.02, 0.0, abs(fract(vW.y / 1.86) - 0.5) * 1.86 - 0.915);
    col *= mix(1.0, 0.45 + 0.55 * min(joint, course), isWall);
    float band = isWall * smoothstep(0.92, 0.94, vW.y) * smoothstep(1.16, 1.14, vW.y);
    col = mix(col, LEMON * 0.75, band * (0.55 + 0.45 * grain));
    vec3 lit = col * WARM * (40.0 * diff / (d2 + 16.0) + 0.035);

    float wet = isFloor * smoothstep(0.35, 0.65, fbm(vW * 0.55));
    float amp = mix(0.10, 0.018, wet);
    vec3 rn = normalize(n + (vec3(noise(vW * 9.0), noise(vW * 9.0 + 5.0), noise(vW * 9.0 + 11.0)) - 0.5) * amp);
    vec3 V = normalize(vW - cameraPosition);
    vec3 R = reflect(V, rn);
    if (R.z < -0.001) {
      vec3 hit = vW + R * ((M.z - vW.z) / R.z);
      vec2 q = abs(hit.xy - vec2(0.0, 2.8)) - vec2(4.0, 2.7);
      float sd = max(q.x, q.y);
      float soft = mix(2.6, 0.5, wet);
      float open = smoothstep(soft, -soft, sd);
      float fres = 0.05 + 0.95 * pow(1.0 - clamp(dot(-V, n), 0.0, 1.0), 3.0);
      float strength = isFloor * mix(0.35, 0.85, wet) + isWall * 0.16 + isCeil * 0.06;
      lit += WARM * open * fres * strength * (0.55 + 0.45 * smoothstep(5.0, 1.0, hit.y));
    }
    // two rows of service lights in the ceiling
    float tube = isCeil * smoothstep(0.06, 0.04, abs(abs(vW.x) - 2.6)) * step(0.35, fract(vW.z / 4.0));
    col = lit + vec3(1.0, 0.9, 0.76) * tube * 0.9;
  `,
};

export function surface(kind, base, edge = [0, 0]) {
  return new THREE.ShaderMaterial({
    uniforms: { ...U, uNoise: { value: getNoise() }, uBase: { value: new THREE.Color(base) }, uEdge: { value: new THREE.Vector2(...edge) } },
    vertexShader: surfaceVertex,
    fragmentShader: /* glsl */ `
      ${ATMOSPHERE}
      ${NOISE}
      ${surfaceHead}
      void main() {
        vec3 n = normalize(cross(dFdx(vW), dFdy(vW)));
        float grain = fbm(vW * 1.3);
        vec3 col = uBase * (0.62 + 0.6 * grain + 0.12 * (noise(vW * 14.0) - 0.5));
        ${BODIES[kind]}
        gl_FragColor = vec4(atmosphere(max(col, 0.0), vW), 1.0);
      }
    `,
    side: THREE.DoubleSide,
  });
}
