import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { getCameraPosition } from "../scroll/scrollActs";
import { scrollActStore } from "../scroll/scrollActStore";
import { useTheme } from "../components/ThemeProvider";

export const ScrollCamera = () => {
  const { camera } = useThree();
  const target = useRef(new THREE.Vector3(0, 0, 5));
  const lookAt = useRef(new THREE.Vector3(0, 0, 0));
  const { reducedMotion } = useTheme();

  useFrame(() => {
    const progress = scrollActStore.scrollProgress;

    if (reducedMotion) {
      camera.position.set(0, 0, 5);
      camera.lookAt(0, 0, 0);
      return;
    }

    const { x, y, z, lookY } = getCameraPosition(progress);
    target.current.set(x, y, z);
    lookAt.current.set(0, lookY, 0);

    camera.position.lerp(target.current, 0.15);
    camera.lookAt(lookAt.current);
  });

  return null;
};
