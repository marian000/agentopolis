import { AdditiveBlending, Color, DoubleSide, MeshStandardMaterial, ShaderMaterial, Vector3 } from 'three';

/** Shared by every material, so one change reaches the whole city. */
export const shared = {
  uTime: { value: 0 },
  uNight: { value: 0 },
  uHaze: { value: new Color() },
  uWater: { value: new Color() },
  uSun: { value: new Vector3(0, 1, 0) },
  uSunColor: { value: new Color() },
};

const PATTERNS = /* glsl */ `
  float hash21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  // A thin line at every whole number, that fades out when it gets smaller than a pixel.
  float lineAt(float v, float width) {
    float w = fwidth(v);
    float d = abs(fract(v - 0.5) - 0.5);
    return (1.0 - smoothstep(width, width + w * 1.2, d)) * (1.0 - smoothstep(0.25, 0.7, w));
  }
`;

/**
 * One material for all solid things. The colour comes from the corners, and the pattern (brick, tiles, planks, paving)
 * from the place in the world, so no pictures have to be loaded.
 */
export function cityMaterial(tinted = false): MeshStandardMaterial {
  const material = new MeshStandardMaterial({ vertexColors: true, roughness: 0.88, metalness: 0 });
  if (tinted) material.defines = { ...material.defines, TINTED: '' };
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, shared);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', /* glsl */ `#include <common>
        attribute float kind;
        attribute float glow;
        #ifdef TINTED
          attribute vec3 tint;
          varying vec3 vTint;
        #endif
        varying float vKind;
        varying float vGlow;
        varying vec3 vPlace;
        varying vec3 vFacing;
        uniform float uTime;`)
      .replace('#include <begin_vertex>', /* glsl */ `#include <begin_vertex>
        vKind = kind;
        vGlow = glow;
        #ifdef TINTED
          vTint = tint;
        #endif
        mat4 toWorld = modelMatrix;
        #ifdef USE_INSTANCING
          toWorld = modelMatrix * instanceMatrix;
        #endif
        if (kind > 7.5) {
          vec4 root = toWorld * vec4(0.0, 0.0, 0.0, 1.0);
          float sway = sin(uTime * 1.3 + root.x * 0.4 + root.z * 0.3) * 0.035 * max(0.0, position.y - 1.2);
          transformed.x += sway;
          transformed.z += sway * 0.6;
        }
        vPlace = (toWorld * vec4(transformed, 1.0)).xyz;
        vFacing = normalize(mat3(toWorld) * normal);`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', /* glsl */ `#include <common>
        varying float vKind;
        varying float vGlow;
        varying vec3 vPlace;
        varying vec3 vFacing;
        #ifdef TINTED
          varying vec3 vTint;
        #endif
        uniform float uNight;
        ${PATTERNS}`)
      .replace('#include <color_fragment>', /* glsl */ `#include <color_fragment>
        #ifdef TINTED
          // Pure white parts take the colour of this car or this person.
          if (min(diffuseColor.r, min(diffuseColor.g, diffuseColor.b)) > 0.98) diffuseColor.rgb = vTint;
        #endif
        vec3 facing = normalize(vFacing);
        vec2 flat2 = abs(facing.y) > 0.85 ? vPlace.xz : abs(facing.z) > abs(facing.x) ? vPlace.xy : vPlace.zy;
        int surface = int(vKind + 0.5);
        if (surface == 1) {
          vec2 cell = vec2(flat2.x / 0.56, flat2.y / 0.2);
          cell.x += 0.5 * mod(floor(cell.y), 2.0);
          float detail = 1.0 - smoothstep(0.35, 0.9, max(fwidth(cell.x), fwidth(cell.y)));
          diffuseColor.rgb *= 1.0 + (hash21(floor(cell)) - 0.5) * 0.3 * detail;
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.86, 0.76, 0.66), 0.42 * max(lineAt(cell.x, 0.035), lineAt(cell.y, 0.09)));
        } else if (surface == 2) {
          vec2 cell = vec2(flat2.x / 0.42, vPlace.y / 0.24);
          cell.x += 0.5 * mod(floor(cell.y), 2.0);
          float detail = 1.0 - smoothstep(0.35, 0.9, max(fwidth(cell.x), fwidth(cell.y)));
          diffuseColor.rgb *= 1.0 + (hash21(floor(cell)) - 0.5) * 0.28 * detail;
          diffuseColor.rgb *= mix(1.0, 0.72 + 0.42 * fract(cell.y), detail);
          diffuseColor.rgb *= 1.0 - 0.22 * lineAt(cell.x, 0.05);
        } else if (surface == 3) {
          float along = abs(facing.y) > 0.85 ? vPlace.x / 0.5 : flat2.x / 0.26;
          diffuseColor.rgb *= 0.92 + 0.16 * hash21(vec2(floor(along), 3.0));
          diffuseColor.rgb *= 1.0 - 0.3 * lineAt(along, 0.05);
        } else if (surface == 4) {
          vec2 cell = vPlace.xz / 0.95;
          cell.x += 0.5 * mod(floor(cell.y), 2.0);
          float detail = 1.0 - smoothstep(0.3, 0.8, max(fwidth(cell.x), fwidth(cell.y)));
          diffuseColor.rgb *= 1.0 + (hash21(floor(cell)) - 0.5) * 0.1 * detail;
          diffuseColor.rgb *= 1.0 - 0.13 * max(lineAt(cell.x, 0.02), lineAt(cell.y, 0.02));
        } else if (surface == 5) {
          // The sky in the glass: lighter towards the top, with one soft stripe.
          float shine = smoothstep(0.42, 0.5, fract((flat2.x + flat2.y) * 0.32)) * (1.0 - smoothstep(0.62, 0.7, fract((flat2.x + flat2.y) * 0.32)));
          diffuseColor.rgb = mix(diffuseColor.rgb * 0.62, diffuseColor.rgb * 1.25, shine * 0.6 + 0.2) * (1.0 - 0.45 * uNight);
        } else if (surface == 8) {
          diffuseColor.rgb *= 0.86 + 0.3 * hash21(floor(vPlace.xz * 2.2) + floor(vPlace.y * 2.2));
        }
        // Everything is a little darker where it meets the ground, and under edges.
        if (surface != 7 && surface != 4 && surface != 6) diffuseColor.rgb *= mix(0.74, 1.0, smoothstep(0.0, 2.4, vPlace.y));`)
      .replace('#include <emissivemap_fragment>', /* glsl */ `#include <emissivemap_fragment>
        if (int(vKind + 0.5) == 5) {
          float lit = smoothstep(vGlow * 0.92, vGlow * 0.92 + 0.12, uNight - 0.04) * step(vGlow, 0.8);
          vec3 warm = mix(vec3(1.0, 0.4, 0.07), vec3(1.0, 0.62, 0.22), fract(vGlow * 7.3));
          // A lamp hangs in the room, so the light is not the same everywhere.
          warm *= 0.72 + 0.45 * smoothstep(0.2, 0.75, fract(vPlace.y / 3.3 + 0.55));
          totalEmissiveRadiance += warm * lit * (0.62 + 0.3 * fract(vGlow * 13.7));
        }
        if (int(vKind + 0.5) == 6) totalEmissiveRadiance += vColor.rgb * uNight * 1.5;`);
  };
  material.customProgramCacheKey = () => (tinted ? 'city-tinted' : 'city');
  return material;
}

/** The sea around the quarter: slow waves, a glitter of the sun, foam at the quay, and haze far away. */
export function waterMaterial(): ShaderMaterial {
  return new ShaderMaterial({
    uniforms: { ...shared, uCentre: { value: new Vector3() }, uReach: { value: 150 } },
    vertexShader: /* glsl */ `
      varying vec3 vPlace;
      void main() {
        vec4 place = modelMatrix * vec4(position, 1.0);
        vPlace = place.xyz;
        gl_Position = projectionMatrix * viewMatrix * place;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime, uNight, uReach;
      uniform vec3 uHaze, uWater, uSun, uSunColor, uCentre;
      varying vec3 vPlace;
      ${PATTERNS}
      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash21(i), hash21(i + vec2(1, 0)), f.x), mix(hash21(i + vec2(0, 1)), hash21(i + vec2(1, 1)), f.x), f.y);
      }
      float waves(vec2 p) {
        return noise(p * 0.35 + uTime * vec2(0.10, 0.05)) + 0.5 * noise(p * 0.9 - uTime * vec2(0.13, 0.09)) + 0.22 * noise(p * 2.3 + uTime * vec2(0.2, -0.16));
      }
      void main() {
        vec2 p = vPlace.xz * vec2(0.8, 1.35);
        float here = waves(p);
        vec3 normal = normalize(vec3(here - waves(p + vec2(0.25, 0.0)), 0.55, here - waves(p + vec2(0.0, 0.25))));
        vec3 eye = normalize(cameraPosition - vPlace);
        float edge = pow(1.0 - max(0.0, dot(normal, eye)), 3.0);
        vec3 color = uWater * (0.72 + 0.34 * here);
        color = mix(color, uHaze, 0.12 + 0.55 * edge);
        // Thin bright lines between the waves, like light on shallow water. Far away they would only flicker.
        float ridge = 1.0 - abs(noise(p * 0.55 + uTime * vec2(0.07, -0.05)) + 0.5 * noise(p * 1.3 - uTime * vec2(0.09, 0.06)) - 0.75) * 2.0;
        float near = 1.0 - smoothstep(0.25, 0.8, fwidth(p.y));
        color += uHaze * 0.3 * near * smoothstep(0.86, 0.99, ridge) * smoothstep(0.7, 1.15, here);
        float glint = pow(max(0.0, dot(normal, normalize(normalize(uSun) + eye))), 170.0);
        color += uSunColor * glint * mix(0.9, 0.35, uNight);
        float far = smoothstep(uReach * 0.45, uReach, length(vPlace.xz - uCentre.xz));
        gl_FragColor = vec4(mix(color, uHaze, far), 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
}

/** Soft round light: around a lamp (facing the camera) or on the street below it (lying flat). */
export function glowMaterial(lying: boolean): ShaderMaterial {
  return new ShaderMaterial({
    uniforms: { ...shared },
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    side: DoubleSide,
    defines: lying ? { LYING: '' } : {},
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = position.xy;
        #ifdef LYING
          gl_Position = projectionMatrix * viewMatrix * modelMatrix * instanceMatrix * vec4(position.x, 0.0, position.y, 1.0);
        #else
          vec4 middle = viewMatrix * modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
          float size = length(instanceMatrix[0].xyz);
          gl_Position = projectionMatrix * (middle + vec4(position.xy * size, 0.6, 0.0));
        #endif
      }`,
    fragmentShader: /* glsl */ `
      uniform float uNight;
      varying vec2 vUv;
      void main() {
        float d = clamp(1.0 - length(vUv), 0.0, 1.0);
        #ifdef LYING
          float power = d * d * 0.6;
        #else
          float power = d * d * d * 0.75;
        #endif
        gl_FragColor = vec4(vec3(1.0, 0.7, 0.34) * power * uNight, 1.0);
      }`,
  });
}
