import {
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  ExtrudeGeometry,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  Shape,
  SphereGeometry,
} from "three";
import { glassMaterial } from "./glass";
import { block, join, paint, repeatableRandom, rod, type Point } from "./shapes";

/**
 * A one-storey house with a veranda, like the one of our China Bay project. Sizes are in metres. The
 * front looks along z, and x runs from the veranda to the front room.
 */
const colors = {
  wall: "#f3ecdf",
  base: "#70392f",
  timber: "#6b3d22",
  timberDark: "#4a2817",
  post: "#a5692f",
  floor: "#93483a",
  board: "#5b2421",
  ceiling: "#c9b79c",
};

const halfWidth = 3.8;
const roofEdge = halfWidth + 0.45;
const floorHeight = 0.35;
const wallTop = 3.3;
const back = -2.2;
const front = 2.2;
/** Where the front room begins. The veranda is on its other side. */
export const roomStart = 0.9;
export const roomFront = 3.9;

/** The lamp beside the front door. */
export const lampPlace: Point = [-1.8, 1.72, front + 0.14];

const degrees = Math.PI / 180;

export interface Roof {
  /** Turns roof places (along the ridge, above the tiles, down the slope) into house places. */
  matrix: Matrix4;
  length: number;
  pitch: number;
}

function roof(ridgeHeight: number, ridgeZ: number, pitch: number, depth: number): Roof {
  return {
    matrix: new Matrix4().makeRotationX(pitch).setPosition(0, ridgeHeight, ridgeZ),
    length: depth / Math.cos(pitch),
    pitch,
  };
}

export const mainRoof = roof(4.42, 0, 25 * degrees, front + 0.5);
export const verandaRoof = roof(3.08, front, 12 * degrees, roomFront - front + 0.5);

/** The outline of the walls seen from the side, pulled along x. */
function walls(outline: readonly (readonly [z: number, y: number])[], from: number, to: number) {
  const shape = new Shape();
  outline.forEach(([z, y], index) => (index ? shape.lineTo(-z, y) : shape.moveTo(-z, y)));
  const solid = new ExtrudeGeometry(shape, { depth: to - from, bevelEnabled: false });
  return paint(solid.rotateY(Math.PI / 2).translate(from, 0, 0), colors.wall);
}

/** A window or door frame that looks along z, with its lower middle at 0. */
function frame(width: number, height: number, uprights: number, bars: readonly number[]) {
  const half = width / 2;
  const post = (x: number, thick: number) =>
    block([x - thick / 2, x + thick / 2], [0, height], [0, 0.09], colors.timber);
  const beam = (y: number, thick: number, depth = 0.09) =>
    block([-half, half], [y - thick / 2, y + thick / 2], [0, depth], colors.timber);
  return [
    post(-half, 0.1),
    post(half, 0.1),
    beam(height, 0.12, 0.12),
    beam(0, 0.12, 0.16),
    ...Array.from({ length: uprights }, (_, index) =>
      post(-half + ((index + 1) * width) / (uprights + 1), 0.055),
    ),
    ...bars.map((bar) => beam(bar * height, 0.04, 0.07)),
  ];
}

function pane(width: number, height: number) {
  return new PlaneGeometry(width, height).translate(0, height / 2, 0.02);
}

/** Turned and carved, like the timber posts of an old veranda. */
function verandaPost(x: number, z: number, top: number) {
  const ring = (y: number, radius: number, height: number) =>
    rod([x, y, z], [x, y + height, z], radius, colors.post);
  return [
    block(
      [x - 0.15, x + 0.15],
      [floorHeight, floorHeight + 0.42],
      [z - 0.15, z + 0.15],
      colors.post,
    ),
    ring(floorHeight + 0.42, 0.13, 0.07),
    rod([x, floorHeight + 0.49, z], [x, top - 0.4, z], 0.085, colors.post, 0.075),
    ring(floorHeight + 0.95, 0.115, 0.07),
    ring(top - 0.72, 0.105, 0.05),
    ring(top - 0.42, 0.13, 0.08),
    block([x - 0.14, x + 0.14], [top - 0.34, top], [z - 0.14, z + 0.14], colors.post),
  ];
}

function roofBoards({ matrix, length }: Roof) {
  const edge = (x: number) => block([x - 0.05, x + 0.05], [-0.17, 0.05], [0, length], colors.board);
  return [
    block([-roofEdge, roofEdge], [-0.1, 0], [0, length], colors.ceiling),
    block([-roofEdge, roofEdge], [-0.2, 0.03], [length - 0.05, length + 0.02], colors.board),
    edge(-roofEdge),
    edge(roofEdge),
  ].map((shape) => shape.applyMatrix4(matrix));
}

