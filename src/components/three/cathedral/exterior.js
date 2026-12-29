import * as THREE from "three";
import { seeded } from "../arena/shared";
import { Kit, lettering, polar, scatter, windowBox, withWhite } from "./kit";

const CONCRETE = "#688aa8"; // the blue-grey fins of the design
const PALE = "#d3c9b8";
const EDGE = "#ddd8cd";
const DARK = "#1b2c3e";
const GRASS = "#6f9a35";
const AMBER = "#ff8a2a";

// The groups of tall ribs around the drum, measured from the project picture (degrees; 0 is the front).
// `left` and `right` are the ribs either side of a lit slot; without a slot they stand as one block.
const CLUSTERS = [
  { deg: -37, left: 3, right: 4, slot: true },
  { deg: 16, left: 3, right: 4, slot: false },
  { deg: 49, left: 3, right: 3, slot: true },
  { deg: -74, left: 4, right: 3, slot: true },
  { deg: 82, left: 3, right: 4, slot: true },
  { deg: -110, left: 3, right: 3, slot: false },
  { deg: 116, left: 3, right: 3, slot: false },
  { deg: -146, left: 3, right: 4, slot: true },
  { deg: 148, left: 4, right: 3, slot: true },
  { deg: 180, left: 3, right: 3, slot: false },
];

const TURN = Math.PI / 180;

function finShape(depth, height) {
  // Straight back, rounded shoulder at the top front
  const r = 2.2;
  const pts = [[0, 0], [depth, 0], [depth, height - r]];
  for (let i = 1; i <= 5; i++) {
    const a = (i / 5) * (Math.PI / 2);
    pts.push([depth - r + Math.cos(a) * r, height - r + Math.sin(a) * r]);
  }
  pts.push([0, height]);
  return pts;
}

/**
 * Procedural ribs: one rule decides where each stands, how tall it is and its shade, and every rib of
 * the same height is an instance of a single shape.
 */
function ribs(mats) {
  const rnd = seeded(64);
  const byHeight = {};
  const tone = new THREE.Color();
  const add = (deg, height) => (byHeight[height] ||= []).push({ p: polar(deg, 46), turn: (deg - 90) * TURN, color: tone.set(CONCRETE).offsetHSL(0, 0, (rnd() - 0.5) * 0.05).getStyle() });
  for (const { deg, left, right, slot } of CLUSTERS) {
    const gap = slot ? 4.7 : 1.35;
    for (let i = 0; i < left; i++) add(deg - gap - i * 2.7, i === left - 1 ? 49 : 53);
    for (let i = 0; i < right; i++) add(deg + gap + i * 2.7, i === right - 1 ? 49 : 53);
  }
  const group = new THREE.Group();
  for (const [height, items] of Object.entries(byHeight)) {
    const g = new THREE.ExtrudeGeometry(new THREE.Shape(finShape(5.2, +height).map(([x, y]) => new THREE.Vector2(x, y))), { depth: 1.25, bevelEnabled: false });
    group.add(scatter(withWhite(g.translate(0, 0, -0.625)), mats.metal, items));
  }
  // slim glazing bars, and the ring of brackets under the roof, by the same rule
  const bars = [];
  for (let a = 0; a < 360; a += 2.4) bars.push({ p: polar(a, 47.1, 0), turn: a * TURN });
  group.add(scatter(withWhite(new THREE.BoxGeometry(0.16, 48, 0.3).translate(0, 24, 0)), mats.metal, bars.map((b) => ({ ...b, color: "#4d6d8c" })), { cast: false }));
  const brackets = [];
  for (let a = 12; a < 360; a += 24) brackets.push({ p: polar(a, 42.4, 50.4), turn: a * TURN, color: "#6f889e" });
  group.add(scatter(withWhite(new THREE.BoxGeometry(1.5, 6.4, 1.6).translate(0, 3.2, 0)), mats.metal, brackets));
  return group;
}

