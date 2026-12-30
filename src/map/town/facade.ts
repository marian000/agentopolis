import { BoxGeometry, DynamicDrawUsage, InstancedBufferAttribute, InstancedMesh, MeshStandardMaterial } from 'three';
import { shared } from '../quarter/material';
import type { Style } from './plan';

const STYLES: Readonly<Record<Style, number>> = { plain: 0, windows: 1, glass: 2, hall: 3 };
export const styleNumber = (style: Style) => STYLES[style];

/** Walls and windows for every building at once. The windows come from the place on the wall, so there are no pictures to load. */
function facadeMaterial(): MeshStandardMaterial {
  const material = new MeshStandardMaterial({ roughness: 0.86, metalness: 0 });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, shared);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', /* glsl */ `#include <common>
        attribute vec4 look;
        attribute vec3 paint;
        varying vec4 vLook;
        varying vec3 vPaint;
        varying vec3 vWall;
        varying vec3 vSide;`)
      .replace('#include <begin_vertex>', /* glsl */ `#include <begin_vertex>
        vLook = look;
        vPaint = paint;
        vSide = normal;
        vec3 whole = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
        // Along the wall, up the wall, and how wide the wall is.
        vWall = abs(normal.x) > 0.5 ? vec3((position.z + 0.5) * whole.z, position.y * whole.y, whole.z) : vec3((position.x + 0.5) * whole.x, position.y * whole.y, whole.x);`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', /* glsl */ `#include <common>
        varying vec4 vLook;
        varying vec3 vPaint;
        varying vec3 vWall;
        varying vec3 vSide;
        uniform float uNight;
        uniform vec3 uHaze;
        float dice(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
        float between(float v, float from, float to, float w) { return smoothstep(from - w, from + w, v) * (1.0 - smoothstep(to - w, to + w, v)); }
        float isGlass = 0.0;
        float isLit = 0.0;`)
      .replace('#include <color_fragment>', /* glsl */ `#include <color_fragment>
        diffuseColor.rgb = vPaint;
        int style = int(vLook.x + 0.5);
        if (style > 0 && abs(vSide.y) < 0.5) {
          float wide = style == 2 ? 1.7 : style == 3 ? 4.2 : 2.7;
          float bays = max(1.0, floor(vWall.z / wide + 0.5));
          vec2 cell = vec2(vWall.x / vWall.z * bays, vWall.y / 3.4);
          vec2 in1 = fract(cell);
          vec2 w = max(fwidth(cell), vec2(0.0005));
          vec2 id = floor(cell);
          float far = smoothstep(0.35, 0.9, max(w.x, w.y));
          vec4 frame = style == 2 ? vec4(0.05, 0.95, 0.14, 0.97) : id.y < 0.5 ? vec4(0.1, 0.9, 0.08, 0.86) : vec4(0.2, 0.8, 0.26, 0.84);
          float mask = between(in1.x, frame.x, frame.y, w.x) * between(in1.y, frame.z, frame.w, w.y);
          float share = (frame.y - frame.x) * (frame.w - frame.z);
          if (style == 3) {
            // A hall: ribbed walls with one band of windows under the roof.
            float ribs = abs(fract(vWall.x * 1.4) - 0.5) * 2.0;
            diffuseColor.rgb *= mix(0.9 + 0.14 * ribs, 0.97, smoothstep(0.3, 0.9, fwidth(vWall.x * 1.4)));
            mask = between(vWall.y, 4.4, 5.6, fwidth(vWall.y)) * between(in1.x, 0.06, 0.94, w.x);
            share = mask;
          }
          isGlass = mix(mask, share, far);
          float roll = dice(id + vLook.y * vec2(3.1, 7.7) + abs(vSide.x) * 17.0);
          isLit = step(roll, vLook.z) * isGlass;
          vec3 pane = mix(vec3(0.12, 0.15, 0.19), uHaze, 0.16 + 0.3 * dice(id * 1.7 + vLook.y));
          diffuseColor.rgb = mix(diffuseColor.rgb, pane, isGlass * (1.0 - 0.35 * vLook.w));
        }
        // A little darker near the ground, as if the street threw a shadow on it.
        if (abs(vSide.y) < 0.5) diffuseColor.rgb *= 0.86 + 0.14 * smoothstep(0.0, 5.0, vWall.y);`)
      .replace('#include <roughnessmap_fragment>', /* glsl */ `#include <roughnessmap_fragment>
        roughnessFactor = mix(roughnessFactor, 0.22, isGlass);`)
      .replace('#include <emissivemap_fragment>', /* glsl */ `#include <emissivemap_fragment>
        totalEmissiveRadiance += vec3(1.0, 0.74, 0.42) * isLit * uNight * 0.95;`);
  };
  return material;
}

/** Many boxes in one drawing call. */
export class Boxes {
  readonly mesh: InstancedMesh;
  readonly #look: InstancedBufferAttribute;
  readonly #paint: InstancedBufferAttribute;
  #count = 0;

  constructor(most: number) {
    const geometry = new BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
    this.#look = new InstancedBufferAttribute(new Float32Array(most * 4), 4).setUsage(DynamicDrawUsage) as InstancedBufferAttribute;
    this.#paint = new InstancedBufferAttribute(new Float32Array(most * 3), 3).setUsage(DynamicDrawUsage) as InstancedBufferAttribute;
    geometry.setAttribute('look', this.#look);
    geometry.setAttribute('paint', this.#paint);
    this.mesh = new InstancedMesh(geometry, facadeMaterial(), most);
    this.mesh.castShadow = this.mesh.receiveShadow = true;
    this.mesh.frustumCulled = false;
  }
  clear(): void {
    this.#count = 0;
  }
  /** `lit` is the part of the windows with light at night, `pale` how much the glass fades into the wall. */
  add(x: number, y: number, z: number, width: number, height: number, depth: number, [r, g, b]: readonly [number, number, number], style: Style = 'plain', seed = 0, lit = 0, pale = 0): void {
    const i = this.#count++;
    const { array } = this.mesh.instanceMatrix;
    array.set([width, 0, 0, 0, 0, height, 0, 0, 0, 0, depth, 0, x + width / 2, y, z + depth / 2, 1], i * 16);
    this.#look.setXYZW(i, STYLES[style], (seed % 997) / 97, lit, pale);
    this.#paint.setXYZ(i, r, g, b);
  }
  show(): void {
    this.mesh.count = this.#count;
    this.mesh.instanceMatrix.needsUpdate = this.#look.needsUpdate = this.#paint.needsUpdate = true;
  }
}
