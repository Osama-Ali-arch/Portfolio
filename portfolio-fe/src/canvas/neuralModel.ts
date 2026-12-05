import { BufferAttribute, BufferGeometry, CatmullRomCurve3, CubicBezierCurve3, DynamicDrawUsage, Vector3 } from "three";

const cortex = new CatmullRomCurve3([
  [-2.22, -.28], [-2.25, .25], [-2.08, .73], [-1.77, 1.12],
  [-1.36, 1.43], [-.89, 1.61], [-.39, 1.73], [.13, 1.72],
  [.66, 1.63], [1.15, 1.46], [1.59, 1.19], [1.97, .83],
  [2.23, .39], [2.26, .02], [2.08, -.30], [1.78, -.48],
  [1.39, -.54], [.99, -.63], [.63, -.77], [.23, -.89],
  [-.17, -.82], [-.45, -.68], [-.75, -.78], [-1.15, -.82],
  [-1.57, -.73], [-1.99, -.54],
].map(([x, y]) => new Vector3(x, y, 0)), true);

type Cell = { point: Vector3; power: number; hue: number; size: number };

export type NeuralFiber = {
  from: number;
  to: number;
  curve: CubicBezierCurve3;
  length: number;
};


export function createNeuralModel() {
  let seed = 325467;
  const random = () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  const cells: Cell[] = [];
  const addCell = (point: Vector3, power: number, size: number) => {
    cells.push({ point, power, hue: random(), size });
  };

  // Place nodes around the side-profile contour and through the volume behind it.
  const contourCount = 118;
  for (let index = 0; index < contourCount; index++) {
    const point = cortex.getPointAt((index + random() * 0.37) / contourCount);
    point.z = (random() - 0.5) * 0.19;
    addCell(point, 0.53 + random() * 0.35, 0.65 + random() * 0.24);
  }

  const center = new Vector3(-0.05, 0.41, 0);
  for (let index = 0; index < 538; index++) {
    const rim = cortex.getPointAt(random());
    const radius = Math.sqrt(random()) * 0.989;
    const point = center.clone().lerp(rim, radius);
    const fold = 0.78 + 0.19 * Math.sin(point.x * 4.1 + point.y * 3.5);
    const depth = Math.sqrt(1 - radius * radius) * fold;
    point.z = (random() * 2 - 1) * depth;
    const hub = index % 24 === 0;
    addCell(point, hub ? 0.99 : 0.34 + random() * 0.44, hub ? 1.43 : 0.42 + random() * 0.45);
  }

  const cortexCount = cells.length;

  // The smaller rear lobe and tapering stem give the silhouette its orientation.
  for (let index = 0; index < 100; index++) {
    const angle = random() * Math.PI * 2;
    const radius = index < 30 ? 0.93 + random() * 0.07 : Math.sqrt(random());
    const x = 1.22 + Math.cos(angle) * radius * 0.66;
    const y = -0.80 + Math.sin(angle) * radius * 0.42 + (x - 1.22) * 0.19;
    const depth = Math.sqrt(1 - radius * radius) * 0.46;
    addCell(new Vector3(x, y, -0.06 + (random() * 2 - 1) * depth), 0.37 + random() * 0.55, 0.5 + random() * 0.34);
  }

  const stemStart = cells.length;
  for (let index = 0; index < 66; index++) {
    const step = index / 65;
    const width = 0.29 * (1 - step * 0.78);
    const x = 0.44 - step * 0.8 + Math.sin(step * Math.PI) * 0.13;
    addCell(new Vector3(x + (random() * 2 - 1) * width, -0.63 - step * 1.08, (random() - 0.5) * width * 1.8), 0.44 + random() * 0.42, 0.51 + random() * 0.29);
  }

  const positions: number[] = [];
  const strengths: number[] = [];
  const progress: number[] = [];
  const tints: number[] = [];
  const connected = new Set<number>();
  const fibers: NeuralFiber[] = [];
  const adjacent = cells.map((): number[] => []);
  const vertex = new Vector3();
  const previous = new Vector3();

  function connect(from: number, to: number, power: number, spark = false) {
    const key = Math.min(from, to) * cells.length + Math.max(from, to);
    if (connected.has(key)) return;
    connected.add(key);

    const a = cells[from];
    const b = cells[to];
    const direction = b.point.clone().sub(a.point);
    const span = direction.length();
    const sideways = new Vector3(-direction.y, direction.x, 0).normalize();
    const bend = span * (random() < 0.5 ? -1 : 1) * (0.21 + random() * 0.24);
    const depth = span * (random() - 0.5) * 0.62;
    const nearContour = from < contourCount && to < contourCount;
    const controls = [
      a.point.clone().addScaledVector(direction, 0.29).addScaledVector(sideways, bend * (nearContour ? 0.34 : 1)),
      b.point.clone().addScaledVector(direction, -0.29).addScaledVector(sideways, bend * (spark ? -0.92 : nearContour ? 0.24 : random() - 0.23)),
    ];
    controls[0].z += depth;
    controls[1].z += depth * (spark ? -0.62 : 0.68);
    const curve = new CubicBezierCurve3(a.point, controls[0], controls[1], b.point);
    const pieces = spark ? 14 : span > 0.47 ? 9 : 6;
    const fiberIndex = fibers.length;
    let length = 0;
    previous.copy(a.point);

    for (let step = 0; step < pieces; step++) {
      const start = step / pieces;
      const end = (step + 1) / pieces;
      curve.getPoint(end, vertex);
      positions.push(previous.x, previous.y, previous.z, vertex.x, vertex.y, vertex.z);
      strengths.push(power, power);
      progress.push(start, end);
      tints.push(a.hue * (1 - start) + b.hue * start, a.hue * (1 - end) + b.hue * end);
      length += previous.distanceTo(vertex);
      previous.copy(vertex);
    }

    fibers.push({ from, to, curve, length });
    adjacent[from].push(fiberIndex);
    adjacent[to].push(fiberIndex);
  }

  for (let index = 0; index < contourCount; index++) {
    connect(index, (index + 1) % contourCount, 0.43);
  }

  for (let index = stemStart + 1; index < cells.length; index++) {
    connect(index - 1, index, 0.43);
  }

  cells.forEach(({ point, power }, index) => {
    const neighbors = cells
      .map((cell, target) => ({ target, distance: cell.point.distanceToSquared(point) }))
      .filter(({ target, distance }) => target !== index && distance < 1.10)
      .sort((a, b) => a.distance - b.distance);
    const degree = power > 0.91 ? 5 : index % 3 === 0 ? 4 : 3;
    for (const { target, distance } of neighbors.slice(0, degree)) {
      if (distance > 0.49) break;
      connect(index, target, (0.44 + random() * 0.25) * (1 - distance * 0.71));
    }
    // Quieter long links show the depth between brighter local clusters.
    if (index >= contourCount && index < cortexCount) {
      const crossLinks = neighbors.filter(({ target, distance }) => target < cortexCount && distance > 0.35);
      if (power > 0.92 && crossLinks.length) {
        connect(index, crossLinks[Math.floor(crossLinks.length * 0.43)].target, 0.82, true);
      } else if (index % 3 === 0 && crossLinks.length) {
        connect(index, crossLinks[index % crossLinks.length].target, 0.23 + random() * 0.13);
      }
    }
  });

  const links = new BufferGeometry();
  links.setAttribute("position", new BufferAttribute(new Float32Array(positions), 3));
  links.setAttribute("strength", new BufferAttribute(new Float32Array(strengths), 1));
  links.setAttribute("along", new BufferAttribute(new Float32Array(progress), 1));
  links.setAttribute("tint", new BufferAttribute(new Float32Array(tints), 1));

  const nodes = new BufferGeometry();
  nodes.setAttribute("position", new BufferAttribute(new Float32Array(cells.flatMap(({ point }) => [point.x, point.y, point.z])), 3));
  nodes.setAttribute("strength", new BufferAttribute(new Float32Array(cells.map(({ power }) => power)), 1));
  nodes.setAttribute("tint", new BufferAttribute(new Float32Array(cells.map(({ hue }) => hue)), 1));
  nodes.setAttribute("size", new BufferAttribute(new Float32Array(cells.map(({ size }) => size)), 1));

  nodes.setAttribute("activity", new BufferAttribute(new Float32Array(cells.length), 1).setUsage(DynamicDrawUsage));

  return { links, nodes, fibers, adjacent };
}