function drum(k) {
  k.arc("glass", "#ffffff", [37.6, 38], [0, 56], [0, 360], { tile: [16, 28] });
  k.arc("glass", "#ffffff", [46.6, 47], [0, 48.6], [0, 360], { tile: [16, 28] });
  k.arc("concrete", "#8799a8", [37.8, 48], [48.6, 49.6], [0, 360]);
  // galleries between the outer glass and the halls
  for (const y of [7, 14.8, 23, 31.5, 40]) k.arc("concrete", "#b9b2a6", [38, 46.6], [y, y + 0.5], [0, 360]);
  for (let y = 16; y < 47; y += 7.2) k.arc("metal", "#54738f", [47, 47.5], [y, y + 0.45], [0, 360]);

  for (const { deg, left, right, slot } of CLUSTERS) {
    const gap = slot ? 4.7 : 1.35;
    const a = deg - gap - (left - 1) * 2.7 - 0.8;
    const b = deg + gap + (right - 1) * 2.7 + 0.8;
    if (!slot) {
      k.arc("concrete", DARK, [46.8, 48.6], [0, 47], [a, b]);
      continue;
    }
    k.arc("concrete", DARK, [46.8, 48.6], [0, 47], [a, deg - 3.9]);
    k.arc("concrete", DARK, [46.8, 48.6], [0, 47], [deg + 3.9, b]);
    // the lit slot, storey by storey
    k.arc("paint", "#3a2416", [47, 49.4], [2, 49], [deg - 3.9, deg + 3.9]);
    for (let y = 4; y < 47; y += 3.1) k.arc("lamp", AMBER, [49.4, 49.6], [y, y + 1.9], [deg - 2.7, deg + 2.7]);
  }
}

function crown(k) {
  // recessed top storey, with a few warm windows
  k.arc("concrete", "#33485e", [37.4, 41.4], [49.6, 57.4], [0, 360]);
  for (let a = 0; a < 360; a += 24) k.arc("lamp", AMBER, [41.4, 41.65], [52, 55.2], [a - 1.7, a + 1.7]);

  // the great disc: a deep plain band, narrower than the ribs below it
  k.arc("metal", "#5f7a92", [34, 45], [56.8, 58], [0, 360]);
  k.arc("metal", "#8197aa", [43.6, 45.4], [58, 66.4], [0, 360]);
  k.arc("concrete", EDGE, [43.2, 45.9], [66.4, 67.1], [0, 360]);
  k.add("roof", new THREE.CircleGeometry(43.7, 96), "#eef0f4", [0, 64.4, 0], [-Math.PI / 2, 0, 0]);
  k.arc("lamp", "#ffd9a0", [45.4, 45.5], [58.2, 58.5], [0, 360]);

  // mast
  k.cyl("concrete", PALE, 5.2, 5.6, 0.8, [0, 64.4, 0], 40);
  k.cyl("metal", "#c9d1db", 2.2, 2.8, 1.8, [0, 65.2, 0]);
  for (const [x, z] of [[-0.6, 0], [0.6, 0], [0, 0.9]]) k.cyl("metal", "#5c6675", 0.09, 0.16, 17, [x, 66.4, z], 6);
  k.cyl("lamp", "#ff3b2e", 0.35, 0.35, 0.6, [0, 83.4, 0.3], 8, 2);

  // helipad, set forward of the mast
  k.cyl("paint", "#4f5b69", 11.2, 11.6, 0.7, [0, 64.4, 24], 48);
  k.at([0, 65.12, 24], 0, () => {
    k.arc("paint", "#f7f7f2", [9.2, 10], [0, 0.06], [0, 360]);
    k.box("paint", "#c8f031", [1.2, 0.07, 9], [-2.7, 0, 0]);
    k.box("paint", "#c8f031", [1.2, 0.07, 9], [2.7, 0, 0]);
    k.box("paint", "#c8f031", [4.4, 0.07, 1.2], [0, 0, 0]);
    for (let a = 0; a < 360; a += 30) k.cyl("lamp", "#c8f031", 0.18, 0.18, 0.3, polar(a, 10.7), 6, 1.6);
  });
}

function frontTower(k) {
  k.at(polar(-11, 55), -11, () => {
    k.add("glass", windowBox(15, 30, 14, [16, 24]), "#ffffff", [0, 15, 0]);
    for (const x of [-7.6, -5.1, -2.55, 0, 2.55, 5.1, 7.6]) {
      k.at([x, 0, 6.4], -90, () => k.slab("metal", CONCRETE, finShape(2.6, Math.abs(x) > 7 ? 34 : 32.5), 0.95));
    }
    for (const side of [-1, 1]) {
      for (const z of [-4, -1.2, 1.6, 4.4]) k.at([side * 7, 0, z], side > 0 ? 0 : 180, () => k.slab("metal", CONCRETE, finShape(2.4, 33), 0.95));
    }
    k.box("concrete", PALE, [13.6, 0.8, 12.6], [0, 30, 0]);
    k.cyl("metal", "#d9e0e8", 4.4, 4.8, 1.3, [0, 30.8, 0], 32);
    for (let y = 12; y < 28; y += 3.4) for (const x of [-3.8, -1.3, 1.3, 3.8]) k.box("lamp", AMBER, [1.3, 1.5, 0.2], [x, y, 7.05]);
  });
}

