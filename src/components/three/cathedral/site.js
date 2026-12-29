import * as THREE from "three";
import { seeded } from "../arena/shared";
import { CAR_COLORS, CLOTHES, Kit, SKIN, carModel, model, personModel, place, polar, radialTexture, scatter, windowBox, withWhite } from "./kit";

/*
 * Everything around the cathedral, in metres:
 *   up to 172     the church's own land: plaza, gardens, car parks, recreational ground
 *   172 to 190    the ring road
 *   beyond        the neighbourhood, thinning out into trees and haze
 */
const LOT = 172;
const ROAD = 181;
const GRASS = "#66812f";
const REC = { x: [-168, -84], z: [-142, -14] }; // recreational ground
const inRec = (x, z, pad = 0) => x < REC.x[1] + pad && z > REC.z[0] - pad && z < REC.z[1] + pad;

const lift = (g, x, y, z) => g.translate(x, y, z);

const treeModel = () =>
  model([
    [lift(new THREE.CylinderGeometry(0.22, 0.32, 2.4, 5), 0, 1.2, 0), "#6b4c33"],
    [lift(new THREE.IcosahedronGeometry(1.9, 1), 0, 3.6, 0), "#47652a"],
    [lift(new THREE.IcosahedronGeometry(1.35, 0), 0.7, 4.9, 0.3), "#5b7c30"],
  ]);

/** Far trees are only a few pixels wide. */
const farTreeModel = () =>
  model([
    [lift(new THREE.ConeGeometry(0.4, 3, 3, 1, true), 0, 1.3, 0), "#6b4c33"],
    [lift(new THREE.IcosahedronGeometry(2.15, 0), 0, 3.9, 0), "#4d6a2d"],
  ]);

const palmModel = () => {
  const parts = [[lift(new THREE.CylinderGeometry(0.16, 0.3, 7, 6), 0, 3.5, 0), "#8b7355"]];
  for (let i = 0; i < 8; i++) {
    const leaf = new THREE.ConeGeometry(0.45, 3.6, 4).scale(1, 1, 0.25);
    leaf.rotateZ(-Math.PI / 2 - 0.42).translate(1.6, -0.55, 0).rotateY((i / 8) * Math.PI * 2);
    parts.push([lift(leaf, 0, 7.2, 0), i % 2 ? "#6a9a35" : "#527f2b"]);
  }
  return model(parts);
};

const houseModel = () => {
  const roof = new THREE.ConeGeometry(0.82, 0.42, 4).rotateY(Math.PI / 4);
  return { walls: withWhite(lift(new THREE.BoxGeometry(1, 1, 1), 0, 0.5, 0)), roof: withWhite(lift(roof, 0, 1.2, 0)) };
};

