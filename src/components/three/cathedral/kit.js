import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { seeded } from "../arena/shared";
import { finish } from "./pbr";

/*
 * Modelling kit for the cathedral. Everything still is merged into one mesh per material, and
 * everything repeated is instanced, so the whole site draws in a few dozen calls.
 */

// The cutaway: anything in front of this plane (z > constant) is not drawn.
export const NO_CUT = 1000;
export const CUT = new THREE.Plane(new THREE.Vector3(0, 0, -1), NO_CUT);
const CLIP = [CUT];

export const LOOK = { uTime: { value: 0 } };

const rad = THREE.MathUtils.degToRad;
export const polar = (deg, r, y = 0) => [Math.sin(rad(deg)) * r, y, Math.cos(rad(deg)) * r];

function canvasTexture(w, h, draw, srgb = true) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** One facade tile is 8 x 8 panes; `lit` draws the same tile with only the glowing rooms. */
function facade(lit) {
  const rnd = seeded(77);
  return canvasTexture(512, 512, (g) => {
    g.fillStyle = lit ? "#000" : "#5a7398";
    g.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 8; x++) {
        const v = rnd();
        const on = rnd() < 0.42;
        if (lit) g.fillStyle = on ? `rgb(${200 + v * 55}, ${128 + v * 52}, ${52 + v * 48})` : "#0a0d12";
        else g.fillStyle = `hsl(216, 55%, ${13 + v * 12}%)`;
        g.fillRect(x * 64 + 4, y * 64 + 5, 56, 54);
        if (!lit) {
          g.fillStyle = "rgba(255,255,255,.16)";
          g.fillRect(x * 64 + 31, y * 64 + 5, 2, 54);
        }
      }
    }
  });
}

/** Panels, seams and rings of the great round roof. */
function roofTexture() {
  return canvasTexture(1024, 1024, (g) => {
    g.fillStyle = "#eeebe6";
    g.fillRect(0, 0, 1024, 1024);
    g.translate(512, 512);
    const rnd = seeded(5);
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * Math.PI * 2;
      const b = a + Math.PI / 20;
      g.fillStyle = `rgba(${rnd() < 0.5 ? "120,112,100" : "255,252,244"}, ${0.05 + rnd() * 0.13})`;
      g.beginPath();
      g.arc(0, 0, 500, a, b);
      g.arc(0, 0, 130 + (i % 3) * 60, b, a, true);
      g.fill();
      g.strokeStyle = "rgba(74,82,94,.75)";
      g.lineWidth = i % 2 ? 2 : 5;
      g.beginPath();
      g.moveTo(Math.cos(a) * (130 + (i % 4) * 50), Math.sin(a) * (130 + (i % 4) * 50));
      g.lineTo(Math.cos(a) * 492, Math.sin(a) * 492);
      g.stroke();
    }
    g.lineWidth = 4;
    for (const r of [118, 330, 494]) {
      g.beginPath();
      g.arc(0, 0, r, 0, 7);
      g.stroke();
    }
  });
}

export function radialTexture() {
  return canvasTexture(128, 128, (g) => {
    const f = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    f.addColorStop(0, "rgba(255,255,255,1)");
    f.addColorStop(0.4, "rgba(255,255,255,.38)");
    f.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = f;
    g.fillRect(0, 0, 128, 128);
  });
}

/** A line of lettering on a clear background, redrawn once the site's display font has loaded. */
export function lettering(text, w = 2048, h = 160) {
  const family = getComputedStyle(document.documentElement).getPropertyValue("--font-display") || "Impact";
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  const draw = () => {
    const g = c.getContext("2d");
    g.clearRect(0, 0, w, h);
    g.fillStyle = "#fff";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = `800 ${h * 0.86}px ${family}, Arial`;
    g.fillText(text, w / 2, h / 2 + h * 0.04, w * 0.98);
    t.needsUpdate = true;
  };
  draw();
  document.fonts?.ready.then(draw);
  return t;
}

