import {
  BufferAttribute,
  Color,
  CustomBlending,
  Mesh,
  OneFactor,
  OneMinusSrcAlphaFactor,
  ShaderMaterial,
  TubeGeometry,
} from "three";
import { roundedPath, type Point } from "./shapes";

const vertexShader = /* glsl */ `
  attribute vec3 way;
  varying vec3 vWay;
  varying vec3 vNormal;
  varying vec3 vLooking;
  varying float vAlong;

  void main() {
    vec4 place = modelViewMatrix * vec4(position, 1.0);
    vWay = normalMatrix * way;
    vNormal = normalMatrix * normal;
    vLooking = -place.xyz;
    vAlong = uv.x;
    gl_Position = projectionMatrix * place;
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 color;
  uniform float reach;
  uniform float level;
  uniform float seconds;
  uniform bool backwards;
  varying vec3 vWay;
  varying vec3 vNormal;
  varying vec3 vLooking;
  varying float vAlong;

  void main() {
    // The line is a round tube. This is 0 in its middle and 1 at its edge, from every side.
    vec3 way = normalize(vWay);
    vec3 looking = normalize(vLooking);
    float facing = dot(normalize(vNormal), normalize(looking - way * dot(looking, way)));
    float away = sqrt(1.0 - min(facing * facing, 1.0));
    float soft = fwidth(away);
    float core = smoothstep(0.24 + soft, 0.24 - soft, away);
    float glow = pow(1.0 - away, 3.0);

    // Bright drops of power run along the line, each with a tail.
    float along = backwards ? 1.0 - vAlong : vAlong;
    float drop = fract(along * reach * 0.45 - seconds * 0.8);
    drop = pow(drop, 5.0) * smoothstep(1.0, 0.94, drop);

    float light = core * (0.72 + drop * 1.2) + glow * (0.16 + drop * 0.6);
    gl_FragColor = vec4(
      (color * light + core * drop * 0.7) * level,
      clamp(core * 0.95 + glow * 0.3, 0.0, 1.0) * level
    );
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

/** A glowing line that shows where the power goes. */
export function powerLine(points: readonly Point[], color: string) {
  const path = roundedPath(points, 0.4);
  const reach = path.getLength();
  const uniforms = {
    color: { value: new Color(color) },
    reach: { value: reach },
    level: { value: 1 },
    seconds: { value: 0 },
    backwards: { value: false },
  };
  const steps = Math.ceil(reach * 9);
  const sides = 10;
  const tube = new TubeGeometry(path, steps, 0.17, sides);
  const ways = Array.from({ length: steps + 1 }, (_, step) => {
    const way = path.getTangentAt(step / steps).toArray();
    return Array.from({ length: sides + 1 }, () => way);
  });
  tube.setAttribute("way", new BufferAttribute(new Float32Array(ways.flat(2)), 3));

  const mesh = new Mesh(
    tube,
    new ShaderMaterial({
      uniforms,
      vertexShader,
      fragmentShader,
      transparent: true,
      depthWrite: false,
      // Brightens what is behind it, but also shows on white walls.
      blending: CustomBlending,
      blendSrc: OneFactor,
      blendDst: OneMinusSrcAlphaFactor,
    }),
  );
  return {
    mesh,
    update(level: number, seconds: number, backwards: boolean) {
      uniforms.level.value = level;
      uniforms.seconds.value = seconds;
      uniforms.backwards.value = backwards;
    },
  };
}
