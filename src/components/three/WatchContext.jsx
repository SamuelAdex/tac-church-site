import { useEffect } from "react";
import { useThree } from "@react-three/fiber";

/**
 * Weak GPUs can drop the WebGL context. Three.js can't fully rebuild a scene in place, so
 * start a fresh one at lower quality; if that is lost too, give up and let the page show its photo.
 */
export default function WatchContext({ onLost }) {
  const gl = useThree((s) => s.gl);
  useEffect(() => {
    const el = gl.domElement;
    let live = true;
    // R3F drops the context itself when it unmounts, after this cleanup has run
    const lost = () => live && onLost();
    el.addEventListener("webglcontextlost", lost);
    return () => {
      live = false;
      el.removeEventListener("webglcontextlost", lost);
    };
  }, [gl, onLost]);
  return null;
}
