import { StationLayout } from "./StationLayout";

/**
 * Temporary lookup from station node ids to hand-authored layouts.
 * This will change when layouts are generated automatically, since a complete
 * registry of every station will then no longer need to be prepared in advance.
 */
export class StationLayoutRegistry {
  /** @type {Map<string, StationLayout>} */
  layouts;

  /**
   * @param {Map<string, StationLayout>|Object<string, StationLayout>} layouts
   */
  constructor(layouts = {}) {
    const entries = layouts instanceof Map ? layouts.entries() : Object.entries(layouts);
    this.layouts = new Map();

    for (const [stationId, layout] of entries) {
      if (typeof stationId !== "string" || stationId.trim() === "") {
        throw new TypeError("StationLayoutRegistry station ids must be non-empty strings");
      }
      if (!(layout instanceof StationLayout)) {
        throw new TypeError(`Layout for station '${stationId}' must be a StationLayout`);
      }
      this.layouts.set(stationId, layout);
    }
  }

  /** Find the hand-authored layout associated with a station node id. */
  get(stationId) {
    return this.layouts.get(stationId);
  }
}
