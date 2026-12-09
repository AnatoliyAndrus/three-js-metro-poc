import { StationStyle } from "./StationStyle";

/** Maps station style names to styles and supplies the fallback style. */
export class StationStyleRegistry {
  constructor(styles, defaultStyleName = "default") {
    this.styles = new Map(styles);
    this.defaultStyleName = defaultStyleName;

    if (!this.styles.has(defaultStyleName)) {
      throw new Error(`Default station style '${defaultStyleName}' is not registered`);
    }
  }

  /** Return the named style, or the default when the name is absent/unknown. */
  /**
   *
   * @param {string} styleName
   * @returns {StationStyle}
   */
  get(styleName) {
    return this.styles.get(styleName) ?? this.styles.get(this.defaultStyleName);
  }
}
