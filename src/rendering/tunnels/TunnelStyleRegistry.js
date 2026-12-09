import { TunnelStyle } from "./TunnelStyle";

/** Maps tunnel style names to styles and supplies the fallback style. */
export class TunnelStyleRegistry {
  /** @type {Map<string, TunnelStyle>} */
  styles;

  constructor(styles, defaultStyleName = "default") {
    this.styles = new Map(styles);
    this.defaultStyleName = defaultStyleName;

    if (!this.styles.has(defaultStyleName)) {
      throw new Error(`Default tunnel style '${defaultStyleName}' is not registered`);
    }
  }

  /**
   *
   * @param {string} styleName
   * @returns {TunnelStyle|null}
   */
  get(styleName) {
    return this.styles.get(styleName) ?? this.styles.get(this.defaultStyleName);
  }
}
