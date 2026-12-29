"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Bloom, EffectComposer, ToneMapping, Vignette } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { stops } from "@/utils/cathedral";
import { range, smooth } from "./arena/shared";
import { CUT, NO_CUT, makeMaterials } from "./cathedral/kit";
import { buildExterior, buildHelicopter } from "./cathedral/exterior";
import { buildAuditorium, buildCarPark, buildFrame, buildMall, buildRooms } from "./cathedral/interior";
import { buildSite } from "./cathedral/site";
import { buildSky } from "./cathedral/sky";
import { ColorGrade, GRADES, VolumetricLight } from "./cathedral/effects";
import { Mirror } from "./cathedral/mirror";
import { REFLECT } from "./cathedral/pbr";
import WatchContext from "./WatchContext";

/*
 * The cathedral you can walk around and step into. The model is drawn from the project banner:
 * see cathedral/exterior.js (the building), site.js (everything around it) and interior.js.
 * The stops themselves are listed in utils/cathedral.js.
 */

const SUN = new THREE.Vector3(-175, 96, 40);
const CUT_FROM = 112; // just in front of the building
const FADE_S = 0.42;
const PHONE_MIRRORS = ["mall", "children", "teens"]; // reflections cost a second drawing, so phones keep only these

// Which parts are built and shown for each zone
const PARTS = {
  out: ["exterior", "site"],
  cut: ["exterior", "site", "frame", "auditorium", "mall", "rooms", "carpark", "earth"],
  auditorium: ["auditorium"],
  mall: ["mall", "frame"],
  children: ["rooms", "frame"],
  teens: ["rooms", "frame"],
  offices: ["rooms", "frame"],
  carpark: ["carpark"],
};

// Light indoors: soft fill, and up to three lamps as [x, y, z, strength, colour]
const INDOOR = {
  cut: { fill: 0.5, lamps: [[0, 40, 6, 1500, "#ffdcae"], [0, 28, -14, 700, "#ffe6c2"], [0, 5, -4, 160, "#ffe6c8"]] },
  auditorium: { fill: 1.0, lamps: [[0, 41, 2, 1500, "#ffdcae"], [0, 31, -13, 1100, "#ffe9c9"], [0, 24, 22, 160, "#ffc68a"]] },
  mall: { fill: 1.5, lamps: [[0, 6, 0, 90, "#ffe9cc"], [14, 5.6, 8, 60, "#ffe2bd"], [-14, 5.6, -8, 60, "#ffe2bd"]] },
  children: { fill: 1.6, lamps: [[-22, 13.6, 0, 70, "#fff0d8"], [-22, 13.6, 14, 40, "#fff0d8"], [-22, 13.6, -14, 40, "#fff0d8"]] },
  teens: { fill: 0.95, lamps: [[22, 13.6, 0, 70, "#ffe9d2"], [30, 12.5, 0, 46, "#a894ff"], [20, 13, -13, 30, "#e6ff9a"]] },
  offices: { fill: 1.5, lamps: [[0, 13.6, -8, 70, "#fff0dc"], [0, 13.6, 4, 40, "#fff0dc"], [0, 13.6, -22, 40, "#fff0dc"]] },
  carpark: { fill: 2.6, lamps: [[0, -7.4, 4, 1.2, "#eef4ff"], [24, -7.4, -11, 1.2, "#eef4ff"], [-24, -7.4, 11, 1.2, "#eef4ff"]] },
};

// Height of the polished floor that reflects in each zone
const FLOOR = { out: 0.4, auditorium: 17.6, mall: 0.3, children: 7.65, teens: 7.65, carpark: -9.4 };

