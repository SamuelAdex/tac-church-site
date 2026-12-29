import * as THREE from "three";
import { BARS, BAR_BASE } from "@/utils/mark";
import { seeded } from "../arena/shared";
import { BEAMS, BEAM_FROM, BEAM_TO } from "./effects";
import { CAR_COLORS, CLOTHES, Kit, carModel, crowd, lettering, model, polar, scatter } from "./kit";

/*
 * The storeys inside the drum, by floor height:
 *   -9.4 and -4.9   underground car park
 *    0              shopping mall
 *    7.6            children's hall, offices, teens hall
 *   16              main auditorium, up to the dome at 56
 */
const WOOD = "#8a5a34";
const WARM = "#ffd3a0";
const LEMON = "#c8f031";
export const HALL = { floor: 16, r: 36, stageZ: -23 };

const lift = (g, x, y, z) => g.translate(x, y, z);

/** The main floor rises gently away from the altar. */
const rake = (x, z) => HALL.floor + Math.max(0, Math.hypot(x, z - HALL.stageZ) - 15) * 0.13;

const chair = () =>
  model([
    [lift(new THREE.BoxGeometry(0.56, 0.14, 0.52), 0, 0.42, 0.02), "#fff"],
    [lift(new THREE.BoxGeometry(0.56, 0.62, 0.12), 0, 0.72, -0.28), "#fff"],
    [lift(new THREE.BoxGeometry(0.4, 0.36, 0.3), 0, 0.18, 0), "#30261e"],
  ]);

function mark(k, scale, depth, color, mat, boost) {
  for (const [x0, x1, y0, y1] of BARS) {
    const p = (x, y) => [x * scale, (BAR_BASE - y) * scale];
    k.slab(mat, color, [p(x0, BAR_BASE), p(x1, BAR_BASE), p(x1, y1), p(x0, y0)], depth, undefined, undefined, boost);
  }
}

