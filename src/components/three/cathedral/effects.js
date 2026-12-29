import * as THREE from "three";
import { Effect, EffectAttribute } from "postprocessing";

// The stage lights: [from x, to x]. They hang at BEAM_FROM and meet at BEAM_TO.
export const BEAMS = [[-11, -4], [-5, 3], [5, -3], [11, 4], [0, 0]];
export const BEAM_FROM = [40.2, -13];
export const BEAM_TO = [17.6, -21];

/**
 * Volumetric light. Steps along each line of sight through hazy air: outside it asks the sun's shadow
 * map whether each point is lit, which leaves long shafts beside the building; in the auditorium it
 * gathers light inside the stage beams, with dust drifting through.
 */
export class VolumetricLight extends Effect {
  constructor(steps) {
    super(
      "VolumetricLight",
      /* glsl */ `
      uniform mat4 uToWorld; uniform vec3 uEye;
      uniform sampler2D uShadow; uniform mat4 uShadowMatrix;
      uniform vec3 uSunDir; uniform vec3 uSunColor; uniform float uSun;
      uniform float uStage; uniform float uClock;
      uniform vec3 uFrom[5]; uniform vec3 uTo[5];

      float shadowDepth(vec2 p) { return dot(texture2D(uShadow, p), vec4(1.0, 1.0 / 256.0, 1.0 / 65536.0, 1.0 / 16777216.0) * (255.0 / 256.0)); }
      float dust(vec3 p) { return 0.72 + 0.28 * sin(p.x * 0.9 + uClock * 0.35 + sin(p.y * 0.7 - uClock * 0.2) * 1.8) * sin(p.z * 1.1 - uClock * 0.27 + p.y * 0.5); }

      void mainImage(const in vec4 inputColor, const in vec2 uv, const in float depth, out vec4 outputColor) {
        vec3 light = vec3(0.0);
        if (uSun + uStage > 0.0) {
          vec4 w = uToWorld * vec4(vec3(uv, depth) * 2.0 - 1.0, 1.0);
          vec3 ray = w.xyz / w.w - uEye;
          float len = length(ray);
          ray /= len;
          float jitter = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
          if (uSun > 0.0) {
            float end = min(len, 460.0);
            float sum = 0.0;
            for (int i = 0; i < STEPS; i++) {
              vec3 p = uEye + ray * end * (float(i) + jitter) / float(STEPS);
              vec3 s = (uShadowMatrix * vec4(p, 1.0)).xyz;
              float lit = 1.0;
              if (s.x > 0.0 && s.x < 1.0 && s.y > 0.0 && s.y < 1.0) lit = step(s.z - 0.002, shadowDepth(s.xy));
              sum += lit * exp(-max(p.y, 0.0) * 0.014);
            }
            float toward = 0.35 + 1.5 * pow(max(dot(ray, uSunDir), 0.0), 3.0);
            light += uSunColor * uSun * toward * sum / float(STEPS) * end / 460.0;
          }
          if (uStage > 0.0) {
            // only the slab of air between the lamps and the altar matters
            float a = (16.0 - uEye.y) / ray.y;
            float b = (40.4 - uEye.y) / ray.y;
            float t0 = max(min(a, b), 0.0);
            float t1 = min(min(max(a, b), len), 60.0);
            float gap = max(t1 - t0, 0.0) / float(STAGE_STEPS);
            float sum = 0.0;
            for (int i = 0; i < STAGE_STEPS; i++) {
              vec3 p = uEye + ray * (t0 + gap * (float(i) + jitter));
              for (int k = 0; k < 5; k++) {
                vec3 axis = uTo[k] - uFrom[k];
                float h = dot(p - uFrom[k], axis) / dot(axis, axis);
                if (h > 0.0 && h < 1.0) {
                  float r = mix(0.35, 2.7, h);
                  float d = length(p - uFrom[k] - axis * h) / r;
                  sum += exp(-d * d * 3.2) * (1.0 - h * 0.72) / (0.55 + r) * dust(p);
                }
              }
            }
            light += vec3(1.0, 0.84, 0.62) * sum * gap * uStage;
          }
        }
        outputColor = vec4(inputColor.rgb + light, inputColor.a);
      }`,
      {
        attributes: EffectAttribute.DEPTH,
        defines: new Map([["STEPS", String(steps)], ["STAGE_STEPS", String(steps * 3)]]),
        uniforms: new Map([
          ["uToWorld", new THREE.Uniform(new THREE.Matrix4())],
          ["uEye", new THREE.Uniform(new THREE.Vector3())],
          ["uShadow", new THREE.Uniform(null)],
          ["uShadowMatrix", new THREE.Uniform(new THREE.Matrix4())],
          ["uSunDir", new THREE.Uniform(new THREE.Vector3())],
          ["uSunColor", new THREE.Uniform(new THREE.Color())],
          ["uSun", new THREE.Uniform(0)],
          ["uStage", new THREE.Uniform(0)],
          ["uClock", new THREE.Uniform(0)],
          ["uFrom", new THREE.Uniform(BEAMS.map(([x]) => new THREE.Vector3(x, ...BEAM_FROM)))],
          ["uTo", new THREE.Uniform(BEAMS.map(([, x]) => new THREE.Vector3(x, ...BEAM_TO)))],
        ]),
      }
    );
  }
}