/** Wing with a sloping ribbed roof, resting against the drum. Local +z points away from it. */
function wing(k, deg, { width, from, to, high, low, sign, roof = "#7797b0", seam = "#8faabd" }) {
  k.at([0, 0, 0], deg, () => {
    const len = to - from;
    const mid = (from + to) / 2;
    const tilt = Math.atan2(high - low, len);
    const run = Math.hypot(len, high - low);

    k.add("glass", windowBox(width - 8, low - 2, len - 9, [16, 22]), "#ffffff", [0, (low - 2) / 2, mid - 3]);
    // end walls under the slope
    for (const s of [-1, 1]) {
      const pts = [[from, 0], [to - 7, 0], [to - 7, low - 0.6], [from, high - 1.2]];
      k.at([s * (width / 2 - 3.4), 0, 0], -90, () => k.slab("concrete", "#7d90a9", pts, 1.2));
    }
    k.add("metal", new THREE.BoxGeometry(width, 1.5, run + 2), roof, [0, (high + low) / 2, mid], [tilt, 0, 0]);
    for (let x = -width / 2 + 2.5; x < width / 2; x += 4.6) {
      k.add("metal", new THREE.BoxGeometry(0.4, 0.45, run + 2), seam, [x, (high + low) / 2 + 1, mid], [tilt, 0, 0]);
    }
    k.box("concrete", EDGE, [width + 1.4, 3, 1], [0, low - 1.9, to + 0.6]);
    for (let x = -width / 2 + 3; x <= width / 2 - 2; x += 5.2) k.box("concrete", EDGE, [0.9, low - 1.4, 0.9], [x, 0, to - 1.6]);
    k.box("lamp", "#ffc98a", [width - 12, 0.25, 0.4], [0, low - 2.7, to - 2.6]);

    if (sign) k.sign = { deg, z: to + 1.16, y: low - 0.4, w: width * 0.7 };
  });
}

/** The great curved sails that sweep from the wing's roof down to the ground. */
function sail(k, deg, { x, width, from, reach, height }) {
  k.at([0, 0, 0], deg, () => {
    const top = [];
    const under = [];
    for (let i = 0; i <= 14; i++) {
      const t = i / 14;
      const z = from + reach * t;
      const y = height * Math.pow(1 - t, 1.9);
      top.push([z, y + 0.9]);
      under.unshift([z, Math.max(0, y - 0.5)]);
    }
    const profile = [...under, ...top].reverse();
    k.at([x, 0, 0], -90, () => k.slab("metal", "#5c82a3", profile, width));
    for (const s of [-1, 1]) k.at([x + s * (width / 2), 0.35, 0], -90, () => k.slab("concrete", EDGE, profile, 0.9));
  });
}

function terrace(k) {
  // glazed foyer beneath, terrace garden above, and a pale edge that curves around the front
  k.arc("glass", "#ffffff", [47, 61], [0, 8], [-46, 26], { tile: [16, 18] });
  k.arc("lamp", "#ffb870", [61, 61.15], [0.6, 6.4], [-45, 25], { boost: 0.55 });
  for (let a = -46; a <= 27; a += 5.2) k.at(polar(a, 66), 0, () => k.cyl("concrete", EDGE, 0.45, 0.45, 8, [0, 0, 0], 10));
  k.arc("stone", PALE, [47, 69], [8, 9.3], [-52, 31]);
  k.arc("concrete", EDGE, [68.4, 70], [7.8, 10.2], [-52, 31]);
  k.arc("lamp", "#ffe0b0", [70, 70.1], [8, 8.2], [-52, 31]);
  k.arc("grass", GRASS, [50, 67], [9.3, 9.7], [-50, -40]);
  k.arc("grass", GRASS, [56, 67], [9.3, 9.7], [7, 21]);
  k.at(polar(-29, 60, 9.3), 0, () => {
    k.cyl("concrete", EDGE, 7.8, 8, 0.7, [0, 0, 0], 48);
    k.cyl("paint", "#d8cfbd", 6.4, 6.4, 0.9, [0, 0, 0], 48);
  });
  // doors
  k.at([0, 0, 61.3], 0, () => {
    k.box("concrete", EDGE, [17, 7.2, 1.6], [0, 0, 0]);
    k.box("lamp", "#ffd49a", [14.6, 5.8, 0.3], [0, 0.2, 0.8]);
    for (let x = -7.3; x <= 7.4; x += 2.43) k.box("paint", DARK, [0.18, 5.8, 0.4], [x, 0.2, 0.9]);
  });
}