const tileWidth = 0.215;
const tileLength = 0.3;

/** One half-round clay tile, with its dark open end at the bottom. */
function tile(): BufferGeometry {
  const steps = 6;
  const positions: number[] = [];
  const normals: number[] = [];
  const shades: number[] = [];
  const index: number[] = [];
  const arch = (z: number, rise: number, lift: number, normal: "round" | "end", shade: number) => {
    for (let step = 0; step <= steps; step++) {
      const angle = (step / steps) * Math.PI;
      const x = -Math.cos(angle);
      positions.push((x * tileWidth) / 2, Math.sin(angle) * rise + lift, z);
      if (normal === "round") normals.push(x * 0.8, Math.sin(angle) * 0.9 + 0.25, 0.12);
      else normals.push(0, 0.2, 1);
      shades.push(shade, shade, shade);
    }
  };
  arch(0, 0.062, 0, "round", 0.92);
  arch(tileLength * 1.06, 0.07, 0.03, "round", 1);
  arch(tileLength * 1.06, 0.07, 0.03, "end", 0.34);
  arch(tileLength * 1.06, 0.0, -0.01, "end", 0.22);
  for (const row of [0, 2]) {
    for (let step = 0; step < steps; step++) {
      const first = row * (steps + 1) + step;
      const below = first + steps + 1;
      index.push(first, below, first + 1, first + 1, below, below + 1);
    }
  }
  const shape = new BufferGeometry();
  shape.setAttribute("position", new BufferAttribute(new Float32Array(positions), 3));
  shape.setAttribute("normal", new BufferAttribute(new Float32Array(normals), 3));
  shape.setAttribute("color", new BufferAttribute(new Float32Array(shades), 3));
  shape.setIndex(index);
  shape.normalizeNormals();
  return shape;
}

function tiles(): InstancedMesh {
  const random = repeatableRandom(7);
  const matrices: Matrix4[] = [];
  const columns = Math.floor((roofEdge * 2) / tileWidth);
  for (const { matrix, length } of [mainRoof, verandaRoof]) {
    const rows = Math.ceil(length / tileLength);
    for (let row = 0; row < rows; row++) {
      for (let column = 0; column < columns; column++) {
        const x = (column - (columns - 1) / 2) * tileWidth;
        const z = length - (row + 1) * tileLength + 0.03;
        matrices.push(matrix.clone().multiply(new Matrix4().makeTranslation(x, 0.0, z)));
      }
    }
  }
  const ridgeTiles = 22;
  for (let number = 0; number < ridgeTiles; number++) {
    const x = -roofEdge + ((number + 0.02) * roofEdge * 2) / ridgeTiles;
    matrices.push(
      new Matrix4()
        .makeTranslation(x, 4.42, 0)
        .multiply(new Matrix4().makeRotationY(Math.PI / 2))
        .multiply(new Matrix4().makeScale(1.7, 1.8, 1.3)),
    );
  }

  const material = new MeshStandardMaterial({ vertexColors: true, roughness: 0.82 });
  const mesh = new InstancedMesh(tile(), material, matrices.length);
  const color = new Color();
  matrices.forEach((matrix, number) => {
    mesh.setMatrixAt(number, matrix);
    color.setHSL(random(0.022, 0.042), random(0.5, 0.62), random(0.35, 0.44));
    mesh.setColorAt(number, color);
  });
  mesh.receiveShadow = true;
  return mesh;
}

/** The soft dark ground under the house. */
function shadeBelow(): Mesh {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const context = canvas.getContext("2d")!;
  // Only the blurred shadow falls on the canvas, because the shape itself is beside it.
  context.shadowColor = "rgb(0 0 0 / 0.75)";
  context.shadowBlur = 26;
  context.shadowOffsetX = 200;
  context.fillRect(30 - 200, 30, 68, 68);
  const shade = new Mesh(
    new PlaneGeometry(15.8, 13.6).rotateX(-Math.PI / 2).translate(0, 0.012, 0.9),
    new MeshBasicMaterial({
      map: new CanvasTexture(canvas),
      color: "#1c2410",
      transparent: true,
      depthWrite: false,
      opacity: 0.8,
    }),
  );
  shade.renderOrder = 1;
  return shade;
}

export interface House {
  group: Group;
  /** Lights the windows and the lamp, from 0 (day) to 1 (evening). */
  setLamps(level: number): void;
}

