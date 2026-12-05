import { useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const vertexShader = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = `
  uniform float uTime;
  varying vec2 vUv;
  void main() {
    vec2 uv = vUv;
    float wave = sin(uv.x * 3.0 + uTime * 0.25) * 0.5 + 0.5;
    vec3 color1 = vec3(1.0, 0.69, 0.16);
    vec3 color2 = vec3(1.0, 0.55, 0.1);
    vec3 color3 = vec3(0.96, 0.78, 0.26);
    vec3 col = mix(color1, color2, wave);
    col = mix(col, color3, sin(uv.y * 2.0 + uTime * 0.18) * 0.5 + 0.5);
    float alpha = 0.2 + sin(uTime * 0.4 + uv.x * 3.5) * 0.06;
    gl_FragColor = vec4(col, alpha);
  }
`;

export const GradientMesh = () => {
  const ref = useRef<THREE.Mesh>(null);
  const material = useRef<THREE.ShaderMaterial>(null);
  const [uniforms] = useState(() => ({ uTime: { value: 0 } }));

  useFrame((state) => {
    if (material.current) material.current.uniforms.uTime.value = state.clock.elapsedTime;
  });

  return (
    <mesh ref={ref} position={[0, 0, -3]} scale={[14, 9, 1]}>
      <planeGeometry args={[1, 1, 32, 32]} />
      <shaderMaterial
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        ref={material}
        uniforms={uniforms}
        transparent
        depthWrite={false}
      />
    </mesh>
  );
};