function spire(k) {
  k.at(polar(0, 91), 0, () => {
    k.box("concrete", PALE, [6.6, 1.2, 6.6], [0, 0, 0]);
    k.box("concrete", EDGE, [4, 9, 4], [0, 1.2, 0]);
    for (const [x, z, t] of [[0, 2.02, 0], [2.02, 0, 90], [0, -2.02, 0], [-2.02, 0, 90]]) k.box("lamp", "#ffcf8f", [1.2, 4.6, 0.12], [x, 3.4, z], [0, t * TURN, 0]);
    k.add("paint", new THREE.ConeGeometry(3, 17, 4), "#f7f5f0", [0, 18.7, 0], [0, Math.PI / 4, 0]);
    k.box("lamp", "#fff1cf", [0.3, 3.4, 0.3], [0, 26.6, 0]);
    k.box("lamp", "#fff1cf", [1.7, 0.3, 0.3], [0, 28.5, 0]);
  });
}

export function buildExterior(mats) {
  const k = new Kit(mats);
  drum(k);
  crown(k);
  frontTower(k);
  wing(k, 48, { width: 58, from: 45, to: 87, high: 23, low: 14, sign: true });
  wing(k, -58, { width: 40, from: 45, to: 78, high: 18, low: 11, roof: "#c8c1b3", seam: "#a69f92" });
  wing(k, 180, { width: 46, from: 45, to: 68, high: 19, low: 13 });
  sail(k, 48, { x: -16, width: 22, from: 88, reach: 24, height: 11.8 });
  sail(k, 48, { x: 15, width: 24, from: 88, reach: 24, height: 11.8 });
  sail(k, -58, { x: -6, width: 20, from: 79, reach: 16, height: 8.8 });
  terrace(k);
  spire(k);
  const { sign } = k;
  const group = k.build();
  group.add(ribs(mats));

  const board = new THREE.Mesh(
    new THREE.PlaneGeometry(sign.w, sign.w * (160 / 2048)),
    new THREE.MeshBasicMaterial({ map: lettering("THE ARENA OF CHAMPIONS"), transparent: true, clippingPlanes: mats.paint.clippingPlanes, color: "#1d2c44" })
  );
  board.position.set(0, sign.y, sign.z);
  const holder = new THREE.Group();
  holder.rotation.y = sign.deg * TURN;
  holder.add(board);
  group.add(holder);
  group.userData.sign = board.material;
  return group;
}

/** Parked on the pad: a small helicopter. Returned apart so its rotor can turn. */
export function buildHelicopter(mats) {
  const k = new Kit(mats);
  k.add("metal", new THREE.SphereGeometry(1.5, 20, 14).scale(1, 0.95, 1.7), "#f4f6f8", [0, 2.1, 0]);
  k.add("metal", new THREE.SphereGeometry(1.32, 20, 14).scale(1, 0.9, 1.2), "#16202c", [0, 2.25, 1.05]);
  k.add("metal", new THREE.CylinderGeometry(0.2, 0.5, 5.2, 10), "#f4f6f8", [0, 2.5, -4.4], [-Math.PI / 2, 0, 0]);
  k.box("metal", "#8db600", [0.16, 1.7, 1], [0, 2.4, -6.8]);
  k.cyl("metal", "#3a4350", 0.18, 0.18, 0.9, [0, 3.4, 0], 8);
  for (const s of [-1, 1]) {
    k.box("metal", "#3a4350", [0.14, 0.14, 4.2], [s * 1.2, 0.1, 0.2]);
    for (const z of [-0.9, 1.2]) k.box("metal", "#3a4350", [0.12, 1, 0.12], [s * 1.15, 0.2, z]);
  }
  const group = k.build();
  const r = new Kit(mats);
  r.box("metal", "#2a313b", [0.28, 0.06, 10.4], [0, 0, 0]);
  r.box("metal", "#2a313b", [10.4, 0.06, 0.28], [0, 0, 0]);
  const rotor = r.build();
  rotor.position.y = 4.35;
  group.add(rotor);
  group.position.set(0, 65.15, 24);
  group.rotation.y = 0.7;
  group.userData.rotor = rotor;
  return group;
}
