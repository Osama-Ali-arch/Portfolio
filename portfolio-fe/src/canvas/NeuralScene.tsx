import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { AdditiveBlending, NormalBlending, Vector3, type BufferAttribute, type Group, type Points, type ShaderMaterial } from "three";
import { createNeuralModel } from "./neuralModel";
import { useTheme } from "../components/themeContext";
import { createSignalGeometry, createSignals, traceSignals } from "./neuralSignals";

const lineVertex = `
  attribute float strength;
  attribute float along;
  attribute float tint;
  varying float weight;
  varying float segment;
  varying float hue;
  varying float focus;
  void main() {
    vec4 view = modelViewMatrix * vec4(position, 1.0);
    float focalDistance = -view.z - 6.75;
    focus = exp(-0.16 * focalDistance * focalDistance);
    weight = strength;
    segment = along;
    hue = tint;
    gl_Position = projectionMatrix * view;
  }
`;

const lineFragment = `
  uniform float energy;
  uniform float lightMode;
  varying float weight;
  varying float segment;
  varying float hue;
  varying float focus;
  void main() {
    vec3 darkFilament = mix(vec3(0.55, 0.17, 0.35), vec3(1.0, 0.52, 0.71), hue);
    vec3 lightFilament = mix(vec3(0.43, 0.09, 0.23), vec3(0.78, 0.31, 0.50), hue);
    vec3 filament = mix(darkFilament, lightFilament, lightMode);
    float taper = 0.76 + sin(segment * 3.1416) * 0.24;
    float alpha = (0.58 + 0.42 * focus) * weight * taper * mix(0.34 + lightMode * 0.14, 0.72 + lightMode * 0.12, energy);
    gl_FragColor = vec4(filament, alpha);
  }
`;

const nodeVertex = `
  attribute float strength;
  attribute float tint;
  attribute float size;
  attribute float activity;
  uniform float energy;
  uniform float pixelRatio;
  uniform float lightMode;
  varying float weight;
  varying float hue;
  varying float focus;
  varying float charge;
  void main() {
    vec4 view = modelViewMatrix * vec4(position, 1.0);
    float focalDistance = -view.z - 6.75;
    focus = exp(-0.22 * focalDistance * focalDistance);
    weight = strength;
    hue = tint;
    charge = activity;
    float blur = 1.0 + 0.60 * (1.0 - focus);
    float hubSize = 1.0 + smoothstep(0.77, 0.98, strength) * energy * (0.43 + lightMode * 0.17);
    gl_PointSize = size * blur * hubSize * pixelRatio * (9.0 + (10.0 + lightMode * 2.0) * energy + charge * 8.0) * 3.35 / -view.z;
    gl_Position = projectionMatrix * view;
  }
`;

const nodeFragment = `
  uniform float energy;
  uniform float lightMode;
  varying float weight;
  varying float hue;
  varying float focus;
  varying float charge;
  void main() {
    vec2 point = gl_PointCoord - 0.5;
    float radius = length(point);
    float rim = 1.0 - smoothstep(0.35, 0.5, radius);
    float halo = exp(-13.0 * radius * radius) * rim;
    float core = 1.0 - smoothstep(0.06, mix(0.25, 0.14, focus), radius);
    vec3 darkRose = mix(vec3(0.86, 0.26, 0.51), vec3(1.0, 0.69, 0.80), hue);
    vec3 lightRose = mix(vec3(0.57, 0.08, 0.23), vec3(0.91, 0.29, 0.44), hue);
    vec3 glow = mix(darkRose, lightRose, lightMode);
    glow = mix(glow, mix(vec3(1.0, 0.94, 0.95), vec3(1.0, 0.84, 0.86), lightMode), core * 0.85);
    vec2 axis = abs(point);
    float spokes = (exp(-axis.x * 42.0 - axis.y * 6.0) + exp(-axis.y * 42.0 - axis.x * 6.0)) * rim;
    float hub = smoothstep(0.90, 0.98, weight);
    float lightBloom = exp(-8.0 * radius * radius) * rim * lightMode * (0.20 + hub * 0.27);
    float alpha = (halo * 0.29 + core * 0.71 + lightBloom + spokes * hub * energy * 0.50) * weight * (0.62 + focus * 0.38);
    glow = mix(glow, vec3(1.0, 0.82, 0.9), charge * core * 0.62);
    gl_FragColor = vec4(glow, min(1.0, alpha * mix(0.56, 1.0, energy) + charge * halo * 0.57));
  }
`;

const signalVertex = `
  attribute float strength;
  uniform float energy;
  uniform float pixelRatio;
  varying float trailWeight;
  void main() {
    vec4 view = modelViewMatrix * vec4(position, 1.0);
    trailWeight = strength;
    gl_PointSize = pixelRatio * (4.0 + 11.0 * strength) * (0.84 + energy * 0.3) * 7.1 / -view.z;
    gl_Position = projectionMatrix * view;
  }
`;

const signalFragment = `
  uniform float lightMode;
  varying float trailWeight;
  void main() {
    float radius = length(gl_PointCoord - 0.5);
    float edge = 1.0 - smoothstep(0.24, 0.5, radius);
    float pearl = 1.0 - smoothstep(0.04, 0.16, radius);
    float glow = exp(-15.0 * radius * radius) * edge;
    vec3 color = mix(vec3(1.0, 0.36, 0.55), vec3(0.69, 0.055, 0.26), lightMode);
    color = mix(color, vec3(1.0, 0.92, 0.95), pearl * 0.86);
    gl_FragColor = vec4(color, (glow * 0.69 + pearl * 0.54) * trailWeight * trailWeight);
  }
`;

