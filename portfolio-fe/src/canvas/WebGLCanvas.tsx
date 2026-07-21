import { Canvas } from "@react-three/fiber";
import { SceneRoot } from "./SceneRoot";
import { useTheme } from "../components/ThemeProvider";

export const WebGLCanvas = () => {
  const { reducedMotion } = useTheme();
  const isMobile = typeof window !== "undefined" && window.innerWidth < 768;

  if (reducedMotion || isMobile) return null;

  return (
    <div className="webgl-canvas">
      <Canvas
        frameloop="demand"
        camera={{ position: [0, 0, 5], fov: 60 }}
        dpr={Math.min(window.devicePixelRatio, 1.5)}
        gl={{ alpha: true, antialias: true }}
        style={{ background: "transparent" }}
      >
        <SceneRoot />
      </Canvas>
    </div>
  );
};