export function buildAuditorium(mats, light) {
  const k = new Kit(mats);
  const F = HALL.floor;

  // main floor, displaced into its slope
  const floor = new THREE.CylinderGeometry(HALL.r, HALL.r, 0.8, 72, 1);
  k.add("paint", floor, "#3a2f29", [0, F - 0.4, 0]);
  const slope = new THREE.RingGeometry(0.01, HALL.r, 72, 30).rotateX(-Math.PI / 2);
  const sp = slope.attributes.position;
  for (let i = 0; i < sp.count; i++) sp.setY(i, rake(sp.getX(i), sp.getZ(i)) + 0.02);
  slope.computeVertexNormals();
  k.add("slope", slope, "#4a3a31");

  // wall: warm timber fins with light between them
  k.arc("paint", "#4a3a30", [HALL.r, 37.4], [F - 0.8, 51], [0, 360]);
  for (let a = 0; a < 360; a += 5) {
    if (Math.abs(a - 180) < 48) continue;
    k.arc("wood", a % 10 ? WOOD : "#9c6a3f", [35.2, 36], [F, 50], [a, a + 2.6]);
    if (a % 15 === 0) k.arc("glow", "#ff9a45", [35.9, 36], [F + 3, 49], [a + 3.4, a + 4], { boost: 0.9 });
  }

  // two balconies, open towards the altar
  for (const [y, inner] of [[25.4, 25.5], [34.6, 27.5]]) {
    const span = [-122, 122];
    k.arc("paint", "#d8cdbd", [inner, 36], [y, y + 0.9], span, { rise: 3.6 });
    k.arc("paint", "#efe6d8", [inner - 0.45, inner], [y - 0.5, y + 2.1], span);
    k.arc("glow", LEMON, [inner - 0.52, inner - 0.44], [y + 0.05, y + 0.22], span, { boost: 1.3 });
    k.arc("glow", WARM, [inner + 0.6, inner + 0.9], [y - 0.06, y + 0.02], span, { boost: 0.9 });
  }

  // dome: stepped rings of light rising to an open eye
  const steps = 7;
  for (let i = 0; i < steps; i++) {
    const r1 = 36.4 - i * 4.7;
    const y = 50 + Math.sqrt(i) * 1.95;
    k.arc("paint", i % 2 ? "#e6ddd0" : "#f1eae0", [r1 - 4.9, r1], [y, y + 0.7], [0, 360]);
    k.arc("glow", i % 2 ? WARM : "#fff0d8", [r1 - 4.95, r1 - 4.7], [y - 0.05, y + 0.6], [0, 360], { boost: 1.35 });
  }
  k.cyl("glow", "#fff6e6", 3.6, 3.6, 0.2, [0, 55, 0], 40, 1.5);
  for (let a = 0; a < 360; a += 30) k.arc("metal", "#b9a88f", [8, 35.5], [50.6, 51.2], [a, a + 0.9], { rise: -0.4 });
  // hanging ring lights
  for (const [r, y] of [[15, 45], [9.5, 42.6]]) {
    k.arc("glow", "#ffe7c4", [r, r + 0.45], [y, y + 0.35], [0, 360], { boost: 1.6 });
    k.arc("metal", "#94836d", [r - 0.1, r + 0.55], [y + 0.35, y + 0.7], [0, 360]);
    for (let a = 0; a < 360; a += 60) k.cyl("metal", "#6d6050", 0.04, 0.04, 53 - y, [...polar(a, r + 0.2, y + 0.6)], 4);
  }

  // altar platform and steps
  const S = HALL.stageZ;
  k.at([0, F, S], 0, () => {
    [[12.6, 0.4], [11.7, 0.8], [10.8, 1.2], [9.9, 1.6]].forEach(([r, h], i) => {
      k.arc("polish", i === 3 ? "#6b4a33" : "#c9b69b", [0.01, r], [0, h], [-100, 100]);
      k.arc("glow", i === 3 ? LEMON : WARM, [r, r + 0.05], [h - 0.16, h - 0.05], [-90, 90], { boost: 1.3 });
    });
    k.box("polish", "#6b4a33", [19.8, 1.6, 4], [0, 0, -1.9]);
    // pulpit
    k.slab("polish", "#f1ebe0", [[-0.9, 0], [0.9, 0], [1.15, 1.25], [-1.15, 1.25]], 0.7, [0, 1.6, 4.4]);
    k.box("glow", LEMON, [0.12, 0.9, 0.05], [0, 1.75, 4.77]);
    // choir risers and band
    for (let i = 0; i < 3; i++) for (const s of [-1, 1]) k.box("paint", "#4d382a", [5.6, 0.5 + i * 0.5, 1.1], [s * 6.6, 1.6, 0.4 - i * 1.1]);
    k.box("polish", "#16181c", [2.2, 1, 1.4], [-8.2, 1.6, 4], [0, 0.6, 0]);
    k.cyl("polish", "#b3261e", 0.5, 0.5, 0.7, [8, 1.6, 3.6], 16);
    k.cyl("polish", "#b3261e", 0.3, 0.3, 0.5, [7.2, 2, 3.4], 12);
    k.cyl("metal", "#d8b13c", 0.45, 0.45, 0.05, [8.8, 2.8, 3.2], 16);
  });

  // backdrop: the church's four pillars, tall and lit, between two great screens
  k.arc("paint", "#3a302c", [34, 36], [F, 50], [130, 230]);
  k.at([1.4, F + 3.2, -32.4], 0, () => mark(k, 23, 1.6, "#f6efe2", "polish"));
  k.at([1.4, F + 3.2, -33.4], 0, () => mark(k, 24.4, 0.4, LEMON, "glow", 0.85));
  k.arc("glow", WARM, [33.4, 33.8], [F + 2.4, F + 2.7], [150, 210], { boost: 1.2 });
  for (const s of [-1, 1]) {
    k.at([s * 17.2, F + 8.4, -26.6], -s * 32, () => {
      k.box("metal", "#111316", [14.8, 8.7, 0.5], [0, 0, -0.35]);
      k.box("glow", LEMON, [14.8, 0.12, 0.1], [0, -0.3, 0], undefined, 1.2);
    });
  }
  // lighting truss
  for (const [z, w] of [[-13, 34], [-18, 30]]) {
    k.box("metal", "#2b2e33", [w, 0.3, 0.3], [0, 41, z]);
    k.box("metal", "#2b2e33", [w, 0.3, 0.3], [0, 42.1, z]);
    for (let x = -w / 2 + 1.5; x < w / 2; x += 3) {
      k.cyl("metal", "#17191c", 0.3, 0.45, 0.8, [x, 40.2, z], 10);
      k.cyl("glow", "#fff2dc", 0.4, 0.4, 0.06, [x, 40.14, z], 10, 1.8);
    }
  }

  const group = k.build();

  // seats, and the people in them
  const rnd = seeded(19);
  const seats = [];
  const people = [];
  const seat = (x, y, z, turn, color) => {
    seats.push({ p: [x, y, z], turn, color });
    if (rnd() < 0.74) people.push({ p: [x, y + 0.05, z], turn: turn + (rnd() - 0.5) * 0.4 });
  };
  const gap = light ? 0.95 : 0.74;
  for (let r = 16.5; r < 58; r += light ? 1.6 : 1.35) {
    for (let a = -75; a <= 75; a += (gap / r) * 57.3) {
      if (Math.abs((((a + 90) % 20) + 20) % 20 - 10) < 46 / r) continue; // aisles
      const t = (a * Math.PI) / 180;
      const x = Math.sin(t) * r;
      const z = HALL.stageZ + Math.cos(t) * r;
      if (Math.hypot(x, z) > 34.2) continue;
      seat(x, rake(x, z), z, t + Math.PI, "#7c2f2a");
    }
  }
  for (const [y, inner] of [[25.4, 25.5], [34.6, 27.5]]) {
    for (let r = inner + 1.4; r < 35; r += 1.5) {
      for (let a = -118; a <= 118; a += (gap / r) * 57.3) {
        if (Math.abs((((a + 118) % 24) + 24) % 24) < 60 / r) continue;
        const [x, , z] = polar(a, r);
        seat(x, y + 0.9 + ((r - inner) / (36 - inner)) * 3.6, z, Math.atan2(-x, HALL.stageZ - z), "#7c2f2a");
      }
    }
  }
  const audience = new THREE.Group();
  audience.add(scatter(chair(), mats.flat, seats, { cast: false }), crowd(mats, people, 29, light ? 0 : 1));
  group.add(audience);
  group.userData.audience = audience;

  // choir and ministers
  const choir = [];
  for (let i = 0; i < 3; i++) for (const s of [-1, 1]) for (let n = 0; n < 7; n++) choir.push({ p: [s * (4.2 + n * 0.8), HALL.floor + 2.1 + i * 0.5, S + 0.4 - i * 1.1], turn: 0 });
  choir.push({ p: [0, HALL.floor + 1.6, S + 3.4], turn: 0, s: 1.12 });
  group.add(crowd(mats, choir, 4));

  // Beams falling on the altar. These cones stand in for the volumetric ones in the cutaway and on phones.
  const beams = new THREE.Group();
  group.add(beams);
  group.userData.beams = beams;
  const beamMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    clipping: true,
    clippingPlanes: mats.paint.clippingPlanes,
    uniforms: { uColor: { value: new THREE.Color("#ffdfae").multiplyScalar(light ? 0.3 : 1) } },
    vertexShader: `
      #include <clipping_planes_pars_vertex>
      varying vec2 vUv; varying vec3 vN; varying vec3 vV;
      void main() {
        vUv = uv;
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        vN = normalMatrix * normal; vV = -mvPosition.xyz;
        #include <clipping_planes_vertex>
        gl_Position = projectionMatrix * mvPosition;
      }`,
    fragmentShader: `
      #include <clipping_planes_pars_fragment>
      uniform vec3 uColor; varying vec2 vUv; varying vec3 vN; varying vec3 vV;
      void main() {
        #include <clipping_planes_fragment>
        float edge = pow(clamp(abs(dot(normalize(vN), normalize(vV))), 0.0001, 1.0), 2.2);
        gl_FragColor = vec4(uColor * edge * pow(clamp(vUv.y, 0.0001, 1.0), 1.6) * 0.26, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  for (const [x, tx] of BEAMS) {
    const from = new THREE.Vector3(x, ...BEAM_FROM);
    const to = new THREE.Vector3(tx, ...BEAM_TO);
    const len = from.distanceTo(to);
    const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 2.6, len, 28, 1, true), beamMat);
    cone.position.copy(from).add(to).multiplyScalar(0.5);
    cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), from.sub(to).normalize());
    beams.add(cone);
  }

  // the screens get real photos from services once they load
  const screens = [-1, 1].map((s) => {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(14, 7.9), new THREE.MeshBasicMaterial({ color: "#33420f", clippingPlanes: mats.paint.clippingPlanes, fog: false }));
    const holder = new THREE.Group();
    holder.position.set(s * 17.2, HALL.floor + 12.75, -26.6);
    holder.rotation.y = (-s * 32 * Math.PI) / 180;
    holder.add(mesh);
    group.add(holder);
    return mesh.material;
  });
  group.userData.screens = screens;
  return group;
}

/** The structure every floor shares: slabs, columns, and the lift shafts at the back. */
export function buildFrame(mats) {
  const k = new Kit(mats);
  k.arc("paint", "#cfc6b8", [0.01, 37.4], [7, 7.6], [0, 360]);
  k.arc("paint", "#cfc6b8", [0.01, 37.4], [14.8, 15.4], [0, 360]);
  return k.build();
}

const SHOPS = ["BOOKSHOP", "CAFÉ", "FASHION", "PHARMACY", "GROCERIES", "GIFTS", "BAKERY", "ELECTRONICS", "SHOES", "FLORIST", "RESTAURANT", "TOYS"];

export function buildMall(mats, light) {
  const k = new Kit(mats);
  k.arc("polish", "#e9e2d6", [0.01, 36.2], [-0.05, 0.3], [0, 360]);
  for (const r of [7.5, 13.5, 20.5]) k.arc("polish", "#b89f7c", [r, r + 0.35], [0.3, 0.32], [0, 360]);
  k.arc("paint", "#d8cebf", [36, 37.2], [0.3, 7], [0, 360]);
  // ceiling light rings
  for (const r of [5, 10.5, 17.5]) k.arc("glow", "#fff1da", [r, r + 0.4], [6.86, 6.98], [0, 360], { boost: 1.4 });

  const hues = ["#2f6f5e", "#8a4b2a", "#31517f", "#4a7f3a", "#8b6a1f", "#7a3b5e"];
  const rnd = seeded(61);
  const signs = [];
  SHOPS.forEach((name, i) => {
    const a = i * 30;
    const hue = hues[i % hues.length];
    k.arc("paint", "#f0eae0", [22, 36], [0.3, 7], [a + 14.6, a + 15.4]); // dividing wall
    k.arc("paint", hue, [21.6, 22.2], [4.7, 7], [a - 14.4, a + 14.4]); // fascia
    k.arc("glow", WARM, [22.3, 22.6], [6.6, 6.75], [a - 13, a + 13], { boost: 1.2 });
    k.arc("paint", hue, [35.2, 36], [0.3, 6.9], [a - 14.4, a + 14.4]);
    k.at([0, 0, 0], a, () => {
      for (let row = 0; row < 3; row++) {
        for (let x = -3.6; x <= 3.7; x += 3.6) {
          if (row === 0 && x === 0) continue;
          k.box("paint", "#f6f1e8", [2.4, 0.9, 0.9], [x, 0.3, 25 + row * 3.4]);
          for (let n = 0; n < 4; n++) k.box("paint", CLOTHES[Math.floor(rnd() * CLOTHES.length)], [0.4, 0.3 + rnd() * 0.5, 0.5], [x - 0.8 + n * 0.54, 1.2, 25 + row * 3.4]);
        }
      }
      for (let h = 0; h < 3; h++) for (let n = -7; n <= 7; n++) k.box("paint", CLOTHES[Math.floor(rnd() * CLOTHES.length)], [0.8, 0.7 + rnd() * 0.4, 0.4], [n * 0.98, 1 + h * 1.5, 34.7]);
      signs.push({ name, a });
    });
    const col = polar(a + 15, 20.6);
    k.cyl("polish", "#f7f3ea", 0.55, 0.55, 6.7, [col[0], 0.3, col[2]], 20);
  });

  // centre: a planted ring with benches, and café tables around it
  k.arc("paint", "#efe8dc", [2.6, 4.6], [0.3, 1.1], [0, 360]);
  k.arc("flat", "#6f9a35", [0.01, 4.1], [0.6, 1.2], [0, 360]);
  k.arc("wood", WOOD, [4.4, 5.3], [0.75, 0.9], [0, 360]);
  for (let a = 0; a < 360; a += 45) {
    const [x, , z] = polar(a + 22, 10.6);
    k.cyl("polish", "#f7f3ea", 0.75, 0.75, 0.08, [x, 1.1, z], 20);
    k.cyl("metal", "#555", 0.06, 0.06, 0.8, [x, 0.3, z], 8);
    for (let c = 0; c < 360; c += 120) {
      const [cx, , cz] = polar(c, 1.25);
      k.cyl("polish", LEMON, 0.28, 0.22, 0.5, [x + cx, 0.3, z + cz], 12);
    }
  }
  const group = k.build();

  for (const s of signs) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(9, 1.05), new THREE.MeshBasicMaterial({ map: lettering(s.name, 1024, 120), transparent: true, clippingPlanes: mats.paint.clippingPlanes, fog: false }));
    const [x, , z] = polar(s.a, 21.2);
    m.position.set(x, 5.8, z);
    m.rotation.y = (s.a * Math.PI) / 180 + Math.PI;
    group.add(m);
  }

  const leafy = model([
    [lift(new THREE.CylinderGeometry(0.1, 0.16, 2.2, 5), 0, 1.1, 0), "#7a5a3c"],
    [lift(new THREE.IcosahedronGeometry(1.15, 1), 0, 2.9, 0), "#6f9f3b"],
    [lift(new THREE.IcosahedronGeometry(0.8, 1), 0.5, 3.6, 0.2), "#8bb84c"],
  ]);
  group.add(scatter(leafy, mats.flat, [0, 120, 240].map((a) => ({ p: polar(a, 1.9, 1.1), turn: a }))));

  const spots = [];
  for (let i = 0; i < (light ? 60 : 110); i++) {
    const r = 6.4 + rnd() * 13;
    spots.push({ p: polar(rnd() * 360, r, 0.3), turn: rnd() * 6.3 });
  }
  for (let i = 0; i < 40; i++) spots.push({ p: polar(Math.floor(rnd() * 12) * 30 + (rnd() - 0.5) * 4, 23.4 + rnd() * 9, 0.3), turn: rnd() * 6.3 });
  group.add(crowd(mats, spots, 14));
  return group;
}

export function buildRooms(mats, light) {
  const k = new Kit(mats);
  const Y = 7.6;
  const rnd = seeded(88);
  const top = 14.8; // underside of the slab above
  k.arc("paint", "#efe9de", [36.2, 37.3], [Y, top], [0, 360]);
  for (const x of [-11.6, 11.6]) k.box("paint", "#efe9de", [0.4, top - Y, 69], [x, Y, 0]);
  // tall windows around the outside, bright with daylight
  for (let a = 0; a < 360; a += 10) k.arc("glow", "#cfe6ff", [36.05, 36.2], [Y + 1.4, top - 1.2], [a + 1, a + 8.4], { boost: 0.78 });
  for (const z of [-20, -8, 4, 16]) for (const x of [-29, -18, -6, 6, 18, 29]) if (Math.hypot(x, z) < 33) k.box("glow", "#fff4e2", [3.4, 0.08, 0.5], [x, top - 0.12, z], undefined, 1.35);

  /* Children */
  k.arc("polish", "#f3e7cf", [0.01, 36.2], [Y, Y + 0.05], [198, 342]);
  const RUG = ["#ff8f6b", "#ffd24d", "#7cc6ee", "#a5d64c", "#c79be8"];
  [[-22.5, 0, 4.4, 1], [-28, -9, 3, 2], [-28, 9.5, 2.8, 3], [-17, 9.8, 2.4, 0], [-17, -10, 2.8, 4]].forEach(([x, z, r, c]) => {
    k.cyl("paint", RUG[c], r, r, 0.06, [x, Y + 0.05, z], 40);
    k.cyl("paint", "#fff7e8", r * 0.62, r * 0.62, 0.03, [x, Y + 0.11, z], 40);
  });
  for (let i = 0; i < 9; i++) {
    const r = 1 + (i % 3) * 0.35;
    k.add("paint", new THREE.CylinderGeometry(r, r, 0.08, 28), RUG[i % 5], [-11.84, Y + 1.9 + ((i * 7) % 5) * 0.8, -16 + i * 4], [0, 0, Math.PI / 2]);
  }
  // slide and climbing frame
  k.at([-28, Y, -9], 25, () => {
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.cyl("paint", "#3f8fd2", 0.12, 0.12, 3.4, [x, 0, z], 8);
    k.box("paint", "#ffd24d", [2.4, 0.18, 2.4], [0, 1.9, 0]);
    k.add("paint", new THREE.ConeGeometry(2, 1.1, 4).rotateY(Math.PI / 4), "#ff6b57", [0, 3.95, 0]);
    k.box("polish", "#ff8f6b", [1, 0.12, 4], [0, 0.95, 2.95], [0.5, 0, 0]);
    for (let i = 0; i < 5; i++) k.box("paint", "#a5d64c", [0.9, 0.1, 0.3], [0, 0.3 + i * 0.36, -1.35]);
  });
  // blocks, small tables and chairs
  for (let i = 0; i < 16; i++) k.box("paint", RUG[i % 5], [0.6, 0.6, 0.6], [-28 + (i % 4) * 0.75, Y + 0.05 + (i > 9 ? 0.6 : 0), 9 + Math.floor((i % 10) / 4) * 0.75], [0, rnd(), 0]);
  for (const [x, z] of [[-17, -10], [-17, 9.8], [-24, -16], [-24, 17]]) {
    k.cyl("paint", "#fff", 1, 1, 0.09, [x, Y + 0.62, z], 24);
    k.cyl("paint", "#d9cdb8", 0.12, 0.2, 0.6, [x, Y, z], 10);
    for (let a = 0; a < 360; a += 72) {
      const [cx, , cz] = polar(a, 1.5);
      k.cyl("paint", RUG[(a / 72) % 5], 0.28, 0.24, 0.42, [x + cx, Y, z + cz], 14);
    }
  }
  for (let i = 0; i < 14; i++) {
    const [x, , z] = polar(210 + i * 9, 20 + (i % 3) * 5);
    if (x > -13.5) continue;
    k.add("polish", new THREE.SphereGeometry(0.42, 14, 10).scale(1, 1.18, 1), RUG[i % 5], [x, top - 1 - (i % 3) * 0.3, z]);
  }

  /* Teens */
  k.arc("polish", "#3a3f4c", [0.01, 36.2], [Y, Y + 0.05], [18, 162]);
  k.at([33, Y, 0], -90, () => {
    k.box("polish", "#191b21", [13, 0.7, 5], [0, 0, 0.6]);
    k.box("glow", LEMON, [13, 0.1, 0.06], [0, 0.5, 3.13], undefined, 1.5);
    k.box("paint", "#14161b", [13.4, 5.6, 0.4], [0, 0.7, -1.8]);
    k.at([0.3, 2, -1.45], 0, () => mark(k, 3.6, 0.12, LEMON, "glow", 1.25));
    for (const s of [-1, 1]) k.box("glow", "#7b5cff", [0.14, 4.6, 0.1], [s * 5.6, 1.2, -1.5], undefined, 1.4);
    for (const s of [-1, 1]) k.box("polish", "#0d0e11", [1, 2, 0.9], [s * 5.6, 0.7, 1.4]);
  });
  const bag = ["#c8f031", "#7b5cff", "#ff7a4d", "#2ec4c4"];
  for (let i = 0; i < 16; i++) {
    const [x, z] = [19 + (i % 4) * 2.4, -5 + Math.floor(i / 4) * 3.2 + (i % 2) * 0.5];
    k.add("paint", new THREE.SphereGeometry(0.72, 14, 10).scale(1, 0.62, 1), bag[i % 4], [x, Y + 0.45, z]);
  }
  for (const z of [-13.5, 13.5]) {
    k.box("polish", "#1f5f8c", [2.74, 0.08, 1.52], [19, Y + 0.8, z]);
    k.box("paint", "#fff", [0.04, 0.2, 1.6], [19, Y + 0.88, z]);
    for (const x of [18, 20]) k.box("metal", "#333", [0.1, 0.8, 1.1], [x, Y, z]);
  }
  k.box("glow", "#7b5cff", [0.08, 0.14, 40], [11.86, Y + 5.6, 0], undefined, 1.3);
  k.box("glow", LEMON, [0.08, 0.14, 40], [11.86, Y + 5.1, 0], undefined, 1.2);

  /* Offices */
  k.box("wood", "#a58a68", [22.8, 0.12, 64], [0, Y, 0]); // sits proud of the hall floors either side
  const desks = [];
  for (const z of [-17, -12, -7, -2]) for (const x of [-7.4, -4, 4, 7.4]) desks.push([x, z]);
  for (const [x, z] of desks) {
    k.box("polish", "#e6d3b3", [2, 0.07, 1], [x, Y + 0.72, z]);
    for (const s of [-1, 1]) k.box("metal", "#444", [0.06, 0.72, 0.9], [x + s * 0.9, Y, z]);
    k.box("metal", "#15171a", [0.9, 0.52, 0.05], [x, Y + 0.95, z - 0.25]);
    k.box("glow", "#a9d2ff", [0.82, 0.44, 0.02], [x, Y + 0.99, z - 0.21], undefined, 0.9);
    k.cyl("paint", "#2c3038", 0.3, 0.3, 0.1, [x, Y + 0.45, z + 0.8], 14);
    k.box("paint", "#2c3038", [0.55, 0.7, 0.08], [x, Y + 0.55, z + 1.12]);
  }
  k.box("polish", "#7a5230", [6, 0.1, 2], [0, Y + 0.75, -25]);
  k.box("paint", "#5a3c24", [4.6, 0.75, 1], [0, Y, -25]);
  for (let i = -2; i <= 2; i++) for (const s of [-1, 1]) k.box("paint", "#2c3038", [0.6, 1.05, 0.6], [i * 1.2, Y, -25 + s * 1.7]);
  for (const x of [-9.6, 9.6]) for (const z of [-22, -4.5, 3]) k.cyl("paint", "#f1ece2", 0.45, 0.34, 0.8, [x, Y, z], 14);
  k.at([0, Y, 3.4], 0, () => {
    k.box("polish", "#f3ede2", [5.6, 1.1, 0.9], [0, 0, 0]);
    k.box("glow", LEMON, [5.6, 0.07, 0.05], [0, 0.15, 0.47], undefined, 1.2);
  });
  const group = k.build();

  const plant = model([[lift(new THREE.IcosahedronGeometry(0.75, 1).scale(1, 1.3, 1), 0, 1.6, 0), "#6f9f3b"]]);
  group.add(scatter(plant, mats.flat, [-9.6, 9.6].flatMap((x) => [-22, -4.5, 3].map((z) => ({ p: [x, Y, z] })))));

  const staff = desks.filter(() => rnd() < 0.7).map(([x, z]) => ({ p: [x, Y - 0.15, z + 0.8], turn: Math.PI }));
  staff.push({ p: [-0.8, Y, 2.5], turn: 0 }, { p: [1, Y, 5], turn: Math.PI }, { p: [2, Y, 5.6], turn: Math.PI });
  const kids = [];
  for (let i = 0; i < (light ? 22 : 38); i++) {
    const a = rnd() * 6.3;
    const r = 1.4 + rnd() * 9;
    const x = -22.5 + Math.cos(a) * r;
    if (x < -13) kids.push({ p: [x, Y + 0.05, Math.sin(a) * r * 1.3], turn: rnd() * 6.3, s: 0.58 + rnd() * 0.16 });
  }
  kids.push({ p: [-19, Y, 3], turn: -2, s: 1 }, { p: [-26, Y, -5], turn: 1, s: 1 });
  const teens = [];
  for (let i = 0; i < 16; i++) if (i % 5) teens.push({ p: [19 + (i % 4) * 2.4, Y + 0.25, -5 + Math.floor(i / 4) * 3.2 + (i % 2) * 0.5], turn: Math.PI / 2, s: 0.86 });
  for (const z of [-13.5, 13.5]) teens.push({ p: [17, Y, z], turn: Math.PI / 2, s: 0.92 }, { p: [21, Y, z], turn: -Math.PI / 2, s: 0.92 });
  teens.push({ p: [31.6, Y + 0.7, 0], turn: -Math.PI / 2 }, { p: [32, Y + 0.7, 2.4], turn: -Math.PI / 2 }, { p: [32, Y + 0.7, -2.4], turn: -Math.PI / 2 });
  group.add(crowd(mats, staff, 51), crowd(mats, kids, 52), crowd(mats, teens, 53));
  return group;
}

export function buildCarPark(mats) {
  const k = new Kit(mats);
  const W = 58;
  const D = 54;
  const rnd = seeded(7);
  const cars = [];
  for (const y of [-9.4, -4.9]) {
    k.box("polish", "#8d9094", [W * 2, 0.4, D * 2], [0, y - 0.4, 0]);
    for (let x = -48; x <= 48; x += 16) {
      for (let z = -44; z <= 44; z += 22) {
        k.box("concrete", "#d9dadb", [0.9, 4.1, 0.9], [x, y, z]);
        k.box("paint", LEMON, [0.96, 0.9, 0.96], [x, y + 0.7, z]);
      }
    }
    for (let z = -44; z <= 44; z += 22) {
      for (let x = -52; x <= 52; x += 8) k.box("glow", "#f4f8ff", [4.2, 0.08, 0.22], [x, y + 3.94, z + 11], undefined, 1.3);
      for (const s of [-1, 1]) {
        for (let x = -54.7; x <= 55; x += 2.67) {
          k.box("paint", "#eeeeea", [0.1, 0.02, 4.8], [x - 1.33, y, z + s * 3.4]);
          if (rnd() < 0.62 && Math.abs(x % 16) > 0.4) cars.push({ p: [x, y, z + s * 3.4], turn: s > 0 ? Math.PI : 0, color: CAR_COLORS[Math.floor(rnd() * CAR_COLORS.length)] });
        }
      }
      // arrows down the lane
      for (const x of [-32, 0, 32]) {
        k.box("paint", LEMON, [2.6, 0.02, 0.28], [x, y, z + 11]);
        k.slab("paint", LEMON, [[0, -0.8], [1.3, 0], [0, 0.8]], 0.02, [x + 1.3, y + 0.02, z + 11], [-Math.PI / 2, 0, 0]);
      }
    }
  }
  // walls and roof slab
  k.box("paint", "#b9bcc0", [W * 2, 0.5, D * 2], [0, -0.98, 0]);
  k.box("concrete", "#c9cbcd", [W * 2, 9, 0.6], [0, -9.4, -D]);
  k.box("concrete", "#c9cbcd", [W * 2, 9, 0.6], [0, -9.4, D]);
  for (const s of [-1, 1]) {
    k.box("concrete", "#c9cbcd", [0.6, 9, D * 2], [s * W, -9.4, 0]);
    for (const y of [-7.7, -3.2]) k.box("paint", LEMON, [0.7, 0.5, D * 2 - 1], [s * W, y, 0]);
  }
  for (const y of [-7.7, -3.2]) k.box("paint", LEMON, [W * 2 - 1, 0.5, 0.7], [0, y, -D]);
  // lift lobby
  k.box("paint", "#f3efe6", [9, 4.4, 5], [0, -9.4, -14]);
  k.box("glow", WARM, [6.4, 2.8, 0.1], [0, -9.2, -11.46], undefined, 0.9);
  for (const x of [-1.6, 1.6]) k.box("metal", "#9aa3ad", [2.2, 2.6, 0.16], [x, -9.2, -11.4]);
  const group = k.build({ cast: false });
  group.add(scatter(carModel(), mats.car, cars, { cast: false }));
  const walkers = [[-3, -8.5], [2.5, -7.6], [3.3, -7.2], [-12, 1], [14, 9.6]].map(([x, z]) => ({ p: [x, -9.4, z], turn: rnd() * 6 }));
  group.add(crowd(mats, walkers, 9));
  return group;
}
