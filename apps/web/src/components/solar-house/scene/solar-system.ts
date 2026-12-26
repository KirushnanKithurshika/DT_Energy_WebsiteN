import {
  BufferGeometry,
  CanvasTexture,
  Group,
  Mesh,
  MeshLambertMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  SRGBColorSpace,
  Vector3,
} from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import type { SolarMoment } from "@dt-energy/shared";
import type { Daylight } from "./day";
import { glassMaterial } from "./glass";
import { lampPlace, mainRoof, roomFront } from "./house";
import { battery, createInverter, inverter } from "./inverter";
import { powerLine } from "./power-line";
import { block, join, limit, rod, type Point } from "./shapes";

/** Eight panels of 625 watts make 5 kW. */
const panel = { width: 1.9, height: 1.1, gap: 0.03 };
const columns = 4;
const rows = 2;
/** From the ridge down to the first row. */
const firstRow = 0.34;

/** Dark cells with thin silver lines. */
function cellTexture(): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 592;
  const context = canvas.getContext("2d")!;
  context.fillStyle = "#a9b7c7";
  context.fillRect(0, 0, 1024, 592);
  const [across, down] = [10, 6];
  const [width, height] = [1024 / across, 592 / down];
  for (let column = 0; column < across; column++) {
    for (let row = 0; row < down; row++) {
      const [x, y] = [column * width, row * height];
      const shine = context.createLinearGradient(x, y, x + width, y + height);
      shine.addColorStop(0, "#17315f");
      shine.addColorStop(1, "#0b1a3b");
      context.fillStyle = shine;
      context.beginPath();
      context.roundRect(x + 2.5, y + 2.5, width - 5, height - 5, 13);
      context.fill();
      context.fillStyle = "rgb(160 185 220 / 0.32)";
      for (const part of [0.25, 0.5, 0.75]) {
        context.fillRect(x + 3, y + height * part, width - 6, 1.4);
      }
    }
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

function panels() {
  const cells: BufferGeometry[] = [];
  const frames: BufferGeometry[] = [];
  const [halfWidth, halfHeight] = [panel.width / 2, panel.height / 2];
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      const x = (column - (columns - 1) / 2) * (panel.width + panel.gap);
      const z = firstRow + halfHeight + row * (panel.height + panel.gap);
      frames.push(
        block(
          [x - halfWidth, x + halfWidth],
          [0.19, 0.235],
          [z - halfHeight, z + halfHeight],
          "#c9d0d6",
        ),
      );
      cells.push(
        new PlaneGeometry(panel.width - 0.07, panel.height - 0.07)
          .rotateX(-Math.PI / 2)
          .translate(x, 0.237, z),
      );
    }
  }
  // The rails that hold them.
  const across = (columns * (panel.width + panel.gap)) / 2 + 0.1;
  for (const z of [0.6, 1.2, 1.75, 2.35]) {
    frames.push(block([-across, across], [0.12, 0.185], [z - 0.03, z + 0.03], "#b8c0c6"));
  }
  return { cells: mergeGeometries(cells), frames: join(frames) };
}

const belowPanels = firstRow + rows * (panel.height + panel.gap) + 0.1;
const onRoof = (x: number, z: number): Point =>
  new Vector3(x, 0.26, z).applyMatrix4(mainRoof.matrix).toArray();

const fromPanels: readonly Point[] = [
  onRoof(-3.6, belowPanels),
  onRoof(inverter.x, belowPanels),
  onRoof(inverter.x, mainRoof.length + 0.1),
  [inverter.x, 3.02, 3.0],
  [inverter.x, 2.76, 4.62],
  [inverter.x, 2.42, 4.6],
  [inverter.x, inverter.top - 0.05, inverter.z],
];

/** Along the edge of the veranda to the lamp beside the door. */
const toHome: readonly Point[] = [
  [inverter.x - 0.3, inverter.bottom + 0.02, inverter.z],
  [inverter.x - 0.3, 0.47, inverter.z + 0.05],
  [lampPlace[0], 0.47, roomFront + 0.23],
  [lampPlace[0], 0.47, 2.36],
  [lampPlace[0], lampPlace[1] - 0.16, 2.36],
];

/** Into the top of the battery, where one can see it well. At night it runs the other way. */
const toBattery: readonly Point[] = [
  [inverter.x + inverter.width / 2 - 0.03, 2.02, inverter.z],
  [battery.x, 2.02, inverter.z + 0.04],
  [battery.x, battery.top - 0.02, battery.z],
];