function ground(k) {
  k.box("grass", "#5c6d35", [5200, 12, 5200], [0, -12.5, 0]);
  k.box("asphalt", "#6d6862", [LOT * 2, 0.45, LOT * 2], [0, -0.45, 0]);
  // ring road, then the streets that leave it
  for (const s of [-1, 1]) {
    k.box("asphalt", "#4b4e55", [ROAD * 2 + 16, 0.2, 16], [0, -0.45, s * ROAD]);
    k.box("asphalt", "#4b4e55", [16, 0.2, ROAD * 2 - 16], [s * ROAD, -0.45, 0]);
    for (const x of [-360, -181, 0, 181, 360]) k.box("asphalt", "#53565d", [11, 0.16, 560], [x, -0.45, s * (ROAD + 288)]);
    for (const z of [0, 181, -181]) k.box("asphalt", "#53565d", [560, 0.16, 11], [s * (ROAD + 288), -0.45, z]);
    k.box("asphalt", "#53565d", [1100, 0.17, 11], [0, -0.46, s * 330]);
  }

  // plaza, laid in rings, with gardens cut into it
  k.arc("stone", "#c4b8a3", [36, 108], [-0.2, 0.18], [-108, 104]);
  k.arc("stone", "#bfb39e", [36, 82], [-0.2, 0.16], [104, 252]);
  for (const r of [76, 84, 92, 100]) k.arc("paint", "#b9ad98", [r, r + 0.4], [0.1, 0.24], [-46, 38]);
  for (const a of [-40, -24, -8, 24]) k.arc("paint", "#b9ad98", [70, 108], [0.1, 0.24], [a, a + 0.35]);
  const bed = (r, a) => {
    k.arc("paint", "#efeadf", r, [0, 0.8], a);
    k.arc("grass", GRASS, [r[0] + 0.7, r[1] - 0.7], [0.5, 1], [a[0] + 0.5, a[1] - 0.5]);
  };
  bed([90, 99], [-44, -22]);
  bed([90, 99], [-17, -6]);
  bed([75, 81], [-34, -16]);
  bed([84, 98], [-104, -92]);
  bed([72, 80], [112, 160]);
  bed([72, 80], [200, 248]);
  // reflecting pool beside the spire
  k.arc("stone", "#efeadf", [73, 86], [0, 0.5], [2, 23]);
  k.arc("water", "#1d5066", [73.8, 85.2], [0.2, 0.62], [2.7, 22.3]);
  // raised garden platform to the right of the spire, with its small gateway
  k.at(polar(17, 99), 17, () => {
    k.cyl("stone", "#e9dfcb", 11.5, 12.2, 1, [0, 0, 0], 48);
    k.arc("grass", "#c9a648", [4.6, 10.4], [0.8, 1.25], [-20, 150]);
    k.arc("grass", GRASS, [4.6, 10.4], [0.8, 1.25], [175, 300]);
    for (const x of [-2.3, 2.3]) k.box("concrete", "#f4f1ea", [1, 4, 3.4], [x, 1, 0]);
    k.box("concrete", "#f4f1ea", [5.6, 1, 3.4], [0, 5, 0]);
  });
  // low curved walls stepping around the front
  k.arc("concrete", "#efe9dc", [87, 88], [0, 1.3], [-52, -26]);
  k.arc("concrete", "#efe9dc", [108, 109], [0, 0.9], [-60, -8]);
  // round pavilion behind the right wing
  k.at(polar(108, 96), 0, () => {
    k.cyl("concrete", "#dfe4ea", 15, 16, 1, [0, 0, 0], 48);
    k.cyl("glass", "#ffffff", 11.5, 12, 4.6, [0, 1, 0], 40);
    k.cyl("metal", "#9fb4cd", 11.5, 15.4, 1.5, [0, 5.6, 0], 48);
    k.cyl("metal", "#c3d0de", 7, 9, 1.6, [0, 7.1, 0], 40);
    k.cyl("lamp", "#ffd9a0", 14.6, 14.6, 0.12, [0, 5.45, 0], 40);
  });

  // drive from the gate to the plaza
  k.box("asphalt", "#5b5e65", [15, 0.12, 76], [0, 0, 138]);
  for (const s of [-1, 1]) k.box("grass", GRASS, [3, 0.5, 66], [s * 10, 0, 139]);
  k.box("paint", "#f2eee4", [3, 9, 3], [-10, 0, 170]);
  k.box("paint", "#f2eee4", [3, 9, 3], [10, 0, 170]);
  k.box("paint", "#33475f", [26, 2.2, 2.2], [0, 9, 170]);
  k.box("lamp", "#c8f031", [22, 0.25, 0.2], [0, 9.9, 171.2]);
}

