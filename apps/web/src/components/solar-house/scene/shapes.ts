import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  Color,
  CurvePath,
  CylinderGeometry,
  LineCurve3,
  Quaternion,
  QuadraticBezierCurve3,
  Vector3,
} from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

/** Where a block starts and ends on one axis, in metres. */
type Span = readonly [from: number, to: number];
export type Point = readonly [x: number, y: number, z: number];

export const limit = (value: number, from = 0, to = 1) => Math.min(Math.max(value, from), to);

const length = ([from, to]: Span) => to - from;
const middle = ([from, to]: Span) => (from + to) / 2;

/** Gives a shape one colour, so that shapes of different colours can be drawn in one go. */
export function paint(shape: BufferGeometry, color: string | Color): BufferGeometry {
  const { r, g, b } = new Color(color);
  const colors = new Float32Array(shape.getAttribute("position").count * 3);
  for (let index = 0; index < colors.length; index += 3) colors.set([r, g, b], index);
  return shape.setAttribute("color", new BufferAttribute(colors, 3));
}

export function block(x: Span, y: Span, z: Span, color: string): BufferGeometry {
  const box = new BoxGeometry(length(x), length(y), length(z));
  return paint(box.translate(middle(x), middle(y), middle(z)), color);
}

/** A round bar between two points. */
export function rod(from: Point, to: Point, radius: number, color: string, endRadius = radius) {
  const start = new Vector3(...from);
  const line = new Vector3(...to).sub(start);
  const bar = new CylinderGeometry(endRadius, radius, line.length(), 10);
  bar.translate(0, line.length() / 2, 0);
  bar.applyQuaternion(
    new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), line.clone().normalize()),
  );
  return paint(bar.translate(...from), color);
}

/** Joins shapes into one, so that the graphics chip has less to do. */
export function join(shapes: readonly BufferGeometry[]): BufferGeometry {
  return mergeGeometries(
    shapes.map((shape) => {
      const plain = shape.index ? shape.toNonIndexed() : shape;
      plain.deleteAttribute("uv");
      return plain;
    }),
  );
}

/** A line through the points, with rounded corners. */
export function roundedPath(points: readonly Point[], radius: number): CurvePath<Vector3> {
  const path = new CurvePath<Vector3>();
  const corners = points.map((point) => new Vector3(...point));
  let start = corners[0];
  for (let index = 1; index < corners.length - 1; index++) {
    const corner = corners[index];
    const towards = (other: Vector3) => {
      const way = other.clone().sub(corner);
      return corner.clone().add(way.setLength(Math.min(radius, way.length() / 2)));
    };
    const before = towards(corners[index - 1]);
    const after = towards(corners[index + 1]);
    path.add(new LineCurve3(start, before));
    path.add(new QuadraticBezierCurve3(before, corner, after));
    start = after;
  }
  path.add(new LineCurve3(start, corners[corners.length - 1]));
  return path;
}

export type Random = (from?: number, to?: number) => number;

/** Random numbers that are the same on every visit, so the garden always looks like its picture. */
export function repeatableRandom(seed: number): Random {
  let state = seed;
  return (from = 0, to = 1) => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return from + (((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296) * (to - from);
  };
}