export function makeMaterials(light) {
  const std = (o) => new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, clippingPlanes: CLIP, clipShadows: true, ...o });
  // Clear coat is a second layer of reflections; phones get the same surface without the lacquer
  const coat = ({ clearcoat, clearcoatRoughness, ...o }) =>
    light ? std(o) : new THREE.MeshPhysicalMaterial({ vertexColors: true, side: THREE.DoubleSide, clippingPlanes: CLIP, clipShadows: true, clearcoat, clearcoatRoughness, ...o });
  // Rough surfaces use cheaper lighting on phones; the textures are the same
  const matte = (o) => new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, clippingPlanes: CLIP, clipShadows: true, ...o });
  const rough = (o) => (light ? matte({}) : std(o));
  const basic = (o) => new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, clippingPlanes: CLIP, ...o });
  const windows = { map: facade(false), emissiveMap: facade(true), emissive: "#ffffff", emissiveIntensity: 0 };
  return {
    paint: finish(matte({}), { kind: "plaster", tile: 5, bump: 0.35, sawn: true }),
    concrete: finish(rough({ roughness: 0.85 }), { kind: "concrete", tile: 7, bump: 0.7, sawn: true }),
    stone: finish(std({ roughness: 0.6 }), { kind: "stone", tile: 6, bump: 0.5, mirror: 0.05, blur: 2.2, sawn: true }),
    asphalt: finish(rough({ roughness: 0.95 }), { kind: "asphalt", tile: 5, bump: 0.8, sawn: true }),
    grass: finish(matte({}), { kind: "grass", tile: 7, bump: 1.2, sawn: true }),
    wood: finish(rough({ roughness: 0.6 }), { kind: "wood", tile: 3, bump: 0.6, sawn: true }),
    // painted metal panels under a clear lacquer
    metal: finish(coat({ roughness: 0.42, metalness: 0.35, clearcoat: 0.7, clearcoatRoughness: 0.16 }), { kind: "metal", tile: 6, bump: 0.4, sawn: true }),
    polish: finish(coat({ roughness: 0.4, clearcoat: 1, clearcoatRoughness: 0.08 }), { mirror: 0.16, blur: 1, sawn: true }),
    water: finish(std({ roughness: 0.08, metalness: 0.1 }), { mirror: 0.38, blur: 0.5, water: true, sawn: true }),
    car: light ? matte({ flatShading: true }) : coat({ roughness: 0.38, metalness: 0.3, clearcoat: 1, clearcoatRoughness: 0.05, flatShading: true }),
    slope: finish(matte({}), { kind: "plaster", tile: 2, bump: 0.8 }), // open sheets, which have no inside to paint
    glass: coat({ ...windows, roughness: 0.2, metalness: 0.6, clearcoat: 1, clearcoatRoughness: 0.03 }),
    roof: matte({ map: roofTexture() }),
    glow: basic({}), // always on: screens, signs, lamps indoors
    lamp: basic({}), // outside lights: faint by day, bright at night
    flat: matte({ flatShading: true }),
  };
}

const tint = new THREE.Color();

/** Collects shapes, then bakes them into one mesh per material. */
export class Kit {
  constructor(materials) {
    this.materials = materials;
    this.parts = {};
    this.m = new THREE.Matrix4();
  }

  /** Everything added inside `fn` is placed relative to this position and turn (degrees). */
  at(pos, turn, fn) {
    const prev = this.m.clone();
    this.m.multiply(new THREE.Matrix4().makeRotationY(rad(turn)).setPosition(...pos));
    fn();
    this.m.copy(prev);
    return this;
  }

  add(mat, geo, color = "#fff", p = [0, 0, 0], r = [0, 0, 0], boost = 1) {
    const g = geo.index ? geo.toNonIndexed() : geo;
    g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...r)).setPosition(...p));
    g.applyMatrix4(this.m);
    const n = g.attributes.position.count;
    tint.set(color).multiplyScalar(boost);
    const c = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) tint.toArray(c, i * 3);
    g.setAttribute("color", new THREE.BufferAttribute(c, 3));
    (this.parts[mat] ||= []).push(g);
    return this;
  }

  /** Box by its centre in x/z and its bottom in y. */
  box(mat, color, [w, h, d], [x, y, z], r, boost) {
    return this.add(mat, new THREE.BoxGeometry(w, h, d), color, [x, y + h / 2, z], r, boost);
  }

  cyl(mat, color, rTop, rBot, h, [x, y, z], seg = 24, boost) {
    return this.add(mat, new THREE.CylinderGeometry(rTop, rBot, h, seg), color, [x, y + h / 2, z], undefined, boost);
  }

  /** Curved block between two radii, two heights and two angles. `rise` lifts the outer edge. */
  arc(mat, color, [r0, r1], [y0, y1], [a0, a1], { rise = 0, tile, boost } = {}) {
    return this.add(mat, arcBlock(r0, r1, y0, y1, a0, a1, rise, tile), color, undefined, undefined, boost);
  }

  /** A flat outline (x, y) pushed out to a thickness, centred on z. */
  slab(mat, color, points, depth, p, r, boost) {
    const shape = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
    const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 6 });
    g.translate(0, 0, -depth / 2);
    return this.add(mat, g, color, p, r, boost);
  }

  build({ cast = true, receive = true } = {}) {
    const group = new THREE.Group();
    for (const [key, list] of Object.entries(this.parts)) {
      const mesh = new THREE.Mesh(mergeGeometries(list), this.materials[key]);
      const lit = key !== "glow" && key !== "lamp";
      mesh.castShadow = cast && lit;
      mesh.receiveShadow = receive && lit;
      group.add(mesh);
      list.forEach((g) => g.dispose());
    }
    this.parts = {};
    return group;
  }
}

