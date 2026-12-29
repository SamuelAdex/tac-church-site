import * as THREE from "three";

/** Golden-hour sky that turns to night, with drifting cloud. `uNight` runs 0 to 1. */
export function buildSky(sun) {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: { uSun: { value: sun.clone().normalize() }, uNight: { value: 0 }, uTime: { value: 0 } },
    vertexShader: `
      varying vec3 vD;
      void main() { vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        gl_Position.z = gl_Position.w * 0.999999; }`,
    fragmentShader: `
      uniform vec3 uSun; uniform float uNight; uniform float uTime; varying vec3 vD;
      float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
      float fbm(vec2 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { s += a * noise(p); p *= 2.1; a *= 0.5; } return s; }
      void main() {
        vec3 d = normalize(vD);
        float h = max(d.y, 0.0);
        float s = max(dot(d, uSun), 0.0);
        vec3 day = mix(vec3(0.47, 0.50, 0.49), vec3(0.33, 0.45, 0.60), smoothstep(0.0, 0.26, h));
        day = mix(day, vec3(0.16, 0.34, 0.62), smoothstep(0.2, 0.85, h));
        day += vec3(1.0, 0.62, 0.28) * (0.45 * pow(s, 7.0) + 2.4 * pow(s, 420.0));
        vec3 night = mix(vec3(0.012, 0.016, 0.034), vec3(0.008, 0.013, 0.035), smoothstep(0.0, 0.5, h));
        night += vec3(0.030, 0.016, 0.004) * exp(-h * 14.0);
        vec2 q = d.xz / (h + 0.16);
        float cloud = smoothstep(0.48, 0.85, fbm(q * 1.5 + uTime * 0.006)) * smoothstep(0.02, 0.2, h);
        day = mix(day, vec3(1.0, 0.92, 0.82), cloud * 0.62);
        night = mix(night, vec3(0.05, 0.055, 0.08), cloud * 0.6);
        vec2 g = d.xz / (h + 0.4) * 90.0;
        float star = step(0.988, hash(floor(g))) * smoothstep(0.32, 0.0, length(fract(g) - 0.5)) * smoothstep(0.05, 0.4, h);
        night += star * (1.0 - cloud) * 0.8;
        gl_FragColor = vec4(mix(day, night, uNight), 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(1500, 32, 20), mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = 1; // after everything solid, so only the sky you can see is worked out
  return mesh;
}
