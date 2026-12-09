import { StationElement } from "./elements/StationElement";

const DEFAULT_LOD_LEVELS = [
  { id: "detailed", distance: 0 },
  { id: "medium", distance: 50 },
  { id: "low", distance: 100 },
];

/**
 * Shared collection of element implementations and the LOD distances used to
 * render this station style. Layout entries use map keys to select elements.
 */
export class StationStyle {
  /** @type {Map<string, StationElement>} */
  elements;
  /** @type {{id: string, distance: number}[]} */
  lodLevels;

  /**
   * @param {{elements?: Map<string, StationElement>|Object<string, StationElement>, lodLevels?: {id: string, distance: number}[]}} options
   *
   * A plain object is convenient for normal use; a Map is also accepted when
   * callers need to construct the collection dynamically.
   */
  constructor({ elements = {}, lodLevels = DEFAULT_LOD_LEVELS } = {}) {
    validateLodLevels(lodLevels);

    const entries = elements instanceof Map ? elements.entries() : Object.entries(elements);
    this.elements = new Map();

    for (const [key, element] of entries) {
      if (typeof key !== "string" || key.trim() === "") {
        throw new TypeError("StationStyle element keys must be non-empty strings");
      }
      if (!(element instanceof StationElement)) {
        throw new TypeError(`StationStyle element '${key}' must extend StationElement`);
      }
      this.elements.set(key, element);
    }

    this.lodLevels = lodLevels.map((level) => ({ ...level }));
  }

  /**
   * Find the shared implementation referenced by a layout entry.
   * @param {string} elementKey
   * @returns {StationElement|undefined}
   */
  getElement(elementKey) {
    return this.elements.get(elementKey);
  }
}

/** Apply the same distance and ordering rules as TunnelStyle. */
function validateLodLevels(lodLevels) {
  if (!Array.isArray(lodLevels) || lodLevels.length === 0) {
    throw new Error("StationStyle requires at least one LOD level");
  }

  const levelIds = new Set();
  for (let i = 0; i < lodLevels.length; i++) {
    const level = lodLevels[i];
    if (!level?.id || !(level.distance >= 0)) {
      throw new Error("Each station LOD level needs an id and non-negative distance");
    }
    if (levelIds.has(level.id)) {
      throw new Error(`Duplicate station LOD level id: ${level.id}`);
    }
    levelIds.add(level.id);
    if (i > 0 && level.distance < lodLevels[i - 1].distance) {
      throw new Error("Station LOD levels must be ordered by increasing distance");
    }
  }
  if (lodLevels[0].distance !== 0) {
    throw new Error("The first station LOD level must start at distance zero");
  }
}