/*
 * Phones skip the effect passes, which cost them more than the whole model. The same film curve and
 * an everyday version of the colour grade run as each surface is drawn instead.
 */
THREE.ShaderChunk.tonemapping_pars_fragment = THREE.ShaderChunk.tonemapping_pars_fragment.replace(
  "vec3 CustomToneMapping( vec3 color ) { return color; }",
  /* glsl */ `vec3 CustomToneMapping( vec3 color ) {
    vec3 c = ACESFilmicToneMapping(color);
    c *= mix(vec3(0.92, 0.98, 1.14), vec3(1.07, 1.0, 0.89), smoothstep(0.03, 0.55, dot(c, vec3(0.2126, 0.7152, 0.0722))));
    c = 0.18 * pow(max(c, vec3(0.0001)) / 0.18, vec3(1.1));
    return clamp(mix(vec3(dot(c, vec3(0.2126, 0.7152, 0.0722))), c, 1.05), 0.0, 1.0);
  }`
);

/** Colour grading: one tint for the shadows, one for the highlights, then contrast and saturation. */
export const GRADES = {
  day: { shadow: [0.9, 0.99, 1.16], light: [1.07, 1.0, 0.88], contrast: 1.12, saturation: 1.02 },
  night: { shadow: [0.82, 0.96, 1.28], light: [1.1, 1.0, 0.84], contrast: 1.08, saturation: 1.1 },
  hall: { shadow: [1.0, 0.95, 1.04], light: [1.06, 1.0, 0.9], contrast: 1.1, saturation: 1.06 },
  room: { shadow: [0.96, 0.99, 1.05], light: [1.03, 1.0, 0.95], contrast: 1.08, saturation: 1.05 },
};

export class ColorGrade extends Effect {
  constructor() {
    super(
      "ColorGrade",
      /* glsl */ `
      uniform vec3 uShadowTint; uniform vec3 uLightTint; uniform float uContrast; uniform float uSaturation;
      void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
        vec3 c = clamp(inputColor.rgb, 0.0, 1.0);
        float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
        c *= mix(uShadowTint, uLightTint, smoothstep(0.03, 0.55, l));
        c = 0.18 * pow(max(c, vec3(0.0001)) / 0.18, vec3(uContrast));
        l = dot(c, vec3(0.2126, 0.7152, 0.0722));
        outputColor = vec4(clamp(mix(vec3(l), c, uSaturation), 0.0, 1.0), inputColor.a);
      }`,
      {
        uniforms: new Map([
          ["uShadowTint", new THREE.Uniform(new THREE.Vector3(1, 1, 1))],
          ["uLightTint", new THREE.Uniform(new THREE.Vector3(1, 1, 1))],
          ["uContrast", new THREE.Uniform(1)],
          ["uSaturation", new THREE.Uniform(1)],
        ]),
      }
    );
  }

  /** Blend between two looks. */
  set(a, b, t) {
    const u = this.uniforms;
    const mix = (x, y) => x + (y - x) * t;
    u.get("uShadowTint").value.set(...a.shadow.map((v, i) => mix(v, b.shadow[i])));
    u.get("uLightTint").value.set(...a.light.map((v, i) => mix(v, b.light[i])));
    u.get("uContrast").value = mix(a.contrast, b.contrast);
    u.get("uSaturation").value = mix(a.saturation, b.saturation);
  }
}
