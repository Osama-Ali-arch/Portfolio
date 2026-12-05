import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { scrollActStore } from "../scroll/scrollActStore";
import { useTheme } from "../components/themeContext";

const NODE_COUNT = 38;
const CONNECT_DIST = 4.0;
const MIN_NODE_GAP = 3.2;
const BASE_LINE_OPACITY = 0.09;
const NODE_COLORS = ["#5eead4", "#38bdf8", "#fb7185", "#99f6e4", "#7dd3fc"];

type Node = { x: number; y: number; z: number; phase: number };

const buildNodes = (): Node[] => {
  const nodes: Node[] = [];
  let attempts = 0;

  while (nodes.length < NODE_COUNT && attempts < 800) {
    attempts += 1;
    const candidate: Node = {
      x: (Math.random() - 0.5) * 34,
      y: (Math.random() - 0.5) * 26,
      z: (Math.random() - 0.5) * 16 - 2,
      phase: Math.random() * Math.PI * 2,
    };

    const crowded = nodes.some((n) => {
      const dx = n.x - candidate.x;
      const dy = n.y - candidate.y;
      const dz = n.z - candidate.z;
      return Math.sqrt(dx * dx + dy * dy + dz * dz) < MIN_NODE_GAP;
    });

    if (!crowded) nodes.push(candidate);
  }

  return nodes;
};

const buildConnections = (nodes: Node[]): Float32Array => {
  const segments: number[] = [];
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const a = nodes[i]!;
      const b = nodes[j]!;
      const dx = a.x - b.x;
      const dy = a.y - b.y;
      const dz = a.z - b.z;
      const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
      if (dist < CONNECT_DIST) {
        segments.push(a.x, a.y, a.z, b.x, b.y, b.z);
      }
    }
  }
  return new Float32Array(segments);
};

const dotVertexShader = `
  attribute float aSize;
  varying vec3 vColor;
  void main() {
    vColor = color;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aSize * (180.0 / -mvPosition.z);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const dotFragmentShader = `
  varying vec3 vColor;
  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;
    float alpha = 1.0 - smoothstep(0.28, 0.5, dist);
    gl_FragColor = vec4(vColor, alpha * 0.7);
  }
`;

export const DevNetworkField = () => {
  const groupRef = useRef<THREE.Group>(null);
  const linesRef = useRef<THREE.LineSegments>(null);
  const nodesRef = useRef<THREE.Points>(null);
  const pointsMatRef = useRef<THREE.ShaderMaterial>(null);
  const lastProgressRef = useRef(-1);
  const lastScrollTimeRef = useRef(0);
  const { reducedMotion } = useTheme();

  const { nodes, linePositions, nodePositions, nodeColors, nodeSizes } = useMemo(() => {
    const n = buildNodes();
    const lines = buildConnections(n);
    const pos = new Float32Array(n.length * 3);
    const col = new Float32Array(n.length * 3);
    const sz = new Float32Array(n.length);

    n.forEach((node, i) => {
      pos[i * 3] = node.x;
      pos[i * 3 + 1] = node.y;
      pos[i * 3 + 2] = node.z;

      const hex = NODE_COLORS[i % NODE_COLORS.length]!;
      const c = new THREE.Color(hex);
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
      sz[i] = 0.22 + (node.phase / (Math.PI * 2)) * 0.18;
    });

    return { nodes: n, linePositions: lines, nodePositions: pos, nodeColors: col, nodeSizes: sz };
  }, []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const { networkIntensity, lineOpacity, act, scrollProgress } = scrollActStore;
    const drift = act === 2 ? 0.08 : 0.05;

    if (scrollProgress !== lastProgressRef.current) {
      lastProgressRef.current = scrollProgress;
      lastScrollTimeRef.current = t;
    }

    const scrollActive = t - lastScrollTimeRef.current < 0.6;

    if (groupRef.current) {
      groupRef.current.rotation.y = t * 0.006;
      groupRef.current.rotation.x = Math.sin(t * 0.005) * 0.03;
      groupRef.current.visible = networkIntensity > 0.05;
    }

    if (linesRef.current?.material instanceof THREE.LineBasicMaterial) {
      const base = reducedMotion ? BASE_LINE_OPACITY * 0.6 : lineOpacity;
      linesRef.current.material.opacity = base + Math.sin(t * 0.5) * 0.015;
    }

    if (pointsMatRef.current) {
      pointsMatRef.current.opacity = reducedMotion ? 0.35 : 0.7 * networkIntensity;
    }

    if (nodesRef.current && (scrollActive || reducedMotion)) {
      const posAttr = nodesRef.current.geometry.attributes.position;
      if (posAttr) {
        for (let i = 0; i < nodes.length; i++) {
          const node = nodes[i]!;
          posAttr.setXYZ(
            i,
            node.x + Math.sin(t * 0.35 + node.phase) * drift,
            node.y + Math.cos(t * 0.3 + node.phase) * (drift * 0.8),
            node.z
          );
        }
        posAttr.needsUpdate = true;
      }
    }
  });

  return (
    <group ref={groupRef}>
      <lineSegments ref={linesRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[linePositions, 3]} />
        </bufferGeometry>
        <lineBasicMaterial color="#5eead4" transparent opacity={BASE_LINE_OPACITY} depthWrite={false} />
      </lineSegments>

      <points ref={nodesRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[nodePositions, 3]} />
          <bufferAttribute attach="attributes-color" args={[nodeColors, 3]} />
          <bufferAttribute attach="attributes-aSize" args={[nodeSizes, 1]} />
        </bufferGeometry>
        <shaderMaterial
          ref={pointsMatRef}
          vertexShader={dotVertexShader}
          fragmentShader={dotFragmentShader}
          transparent
          depthWrite={false}
          vertexColors
        />
      </points>
    </group>
  );
};
