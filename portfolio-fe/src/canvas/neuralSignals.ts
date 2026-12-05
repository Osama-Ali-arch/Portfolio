import { BufferAttribute, BufferGeometry, DynamicDrawUsage, Vector3 } from "three";
import type { createNeuralModel, NeuralFiber } from "./neuralModel";

const signalCount = 19;
const trailPoints = 4;
const trailGap = 0.045;
type NeuralModel = ReturnType<typeof createNeuralModel>;

type Signal = {
  fiber: number;
  from: number;
  previousFiber: number;
  previousFrom: number;
  distance: number;
  speed: number;
  seed: number;
};

export function createSignals(model: NeuralModel): Signal[] {
  return Array.from({ length: signalCount }, (_, index) => {
    const fiber = (index * 149 + 97) % model.fibers.length;
    const link = model.fibers[fiber];
    const from = index % 2 ? link.to : link.from;
    return {
      fiber, from, previousFiber: -1, previousFrom: from,
      distance: link.length * ((index * 0.61 + 0.21) % 1),
      speed: 0.53 + index % 7 * 0.13,
      seed: 9381 + index * 73,
    };
  });
}

export function createSignalGeometry() {
  const count = signalCount * trailPoints;
  const geometry = new BufferGeometry();
  const strength = Float32Array.from({ length: count }, (_, index) => 1 - (index % trailPoints) * 0.23);
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(count * 3), 3).setUsage(DynamicDrawUsage));
  geometry.setAttribute("strength", new BufferAttribute(strength, 1));
  return geometry;
}

function positionOnFiber(fiber: NeuralFiber, from: number, distance: number, point: Vector3) {
  const progress = Math.min(1, Math.max(0, distance / Math.max(fiber.length, 0.01)));
  return fiber.curve.getPoint(fiber.from === from ? progress : 1 - progress, point);
}

export function traceSignals(
  model: NeuralModel,
  signals: Signal[],
  positions: BufferAttribute,
  charge: BufferAttribute,
  point: Vector3,
  delta: number,
) {
  const remaining = Math.exp(-delta * 5.5);
  for (let index = 0; index < charge.count; index++) {
    charge.setX(index, charge.getX(index) * remaining);
  }

  signals.forEach((signal, index) => {
    signal.distance += signal.speed * delta;
    let fiber = model.fibers[signal.fiber];
    while (signal.distance >= Math.max(0.01, fiber.length)) {
      signal.distance -= Math.max(0.01, fiber.length);
      const arrival = fiber.from === signal.from ? fiber.to : fiber.from;
      charge.setX(arrival, 1);
      const exits = model.adjacent[arrival];
      signal.seed = (Math.imul(signal.seed, 1664525) + 1013904223) >>> 0;
      let choice = Math.floor(signal.seed / 4294967296 * exits.length);
      if (exits[choice] === signal.fiber && exits.length > 1) choice = (choice + 1) % exits.length;
      signal.previousFiber = signal.fiber;
      signal.previousFrom = signal.from;
      signal.fiber = exits[choice];
      signal.from = arrival;
      fiber = model.fibers[signal.fiber];
    }

    for (let trail = 0; trail < trailPoints; trail++) {
      const distance = signal.distance - trail * trailGap;
      if (distance < 0 && signal.previousFiber >= 0) {
        const before = model.fibers[signal.previousFiber];
        positionOnFiber(before, signal.previousFrom, before.length + distance, point);
      } else {
        positionOnFiber(fiber, signal.from, distance, point);
      }
      positions.setXYZ(index * trailPoints + trail, point.x, point.y, point.z);
    }
  });
  positions.needsUpdate = true;
  charge.needsUpdate = true;
}