export function createHouse(): House {
  const group = new Group();
  const underVeranda = 2.6;

  const solid: BufferGeometry[] = [
    walls(
      [
        [back, 0],
        [front, 0],
        [front, wallTop],
        [0, wallTop + front * Math.tan(mainRoof.pitch)],
        [back, wallTop],
      ],
      -halfWidth,
      halfWidth,
    ),
    walls(
      [
        [front, 0],
        [roomFront, 0],
        [roomFront, underVeranda],
        [front, underVeranda + (roomFront - front) * Math.tan(verandaRoof.pitch)],
      ],
      roomStart,
      halfWidth,
    ),
    // The dark band at the foot of the walls.
    block([roomStart - 0.03, halfWidth + 0.03], [0, 0.4], [front, roomFront + 0.03], colors.base),
    block([-halfWidth - 0.03, halfWidth + 0.03], [0, 0.4], [back - 0.03, front], colors.base),
    // The polished floor of the veranda, and its steps.
    block(
      [-halfWidth - 0.05, roomStart],
      [0, floorHeight],
      [front, roomFront + 0.15],
      colors.floor,
    ),
    block([-1.95, -0.05], [0, 0.23], [roomFront, roomFront + 0.45], colors.floor),
    block([-2.05, 0.05], [0, 0.12], [roomFront, roomFront + 0.75], colors.floor),
    // The beam that carries the veranda roof, and its posts.
    block(
      [-halfWidth - 0.1, roomStart],
      [underVeranda - 0.2, underVeranda - 0.02],
      [roomFront - 0.2, roomFront],
      colors.timber,
    ),
    ...[-3.68, -2.12, -0.2].flatMap((x) => verandaPost(x, roomFront - 0.1, underVeranda - 0.2)),
    ...roofBoards(mainRoof),
    ...roofBoards(verandaRoof),
    ...roofBoards(mainRoof).map((shape) => shape.rotateY(Math.PI)),
  ];

  const glass: BufferGeometry[] = [];
  const openings: { width: number; height: number; place: Matrix4 }[] = [
    // On the veranda.
    { width: 1.35, height: 1.3, place: new Matrix4().makeTranslation(-2.75, 1.05, front) },
    // On the side of the house.
    {
      width: 1.2,
      height: 1.25,
      place: new Matrix4().makeRotationY(Math.PI / 2).setPosition(halfWidth, 1.2, 0.2),
    },
  ];
  for (const { width, height, place } of openings) {
    solid.push(
      ...frame(width, height, width > 1 ? 2 : 1, [0.25, 0.5, 0.74]).map((shape) =>
        shape.applyMatrix4(place),
      ),
    );
    glass.push(pane(width, height).applyMatrix4(place));
  }

  const door = new Matrix4().makeTranslation(-1.05, floorHeight, front);
  solid.push(
    ...[
      ...frame(1.2, 2.2, 1, [0.84]),
      block([-0.6, 0.6], [0, 1.84], [0, 0.05], colors.timberDark),
      ...[-0.3, 0.3].flatMap((x) =>
        [0.18, 0.72, 1.26].map((y) =>
          block([x - 0.2, x + 0.2], [y, y + 0.44], [0, 0.075], colors.timber),
        ),
      ),
    ].map((shape) => shape.applyMatrix4(door)),
  );
  glass.push(pane(1.2, 0.34).translate(0, 1.85, 0).applyMatrix4(door));

  const matte = new MeshStandardMaterial({ vertexColors: true, roughness: 0.88 });
  const body = new Mesh(join(solid), matte);
  body.castShadow = true;
  body.receiveShadow = true;

  const panes = new Mesh(
    join(glass),
    glassMaterial({ color: "#26343d", emissive: "#ffb257" }, 0.6),
  );
  panes.receiveShadow = true;

  const [lampX, lampY, lampZ] = lampPlace;
  const lamp = new Mesh(
    new SphereGeometry(0.11, 16, 12).translate(lampX, lampY, lampZ),
    new MeshStandardMaterial({ color: "#fff3dc", emissive: "#ffc46b" }),
  );

  group.add(shadeBelow(), body, panes, lamp, tiles());
  // Turned a little, so that one can also see the side with the meter.
  group.rotation.y = -0.49;
  group.position.x = 0.45;

  return {
    group,
    setLamps(level) {
      panes.material.emissiveIntensity = level * 1.5;
      lamp.material.emissiveIntensity = 0.7 + level * 2;
    },
  };
}
