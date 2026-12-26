import {
  BufferAttribute,
  BufferGeometry,
  Color,
  DoubleSide,
  IcosahedronGeometry,
  MeshLambertMaterial,
  Vector3,
} from "three";
import { join, limit, paint, rod, type Point, type Random } from "./shapes";

/** Shapes that are written point by point. */
function pointShape() {
  const positions: number[] = [];
  const normals: number[] = [];
  const colors: number[] = [];
  return {
    add(point: Vector3, normal: Vector3, color: Color) {
      positions.push(point.x, point.y, point.z);
      normals.push(normal.x, normal.y, normal.z);
      colors.push(color.r, color.g, color.b);
    },
    finish(): BufferGeometry {
      const shape = new BufferGeometry();
      const set = (name: string, values: number[]) =>
        shape.setAttribute(name, new BufferAttribute(new Float32Array(values), 3));
      set("position", positions);
      set("normal", normals);
      set("color", colors);
      shape.normalizeNormals();
      return shape;
    },
  };
}

export type Ball = readonly [x: number, y: number, z: number, radius: number];
export interface Greens {
  dark: string;
  light: string;
}

export interface Leaves extends Greens {
  balls: readonly Ball[];
  /** Leaves for each square metre. */
  density: number;
  size: number;
  /** Makes this many times more leaves, and each of them smaller. */
  detail?: number;
  /** Some of the leaves can be flowers. */
  flowers?: { color: string; share: number };
}

/** The six corners of the two triangles of a leaf: along it and to the side. */
const leafCorners = [
  [-1, 0],
  [0, 1],
  [1, 0],
  [-1, 0],
  [1, 0],
  [0, -1],
] as const;

/** Fills the inside of the balls, so that one can't look through the leaves. */
const core = new IcosahedronGeometry(0.9, 2);

/** A tree crown or a bush: balls that are covered with small leaves. */
export function leaves(
  random: Random,
  { balls, density, size, detail = 1, dark, light, flowers }: Leaves,
): BufferGeometry {
  const shape = pointShape();
  const [shade, lit] = [new Color(dark), new Color(light)];
  const middles = balls.map(([x, y, z]) => new Vector3(x, y, z));
  const lowest = Math.min(...balls.map(([, y, , radius]) => y - radius));
  const highest = Math.max(...balls.map(([, y, , radius]) => y + radius));
  const [out, place, side, along, corner, normal, color] = [
    new Vector3(),
    new Vector3(),
    new Vector3(),
    new Vector3(),
    new Vector3(),
    new Vector3(),
    new Color(),
  ];

  balls.forEach(([, , , radius], number) => {
    const near = balls.flatMap((ball, other) =>
      other !== number && middles[other].distanceTo(middles[number]) < radius + ball[3]
        ? { middle: middles[other], reach: (ball[3] * 0.88) ** 2 }
        : [],
    );
    const count = Math.round(density * detail * 4 * Math.PI * radius * radius);
    for (let leaf = 0; leaf < count; leaf++) {
      const height = random(-0.7, 1);
      const angle = random(0, Math.PI * 2);
      const ring = Math.sqrt(1 - height * height);
      out.set(Math.cos(angle) * ring, height, Math.sin(angle) * ring);
      // Nobody sees the leaves at the back.
      if (out.z < -0.5) continue;
      place
        .copy(out)
        .multiplyScalar(radius * random(0.88, 1.1))
        .add(middles[number]);
      if (near.some(({ middle, reach }) => middle.distanceToSquared(place) < reach)) continue;

      side.set(random(-1, 1), random(-1, 1), random(-1, 1)).cross(out).normalize();
      along.copy(side).cross(out).addScaledVector(out, random(-0.8, 0.8)).normalize();
      const long = (size / Math.sqrt(detail)) * random(0.7, 1.3);
      const up = (place.y - lowest) / (highest - lowest);
      color.copy(shade).lerp(lit, limit(0.15 * (height + 1) + 0.6 * up + random(-0.14, 0.22)));
      if (flowers && random() < flowers.share) {
        color.set(flowers.color).multiplyScalar(random(0.75, 1.15));
      }
      normal.copy(out).setY(out.y * 0.7 + 0.45);
      for (const [alongBy, sideBy] of leafCorners) {
        corner
          .copy(place)
          .addScaledVector(along, alongBy * long)
          .addScaledVector(side, sideBy * long * 0.46);
        shape.add(corner, normal, color);
      }
    }
  });
  const cores = balls.map(([x, y, z, radius]) =>
    paint(core.clone().scale(radius, radius, radius).translate(x, y, z), shade),
  );
  return join([shape.finish(), ...cores]);
}