function recreation(k) {
  const cx = (REC.x[0] + REC.x[1]) / 2;
  const cz = (REC.z[0] + REC.z[1]) / 2;
  k.box("grass", "#6f8a38", [REC.x[1] - REC.x[0], 0.5, REC.z[1] - REC.z[0]], [cx, -0.2, cz]);
  // football pitch, mown in stripes
  k.at([cx - 6, 0.3, cz - 14], 0, () => {
    for (let i = 0; i < 8; i++) k.box("grass", i % 2 ? "#4f8f35" : "#5ba13d", [50, 0.12, 9.5], [0, 0, -33.25 + i * 9.5]);
    const line = (w, d, x, z) => k.box("paint", "#f7f7f2", [w, 0.05, d], [x, 0.12, z]);
    line(46, 0.4, 0, -35);
    line(46, 0.4, 0, 35);
    line(46, 0.4, 0, 0);
    line(0.4, 70, -23, 0);
    line(0.4, 70, 23, 0);
    k.arc("paint", "#f7f7f2", [6.8, 7.2], [0.12, 0.17], [0, 360]);
    for (const s of [-1, 1]) {
      line(22, 0.4, 0, s * 24);
      line(0.4, 11, -11, s * 29.5);
      line(0.4, 11, 11, s * 29.5);
      for (const x of [-3.6, 3.6]) k.box("paint", "#fff", [0.2, 2.4, 0.2], [x, 0, s * 35.4]);
      k.box("paint", "#fff", [7.4, 0.2, 0.2], [0, 2.4, s * 35.4]);
      for (const z of [-26, 0, 26]) {
        k.cyl("metal", "#8a94a1", 0.18, 0.26, 13, [s * 27.5, 0, z], 6);
        k.box("lamp", "#fff3d6", [0.4, 1, 3], [s * 27.2, 12.6, z]);
      }
    }
  });
  // court
  k.at([cx - 12, 0.3, cz + 48], 0, () => {
    k.box("paint", "#c4623a", [30, 0.12, 17], [0, 0, 0]);
    k.box("paint", "#2f6d8c", [26, 0.05, 14], [0, 0.12, 0]);
    k.box("paint", "#fff", [0.2, 0.04, 14], [0, 0.17, 0]);
    k.arc("paint", "#fff", [1.7, 1.9], [0.17, 0.21], [0, 360]);
    for (const s of [-1, 1]) {
      k.box("metal", "#556", [0.2, 3.4, 0.2], [s * 13.8, 0, 0]);
      k.box("paint", "#fff", [0.12, 1.1, 1.8], [s * 13.2, 2.9, 0]);
    }
  });
  // garden pavilion
  k.at([REC.x[1] - 15, 0.3, REC.z[1] - 14], 0, () => {
    k.cyl("paint", "#e8e1d2", 10.5, 11, 0.5, [0, 0, 0], 40);
    for (let a = 0; a < 360; a += 30) k.cyl("paint", "#f4f1ea", 0.22, 0.22, 3.8, polar(a, 8.6, 0.5), 8);
    k.cyl("metal", "#cdd8e2", 7, 10.4, 1.4, [0, 4.3, 0], 40);
    k.cyl("metal", "#aebccb", 3.6, 4.4, 1.2, [0, 5.7, 0], 32);
    k.cyl("lamp", "#ffd9a0", 7.6, 7.6, 0.12, [0, 4.15, 0], 32);
  });
}

function skyline(k) {
  // the three towers on the horizon, and a few larger neighbours
  for (const [x, z] of [[-300, -500], [-262, -512], [-224, -500]]) k.add("glass", windowBox(26, 98, 24), "#dbe6f2", [x, 49, z]);
  // long white-roofed halls towards the horizon
  for (const [x, z, w, d, t] of [[-330, -250, 120, 34, 0.1], [-390, -180, 90, 30, 0.1], [-420, -330, 130, 40, 0.15], [360, -150, 110, 36, -0.2], [430, -260, 120, 34, -0.2], [-250, -390, 90, 28, 0]]) {
    k.box("concrete", "#e6e6e2", [w, 11, d], [x, 0, z], [0, t, 0]);
    k.box("metal", "#f3f4f3", [w + 2, 1.2, d + 2], [x, 11, z], [0, t, 0]);
  }
  const rnd = seeded(41);
  const spots = [[-262, -262, 70, 26], [262, -258, 88, 34], [-270, 66, 44, 60], [268, 74, 40, 70], [84, -262, 80, 36], [262, 258, 60, 40], [-258, 262, 70, 34], [92, 262, 84, 30], [-90, -262, 60, 40]];
  for (const [x, z, w, d] of spots) {
    const h = 9 + rnd() * 17;
    k.add("glass", windowBox(w, h, d), "#eef1f4", [x, h / 2, z]);
    k.box("paint", "#dcd8cf", [w + 1.2, 0.9, d + 1.2], [x, h, z]);
    k.box("metal", "#aab3bd", [w * 0.3, 2, d * 0.3], [x - w * 0.2, h + 0.9, z]);
  }
}

