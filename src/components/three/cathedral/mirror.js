import * as THREE from "three";
import { REFLECT } from "./pbr";

/**
 * Planar reflections: the scene drawn again from below the floor, for polished stone and water.
 * One floor reflects at a time, the one the visitor is looking at.
 */
export class Mirror {
  constructor() {
    this.target = new THREE.WebGLRenderTarget(512, 512, { type: THREE.HalfFloatType, samples: 0 });
    this.empty = new THREE.DataTexture(new Uint8Array(4), 1, 1);
    this.empty.needsUpdate = true;
    this.camera = new THREE.PerspectiveCamera();
    this.plane = new THREE.Plane();
    this.clip = new THREE.Vector4();
    this.q = new THREE.Vector4();
    REFLECT.uMirror.value = this.empty;
  }

  resize(w, h) {
    if (this.target.width !== w || this.target.height !== h) this.target.setSize(w, h);
  }

  /** `hide`: objects left out of the reflection. */
  render(gl, scene, eye, y, hide) {
    const cam = this.camera;
    eye.updateMatrixWorld();
    // the view, flipped through the floor
    const flip = new THREE.Matrix4().set(1, 0, 0, 0, 0, -1, 0, 2 * y, 0, 0, 1, 0, 0, 0, 0, 1);
    const at = new THREE.Vector3().setFromMatrixPosition(eye.matrixWorld).applyMatrix4(flip);
    const look = new THREE.Vector3(0, 0, -1).applyMatrix4(eye.matrixWorld).applyMatrix4(flip);
    cam.position.copy(at);
    cam.up.set(0, 1, 0).transformDirection(eye.matrixWorld).multiply({ x: 1, y: -1, z: 1 });
    cam.lookAt(look);
    cam.near = eye.near;
    cam.far = eye.far;
    cam.updateMatrixWorld();
    cam.projectionMatrix.copy(eye.projectionMatrix);
    REFLECT.uMirrorMatrix.value
      .set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1)
      .multiply(cam.projectionMatrix)
      .multiply(cam.matrixWorldInverse);

    // slice the picture off at the floor, so nothing underneath gets in the way (Lengyel's oblique near plane)
    this.plane.setComponents(0, 1, 0, -y - 0.02).applyMatrix4(cam.matrixWorldInverse);
    const { normal, constant } = this.plane;
    const m = cam.projectionMatrix.elements;
    this.q.set((Math.sign(normal.x) + m[8]) / m[0], (Math.sign(normal.y) + m[9]) / m[5], -1, (1 + m[10]) / m[14]);
    this.clip.set(normal.x, normal.y, normal.z, constant);
    this.clip.multiplyScalar(2 / this.clip.dot(this.q));
    m[2] = this.clip.x;
    m[6] = this.clip.y;
    m[10] = this.clip.z + 1;
    m[14] = this.clip.w;
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();

    const was = hide.map((o) => o.visible);
    hide.forEach((o) => (o.visible = false));
    const shadows = gl.shadowMap.needsUpdate;
    gl.shadowMap.needsUpdate = false; // the main picture redraws them with everything present
    REFLECT.uMirror.value = this.empty; // a texture can't be read while it is drawn to
    REFLECT.uMirrorOn.value = 0;
    REFLECT.uMirrorY.value = y;
    const before = gl.getRenderTarget();
    gl.setRenderTarget(this.target);
    gl.clear();
    gl.render(scene, cam);
    gl.setRenderTarget(before);
    gl.shadowMap.needsUpdate = shadows;
    hide.forEach((o, i) => (o.visible = was[i]));
    REFLECT.uMirror.value = this.target.texture;
    REFLECT.uMirrorOn.value = 1;
  }

  /** Run `compile` as if drawing into the reflection, which needs its own versions of the shaders. */
  prepare(gl, compile) {
    const before = gl.getRenderTarget();
    gl.setRenderTarget(this.target);
    compile();
    gl.setRenderTarget(before);
  }

  off() {
    REFLECT.uMirrorOn.value = 0;
    REFLECT.uMirror.value = this.empty;
  }

  dispose() {
    this.off();
    this.target.dispose();
    this.empty.dispose();
  }
}
