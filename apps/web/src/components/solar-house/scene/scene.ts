import {
  Color,
  DirectionalLight,
  Fog,
  HemisphereLight,
  NeutralToneMapping,
  PerspectiveCamera,
  PointLight,
  Scene,
  Vector3,
  WebGLRenderer,
} from "three";
import type { SolarMoment } from "@dt-energy/shared";
import { breathe } from "./breathe";
import { daylightAt } from "./day";
import { createGarden } from "./garden";
import { updateGlass } from "./glass";
import { createHouse, lampPlace } from "./house";
import { createSky } from "./sky";
import { createSolarSystem } from "./solar-system";

/** The camera looks at this place from here, a little from above. */
const target = new Vector3(0, 1.75, 0);
const distance = 17;
const tilt = 0.18;

/** The part of the picture that the canvas shows. All sizes are in CSS pixels. */
interface View {
  width: number;
  height: number;
  /** The square around the house: its size, and how far its corner is from the canvas. */
  square: { size: number; left: number; top: number };
  /** Screen pixels for each CSS pixel. */
  ratio: number;
}

interface Moment {
  hour: number;
  /** How far the camera moves around the house, in radians. */
  yaw: number;
  pitch: number;
  /** Runs all the time, for the wind, the clouds and the power lines. */
  seconds: number;
}

/** The house with its solar system, drawn with the graphics chip. */
export async function createScene(
  context: WebGL2RenderingContext,
  solarAt: (hour: number) => SolarMoment,
  /** For a computer: finer leaves and sharper shadows than on a phone. */
  isLarge: boolean,
) {
  const canvas = context.canvas as HTMLCanvasElement;
  const renderer = new WebGLRenderer({ canvas, context });
  renderer.toneMapping = NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.autoUpdate = false;

  const scene = new Scene();
  const fog = new Fog("#fff", 34, 230);
  scene.fog = fog;
  const camera = new PerspectiveCamera(40, 1, 1, 260);

  await breathe();
  const sky = createSky();
  await breathe();
  const garden = await createGarden(isLarge);
  await breathe();
  const house = createHouse();
  await breathe();
  const system = createSolarSystem();
  house.group.add(system.group);
  scene.add(sky.mesh, garden.group, house.group);

  const sun = new DirectionalLight();
  sun.castShadow = true;
  sun.shadow.radius = 1.6;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.035;
  Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 10, bottom: -9, near: 1, far: 60 });
  const skyLight = new HemisphereLight();
  const lamp = new PointLight("#ffb463", 0, 9, 1.6);
  lamp.position.set(lampPlace[0], lampPlace[1], lampPlace[2] + 0.5);
  house.group.add(lamp);
  scene.add(sun, sun.target, skyLight);

  const white = new Color("#fff");
  const earth = new Color("#c9bda0");
  let drawn = 0;

  return {
    /** Prepares everything for the first picture without holding up the page. */
    async prepare() {
      await renderer.compileAsync(scene, camera);
    },

    resize({ width, height, square, ratio }: View) {
      renderer.setPixelRatio(ratio);
      renderer.setSize(width, height, false);
      const shadows = isLarge ? 4096 : 2048;
      if (sun.shadow.mapSize.x !== shadows) {
        sun.shadow.mapSize.set(shadows, shadows);
        sun.shadow.map?.dispose();
        sun.shadow.map = null;
      }
      camera.setViewOffset(square.size, square.size, -square.left, -square.top, width, height);
      drawn = 0;
    },

    draw({ hour, yaw, pitch, seconds }: Moment) {
      const light = daylightAt(hour);
      const up = tilt + pitch;
      camera.position
        .set(Math.sin(yaw) * Math.cos(up), Math.sin(up), Math.cos(yaw) * Math.cos(up))
        .multiplyScalar(distance)
        .add(target);
      camera.lookAt(target);

      sun.color.copy(light.sunColor);
      sun.intensity = light.sun;
      sun.position.copy(light.direction).multiplyScalar(30);
      // The night is bluer than the day.
      const night = light.stars * 0.3;
      skyLight.color
        .copy(light.zenith)
        .lerp(white, 0.55 - night)
        .lerp(light.horizon, 0.35);
      skyLight.groundColor.copy(earth).lerp(light.horizon, 0.2 + night);
      skyLight.intensity = light.shade * 1.1 + 0.4;
      fog.color.copy(light.horizon);
      lamp.intensity = light.lamps * 14;

      sky.update(light, Math.tan(up), yaw, seconds);
      garden.blow(seconds);
      house.setLamps(light.lamps);
      system.update(light, solarAt(hour), seconds);
      updateGlass(light);

      // The shadows move slowly, so it's enough to draw them for every third picture.
      renderer.shadowMap.needsUpdate = drawn % 3 === 0;
      renderer.render(scene, camera);
      drawn += 1;
    },

    /** Gives the memory of the graphics chip back. */
    dispose() {
      renderer.dispose();
      if (!context.isContextLost()) renderer.forceContextLoss();
    },
  };
}