/** Parking bays in double rows, with a planted island after every fourteen. */
function parking(light) {
  const rnd = seeded(12);
  const cars = [];
  const bays = [];
  const trees = [];
  for (let row = 0; row * 17 < LOT * 2 - 16; row++) {
    for (const side of [0, 1]) {
      const z = -LOT + 12 + row * 17 + side * 5.2;
      let n = 0;
      for (let x = -LOT + 7; x < LOT - 5; x += 2.75) {
        n++;
        const d = Math.hypot(x, z);
        if (d < 119 || inRec(x, z, 5) || (Math.abs(x) < 15 && z > 90)) continue;
        if (n % 15 === 0) {
          if (side === 0) trees.push({ p: [x, 0, z + 2.6], turn: rnd() * 6, s: 0.8 + rnd() * 0.4 });
          continue;
        }
        bays.push({ p: [x - 1.37, 0.03, z] });
        const full = 0.72 - (d - 114) / 260;
        if (rnd() < full * (light ? 0.5 : 1)) {
          cars.push({ p: [x + (rnd() - 0.5) * 0.3, 0, z], turn: (rnd() < 0.5 ? 0 : Math.PI) + (rnd() - 0.5) * 0.05, color: CAR_COLORS[Math.floor(rnd() * CAR_COLORS.length)] });
        }
      }
    }
  }
  return { cars, bays, trees };
}

function neighbourhood(light) {
  const rnd = seeded(23);
  const WALLS = ["#efe6d4", "#e3d3b8", "#d9dde0", "#f3efe6", "#d8b98f", "#c9d3c6"];
  const ROOFS = ["#8c3f2b", "#a8553a", "#6f7780", "#94a0ab", "#7a3a2c", "#3f5f7f", "#a59a8c"];
  const walls = [];
  const roofs = [];
  const lights = [];
  const trees = [];
  const step = light ? 34 : 24;
  for (let gx = -700; gx <= 700; gx += step) {
    for (let gz = -700; gz <= 700; gz += step) {
      const x = gx + (rnd() - 0.5) * 8;
      const z = gz + (rnd() - 0.5) * 8;
      const m = Math.max(Math.abs(x), Math.abs(z));
      if (m < 204) continue;
      const nearRoad = [-360, -181, 0, 181, 360].some((r) => Math.abs(x - r) < 13) || [-330, -181, 0, 181, 330].some((r) => Math.abs(z - r) < 13);
      const taken = Math.abs(m - 262) < 46 && rnd() < 0.55;
      if (!nearRoad && !taken && rnd() < 0.86 - (m - 200) / 900) {
        const s = [9 + rnd() * 7, rnd() < 0.2 ? 6.5 : 3.6, 8 + rnd() * 5];
        const turn = (rnd() < 0.5 ? 0 : Math.PI / 2) + (rnd() - 0.5) * 0.1;
        walls.push({ p: [x, -0.5, z], turn, s, color: WALLS[Math.floor(rnd() * WALLS.length)] });
        roofs.push({ p: [x, -0.5, z], turn, s: [s[0], s[1], s[2]], color: ROOFS[Math.floor(rnd() * ROOFS.length)] });
        if (rnd() < 0.75) lights.push({ p: [x, s[1] * 0.4, z], turn, s: [s[0] * 0.5, 1.1, s[2] + 0.2] });
      }
      const n = m > 480 ? (light ? 2 : 3) : 1;
      for (let i = 0; i < n; i++) {
        const tx = x + step * (0.35 + rnd() * 0.4);
        const tz = z + step * (0.35 + rnd() * 0.4);
        if ([-360, -181, 0, 181, 360].some((r) => Math.abs(tx - r) < 9) || [-330, -181, 0, 181, 330].some((r) => Math.abs(tz - r) < 9)) continue;
        if (Math.max(Math.abs(tx), Math.abs(tz)) < 196) continue;
        trees.push({ p: [tx, -0.5, tz], turn: rnd() * 6, s: 1.1 + rnd() * 1.3 });
      }
    }
  }
  return { walls, roofs, lights, trees };
}