/** The crown of a coconut palm: feathered leaves that bend down. */
export function palmCrown(random: Random, count = 19, steps = 18): BufferGeometry {
  const shape = pointShape();
  for (let number = 0; number < count; number++) {
    const angle = number * 2.4 + random(-0.25, 0.25);
    // The young leaves in the middle stand up, and the old ones hang.
    const age = number / (count - 1);
    const lift = 1.3 - age * 1.55 + random(-0.1, 0.1);
    const reach = random(2.4, 2.9) * (0.78 + 0.22 * Math.sin(age * Math.PI));
    const direction = new Vector3(Math.cos(angle), 0, Math.sin(angle));
    const across = new Vector3(-direction.z, 0, direction.x);
    const color = new Color("#55852f").lerp(new Color("#a3ba55"), random(0, 0.8) * (1 - age * 0.5));
    const at = (part: number) =>
      direction
        .clone()
        .multiplyScalar(reach * part * (1 - 0.14 * part))
        .setY(reach * 0.62 * (lift * part - 1.3 * part * part));
    for (let step = 0; step < steps; step++) {
      const start = at(step / steps);
      const end = at((step + 1) / steps);
      const way = end.clone().sub(start);
      const normal = across.clone().cross(way).normalize();
      if (normal.y < 0) normal.negate();
      normal.y += 0.5;
      shape.add(start.clone().addScaledVector(across, -0.022), normal, color);
      shape.add(start.clone().addScaledVector(across, 0.022), normal, color);
      shape.add(end, normal, color);
      const part = (step + 0.5) / steps;
      const long = 0.8 * Math.sin(Math.min(part * 1.2 + 0.2, 1) * Math.PI * 0.93) + 0.12;
      for (const which of [-1, 1]) {
        const tip = start
          .clone()
          .addScaledVector(across, which * long * 0.78)
          .add(way.clone().setLength(long * 0.52))
          .setY(start.y - long * random(0.3, 0.55));
        const light = normal.clone().addScaledVector(across, which * 0.4);
        const leafColor = color.clone().multiplyScalar(random(0.8, 1.12));
        for (const point of [start, end, tip]) shape.add(point, light, leafColor);
      }
    }
  }
  // King coconuts, orange like at every roadside stall.
  const nuts = Array.from({ length: 7 }, (_, number) => {
    const angle = number * 0.9;
    const nut = new IcosahedronGeometry(0.13, 1).scale(1, 1.2, 1);
    nut.translate(Math.cos(angle) * 0.24, -0.2 - (number % 3) * 0.1, Math.sin(angle) * 0.24);
    return paint(nut, "#d98a2b");
  });
  return join([shape.finish(), ...nuts]);
}

export interface Palm {
  foot: Point;
  height: number;
  /** How far the top is to the right of the foot. */
  lean: number;
}

export function palmTrunk({ foot: [x, y, z], height, lean }: Palm): BufferGeometry[] {
  const steps = 10;
  const at = (step: number): Point => {
    const part = step / steps;
    return [x + lean * part * part, y + height * part, z];
  };
  return Array.from({ length: steps }, (_, step) =>
    rod(at(step), at(step + 1), 0.17 - step * 0.007, step % 2 ? "#8f7c64" : "#a08e74"),
  );
}

/** Three blades of grass that grow from one place. */
export function grassTuft(): BufferGeometry {
  const shape = pointShape();
  const [root, tip] = [new Color("#6c8f3c"), new Color("#b3c766")];
  const up = new Vector3(0, 1, 0);
  for (const [angle, height, bend] of [
    [0.3, 0.2, 0.06],
    [2.2, 0.26, 0.04],
    [4.4, 0.17, 0.08],
  ]) {
    const [x, z] = [Math.cos(angle), Math.sin(angle)];
    shape.add(new Vector3(-z * 0.018 + x * 0.03, 0, x * 0.018 + z * 0.03), up, root);
    shape.add(new Vector3(z * 0.018 + x * 0.03, 0, -x * 0.018 + z * 0.03), up, root);
    shape.add(new Vector3(x * (0.03 + bend), height, z * (0.03 + bend)), up, tip);
  }
  return shape.finish();
}

/** Leaves look soft when both of their sides get the same light. */
export function leafMaterial(): MeshLambertMaterial {
  const material = new MeshLambertMaterial({ vertexColors: true, side: DoubleSide });
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <normal_fragment_begin>",
      "vec3 normal = normalize(vNormal);\nvec3 nonPerturbedNormal = normal;",
    );
  };
  return material;
}