function arcBlock(r0, r1, y0, y1, a0, a1, rise, tile) {
  const seg = Math.max(1, Math.ceil(Math.abs(a1 - a0) / 5));
  const g = new THREE.BoxGeometry(1, 1, 1, seg, 1, 1);
  const p = g.attributes.position;
  const uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const a = rad(a0 + (p.getX(i) + 0.5) * (a1 - a0));
    const t = p.getZ(i) + 0.5;
    const r = r0 + t * (r1 - r0);
    p.setXYZ(i, Math.sin(a) * r, y0 + (p.getY(i) + 0.5) * (y1 - y0) + t * rise, Math.cos(a) * r);
    if (tile) uv.setXY(i, (uv.getX(i) * rad(a1 - a0) * r1) / tile[0], (uv.getY(i) * (y1 - y0)) / tile[1]);
  }
  g.computeVertexNormals();
  return g;
}

/** Box whose windows keep their real size whatever the building's proportions. */
export function windowBox(w, h, d, tile = [16, 28]) {
  const g = new THREE.BoxGeometry(w, h, d);
  const uv = g.attributes.uv;
  const spans = [d, d, w, w, w, w];
  for (let i = 0; i < uv.count; i++) {
    const top = i >= 8 && i < 16;
    uv.setXY(i, top ? 0.01 : (uv.getX(i) * spans[i >> 2]) / tile[0], top ? 0.01 : (uv.getY(i) * h) / tile[1]);
  }
  return g;
}

/** Merge coloured pieces into one geometry for instancing. Pieces: [geometry, colour]. */
export function model(pieces) {
  const list = pieces.map(([geo, color]) => {
    const g = geo.index ? geo.toNonIndexed() : geo;
    tint.set(color);
    const c = new Float32Array(g.attributes.position.count * 3);
    for (let i = 0; i < c.length; i += 3) tint.toArray(c, i);
    g.setAttribute("color", new THREE.BufferAttribute(c, 3));
    return g;
  });
  return mergeGeometries(list);
}

const O = new THREE.Object3D();

/** items: { p:[x,y,z], turn (radians), s: number|[x,y,z], color } */
export function scatter(geo, mat, items, { cast = true, receive = true } = {}) {
  const mesh = new THREE.InstancedMesh(geo, mat, Math.max(1, items.length));
  mesh.count = items.length;
  items.forEach((it, i) => {
    place(mesh, i, it);
    if (it.color) mesh.setColorAt(i, tint.set(it.color));
  });
  mesh.castShadow = cast;
  mesh.receiveShadow = receive;
  if (items.length) mesh.computeBoundingSphere();
  return mesh;
}

export function place(mesh, i, { p, turn = 0, s = 1 }) {
  O.position.set(...p);
  O.rotation.set(0, turn, 0);
  Array.isArray(s) ? O.scale.set(...s) : O.scale.setScalar(s);
  O.updateMatrix();
  mesh.setMatrixAt(i, O.matrix);
}

const moved = (g, x, y, z) => g.translate(x, y, z);

export const personModel = {
  body: () => model([[moved(new THREE.CylinderGeometry(0.2, 0.3, 1.15, 6), 0, 0.72, 0), "#fff"]]),
  head: (detail = 1) => moved(new THREE.IcosahedronGeometry(0.19, detail), 0, 1.52, 0),
};
export const SKIN = ["#4a2c1a", "#5b3822", "#6d4428", "#3a2214"];
export const CLOTHES = ["#f4f1ea", "#c8f031", "#d9472b", "#2f57b8", "#f2b632", "#7b3fa0", "#1f8a70", "#ef7f9b", "#23262e", "#e9e2d2"];

/** A crowd from [{p, turn}]: clothes and heads are separate so each keeps its own colour. */
export function crowd(mats, spots, seed = 3, detail = 1) {
  const rnd = seeded(seed);
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const group = new THREE.Group();
  const people = spots.map((s) => ({ s: 0.92 + rnd() * 0.16, ...s }));
  group.add(scatter(personModel.body(), mats.flat, people.map((x) => ({ ...x, color: pick(CLOTHES) }))));
  const heads = scatter(withWhite(personModel.head(detail)), mats.flat, people.map((x) => ({ ...x, color: pick(SKIN) })));
  group.add(heads);
  return group;
}

export function withWhite(g) {
  return model([[g, "#fff"]]);
}

export const carModel = () =>
  model([
    [moved(new THREE.BoxGeometry(1.8, 0.62, 4.3), 0, 0.62, 0), "#fff"],
    [moved(new THREE.BoxGeometry(1.56, 0.52, 2.3), 0, 1.18, -0.2), "#1d2733"],
    [moved(new THREE.BoxGeometry(1.4, 0.06, 1.7), 0, 1.46, -0.2), "#fff"],
    [moved(new THREE.BoxGeometry(1.86, 0.5, 0.62), 0, 0.27, 1.35), "#15171a"],
    [moved(new THREE.BoxGeometry(1.86, 0.5, 0.62), 0, 0.27, -1.35), "#15171a"],
  ]);
export const CAR_COLORS = ["#e9ecef", "#e9ecef", "#c4c9d0", "#8f97a3", "#31363f", "#22252b", "#a3211d", "#c93026", "#27508f", "#b9a37c"];
