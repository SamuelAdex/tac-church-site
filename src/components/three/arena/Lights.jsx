"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { BOWL_X, STAGE_Z, TUNNEL, U, range, seeded, smooth } from "./shared";

/* ─────────────── Beams ─────────────── */

// Volumetric beam: an open cone, brightest at the lamp, soft at its edges.
// Every term is clamped before pow() so no pixel can turn NaN and smear through the bloom.
const beamVertex = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vN;
  varying vec3 vW;
  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vN = mat3(modelMatrix) * normal;
    vW = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;
const beamFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  uniform float uFall;
  varying vec2 vUv;
  varying vec3 vN;
  varying vec3 vW;
  void main() {
    vec3 v = cameraPosition - vW;
    float facing = clamp(abs(dot(normalize(vN), normalize(v))), 0.0, 1.0);
    float along = clamp(vUv.y, 0.0, 1.0);
    float near = smoothstep(1.0, 9.0, length(v));
    float a = pow(facing, 2.4) * mix(1.0, pow(along, 1.7), uFall) * smoothstep(0.0, 0.12, along) * uOpacity * near;
    gl_FragColor = vec4(uColor * a, a);
  }
`;

function beamMaterial(color, fall) {
  return new THREE.ShaderMaterial({
    vertexShader: beamVertex,
    fragmentShader: beamFragment,
    uniforms: { uColor: { value: new THREE.Color(color) }, uOpacity: { value: 0 }, uFall: { value: fall } },
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  });
}

const LEN = 34;

function Beam({ angle, index, still }) {
  const ref = useRef();
  const { geometry, material, position, target } = useMemo(() => {
    const geometry = new THREE.ConeGeometry(2.6, LEN, 40, 1, true);
    geometry.translate(0, -LEN / 2, 0); // tip at the lamp
    geometry.rotateX(-Math.PI / 2); // shine along +Z so lookAt aims it
    return {
      geometry,
      material: beamMaterial(index % 4 === 1 ? "#cdee52" : "#ffe3bd", 1),
      position: [Math.sin(angle) * 23.6 * BOWL_X, 24.6, Math.cos(angle) * 23.6],
      target: new THREE.Vector3(),
    };
  }, [angle, index]);

  useFrame(() => {
    const t = still ? 0 : U.uTime.value;
    const a = angle + Math.sin(t * 0.3 + index * 1.9) * 0.55;
    const r = 9 + Math.sin(t * 0.23 + index) * 7;
    target.set(Math.sin(a) * r, 0, Math.cos(a) * r - 5);
    ref.current.lookAt(target);
    material.uniforms.uOpacity.value = 0.06 + 0.36 * range(U.uHouse.value, 0.3 + index * 0.05, 0.6 + index * 0.05);
  });
  return <mesh ref={ref} position={position} geometry={geometry} material={material} frustumCulled={false} renderOrder={2} />;
}

/** The one light that never moves: it marks the place on the stage. */
function Shaft() {
  const material = useMemo(() => beamMaterial("#ffe6c4", 0.55), []);
  useFrame(() => {
    material.uniforms.uOpacity.value = 0.62;
  });
  return (
    <mesh position={[0, 16.6, STAGE_Z]} material={material} renderOrder={2}>
      <cylinderGeometry args={[0.7, 3.9, 31, 64, 1, true]} />
    </mesh>
  );
}

/* ─────────────── Floodlight banks on the roof ring ─────────────── */

function Banks() {
  const { mesh, on, off } = useMemo(() => {
    const spots = [];
    const o = new THREE.Object3D();
    for (let b = 0; b < 14; b++) {
      const a = ((b + 0.5) / 14) * Math.PI * 2;
      o.position.set(Math.sin(a) * 23.2 * BOWL_X, 24.3, Math.cos(a) * 23.2);
      o.lookAt(0, 4, 0);
      for (let i = 0; i < 12; i++) {
        const c = o.clone();
        c.translateX(((i % 6) - 2.5) * 0.8);
        c.translateY((i < 6 ? 0.4 : -0.4));
        c.updateMatrix();
        spots.push(c.matrix.clone());
      }
    }
    const mesh = new THREE.InstancedMesh(new THREE.CircleGeometry(0.3, 16), new THREE.MeshBasicMaterial({ toneMapped: false }), spots.length);
    spots.forEach((m, i) => mesh.setMatrixAt(i, m));
    return { mesh, on: new THREE.Color("#fff1da").multiplyScalar(5), off: new THREE.Color("#fff1da").multiplyScalar(0.5) };
  }, []);
  useFrame(() => mesh.material.color.lerpColors(off, on, U.uHouse.value));
  return <primitive object={mesh} />;
}

/* ─────────────── The light in the tunnel mouth ─────────────── */

const hazeVertex = `varying vec2 vUv; varying vec3 vW; void main(){ vUv=uv; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;

/** Blinding from deep in the tunnel; your eyes adjust as you walk toward it. */
function MouthGlow() {
  const { glare, slice } = useMemo(
    () => ({
      glare: new THREE.ShaderMaterial({
        uniforms: { uA: { value: 0 } },
        vertexShader: hazeVertex,
        fragmentShader: `uniform float uA; varying vec2 vUv;
          void main(){ float g = 1.0 - 0.5 * length((vUv - vec2(0.5, 0.42)) * vec2(1.3, 1.5));
            gl_FragColor = vec4(vec3(1.0, 0.84, 0.64) * 1.7 * g, uA * clamp(g, 0.0, 1.0)); }`,
        transparent: true,
        depthWrite: false,
      }),
      slice: new THREE.ShaderMaterial({
        vertexShader: hazeVertex,
        fragmentShader: `varying vec2 vUv; varying vec3 vW;
          void main(){ vec2 e = smoothstep(vec2(0.0), vec2(0.3), vUv) * smoothstep(vec2(0.0), vec2(0.3), 1.0 - vUv);
            float a = e.x * e.y * 0.028 * smoothstep(0.4, 4.0, length(cameraPosition - vW));
            gl_FragColor = vec4(vec3(1.0, 0.82, 0.6) * a, a); }`,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    }),
    []
  );
  useFrame(({ camera }) => {
    glare.uniforms.uA.value = 0.97 * smooth(range(camera.position.z - TUNNEL.mouth, 9.5, 25));
  });
  const { halfWidth: w, height: h, mouth } = TUNNEL;
  return (
    <>
      <mesh material={glare} position={[0, h / 2, mouth - 2.6]} renderOrder={0.5}>
        <planeGeometry args={[w * 2 + 6, h + 6]} />
      </mesh>
      {Array.from({ length: 9 }, (_, i) => (
        <mesh key={i} material={slice} position={[0, h / 2 - i * 0.1, mouth + 0.6 + i * 1.5]} renderOrder={3}>
          <planeGeometry args={[w * 2, h]} />
        </mesh>
      ))}
    </>
  );
}

/* ─────────────── Things in the air ─────────────── */

/** Dust in the tunnel light, and phone lights held up in the stands. */
function Sparks({ phones }) {
  const gl = useThree((s) => s.gl);
  const { geometry, material } = useMemo(() => {
    const rnd = seeded(5);
    const p = [];
    const d = []; // size, seed, drifts?
    for (let i = 0; i < 170; i++) {
      p.push((rnd() - 0.5) * 8, rnd() * 5.4, 22 + rnd() * 18);
      d.push(0.02 + rnd() * 0.025, rnd(), 1);
    }
    for (let i = 0; i < phones; i++) {
      const a = Math.PI + (rnd() - 0.5) * 4.4;
      const upper = rnd() < 0.5;
      const row = Math.floor(rnd() * 13);
      const r = upper ? 38.8 + row * 0.9 : 27.2 + row * 0.92;
      p.push(Math.sin(a) * r * BOWL_X, (upper ? 11.6 + row * 0.74 : 2.4 + row * 0.5) + 2, Math.cos(a) * r);
      d.push(0.2, rnd(), 0);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
    geometry.setAttribute("aData", new THREE.Float32BufferAttribute(d, 3));
    const material = new THREE.ShaderMaterial({
      uniforms: { ...U, uScale: { value: 1 } },
      vertexShader: /* glsl */ `
        attribute vec3 aData;
        uniform float uTime; uniform float uScale;
        varying float vA;
        void main() {
          vec3 p = position;
          float t = uTime * 0.12 + aData.y * 60.0;
          p += aData.z * vec3(sin(t), sin(t * 0.7 + 2.0) * 0.6, cos(t * 0.8)) * 0.5;
          p.x += (1.0 - aData.z) * sin(uTime * 1.3 + aData.y * 30.0) * 0.12;
          vec4 mv = viewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          float d = max(-mv.z, 0.3);
          gl_PointSize = clamp(aData.x * uScale / d, 1.0, 26.0);
          vA = mix(0.55 + 0.45 * sin(uTime * 2.0 + aData.y * 90.0), 0.45 * smoothstep(0.5, 2.5, d), aData.z);
        }`,
      fragmentShader: /* glsl */ `
        varying float vA;
        void main() {
          float a = smoothstep(0.5, 0.0, length(gl_PointCoord - 0.5));
          gl_FragColor = vec4(vec3(1.0, 0.92, 0.8) * 1.5 * a * vA, a * vA);
        }`,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    return { geometry, material };
  }, [phones]);
  useFrame(({ camera, size }) => {
    material.uniforms.uScale.value = (size.height * gl.getPixelRatio()) / (2 * Math.tan((camera.fov * Math.PI) / 360));
  });
  return <points geometry={geometry} material={material} frustumCulled={false} renderOrder={3} />;
}

/** Confetti: the champion's welcome, once you are out of the tunnel. */
function Confetti({ count }) {
  const mesh = useMemo(() => {
    const rnd = seeded(21);
    const seeds = new Float32Array(count * 4);
    for (let i = 0; i < seeds.length; i++) seeds[i] = rnd();
    const g = new THREE.InstancedBufferGeometry();
    const plane = new THREE.PlaneGeometry(0.09, 0.15);
    g.index = plane.index;
    g.setAttribute("position", plane.attributes.position);
    g.setAttribute("iSeed", new THREE.InstancedBufferAttribute(seeds, 4));
    g.instanceCount = count;
    const m = new THREE.ShaderMaterial({
      uniforms: { ...U },
      vertexShader: /* glsl */ `
        attribute vec4 iSeed;
        uniform float uTime; uniform float uHouse;
        varying vec3 vC;
        void main() {
          float t = uTime * (0.8 + iSeed.w * 0.7) + iSeed.y * 24.0;
          float a = uTime * (1.5 + iSeed.x * 3.0) + iSeed.z * 20.0;
          vec3 q = position * smoothstep(0.55, 0.95, uHouse);
          q.yz = mat2(cos(a), -sin(a), sin(a), cos(a)) * q.yz;
          q.xz = mat2(cos(a * 0.6), -sin(a * 0.6), sin(a * 0.6), cos(a * 0.6)) * q.xz;
          vec3 p = vec3((iSeed.x - 0.5) * 34.0 + sin(t * 0.9) * 0.6, 24.0 - mod(t, 24.0), 19.0 - iSeed.z * 34.0 + cos(t * 0.7) * 0.5);
          float glint = 0.45 + 0.9 * abs(sin(a));
          vC = (iSeed.w < 0.4 ? vec3(0.58, 0.87, 0.05) : iSeed.w < 0.75 ? vec3(1.0, 0.72, 0.28) : vec3(1.0, 0.95, 0.86)) * glint;
          gl_Position = projectionMatrix * viewMatrix * vec4(p + q, 1.0);
        }`,
      fragmentShader: `varying vec3 vC; void main(){ gl_FragColor = vec4(vC, 1.0); }`,
      side: THREE.DoubleSide,
    });
    const o = new THREE.Mesh(g, m);
    o.frustumCulled = false;
    o.renderOrder = 2;
    return o;
  }, [count]);
  return <primitive object={mesh} />;
}

export default function Lights({ mobile, still }) {
  const beams = mobile ? 5 : 9;
  return (
    <>
      <Banks />
      <Shaft />
      {Array.from({ length: beams }, (_, i) => (
        <Beam key={`${beams}-${i}`} index={i} angle={Math.PI + ((i + 0.5) / beams - 0.5) * 4.4} still={still} />
      ))}
      <MouthGlow />
      <Sparks phones={mobile ? 70 : 150} />
      <Confetti count={mobile ? 160 : 380} />
    </>
  );
}