/** The cut face of the ground around the underground car park, and the base the model sits on. */
function buildEarth() {
  const g = new THREE.Group();
  const soil = new THREE.MeshBasicMaterial({ color: "#4b3b2a" });
  const face = (w, h, x, y) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), soil);
    m.position.set(x, y, 0);
    g.add(m);
  };
  face(1100, 13, -608.3, -7);
  face(1100, 13, 608.3, -7);
  face(117, 3.6, 0, -11.7);
  const base = new THREE.Mesh(new THREE.PlaneGeometry(2600, 1200).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#15160f" }));
  base.position.set(0, -13.4, 600);
  g.add(base);
  g.userData.face = g.children;
  return g;
}

const byId = Object.fromEntries(stops.map((s) => [s.id, s]));
const lerp = THREE.MathUtils.lerp;
const outside = (zone) => zone === "out" || zone === "cut";

/** Is the great drum standing between the visitor and this place? */
function hidden(eye, at) {
  for (let i = 1; i < 24; i++) {
    const t = i / 24;
    if (Math.hypot(lerp(eye.x, at[0], t), lerp(eye.z, at[2], t)) < 48 && lerp(eye.y, at[1], t) < 64) return true;
  }
  return false;
}

function World({ stopId, night, still, light, screens, pins, zoom, effects, sharp, onReady, onFade }) {
  const { scene, camera, gl, size } = useThree();

  const w = useMemo(() => {
    const mats = makeMaterials(light);
    const root = new THREE.Group();
    const parts = {};
    const make = {
      exterior: () => {
        const g = buildExterior(mats);
        const heli = buildHelicopter(mats);
        g.add(heli);
        g.userData.rotor = heli.userData.rotor;
        return g;
      },
      site: () => buildSite(mats, light),
      frame: () => buildFrame(mats),
      auditorium: () => buildAuditorium(mats, light),
      mall: () => buildMall(mats, light),
      rooms: () => buildRooms(mats, light),
      carpark: () => buildCarPark(mats),
      earth: buildEarth,
    };
    const part = (name) => {
      if (!parts[name]) {
        parts[name] = make[name]();
        parts[name].visible = false;
        root.add(parts[name]);
      }
      return parts[name];
    };

    const sky = buildSky(SUN);
    const sun = new THREE.DirectionalLight("#ffd6a3", 3.6);
    sun.position.copy(SUN);
    sun.castShadow = true;
    sun.shadow.mapSize.setScalar(light ? 2048 : 4096);
    Object.assign(sun.shadow.camera, { left: -215, right: 215, top: 190, bottom: -190, near: 10, far: 520 });
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.35;
    const fill = new THREE.HemisphereLight("#b9d3f2", "#8d8166", 1);
    const lamps = [0, 1, 2].map(() => new THREE.PointLight("#fff", 0, 90, 2));
    root.add(sky, sun, sun.target, fill, ...lamps);
    // a speck to draw while the rest is being prepared (see `prime` below)
    const speck = new THREE.Mesh(new THREE.PlaneGeometry(0.001, 0.001), new THREE.MeshBasicMaterial({ clippingPlanes: mats.paint.clippingPlanes }));
    speck.frustumCulled = false;
    speck.visible = false;
    return { mats, root, part, parts, sky, sun, fill, lamps, speck };
  }, [light]);

  const mirror = useMemo(() => new Mirror(), []);
  useEffect(() => () => mirror.dispose(), [mirror]);

  // Reflections for the glass, taken from the same sky
  useEffect(() => {
    const pm = new THREE.PMREMGenerator(gl);
    const s = new THREE.Scene();
    s.add(buildSky(SUN));
    const env = pm.fromScene(s, 0, 1, 3000);
    scene.environment = env.texture;
    scene.fog = new THREE.FogExp2("#d9c3a6", 0.0016);
    gl.shadowMap.autoUpdate = false;
    gl.debug.checkShaderErrors = process.env.NODE_ENV !== "production"; // asking makes the browser stop and wait
    return () => {
      env.dispose();
      w.speck.geometry.dispose();
      w.speck.material.dispose();
      pm.dispose();
      CUT.constant = NO_CUT;
      w.root.traverse((o) => {
        o.geometry?.dispose();
        for (const m of [].concat(o.material || [])) {
          m.map?.dispose();
          m.emissiveMap?.dispose();
          m.userData.pack?.dispose();
          m.dispose();
        }
      });
    };
  }, [gl, scene, w]);

  const controls = useMemo(() => {
    const c = new OrbitControls(camera, gl.domElement);
    c.enablePan = false;
    c.enableDamping = !still;
    c.dampingFactor = 0.06;
    c.rotateSpeed = 0.55;
    c.zoomSpeed = 0.7;
    c.autoRotateSpeed = 0.35;
    return c;
  }, [camera, gl, still]);
  useEffect(() => {
    const stopSpin = () => (controls.autoRotate = false);
    controls.addEventListener("start", stopSpin);
    return () => {
      controls.removeEventListener("start", stopSpin);
      controls.dispose();
    };
  }, [controls]);

  const s = useRef({ zone: null, stop: null, fade: 0, move: null, n: 0, cut: NO_CUT, aside: 0, dirty: true, frames: 0, t: 0, prime: 0, held: 0 }).current;

  /** Build and show what a zone needs. */
  const enter = useCallback(
    (zone) => {
      const need = PARTS[zone];
      need.forEach(w.part);
      for (const [name, g] of Object.entries(w.parts)) g.visible = need.includes(name);
      s.zone = zone;
      s.dirty = true;
      if (light) s.prime = 1;
      s.held = 0;
      if (w.parts.auditorium && !s.screens) {
        s.screens = true;
        const loader = new THREE.TextureLoader().setCrossOrigin("anonymous");
        w.parts.auditorium.userData.screens.forEach((m, i) =>
          loader.load(screens[i], (t) => {
            t.colorSpace = THREE.SRGBColorSpace;
            m.map = t;
            m.color.set("#fff");
            m.needsUpdate = true;
          })
        );
      }
    },
    [w, s, screens, light]
  );

  // Build the rooms quietly, one at a time, so stepping inside is instant. On phones that would make
  // the picture stutter, so each room is built in the dark on the way in instead.
  useEffect(() => {
    if (light) return;
    const queue = ["frame", "auditorium", "mall", "rooms", "carpark", "earth"];
    let id = setTimeout(function next() {
      const name = queue.shift();
      if (!name) return;
      w.part(name);
      id = setTimeout(next, 250);
    }, 2500);
    return () => clearTimeout(id);
  }, [w, light]);

  /** Where the camera should stand for a stop, allowing for tall phone screens. */
  const framing = useCallback(
    (stop) => {
      const tall = size.width / size.height < 0.9;
      const k = outside(stop.zone) && tall ? 1.7 : 1;
      const target = new THREE.Vector3(...stop.target);
      return { target, pos: new THREE.Vector3(...stop.pos).sub(target).multiplyScalar(k).add(target), k, fov: outside(stop.zone) ? 40 : tall ? 80 : 64 };
    },
    [size.width, size.height]
  );

  const settle = useCallback(
    (stop, f) => {
      controls.target.copy(f.target);
      camera.position.copy(f.pos);
      camera.fov = f.fov;
      controls.minDistance = stop.dist[0];
      controls.maxDistance = stop.dist[1] * f.k;
      [controls.minPolarAngle, controls.maxPolarAngle] = stop.polar;
      controls.minAzimuthAngle = stop.swing ? -stop.swing : -Infinity;
      controls.maxAzimuthAngle = stop.swing || Infinity;
      controls.autoRotate = !!stop.spin && !still;
      controls.enabled = true;
      controls.update();
      s.move = null;
    },
    [camera, controls, s, still]
  );

  const arrive = useCallback(
    (stop, from, seconds) => {
      const to = framing(stop);
      controls.enabled = false;
      controls.autoRotate = false;
      if (still) return settle(stop, to);
      const spin = (v) => new THREE.Spherical().setFromVector3(v);
      const a = spin(from.pos.clone().sub(from.target));
      const b = spin(to.pos.clone().sub(to.target));
      while (b.theta - a.theta > Math.PI) b.theta -= Math.PI * 2;
      while (b.theta - a.theta < -Math.PI) b.theta += Math.PI * 2;
      s.move = { stop, to, a, b, from: from.target.clone(), fov: from.fov, t: 0, seconds };
    },
    [controls, framing, s, settle, still]
  );

  // A new stop was chosen
  useEffect(() => {
    const stop = byId[stopId];
    const first = !s.stop;
    s.stop = stop;
    s.fade = 0;
    if (first) {
      enter(stop.zone);
      s.cut = stop.zone === "cut" ? 0 : NO_CUT;
      const f = framing(stop);
      const away = f.pos.clone().sub(f.target).multiplyScalar(outside(stop.zone) ? 1.35 : 1.12).applyAxisAngle(THREE.Object3D.DEFAULT_UP, 0.5);
      arrive(stop, { target: f.target, pos: away.add(f.target), fov: f.fov }, 3);
      return;
    }
    // phones cut to the cutaway through the dark: lifting the front redraws every shadow on every frame
    if (outside(s.zone) && outside(stop.zone) && !(light && s.zone !== stop.zone)) {
      if (stop.zone === "cut" && s.zone !== "cut") {
        enter("cut");
        s.cut = CUT_FROM;
      } else if (stop.zone === "out" && s.zone === "cut" && still) enter("out");
      onFade(!!s.prime);
      arrive(stop, { target: controls.target, pos: camera.position, fov: camera.fov }, 2.6);
    } else {
      onFade(true);
      controls.enabled = false;
      s.fade = FADE_S;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only a change of stop moves the visitor
  }, [stopId]);

  // Turning a phone changes the framing
  useEffect(() => {
    if (s.stop && !s.move && !s.fade) settle(s.stop, framing(s.stop));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [size.width < size.height]);

  const tmp = useMemo(() => ({ v: new THREE.Vector3(), sp: new THREE.Spherical(), a: new THREE.Color(), b: new THREE.Color() }), []);

  useFrame((_, raw) => {
    const dt = Math.min(raw, 0.08);
    if (!still) s.t += dt;
    const { mats, sky, sun, fill, lamps, parts } = w;

    // through the dark, into another room
    if (s.fade > 0) {
      s.fade -= dt;
      if (s.fade <= 0) {
        s.fade = 0;
        enter(s.stop.zone);
        s.cut = s.stop.zone === "cut" ? 0 : NO_CUT;
        const f = framing(s.stop);
        const away = f.pos.clone().sub(f.target).multiplyScalar(outside(s.stop.zone) ? 1.25 : 1.04).applyAxisAngle(THREE.Object3D.DEFAULT_UP, outside(s.stop.zone) ? 0.4 : 0.55);
        arrive(s.stop, { target: f.target, pos: away.add(f.target), fov: f.fov + 5 }, 2.2);
        if (!s.prime) onFade(false);
      }
    }

    if (s.move) {
      const m = s.move;
      if (!s.prime) m.t += dt / m.seconds;
      const e = smooth(smooth(Math.min(1, m.t)));
      controls.target.lerpVectors(m.from, m.to.target, e);
      tmp.sp.set(lerp(m.a.radius, m.b.radius, e), lerp(m.a.phi, m.b.phi, e), lerp(m.a.theta, m.b.theta, e));
      camera.position.setFromSpherical(tmp.sp).add(controls.target);
      camera.fov = lerp(m.fov, m.to.fov, e);
      camera.lookAt(controls.target);
      if (m.t >= 1) settle(m.stop, m.to);
    } else if (controls.enabled) {
      if (Math.abs(zoom.current) > 0.002) {
        const step = zoom.current * (1 - Math.exp(-dt * 7));
        zoom.current -= step;
        camera.position.sub(controls.target).multiplyScalar(Math.exp(step)).add(controls.target);
        controls.autoRotate = false;
      }
      controls.update(dt);
    }

    // the front lifting away, and closing again
    if (outside(s.zone) && !s.fade) {
      const goal = s.stop.zone === "cut" ? 0 : CUT_FROM;
      if (s.zone === "cut" && s.cut !== goal) {
        s.cut = still ? goal : s.cut + (goal - s.cut) * (1 - Math.exp(-dt * 2.6));
        if (Math.abs(s.cut - goal) < 0.05) s.cut = goal;
        s.dirty = true;
        if (goal === CUT_FROM && s.cut > CUT_FROM - 2) {
          s.cut = NO_CUT;
          enter("out");
        }
      }
    }
    CUT.constant = s.cut;
    gl.localClippingEnabled = !light || s.zone === "cut"; // testing every pixel against the cut is slow on phones
    if (parts.earth?.visible) parts.earth.position.z = s.cut + 0.02;

    // day to night
    const goal = night ? 1 : 0;
    s.n = still ? goal : s.n + (goal - s.n) * (1 - Math.exp(-dt * 2.2));
    const n = s.n;
    const out = outside(s.zone);
    const indoor = INDOOR[s.zone];
    sky.visible = out;
    sky.material.uniforms.uNight.value = n;
    sky.material.uniforms.uTime.value = s.t;
    sky.position.copy(camera.position);
    sun.visible = out;
    sun.intensity = out ? lerp(3.5, 0.55, n) : 0;
    sun.color.lerpColors(tmp.a.set("#ffd0a0"), tmp.b.set("#7f9cd8"), n);
    fill.intensity = (out ? lerp(0.62, 0.36, n) : 0) + (indoor && !out ? indoor.fill + 0.25 : 0) + (s.zone === "cut" ? 0.35 : 0);
    fill.color.lerpColors(tmp.a.set(out ? "#b9d3f2" : "#fff1dd"), tmp.b.set(out ? "#5a74b0" : "#fff1dd"), n);
    fill.groundColor.set(out ? "#6d6656" : "#7a6552");
    scene.environmentIntensity = out ? lerp(0.5, 0.12, n) : 0.22;
    scene.fog.color.lerpColors(tmp.a.setRGB(0.47, 0.50, 0.49), tmp.b.setRGB(0.042, 0.032, 0.038), n); // the sky at the horizon
    scene.fog.density = out ? (light ? 0.00125 : 0.00095) / (size.width / size.height < 0.9 ? 1.5 : 1) : 0; // phones stand further back
    gl.setClearColor(out ? scene.fog.color : "#0b0a09");
    lamps.forEach((l, i) => {
      const c = indoor?.lamps[i];
      if (c) {
        l.position.set(c[0], c[1], c[2]);
        l.color.set(c[4]);
      }
      l.visible = !!c; // unused lamps would still cost time outside
      l.intensity = c ? c[3] * (s.zone === "cut" ? range(CUT_FROM - s.cut, 10, CUT_FROM) : 1) : 0;
    });
    mats.glass.emissiveIntensity = lerp(0, 1.9, n);
    mats.lamp.color.setScalar(lerp(0.62, 2.3, n));
    mats.glow.color.setScalar(1.35);
    if (mats.pool) mats.pool.opacity = 0.5 * n * n;
    const ext = parts.exterior;
    if (ext) {
      ext.userData.sign.color.lerpColors(tmp.a.set("#e9eef6"), tmp.b.set("#e8ff9a").multiplyScalar(1.6), n);
      ext.userData.rotor.rotation.y = s.t * 1.1;
    }
    // on phones the passers-by, specks in the cutaway, stand still there
    if (parts.site?.visible && !still && !(light && s.zone === "cut")) parts.site.userData.update(s.t);

    // Phones prepare a new place in the dark: every shader starts compiling at once and the browser works
    // on them side by side. Drawing straight away would make it finish them one after another.
    if (s.prime) {
      s.held += raw;
      if (s.prime === 1) s.prime = 2; // draw only the speck once, which tells three.js if the cutaway is on
      else if (s.prime === 2) {
        s.prime = 3;
        w.root.visible = true;
        const show = [sky, ...Object.values(parts)].filter((o) => o.visible);
        show.forEach((o) => gl.compile(o, camera, scene));
        if (PHONE_MIRRORS.includes(s.zone)) mirror.prepare(gl, () => show.forEach((o) => gl.compile(o, camera, scene)));
      } else if (s.held > 8 || gl.info.programs.every((p) => p.isReady())) {
        s.prime = 0;
        if (!s.fade) onFade(false);
      }
    }
    w.root.visible = !s.prime;
    w.speck.visible = !!s.prime;

    if (s.dirty && !s.prime) {
      gl.shadowMap.needsUpdate = true;
      s.dirty = false;
    }

    const tall = size.width / size.height < 0.9;
    camera.near = out ? 1.5 : 0.15;
    camera.far = out ? 3200 : 260;
    // keep the picture clear of the words: up on phones, and the cutaway to the right on wide screens
    const aside = s.stop.zone === "cut" && !s.fade && size.width > 1000 ? 0.09 : 0;
    s.aside += (aside - s.aside) * (still ? 1 : 1 - Math.exp(-dt * 2));
    camera.setViewOffset(size.width, size.height, -size.width * s.aside, size.height * (tall ? 0.09 : 0.035), size.width, size.height);

    // post effects: light in the air, and the colour grade
    camera.updateMatrixWorld();
    if (effects) {
      const v = effects.air.uniforms;
      v.get("uToWorld").value.multiplyMatrices(camera.matrixWorld, camera.projectionMatrixInverse);
      v.get("uEye").value.copy(camera.position);
      v.get("uClock").value = s.t;
      v.get("uShadow").value = sun.shadow.map?.texture ?? null;
      v.get("uShadowMatrix").value.copy(sun.shadow.matrix);
      v.get("uSunDir").value.copy(SUN).normalize();
      v.get("uSunColor").value.copy(sun.color);
      v.get("uSun").value = s.zone === "out" && sun.shadow.map ? lerp(0.13, 0.01, n) : 0;
      v.get("uStage").value = s.zone === "auditorium" ? 0.15 : 0;
      if (out) effects.grade.set(GRADES.day, GRADES.night, n);
      else effects.grade.set(s.zone === "auditorium" ? GRADES.hall : GRADES.room, GRADES.room, 0);
    }
    // phones have no volumetric pass, so the simple beams stay on
    if (parts.auditorium) parts.auditorium.userData.beams.visible = s.zone === "cut" || !effects;

    // the polished floor or water in view
    REFLECT.uTime.value = s.t;
    if (!s.prime && FLOOR[s.zone] !== undefined && (!light || PHONE_MIRRORS.includes(s.zone)) && camera.position.y > FLOOR[s.zone] + 0.1) {
      // slower devices redraw the reflection every other frame; it stays lined up in between
      if ((sharp && !light) || s.frames % 2 === 0 || s.mirrored !== s.zone) {
        const k = sharp && !light ? 0.5 : 0.33;
        s.mirrored = s.zone;
        mirror.resize(Math.round(size.width * k), Math.round(size.height * k));
        mirror.render(gl, scene, camera, FLOOR[s.zone], [parts.site, parts.auditorium?.userData.audience].filter(Boolean));
      }
    } else {
      s.mirrored = null;
      mirror.off();
    }

    // clickable labels follow their places in the model
    for (const stop of stops) {
      const el = pins.current[stop.id];
      if (!el) continue;
      const at = stop.id !== s.stop.id && !s.prime && !s.move && !s.fade && s.zone === s.stop.zone && stop.pin?.[s.zone];
      if (at) {
        tmp.v.set(...at).project(camera);
        const x = (tmp.v.x * 0.5 + 0.5) * size.width;
        const y = (-tmp.v.y * 0.5 + 0.5) * size.height;
        const seen = tmp.v.z < 1 && !(s.zone === "out" && hidden(camera.position, at)) && x > 58 && x < size.width - 58 && y > 84 && y < size.height - 150;
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
        el.dataset.on = seen ? "1" : "0";
      } else el.dataset.on = "0";
    }

    if (!s.prime && ++s.frames === 3) onReady();
  });

  return (
    <>
      <primitive object={w.root} />
      <primitive object={w.speck} />
    </>
  );
}

/** Lowers the resolution a notch when the device can't keep up. */
function KeepSmooth({ onSlow }) {
  const s = useRef({ n: 0, t: 0, slow: 0, wait: 3.5 });
  useFrame((_, dt) => {
    const c = s.current;
    if (dt > 0.25) return;
    if (c.wait > 0) return void (c.wait -= dt); // the first moments are always uneven
    c.n += 1;
    c.t += dt;
    if (c.n < 40) return;
    c.slow = c.t / c.n > 1 / 34 ? c.slow + 1 : 0;
    c.n = c.t = 0;
    if (c.slow < 2) return;
    c.slow = 0;
    onSlow();
  });
  return null;
}

export default function CathedralScene({ stopId, night, screens, pins, zoom, paused, onReady, onFade }) {
  const [device, setDevice] = useState(null);
  const [dpr, setDpr] = useState(1);
  const [slow, setSlow] = useState(false);
  const [losses, setLosses] = useState(0);
  const onLost = useCallback(() => setLosses((n) => n + 1), []);

  useEffect(() => {
    // phones and tablets: small, or worked by touch alone
    const small = Math.min(window.innerWidth, window.innerHeight) < 700 || window.matchMedia("(hover: none) and (pointer: coarse)").matches;
    setDevice({ small, still: window.matchMedia("(prefers-reduced-motion: reduce)").matches });
    setDpr(Math.min(window.devicePixelRatio || 1, small ? 1.5 : 1.75));
  }, []);

  const light = !!device && (device.small || losses > 0);
  const effects = useMemo(() => (device && !light ? { air: new VolumetricLight(slow ? 6 : 12), grade: new ColorGrade() } : null), [device, light, slow]);

  if (losses > 1) throw new Error("WebGL context lost twice"); // caught by the page, which shows a picture instead
  if (!device) return null;

  return (
    <Canvas
      key={losses}
      dpr={losses ? Math.min(dpr, 1) : dpr}
      shadows={light ? "basic" : "percentage"} // set here because Canvas resets them whenever it renders
      frameloop={paused ? "demand" : "always"}
      gl={{ antialias: light, powerPreference: "high-performance", alpha: false, stencil: false, ...(light && { toneMapping: THREE.CustomToneMapping }) }}
      camera={{ fov: 40, near: 1.5, far: 3200, position: [120, 130, 260] }}
      style={{ touchAction: "none" }}
    >
      <WatchContext onLost={onLost} />
      <World stopId={stopId} night={night} still={device.still} light={light} screens={screens} pins={pins} zoom={zoom} effects={effects} sharp={!slow} onReady={onReady} onFade={onFade} />
      <KeepSmooth onSlow={() => (setSlow(true), setDpr((d) => Math.max(light ? 0.85 : 0.7, d - 0.25)))} />
      {effects && (
        <EffectComposer key={`${dpr}${slow}`} multisampling={slow ? 2 : 4} disableNormalPass>
          <primitive object={effects.air} />
          <Bloom mipmapBlur intensity={0.75} luminanceThreshold={1} luminanceSmoothing={0.25} radius={0.66} />
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
          <primitive object={effects.grade} />
          <Vignette offset={0.3} darkness={0.42} />
        </EffectComposer>
      )}
    </Canvas>
  );
}