interface SceneProps {
  active: boolean;
  playing: boolean;
  onReady: () => void;
  onLost: () => void;
}

function Network({ active, playing, onReady, onLost, light }: SceneProps & { light: boolean }) {
  const group = useRef<Group>(null);
  const connections = useRef<ShaderMaterial>(null);
  const nodes = useRef<ShaderMaterial>(null);
  const signalMaterial = useRef<ShaderMaterial>(null);
  const signalCloud = useRef<Points>(null);
  const nodeCloud = useRef<Points>(null);
  const renderer = useThree((scene) => scene.gl);
  const invalidate = useThree((scene) => scene.invalidate);
  const firstFrame = useRef(true);
  const scrollProgress = useRef(0);
  const model = useMemo(() => createNeuralModel(), []);
  const lineUniforms = useMemo(() => ({ energy: { value: 0 }, lightMode: { value: 0 } }), []);
  const nodeUniforms = useMemo(() => ({ energy: { value: 0 }, pixelRatio: { value: 1 }, lightMode: { value: 0 } }), []);
  const signalUniforms = useMemo(() => ({ energy: { value: 0 }, pixelRatio: { value: 1 }, lightMode: { value: 0 } }), []);
  const signalGeometry = useMemo(() => createSignalGeometry(), []);
  const signals = useRef<ReturnType<typeof createSignals> | null>(null);
  const point = useRef<Vector3 | null>(null);

  useEffect(() => {
    const canvas = renderer.domElement;
    const lost = (event: Event) => {
      event.preventDefault();
      firstFrame.current = true;
      onLost();
    };
    const restored = () => invalidate();
    canvas.addEventListener("webglcontextlost", lost);
    canvas.addEventListener("webglcontextrestored", restored);
    return () => {
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", restored);
    };
  }, [renderer, invalidate, onLost]);

  useEffect(() => {
    const hero = renderer.domElement.closest<HTMLElement>(".hero");
    if (!hero || !active) return;
    const update = () => {
      scrollProgress.current = Number(hero.style.getPropertyValue("--entrance-progress"));
      invalidate();
    };
    update();
    hero.addEventListener("portfolio:entrance", update);
    return () => hero.removeEventListener("portfolio:entrance", update);
  }, [active, renderer, invalidate]);

  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === "visible") invalidate();
    };
    onVisibility();
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [light, playing, invalidate]);

  useFrame((_, delta) => {
    if (!group.current || !active || renderer.getContext().isContextLost()) return;
    if (firstFrame.current) {
      firstFrame.current = false;
      onReady();
    }

    const progress = scrollProgress.current;
    group.current.rotation.set(-0.06 + progress * 0.09, -0.19 + progress * 0.42, -0.05 + progress * 0.08);
    const energy = Math.min(1, progress * 18);
    const lightMode = light ? 1 : 0;
    if (connections.current) {
      connections.current.uniforms.energy.value = energy;
      connections.current.uniforms.lightMode.value = lightMode;
    }
    if (nodes.current) {
      nodes.current.uniforms.energy.value = energy;
      nodes.current.uniforms.lightMode.value = lightMode;
      nodes.current.uniforms.pixelRatio.value = renderer.getPixelRatio();
    }
    if (signalMaterial.current) {
      signalMaterial.current.uniforms.energy.value = energy;
      signalMaterial.current.uniforms.lightMode.value = lightMode;
      signalMaterial.current.uniforms.pixelRatio.value = renderer.getPixelRatio();
    }
    if (signalCloud.current && nodeCloud.current) {
      const positions = signalCloud.current.geometry.getAttribute("position") as BufferAttribute;
      const charge = nodeCloud.current.geometry.getAttribute("activity") as BufferAttribute;
      const moving = playing && document.visibilityState === "visible";
      const initial = signals.current === null;
      signals.current ??= createSignals(model);
      if (moving || initial) {
        point.current ??= new Vector3();
        traceSignals(model, signals.current, positions, charge, point.current, moving ? Math.min(delta, 0.05) : 0);
      }
      if (moving) invalidate();
    }
  });

  return (
    <group ref={group} rotation={[-0.06, -0.19, -0.05]}>
      <lineSegments geometry={model.links}>
        <shaderMaterial ref={connections} uniforms={lineUniforms} vertexShader={lineVertex} fragmentShader={lineFragment} transparent blending={light ? NormalBlending : AdditiveBlending} depthWrite={false} toneMapped={false} />
      </lineSegments>
      <points ref={nodeCloud} geometry={model.nodes} renderOrder={1}>
        <shaderMaterial ref={nodes} uniforms={nodeUniforms} vertexShader={nodeVertex} fragmentShader={nodeFragment} transparent blending={light ? NormalBlending : AdditiveBlending} depthWrite={false} toneMapped={false} />
      </points>
      <points ref={signalCloud} geometry={signalGeometry} frustumCulled={false} renderOrder={2}>
        <shaderMaterial ref={signalMaterial} uniforms={signalUniforms} vertexShader={signalVertex} fragmentShader={signalFragment} transparent blending={light ? NormalBlending : AdditiveBlending} depthWrite={false} toneMapped={false} />
      </points>
    </group>
  );
}

export default function NeuralScene(props: SceneProps) {
  const { theme } = useTheme();
  return (
    <div className="neural-art__canvas">
      <Canvas camera={{ position: [0, 0.06, 7.15], fov: 43 }} dpr={[1, 1.45]} frameloop={props.active ? "demand" : "never"} gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}>
        <Network {...props} light={theme === "light"} />
      </Canvas>
    </div>
  );
}
