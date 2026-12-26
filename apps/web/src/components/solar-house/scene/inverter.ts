import {
  CanvasTexture,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  SRGBColorSpace,
  TextureLoader,
} from "three";
import type { SolarMoment } from "@dt-energy/shared";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { roomFront } from "./house";
import { block, join, paint, rod } from "./shapes";

/** Both are much larger than real ones, so that one can read the name and the numbers. */
export const inverter = {
  x: 1.6,
  z: roomFront + 0.15,
  width: 1.12,
  depth: 0.28,
  bottom: 0.78,
  top: 2.2,
};
export const battery = {
  x: 3.08,
  z: roomFront + 0.29,
  width: 1.1,
  depth: 0.44,
  bottom: 0.1,
  top: 1.74,
};
type Box = typeof inverter;

const front = ({ z, depth }: Box) => z + depth / 2;

/** A flat rectangle on the front of a box. Its middle is this far below the top of the box. */
function sticker(box: Box, width: number, height: number, below: number) {
  const middle = [box.x, box.top - below, front(box) + 0.004] as const;
  return new PlaneGeometry(width, height).translate(...middle);
}

function roundedBox({ x, z, width, depth, bottom, top }: Box, radius: number, color: string) {
  const box = new RoundedBoxGeometry(width, top - bottom, depth, 4, radius);
  return paint(box.translate(x, (top + bottom) / 2, z), color);
}

/** White, with a cover over the connections at the bottom, and the cables below. */
function inverterBody() {
  const { x, z, width, depth, bottom } = inverter;
  const [left, right] = [x - width / 2, x + width / 2];
  const seam = bottom + 0.48;
  const screw = (side: number, y: number) =>
    rod([side, y, front(inverter)], [side, y, front(inverter) + 0.022], 0.026, "#6b747c");
  const plug = (from: number, radius: number, length: number) =>
    rod([x + from, bottom - length, z], [x + from, bottom + 0.02, z], radius, "#23282d");
  return [
    roundedBox(inverter, 0.06, "#f7f9f9"),
    roundedBox({ ...inverter, top: seam, depth: depth + 0.024 }, 0.05, "#e9edef"),
    block(
      [left + 0.05, right - 0.05],
      [seam, seam + 0.02],
      [z, front(inverter) + 0.004],
      "#8d969d",
    ),
    ...[left + 0.08, right - 0.08].flatMap((side) => [
      screw(side, seam - 0.08),
      screw(side, bottom + 0.08),
    ]),
    // The switch on its side.
    rod([left - 0.06, seam - 0.17, z], [left, seam - 0.17, z], 0.065, "#23282d"),
    plug(-0.44, 0.04, 0.06),
    plug(-0.3, 0.046, 0.08),
    plug(-0.1, 0.062, 0.07),
    plug(0.1, 0.04, 0.06),
    plug(0.28, 0.046, 0.08),
    plug(0.44, 0.034, 0.14),
  ];
}

/** A tall white box on a slab of concrete. */
function batteryBody() {
  const { x, z, width, depth, bottom, top } = battery;
  const [left, right] = [x - width / 2, x + width / 2];
  const handle = (from: number, to: number) =>
    block([from, to], [top - 0.7, top - 0.56], [z - 0.07, z + 0.07], "#cfd4d8");
  return [
    roundedBox(battery, 0.05, "#eef1f3"),
    handle(left - 0.03, left),
    handle(right, right + 0.03),
    block(
      [left - 0.1, right + 0.1],
      [0, bottom],
      [z - depth / 2 - 0.08, z + depth / 2 + 0.1],
      "#b9b4a8",
    ),
  ];
}

/** A small display. It's only drawn again when it shows something new. */
function display<Shown extends unknown[]>(
  width: number,
  height: number,
  draw: (context: CanvasRenderingContext2D, ...shown: Shown) => void,
) {
  const canvas = document.createElement("canvas");
  [canvas.width, canvas.height] = [width, height];
  const context = canvas.getContext("2d")!;
  context.textAlign = "center";
  context.textBaseline = "middle";
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  let last = "";
  return {
    material: new MeshBasicMaterial({ map: texture, toneMapped: false }),
    show(...shown: Shown) {
      if (shown.join() === last) return;
      last = shown.join();
      draw(context, ...shown);
      texture.needsUpdate = true;
    },
  };
}

const font = (size: number) => `650 ${size}px "Inter Variable", system-ui, sans-serif`;

/** Shows the power of this moment. */
function drawPower(context: CanvasRenderingContext2D, kilowatts: number) {
  context.fillStyle = "#f3f8fb";
  context.fillRect(0, 0, 512, 232);
  context.fillStyle = "#1c6fb8";
  context.fillRect(0, 0, 512, 34);
  context.fillStyle = "#10222e";
  context.font = font(136);
  context.fillText(`${kilowatts.toFixed(1)} kW`, 256, 140);
}

/** A bar that shows how full the battery is. */
function drawCharge(context: CanvasRenderingContext2D, percent: number, isCharging: boolean) {
  context.fillStyle = "#a9b1b8";
  context.fillRect(0, 0, 512, 128);
  context.fillStyle = "#3ecb4b";
  context.fillRect(0, 0, (512 * percent) / 100, 128);
  context.fillStyle = "#0d2414";
  context.font = font(92);
  const text = `${percent}%`;
  const middle = isCharging ? 286 : 256;
  context.fillText(text, middle, 70);
  if (!isCharging) return;
  // A flash of lightning before the number.
  const left = middle - context.measureText(text).width / 2 - 72;
  context.beginPath();
  context.moveTo(left + 38, 20);
  context.lineTo(left, 72);
  context.lineTo(left + 26, 72);
  context.lineTo(left + 14, 110);
  context.lineTo(left + 54, 54);
  context.lineTo(left + 28, 54);
  context.fill();
}

/** The inverter on the wall of the front room, and the battery beside it. */
export function createInverter() {
  const group = new Group();
  const body = new Mesh(
    join([...inverterBody(), ...batteryBody()]),
    new MeshStandardMaterial({ vertexColors: true, roughness: 0.4, emissive: "#fff1dc" }),
  );
  body.castShadow = body.receiveShadow = true;

  const logo = new TextureLoader().load("/images/logo.webp");
  logo.colorSpace = SRGBColorSpace;
  logo.anisotropy = 8;
  const names = new Mesh(
    mergeGeometries([sticker(inverter, 1, 0.343, 0.27), sticker(battery, 0.97, 0.333, 0.25)]),
    new MeshLambertMaterial({ map: logo, emissiveMap: logo, emissive: "#fff", transparent: true }),
  );

  const power = display(512, 232, drawPower);
  const powerScreen = new Mesh(sticker(inverter, 0.82, 0.372, 0.67), power.material);
  const charge = display(512, 128, drawCharge);
  const chargeBand = new Mesh(sticker(battery, battery.width - 0.09, 0.26, 0.59), charge.material);
  group.add(body, names, powerScreen, chargeBand);

  return {
    group,
    /** The lamps are on from 0 (day) to 1 (night). */
    update(moment: SolarMoment, lamps: number) {
      power.show(Math.round(Math.max(moment.power, moment.home) * 10) / 10);
      charge.show(Math.round(moment.charge * 100), moment.charging > 0.05);
      // The names stay readable in the dark.
      body.material.emissiveIntensity = names.material.emissiveIntensity = lamps * 0.3;
    },
  };
}