function planting() {
  const rnd = seeded(8);
  const trees = [];
  const palms = [];
  for (let i = -LOT + 4; i <= LOT - 4; i += 9.5) {
    for (const s of [-1, 1]) {
      if (Math.abs(i) > 16 || s < 0) trees.push({ p: [i, 0, s * (LOT - 2.5)], turn: rnd() * 6, s: 0.9 + rnd() * 0.35 });
      trees.push({ p: [s * (LOT - 2.5), 0, i], turn: rnd() * 6, s: 0.9 + rnd() * 0.35 });
    }
  }
  for (let z = 110; z <= 168; z += 9.5) for (const s of [-1, 1]) palms.push({ p: [s * 10, 0.4, z], turn: rnd() * 6, s: 1.05 + rnd() * 0.2 });
  const ring = (r, a0, a1, step, list, s = 0.8) => {
    for (let a = a0; a <= a1; a += step) list.push({ p: polar(a + (rnd() - 0.5) * 1.4, r + (rnd() - 0.5) * 3, 0.9), turn: rnd() * 6, s: s + rnd() * 0.3 });
  };
  ring(94.5, -43, -23, 3.6, trees);
  ring(94.5, -16, -7, 4, palms, 0.9);
  ring(78, -32, -18, 4.6, trees, 0.6);
  ring(91, -103, -93, 3.4, trees);
  ring(76, 114, 158, 4.4, trees, 0.8);
  ring(76, 202, 246, 4.4, trees, 0.8);
  // terrace garden, and the edges of the recreational ground
  ring(58, -49, -41, 5, trees, 0.45);
  ring(62, 9, 19, 4.5, trees, 0.45);
  for (const t of trees) if (Math.hypot(t.p[0], t.p[2]) < 71) t.p[1] = 9.6;
  for (let z = REC.z[0] + 4; z < REC.z[1]; z += 8) trees.push({ p: [REC.x[1] - 1.5, 0.2, z], turn: rnd() * 6, s: 0.85 + rnd() * 0.4 });
  for (let i = 0; i < 26; i++) trees.push({ p: [REC.x[0] + 52 + rnd() * 28, 0.2, REC.z[0] + 6 + rnd() * 84], turn: rnd() * 6, s: 0.8 + rnd() * 0.6 });
  return { trees, palms };
}

/** A lap of a square road: distance along it gives a place and a heading. */
function lap(half, d, out) {
  const side = half * 2;
  const t = ((d % (side * 4)) + side * 4) % (side * 4);
  const i = Math.floor(t / side);
  const u = t - i * side - half;
  if (i === 0) return out.set(u, half, Math.PI / 2);
  if (i === 1) return out.set(half, -u, Math.PI);
  if (i === 2) return out.set(-u, -half, -Math.PI / 2);
  return out.set(-half, u, 0);
}

function traffic(mats, light) {
  const rnd = seeded(31);
  const group = new THREE.Group();
  const cars = [];
  for (let i = 0; i < (light ? 26 : 44); i++) {
    const dir = i % 2 ? 1 : -1;
    cars.push({ kind: "ring", half: ROAD + dir * 3.6, dir, d: rnd() * ROAD * 8, v: 9 + rnd() * 5 });
  }
  for (let i = 0; i < (light ? 16 : 34); i++) {
    const dir = i % 2 ? 1 : -1;
    cars.push({ kind: "street", axis: i % 4 < 2 ? "x" : "z", line: rnd() < 0.5 ? 330 : -330, dir, d: rnd() * 1100, v: 10 + rnd() * 6 });
  }
  const colors = cars.map(() => ({ p: [0, 0, 0], color: CAR_COLORS[Math.floor(rnd() * CAR_COLORS.length)] }));
  const bodies = scatter(carModel(), mats.car, colors, { cast: false });
  const lampGeo = model([
    [lift(new THREE.BoxGeometry(1.5, 0.2, 0.1), 0, 0.7, 2.2), "#fff2cf"],
    [lift(new THREE.BoxGeometry(1.5, 0.2, 0.1), 0, 0.75, -2.2), "#ff2a1a"],
  ]);
  const lamps = scatter(lampGeo, mats.lamp, colors.map(({ p }) => ({ p })), { cast: false, receive: false });
  const beams = scatter(withWhite(lift(new THREE.PlaneGeometry(4.5, 11).rotateX(-Math.PI / 2), 0, 0.02, 8)), mats.pool, colors.map(({ p }) => ({ p })), { cast: false, receive: false });
  beams.renderOrder = 2;
  for (const m of [bodies, lamps, beams]) {
    m.frustumCulled = false;
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    group.add(m);
  }
  const v = new THREE.Vector3();
  const spot = { p: [0, 0, 0], turn: 0 };
  const update = (t) => {
    cars.forEach((c, i) => {
      const d = c.d + c.v * t;
      if (c.kind === "ring") {
        lap(c.half, d * c.dir, v);
        spot.p = [v.x, -0.24, v.y];
        spot.turn = v.z + (c.dir < 0 ? Math.PI : 0);
      } else {
        const along = ((d % 1100) - 550) * c.dir;
        // the streets at z = ±330, and the ones that carry on from the corners of the ring road
        if (c.axis === "x") {
          spot.p = [along, -0.28, c.line + c.dir * 2.7];
          spot.turn = (c.dir * Math.PI) / 2;
        } else {
          const z = Math.sign(c.line) * (200 + (((d % 540) + 540) % 540));
          spot.p = [Math.sign(c.dir) * 181 - Math.sign(c.line) * 2.7, -0.28, z];
          spot.turn = c.line > 0 ? 0 : Math.PI;
        }
      }
      place(bodies, i, spot);
      place(lamps, i, spot);
      place(beams, i, spot);
    });
    for (const m of [bodies, lamps, beams]) m.instanceMatrix.needsUpdate = true;
  };
  update(0);
  return { group, update };
}

