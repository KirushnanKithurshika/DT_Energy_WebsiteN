import { Color, MeshStandardMaterial, Vector3, type MeshStandardMaterialParameters } from "three";
import type { Daylight } from "./day";

/** What the glass mirrors. All glass shares it, so it changes in one place. */
const mirrored = {
  skyHigh: { value: new Color() },
  skyLow: { value: new Color() },
  glint: { value: new Color() },
  glintFrom: { value: new Vector3() },
};

/** Glass that mirrors the sky and the sun, without a camera of its own. */
export function glassMaterial(parameters: MeshStandardMaterialParameters, mirror: number) {
  const material = new MeshStandardMaterial({ roughness: 0.25, ...parameters });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, mirrored, { mirror: { value: mirror } });
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        /* glsl */ `#include <common>
        uniform vec3 skyHigh;
        uniform vec3 skyLow;
        uniform vec3 glint;
        uniform vec3 glintFrom;
        uniform float mirror;`,
      )
      .replace(
        "#include <opaque_fragment>",
        /* glsl */ `
        vec3 looking = normalize(vViewPosition);
        vec3 seen = inverseTransformDirection(reflect(-looking, normal), viewMatrix);
        float edge = pow(1.0 - saturate(dot(normal, looking)), 5.0);
        vec3 skySeen = mix(skyLow, skyHigh, smoothstep(0.0, 0.8, seen.y));
        float aside = 1.0 - dot(seen, glintFrom);
        skySeen += glint * (0.5 * exp(-aside * 40.0) + 4.0 * exp(-aside * 420.0));
        outgoingLight += skySeen * mirror * (0.12 + 0.88 * edge);
        #include <opaque_fragment>`,
      );
  };
  return material;
}

export function updateGlass({ zenith, horizon, sunColor, across, shown }: Daylight) {
  mirrored.skyHigh.value.copy(zenith);
  mirrored.skyLow.value.copy(horizon);
  const glint = mirrored.glint.value.copy(sunColor).multiplyScalar(shown);
  // Golden in the evening, because red light on the blue panels would look purple.
  glint.g = Math.max(glint.g, glint.r * 0.6);
  // The sun's mirror image moves over the panels from the left in the morning to the right.
  mirrored.glintFrom.value.set(-0.21 + across * 0.36, 0.8, -0.58).normalize();
}