/** The pipe that the wires from the street come down. */
const pipe = { x: 4.4, z: 3.1, top: 3.9 };
const pole = { x: 4.3, z: -4.9, top: 7.3 };
const nextPole = { x: 15.5, z: -8.5, top: 7.3 };

/** A wire that hangs a little between two places. */
function hanging(from: Point, to: Point, sag: number, steps = 8): Point[] {
  return Array.from({ length: steps + 1 }, (_, step) => {
    const part = step / steps;
    const [x, y, z] = from.map((start, axis) => start + (to[axis] - start) * part);
    return [x, y - Math.sin(part * Math.PI) * sag, z];
  });
}

const streetWire = hanging([pole.x, pole.top, pole.z], [nextPole.x, nextPole.top, nextPole.z], 0.5);
/** Around the battery, and through the meter. */
const toGrid: readonly Point[] = [
  [inverter.x + 0.28, inverter.bottom, inverter.z],
  [inverter.x + 0.28, 0.2, inverter.z + 0.05],
  [2.2, 0.18, 4.74],
  [3.9, 0.18, 4.74],
  [pipe.x, 0.3, pipe.z],
  [pipe.x, pipe.top, pipe.z],
  ...hanging([pipe.x, pipe.top + 0.12, pipe.z - 0.2], [pole.x, pole.top, pole.z], 0.45),
  ...streetWire.slice(1),
];

/** The pipe with the meter, the poles in the street and their wires. */
function gridConnection() {
  const poles = [pole, nextPole].flatMap(({ x, z, top }) => [
    rod([x, 0, z], [x, top + 0.2, z], 0.15, "#b3afa5", 0.1),
    block([x - 0.7, x + 0.7], [top - 0.22, top - 0.1], [z - 0.05, z + 0.05], "#7d7a72"),
    ...[-0.6, 0, 0.6].map((side) =>
      rod([x + side, top - 0.12, z], [x + side, top + 0.02, z], 0.045, "#7a4a35"),
    ),
  ]);
  const wires = [-0.6, 0.6].flatMap((side) =>
    streetWire.slice(1).map((end, number) => {
      const [x, y, z] = streetWire[number];
      return rod([x + side, y, z], [end[0] + side, end[1], end[2]], 0.013, "#44464a");
    }),
  );
  return join([
    ...poles,
    ...wires,
    rod([pipe.x, 0, pipe.z], [pipe.x, pipe.top, pipe.z], 0.035, "#9aa1a6"),
    block([pipe.x - 0.13, pipe.x + 0.13], [1.25, 1.65], [pipe.z - 0.06, pipe.z + 0.1], "#d9dcdc"),
    block([pipe.x - 0.08, pipe.x + 0.08], [1.42, 1.58], [pipe.z + 0.1, pipe.z + 0.11], "#2a3338"),
  ]);
}

export function createSolarSystem() {
  const group = new Group();
  const { cells, frames } = panels();

  const glass = new Mesh(
    cells.applyMatrix4(mainRoof.matrix),
    glassMaterial({ map: cellTexture() }, 0.62),
  );
  glass.receiveShadow = true;
  const metal = new Mesh(
    frames.applyMatrix4(mainRoof.matrix),
    new MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.2 }),
  );
  const grid = new Mesh(gridConnection(), new MeshLambertMaterial({ vertexColors: true }));
  for (const mesh of [metal, grid]) mesh.castShadow = mesh.receiveShadow = true;

  const wall = createInverter();
  // What comes from the sun is golden, also when it comes out of the battery at night.
  const [sun, socket] = ["#ffbf12", "#45d94d"];
  const lines = {
    power: powerLine(fromPanels, sun),
    charging: powerLine(toBattery, sun),
    home: powerLine(toHome, socket),
    grid: powerLine(toGrid, socket),
  };
  group.add(glass, metal, grid, wall.group, ...Object.values(lines).map(({ mesh }) => mesh));

  return {
    group,
    update(light: Daylight, moment: SolarMoment, seconds: number) {
      wall.update(moment, light.lamps);
      for (const [name, line] of Object.entries(lines)) {
        const kilowatts = moment[name as keyof typeof lines];
        line.update(limit(Math.sqrt(Math.abs(kilowatts) / 0.5)), seconds, kilowatts < 0);
      }
    },
  };
}