// Beds, pool, spire and garden platform on the plaza: [from degrees, to degrees, from radius, to radius]
const KEEP_OFF = [[-45, -21, 89, 100], [-18, -5, 89, 100], [-35, -15, 74, 82], [1, 24, 72, 87], [-3, 3, 86, 96], [9, 25, 85, 112], [-53, -25, 86, 89]];
const paved = (a, r) => !KEEP_OFF.some(([a0, a1, r0, r1]) => a > a0 && a < a1 && r > r0 && r < r1);

/** People crossing the plaza and playing on the pitch. */
function strollers(mats, light) {
  const rnd = seeded(17);
  const walkers = [];
  const wanted = light ? 60 : 190;
  for (let tries = 0; walkers.length < wanted && tries < 6000; tries++) {
    // Mostly heading to and from the doors
    const a = -44 + rnd() * 66;
    const w = { a, r: 72 + rnd() * 34, swing: 3 + rnd() * 9, inOut: rnd() < 0.4, v: 0.7 + rnd() * 0.7, o: rnd() * 100 };
    const clear = [0, 1, 2, 3, 4, 5, 6, 7, 8].every((n) => (w.inOut ? paved(a, 76 + n * 3) : paved(a + (((n / 4 - 1) * w.swing) / w.r) * 57.3, w.r)));
    if (clear) walkers.push(w);
  }
  const players = [];
  for (let i = 0; i < 20; i++) players.push({ x: -132 + (rnd() - 0.5) * 38, z: -92 + (rnd() - 0.5) * 58, o: rnd() * 100, v: 0.5 + rnd() * 0.6, team: i % 2 });
  const all = [
    ...walkers.map(() => ({ p: [0, 0, 0], color: CLOTHES[Math.floor(rnd() * CLOTHES.length)] })),
    ...players.map((p) => ({ p: [0, 0, 0], color: p.team ? "#c8f031" : "#f7f7f2" })),
  ];
  const body = scatter(personModel.body(), mats.flat, all, { cast: false });
  const head = scatter(withWhite(personModel.head(0)), mats.flat, all.map(() => ({ p: [0, 0, 0], color: SKIN[Math.floor(rnd() * SKIN.length)] })), { cast: false });
  const group = new THREE.Group();
  for (const m of [body, head]) {
    m.frustumCulled = false;
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    group.add(m);
  }
  const s = { p: [0, 0, 0], turn: 0, s: 1.15 };
  const update = (t) => {
    let i = 0;
    for (const w of walkers) {
      // back and forth along a short line, turning at each end
      const len = w.inOut ? 24 : w.swing * 2;
      const u = (t * w.v * 1.3 + w.o) % (len * 2);
      const back = u > len;
      const go = back ? len * 2 - u : u;
      if (w.inOut) {
        s.p = polar(w.a, 76 + go, 0.2);
        s.turn = (w.a * Math.PI) / 180 + (back ? Math.PI : 0);
      } else {
        const a = w.a + ((go - w.swing) / w.r) * 57.3;
        s.p = polar(a, w.r, 0.2);
        s.turn = (a * Math.PI) / 180 + (back ? -Math.PI / 2 : Math.PI / 2);
      }
      s.p[1] += Math.abs(Math.sin(t * w.v * 6 + w.o)) * 0.07;
      place(body, i, s);
      place(head, i++, s);
    }
    for (const p of players) {
      const f = (q) => [p.x + Math.sin(q * p.v + p.o) * 7, p.z + Math.cos(q * p.v * 0.8 + p.o * 2) * 9];
      const [x, z] = f(t);
      const [nx, nz] = f(t + 0.1);
      s.p = [x, 0.42 + Math.abs(Math.sin(t * 7 + p.o)) * 0.12, z];
      s.turn = Math.atan2(nx - x, nz - z);
      place(body, i, s);
      place(head, i++, s);
    }
    body.instanceMatrix.needsUpdate = head.instanceMatrix.needsUpdate = true;
  };
  update(0);
  return { group, update };
}

