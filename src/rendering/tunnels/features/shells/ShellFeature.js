import { Curve, Vector2 } from "three";
import { Feature } from "../Feature";

/**
 * Interface for different shell features
 */
export class ShellFeature extends Feature {
  name = "shell";

  constructor({ variants }) {
    super({ variants });
  }

  /**
   * Gets the shell cross-section profile for the requested LoD level.
   * @param {string} lodLevel
   * @returns {Vector2[]|null} Full profile, or null when this LoD is unavailable.
   */
  getProfile(lodLevel) {
    throw new Error(`Method getProfile must be implemented in shell ${this.name}`);
  }

  /**
   * Creates cutter brush
   * @param {Curve} curve
   * @param {string} lodLevel
   * @param {object} options
   * @returns {Brush} cutter
   */
  createCutter(curve, lodLevel, options) {
    throw new Error("Method 'createCutter' be implemented");
  }
}
