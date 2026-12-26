import {
  BufferAttribute,
  BufferGeometry,
  Color,
  DataTexture,
  LinearFilter,
  Mesh,
  RedFormat,
  RepeatWrapping,
  ShaderMaterial,
  Vector2,
} from "three";
import type { Daylight } from "./day";
import { repeatableRandom } from "./shapes";

const vertexShader = /* glsl */ `
  varying vec2 vRay;
  void main() {
    // Which way this corner of the picture looks: right and up, for each metre ahead.
    vRay = (position.xy + projectionMatrix[2].xy) / vec2(projectionMatrix[0][0], projectionMatrix[1][1]);
    gl_Position = vec4(position.xy, 1.0, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 zenith;
  uniform vec3 middle;
  uniform vec3 horizon;
  uniform vec3 sunColor;
  uniform vec2 sun;
  uniform float sunLevel;
  uniform float skyline;
  uniform float drift;
  uniform float turn;
  uniform float stars;
  uniform sampler2D noise;
  varying vec2 vRay;

  /** Three random numbers for each cell of a grid. */
  vec3 random(vec2 cell) {
    vec3 value = fract(vec3(cell.xyx) * vec3(0.1031, 0.103, 0.0973));
    value += dot(value, value.yxz + 33.33);
    return fract((value.xxy + value.yzz) * value.zyx);
  }

  void main() {
    float height = vRay.y - skyline;
    vec3 color = mix(horizon, middle, smoothstep(-0.01, 0.13, height));
    color = mix(color, zenith, smoothstep(0.05, 0.5, height));

    // Mixed and not added, because added light would turn the blue sky purple.
    float away = length(vRay - sun);
    float disc = smoothstep(0.034, 0.03, away);
    float glow = 0.5 * exp(-away * 15.0) + 0.14 * exp(-away * 5.0);
    color = mix(color, sunColor * 1.05, glow * sunLevel);

    if (stars > 0.0) {
      // One star in some of the cells, high above the trees.
      vec2 spot = vec2(vRay.x + turn * 0.24, height) * 38.0;
      vec3 star = random(floor(spot));
      float size = 0.03 + 0.05 * star.z * star.z;
      float light = smoothstep(size, size * 0.3, length(fract(spot) - 0.2 - 0.6 * star.xy));
      light *= step(0.45, random(floor(spot) + 71.0).x) * smoothstep(0.03, 0.2, height);
      // The moon hides the stars. Most of it is in the shade.
      vec2 moon = vRay - vec2(-0.03 + turn * 0.12, 0.125 + skyline);
      float whole = smoothstep(0.0235, 0.0215, length(moon));
      float shade = smoothstep(0.023, 0.019, length(moon - vec2(-0.0125, 0.006)));
      light = mix(light, 1.0 - 0.93 * shade, whole);
      color = mix(color, vec3(0.12, 0.3, 0.48), 0.5 * exp(-length(moon) * 11.0) * stars);
      color = mix(color, vec3(0.93, 0.97, 1.0), light * stars);
    }

    // Clouds get smaller and closer together towards the horizon.
    float up = max(height, 0.0) + 0.09;
    vec2 place = vec2((vRay.x + turn) / up, 1.0 / up) * 0.05;
    float cloud = texture2D(noise, place + vec2(drift, 0.0)).r * 0.6
      + texture2D(noise, place * 2.3 + vec2(drift * 1.7, 0.4)).r * 0.27
      + texture2D(noise, place * 6.1 + vec2(drift * 2.4, 0.7)).r * 0.13;
    cloud = smoothstep(0.55, 0.74, cloud) * smoothstep(0.02, 0.16, height);
    vec3 lit = mix(horizon, sunColor * 1.1, (0.4 + 0.6 * glow) * sunLevel);
    color = mix(color, lit, cloud * mix(0.12, 0.72, sunLevel));

    color = mix(color, sunColor * 1.6 + 0.35, disc * sunLevel * (1.0 - cloud * 0.6));
    gl_FragColor = vec4(color, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

/** Soft random spots that repeat without a seam. */
function cloudNoise(size = 128): DataTexture {
  const random = repeatableRandom(3);
  const values = new Float32Array(size * size);
  let strength = 1;
  for (let cells = 4; cells <= 64; cells *= 2) {
    const grid = Float32Array.from({ length: cells * cells }, () => random());
    const at = (x: number, y: number) => grid[(y % cells) * cells + (x % cells)];
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const [column, row] = [(x / size) * cells, (y / size) * cells];
        const [left, top] = [Math.floor(column), Math.floor(row)];
        const ease = (part: number) => part * part * (3 - 2 * part);
        const [right, down] = [ease(column - left), ease(row - top)];
        const upper = at(left, top) * (1 - right) + at(left + 1, top) * right;
        const lower = at(left, top + 1) * (1 - right) + at(left + 1, top + 1) * right;
        values[y * size + x] += (upper * (1 - down) + lower * down) * strength;
      }
    }
    strength /= 2;
  }
  const highest = 2;
  const texture = new DataTexture(
    Uint8Array.from(values, (value) => (value / highest) * 255),
    size,
    size,
    RedFormat,
  );
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.minFilter = texture.magFilter = LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

export function createSky() {
  const shape = new BufferGeometry();
  shape.setAttribute(
    "position",
    new BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3),
  );
  const uniforms = {
    zenith: { value: new Color() },
    middle: { value: new Color() },
    horizon: { value: new Color() },
    sunColor: { value: new Color() },
    sun: { value: new Vector2() },
    sunLevel: { value: 1 },
    stars: { value: 0 },
    skyline: { value: 0 },
    drift: { value: 0 },
    turn: { value: 0 },
    noise: { value: cloudNoise() },
  };
  const mesh = new Mesh(
    shape,
    new ShaderMaterial({ uniforms, vertexShader, fragmentShader, depthWrite: false }),
  );
  mesh.frustumCulled = false;
  mesh.renderOrder = -1;

  return {
    mesh,
    update(light: Daylight, skyline: number, turn: number, seconds: number) {
      uniforms.zenith.value = light.zenith;
      uniforms.middle.value = light.middle;
      uniforms.horizon.value = light.horizon;
      uniforms.sunColor.value = light.sunColor;
      uniforms.sun.value.set(light.place.x + turn * 0.12, light.place.y + skyline);
      uniforms.sunLevel.value = light.shown;
      uniforms.stars.value = light.stars;
      uniforms.skyline.value = skyline;
      uniforms.turn.value = turn * 0.5;
      uniforms.drift.value = seconds * 0.003;
    },
  };
}