/** Lamp posts around the car park and plaza, each with a soft pool of light at night. */
function lampPosts(mats) {
  const posts = [];
  for (let x = -150; x <= 150; x += 42) for (let z = -150; z <= 150; z += 42) if (Math.hypot(x, z) > 112 && !inRec(x, z, 4) && !(Math.abs(x) < 14 && z > 90)) posts.push([x, z, 1]);
  for (let a = -100; a < 100; a += 15) {
    const [x, , z] = polar(a, 87.5);
    if (Math.abs(a - 48) > 25 && Math.abs(a + 58) > 18 && Math.abs(a - 17) > 8) posts.push([x, z, 0.62]);
  }
  for (let i = -170; i <= 170; i += 34) for (const s of [-1, 1]) posts.push([i, s * 191, 1], [s * 191, i, 1]);
  const pole = model([[lift(new THREE.CylinderGeometry(0.09, 0.15, 8, 5), 0, 4, 0), "#59626e"], [lift(new THREE.BoxGeometry(1.6, 0.14, 0.4), 0, 8, 0), "#59626e"]]);
  const bulb = model([[lift(new THREE.BoxGeometry(1.5, 0.12, 0.42), 0, 7.86, 0), "#ffd9a0"]]);
  const pool = withWhite(lift(new THREE.PlaneGeometry(26, 26).rotateX(-Math.PI / 2), 0, 0.3, 0));
  const items = posts.map(([x, z, s]) => ({ p: [x, 0, z], s: [s, s, s] }));
  const group = new THREE.Group();
  const glow = scatter(pool, mats.pool, items, { cast: false, receive: false });
  glow.renderOrder = 1;
  group.add(scatter(pole, mats.flat, items, { cast: false }), scatter(bulb, mats.lamp, items, { cast: false, receive: false }), glow);
  return group;
}

export function buildSite(mats, light) {
  mats.pool = new THREE.MeshBasicMaterial({
    map: radialTexture(),
    color: "#ffc27a",
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    clippingPlanes: mats.paint.clippingPlanes,
    fog: false,
  });

  const k = new Kit(mats);
  ground(k);
  recreation(k);
  skyline(k);
  const group = k.build();

  const lot = parking(light);
  const town = neighbourhood(light);
  const green = planting();
  const house = houseModel();
  const line = withWhite(new THREE.BoxGeometry(0.13, 0.04, 4.8));

  group.add(
    scatter(carModel(), mats.car, lot.cars),
    scatter(line, mats.flat, lot.bays, { cast: false }),
    scatter(treeModel(), mats.flat, [...lot.trees, ...green.trees]),
    scatter(farTreeModel(), mats.flat, town.trees, { cast: false }),
    scatter(palmModel(), mats.flat, green.palms),
    scatter(house.walls, mats.flat, town.walls, { cast: false }),
    scatter(house.roof, mats.flat, town.roofs, { cast: false }),
    scatter(withWhite(new THREE.BoxGeometry(1, 1, 1)), mats.lamp, town.lights.map((l) => ({ ...l, color: "#d98a3a" })), { cast: false, receive: false }),
    lampPosts(mats)
  );

  // dashes on the ring road
  const dashes = [];
  for (let i = -172; i <= 172; i += 9) for (const s of [-1, 1]) dashes.push({ p: [i, -0.22, s * ROAD], turn: Math.PI / 2 }, { p: [s * ROAD, -0.22, i] });
  group.add(scatter(withWhite(new THREE.BoxGeometry(0.3, 0.06, 4)), mats.flat, dashes, { cast: false }));

  const cars = traffic(mats, light);
  const people = strollers(mats, light);
  group.add(cars.group, people.group);
  group.userData.update = (t) => {
    cars.update(t);
    people.update(t);
  };
  return group;
}
