import { Object3D } from "three";

/**
 * Base contract for a station element implementation stored in StationStyle.
 * Subclasses keep style-wide settings on the instance and build one layout
 * occurrence at a time from the parameters supplied by StationLayout. The
 * build context gives port-aware elements access to the metro graph and styles.
 */
export class StationElement {
  /** @type {Object<string, object>} */
  variants;

  /**
   * @param {{variants?: Object<string, object>}} options
   * `variants` maps LOD ids (for example `detailed` and `low`) to the data
   * needed to build this element at that level.
   */
  constructor({ variants = {} } = {}) {
    if (new.target === StationElement) {
      throw new Error("StationElement is abstract and must be extended");
    }
    if (typeof variants !== "object" || variants === null || Array.isArray(variants)) {
      throw new TypeError("StationElement variants must be an object keyed by LOD id");
    }

    this.variants = { ...variants };
  }

  /**
   * Get this element's data for an LOD level. A missing variant means the
   * element is intentionally absent at that level.
   * @param {string} lodLevel
   * @returns {object|null}
   */
  getVariant(lodLevel) {
    return this.variants[lodLevel] ?? null;
  }

  /** @param {string} lodLevel */
  hasVariant(lodLevel) {
    return this.getVariant(lodLevel) !== null;
  }

  /**
   * Build one occurrence of this element using its per-instance layout parameters.
   *
   * @param {object} parameters Per-instance values from StationLayout.
   * @param {string} lodLevel The LOD id selected by the station style.
   * @param {import("../StationAssembler").StationElementBuildContext} context Resolved station and metro data.
   * @returns {Object3D|null} Null means this element is absent at this LOD.
   */
  build(parameters, lodLevel, context) {
    throw new Error(`StationElement.build must be implemented by ${this.constructor.name}`);
  }
}
