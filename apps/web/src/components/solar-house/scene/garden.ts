import {
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshLambertMaterial,
  PlaneGeometry,
  Quaternion,
  RepeatWrapping,
  Shape,
  ShapeGeometry,
  SRGBColorSpace,
  Vector3,
} from "three";
import { breathe } from "./breathe";
import {
  grassTuft,
  leaves,
  leafMaterial,
  palmCrown,
  palmTrunk,
  type Ball,
  type Greens,
  type Leaves,
  type Palm,
} from "./plants";
import { block, join, limit, paint, repeatableRandom, rod, type Random } from "./shapes";

const greens: readonly Greens[] = [
  { dark: "#35562c", light: "#86a650" },
  { dark: "#3b5b2f", light: "#9bb35a" },
  { dark: "#315634", light: "#789f55" },
];

/** The palms stand behind the house, where they never shade the panels. */
const palms: readonly Palm[] = [
  { foot: [-5.7, 0, -3.6], height: 6.5, lean: -1.1 },
  { foot: [-3.9, 0, -6.4], height: 8.1, lean: 0.6 },
  { foot: [4.4, 0, -6.8], height: 7.7, lean: 0.9 },
];

function grassTexture(): CanvasTexture {
  const random = repeatableRandom(11);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const context = canvas.getContext("2d")!;
  context.fillStyle = "#cdd0be";
  context.fillRect(0, 0, 256, 256);
  for (let number = 0; number < 2600; number++) {
    context.strokeStyle = `hsl(${random(60, 90)} ${random(6, 22)}% ${random(60, 98)}% / 0.45)`;
    context.lineWidth = random(1, 2.4);
    const [x, y] = [random(0, 256), random(0, 256)];
    context.beginPath();
    context.moveTo(x, y);
    context.lineTo(x + random(-5, 5), y - random(4, 12));
    context.stroke();
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.repeat.set(170, 170);
  texture.anisotropy = 4;
  return texture;
}

/** The lawn, which turns into rice fields far away. */
function ground(random: Random) {
  const shape = new PlaneGeometry(260, 260, 90, 90).rotateX(-Math.PI / 2);
  const position = shape.getAttribute("position");
  const colors = new Float32Array(position.count * 3);
  const [lawn, field, dry] = [new Color("#8ba95a"), new Color("#b3c26d"), new Color("#a3ad63")];
  const color = new Color();
  for (let point = 0; point < position.count; point++) {
    const away = Math.hypot(position.getX(point), position.getZ(point));
    color
      .copy(lawn)
      .lerp(field, limit((away - 9) / 16))
      .lerp(dry, random(0, 0.5));
    colors.set([color.r, color.g, color.b], point * 3);
  }
  shape.setAttribute("color", new BufferAttribute(colors, 3));
  return new Mesh(shape, new MeshLambertMaterial({ map: grassTexture(), vertexColors: true }));
}

/** The edge of the red earth from the steps to the gate. */
function pathEdge() {
  const edge = new Shape();
  edge.moveTo(-1.75, -3.6);
  edge.bezierCurveTo(-2.1, -5.4, -4.2, -6.6, -5.6, -10.5);
  edge.bezierCurveTo(-6.6, -13.3, -8.4, -15.5, -12.5, -17.5);
  edge.lineTo(-11.6, -19.4);
  edge.bezierCurveTo(-7.2, -17.4, -4.7, -14.2, -3.6, -11);
  edge.bezierCurveTo(-2.6, -7.6, -0.5, -6.4, -0.2, -3.6);
  return edge;
}

/** The path, between white stones. */
function path(random: Random, edge: Shape) {
  const earth = new ShapeGeometry(edge, 14).rotateX(-Math.PI / 2).translate(0, 0.015, 0);
  const corners = edge.getSpacedPoints(170);
  const stones = corners.slice(1).flatMap(({ x, y }, number) => {
    const before = corners[number];
    const atAnEnd = y > -3.9 || x < -11.4;
    if (atAnEnd) return [];
    return block([-0.1, 0.1], [0, random(0.08, 0.14)], [-0.06, 0.06], "#ece6da")
      .rotateY(Math.atan2(y - before.y, x - before.x) + random(-0.12, 0.12))
      .translate(x, 0, -y);
  });
  return join([paint(earth, "#c4946d"), ...stones]);
}

/** A place far away from the house, at an angle to the left (below 0) or to the right. */
const farPlace = (angle: number, away: number) =>
  [Math.sin(angle) * away, -Math.cos(angle) * away] as const;

/** Hills in the haze, all around the back of the garden. */
function hills(random: Random, away: number, height: number, color: string) {
  const strip = new PlaneGeometry(3.8, 1, 90, 1).translate(0, 0.5, 0);
  const position = strip.getAttribute("position");
  const starts = [random(0, 6), random(0, 6), random(0, 6)];
  for (let point = 0; point < position.count; point++) {
    const angle = position.getX(point);
    const wave =
      0.55 +
      0.3 * Math.sin(angle * 2.6 + starts[0]) +
      0.2 * Math.sin(angle * 6.1 + starts[1]) +
      0.06 * Math.sin(angle * 17 + starts[2]);
    const [x, z] = farPlace(angle, away);
    position.setXYZ(point, x, position.getY(point) * height * Math.max(wave, 0.1), z);
  }
  strip.computeVertexNormals();
  return paint(strip, color);
}

function tree(random: Random, x: number, z: number, size: number, green: Greens) {
  const balls: Ball[] = [
    [x, size * 1.25, z, size * 0.62],
    [x - size * 0.62, size * 0.98, z + 0.3, size * 0.45],
    [x + size * 0.6, size * 1.02, z + 0.2, size * 0.48],
    [x + size * 0.2, size * 1.62, z - 0.2, size * 0.42],
    [x - size * 0.32, size * 0.66, z + 0.4, size * 0.4],
    [x + size * 0.34, size * 0.62, z + 0.4, size * 0.42],
  ];
  return [
    leaves(random, { balls, density: 24, size: 0.17, ...green }),
    rod([x, 0, z], [x, size, z], size * 0.09, "#6b5743"),
  ];
}

function bush(random: Random, x: number, z: number, size: number, flowers?: Leaves["flowers"]) {
  const balls: Ball[] = [
    [x, size * 0.5, z, size * 0.6],
    [x + size * 0.6, size * 0.36, z + 0.1, size * 0.43],
    [x - size * 0.55, size * 0.34, z, size * 0.4],
  ];
  return leaves(random, { balls, density: 220, size: 0.07, ...greens[1], flowers });
}

/** Many copies of one shape, each in its own place. */
function copies(shape: BufferGeometry, places: readonly Matrix4[]) {
  const mesh = new InstancedMesh(shape, leafMaterial(), places.length);
  places.forEach((place, number) => mesh.setMatrixAt(number, place));
  return mesh;
}

function placeAt(x: number, z: number, turn: number, size: number): Matrix4 {
  return new Matrix4().compose(
    new Vector3(x, 0, z),
    new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), turn),
    new Vector3(size, size, size),
  );
}

