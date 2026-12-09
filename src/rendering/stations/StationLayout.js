/**
 * Per-station data describing which element instances to build and their parameters.
 * Coordinates in element parameters are local to the station node.
 *
 * Each entry refers to an implementation in StationStyle by `elementKey`:
 * { elementKey: "column", parameters: { position: [0, 0, 0], height: 4 } }.
 */
export class StationLayout {
  /** @type {{elementKey: string, parameters: object}[]} */
  elements;

  /**
   * @param {{elementKey: string, parameters?: object}[]} elements
   */
  constructor(elements = []) {
    if (!Array.isArray(elements)) {
      throw new TypeError("StationLayout elements must be an array");
    }

    this.elements = elements.map((entry, index) => {
      if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
        throw new TypeError(`StationLayout element at index ${index} must be an object`);
      }
      if (typeof entry.elementKey !== "string" || entry.elementKey.trim() === "") {
        throw new TypeError(`StationLayout element at index ${index} needs a non-empty elementKey`);
      }

      const parameters = entry.parameters ?? {};
      if (typeof parameters !== "object" || Array.isArray(parameters)) {
        throw new TypeError(`Parameters for station element '${entry.elementKey}' must be an object`);
      }

      return { elementKey: entry.elementKey, parameters: { ...parameters } };
    });
  }
}
