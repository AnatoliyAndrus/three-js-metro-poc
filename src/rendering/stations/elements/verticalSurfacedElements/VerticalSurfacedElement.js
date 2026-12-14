import { Vector2 } from "three";
import { StationElement } from "../StationElement";

/**
 * Base contract for elements, that have vertical surfaces, to which decorations can be attached.
 *
 */
export class VerticalSurfacedElement extends StationElement {
  isVerticalSurfaced = true;

  /**
   * Returns wall definitions for given parameters.
   * @param {*} parameters
   * @returns {{start: Vector2, end: Vector2, bottomHeight: number, topHeight: number}[]} surface definitions. Surface's outer side is right side from direction vector
   */
  getVerticalSurfaces(parameters) {
    throw new Error(`Method getVerticalSurfaces must be implemented in '${this.constructor.name}' class`);
  }
}
