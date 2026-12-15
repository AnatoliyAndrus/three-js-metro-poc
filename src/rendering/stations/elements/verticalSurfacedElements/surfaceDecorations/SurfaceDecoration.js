import { Vector2 } from "three";
import { StationElement } from "../../StationElement";

/**
 * Base contract for surface decorations, such as info table or bench.
 * They can be either used a standalone element, using build method, or connected to vertical surface, using method buildOnSurface.
 * For some elements, buildOnSurface can just duplicate build method.
 *
 * TO-DO decide whether it is more convenient to build surface decorations with start-end points, or with position and rotation
 */
export class SurfaceDecoration extends StationElement {
  isSurfaceDecoration = true;

  /**
   *
   * @param {*} parameters
   * @param {string} lodLevel
   * @param {import("../../../StationAssembler").StationElementBuildContext} context
   * @returns {Object3D|null}
   */
  buildOnSurface(parameters, lodLevel, context) {
    throw new Error(`Method buildSurface must be implemented in ${this.constructor.name} class`);
  }
}