/** Everything around the house. It has many leaves, so it is made in small steps. */
export async function createGarden() {
  const random = repeatableRandom(21);
  const pink = { color: "#c44a8c", share: 0.5 };

  const plants: BufferGeometry[] = palms.flatMap(palmTrunk);
  for (const plant of [
    () => tree(random, -7.8, -7.5, 3.0, greens[0]),
    () => tree(random, -1.2, -9.5, 3.5, greens[1]),
    () => tree(random, 2.9, -8.6, 2.7, greens[2]),
    () => tree(random, 8.4, -9.5, 3.3, greens[1]),
    () => [bush(random, -6.3, 1.2, 0.95), bush(random, -7.3, 0.1, 1.15)],
    () => [bush(random, -4.3, 4.0, 0.6, pink), bush(random, 4.0, 4.3, 0.55)],
    () => [bush(random, 5.6, 0.7, 0.75, pink), bush(random, 6.9, -0.4, 0.9)],
  ]) {
    plants.push(...plant());
    await breathe();
  }
  const near = new Mesh(join(plants), leafMaterial());
  near.castShadow = near.receiveShadow = true;
  await breathe();

  const farTrees: Ball[] = Array.from({ length: 48 }, (_, number) => {
    const radius = random(1.7, 3.1);
    const [x, z] = farPlace((number / 47 - 0.5) * 3.3 + random(-0.03, 0.03), random(40, 50));
    return [x, radius * 0.62, z, radius];
  });
  const far = new Mesh(
    join([
      leaves(random, { balls: farTrees, density: 1.7, size: 0.62, ...greens[0] }),
      hills(random, 85, 9, "#6d9079"),
      hills(random, 125, 17, "#7c9da0"),
    ]),
    leafMaterial(),
  );
  await breathe();

  const farPalms = copies(
    join([palmCrown(random, 13, 9).translate(0, 7, 0), rod([0, 0, 0], [0, 7, 0], 0.17, "#8f7c64")]),
    Array.from({ length: 16 }, (_, number) => {
      const [x, z] = farPlace((number / 15 - 0.5) * 3 + random(-0.09, 0.09), random(31, 45));
      return placeAt(x, z, random(0, 6), random(0.85, 1.3));
    }),
  );
  const edge = pathEdge();
  const tufts = copies(grassTuft(), grassPlaces(random, edge));
  tufts.receiveShadow = true;
  await breathe();

  const crowns = palms.map(({ foot: [x, y, z], height, lean }) => {
    const crown = new Mesh(palmCrown(random), leafMaterial());
    crown.position.set(x + lean, y + height, z);
    crown.castShadow = true;
    return crown;
  });
  await breathe();

  const lawn = ground(random);
  const way = new Mesh(path(random, edge), new MeshLambertMaterial({ vertexColors: true }));
  lawn.receiveShadow = way.receiveShadow = true;

  const group = new Group();
  group.add(lawn, way, near, tufts, far, farPalms, ...crowns);
  return {
    group,
    /** Lets the palms move in a light wind. */
    blow(seconds: number) {
      crowns.forEach((crown, number) => {
        crown.rotation.z = Math.sin(seconds * 0.9 + number * 1.7) * 0.025;
        crown.rotation.x = Math.sin(seconds * 0.7 + number * 2.3) * 0.02;
      });
    },
  };
}

/** Grass grows everywhere near the house, but not on the path. */
function grassPlaces(random: Random, edge: Shape): Matrix4[] {
  const corners = edge.getPoints(12);
  const isOnPath = (x: number, z: number) =>
    corners.reduce((inside, { x: endX, y: endY }, number) => {
      const start = corners.at(number - 1)!;
      const crosses = start.y > -z !== endY > -z;
      const at = ((endX - start.x) * (-z - start.y)) / (endY - start.y) + start.x;
      return crosses && x < at ? !inside : inside;
    }, false);

  const places: Matrix4[] = [];
  for (let number = 0; number < 1700; number++) {
    const [angle, away] = [random(0, Math.PI * 2), 3.5 + 9 * Math.sqrt(random())];
    const [x, z] = [Math.cos(angle) * away * 1.25, Math.sin(angle) * away + 1.5];
    if (!isOnPath(x, z)) places.push(placeAt(x, z, random(0, 6), random(0.5, 1.15)));
  }
  return places;
}
