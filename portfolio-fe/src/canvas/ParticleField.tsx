import { useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const COUNT = 1400;

// Galaxy star palettes — hot blues, golds, purples, pinks, whites
const STAR_PALETTE: [number, number, number][] = [
  [1.0, 1.0, 1.0],       // white dwarf
  [0.85, 0.92, 1.0],      // blue-white
  [0.55, 0.75, 1.0],      // blue giant
  [0.4, 0.6, 1.0],        // deep blue
  [1.0, 0.95, 0.75],      // warm white
  [1.0, 0.82, 0.45],      // golden
  [1.0, 0.65, 0.2],       // orange
  [1.0, 0.45, 0.55],      // pink-red
  [0.85, 0.4, 0.95],      // purple
  [0.6, 0.35, 0.9],       // violet
  [0.35, 0.85, 0.95],     // cyan
  [0.5, 1.0, 0.85],       // mint
];

const vertexShader = `
  attribute float aSize;
  attribute vec3 color;
  varying vec3 vColor;
  varying float vTwinkle;
  uniform float uTime;

  void main() {
    vColor = color;
    float twinkle = 0.82 + 0.18 * sin(uTime * 1.8 + position.x * 12.0 + position.y * 9.0 + position.z * 7.0);
    vTwinkle = twinkle;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aSize * twinkle * (220.0 / -mvPosition.z);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const fragmentShader = `
  varying vec3 vColor;
  varying float vTwinkle;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float dist = length(uv);
    if (dist > 0.5) discard;

    float core = 1.0 - smoothstep(0.0, 0.22, dist);
    float alpha = core * 0.55 * vTwinkle;
    vec3 col = vColor;

    gl_FragColor = vec4(col, alpha);
  }
`;

const pickStarColor = (): [number, number, number] => {
  const base = STAR_PALETTE[Math.floor(Math.random() * STAR_PALETTE.length)]!;
  const dim = 0.55 + Math.random() * 0.35;
  return [base[0] * dim, base[1] * dim, base[2] * dim];
};

export const ParticleField = () => {
  const ref = useRef<THREE.Points>(null);
  const material = useRef<THREE.ShaderMaterial>(null);
  const [uniforms] = useState(() => ({ uTime: { value: 0 } }));

  const [{ positions, colors, sizes }] = useState(() => {
    const pos = new Float32Array(COUNT * 3);
    const col = new Float32Array(COUNT * 3);
    const sz = new Float32Array(COUNT);

    for (let i = 0; i < COUNT; i++) {
      // Galaxy-like spread — wider disk, depth layers
      const angle = Math.random() * Math.PI * 2;
      const radius = Math.pow(Math.random(), 0.6) * 14;
      const arm = Math.sin(angle * 3 + radius * 0.3) * 1.5;

      pos[i * 3] = Math.cos(angle) * radius + arm;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 10 + Math.sin(angle * 2) * 2;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 14 - 2;

      const [r, g, b] = pickStarColor();
      col[i * 3] = r;
      col[i * 3 + 1] = g;
      col[i * 3 + 2] = b;

      // Varied star sizes — some bright giants, mostly small
      sz[i] = Math.random() < 0.06 ? 1.4 + Math.random() * 0.8 : 0.4 + Math.random() * 0.9;
    }

    return { positions: pos, colors: col, sizes: sz };
  });

  useFrame((state) => {
    if (material.current) material.current.uniforms.uTime.value = state.clock.elapsedTime;
    if (!ref.current) return;
    ref.current.rotation.y = state.clock.elapsedTime * 0.012;
    ref.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.005) * 0.04;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
        <bufferAttribute attach="attributes-aSize" args={[sizes, 1]} />
      </bufferGeometry>
      <shaderMaterial
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        ref={material}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.NormalBlending}
      />
    </points>
  );
};
