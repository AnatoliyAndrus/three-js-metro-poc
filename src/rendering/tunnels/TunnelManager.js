import { CurvePath, Group, Vector3 } from "three";
import { buildLod } from "../build-lod";
import { OffsetCurve } from "../OffsetCurve";
import { buildTunnelSegment, buildJunctionSegment } from "./build-segment";
import { createCurveSegments, createCurve, createTunnelCurves } from "./tunnel-utils";
import { Metro } from "../../domain/Metro";
import { TunnelStyleRegistry } from "./TunnelStyleRegistry";

/** Coordinates path planning, feature composition, and LOD assembly. */
export class TunnelManager {
  /** @type {TunnelStyleRegistry} */
  styleRegistry;
  /**
   *
   * @param {TunnelStyleRegistry} styleRegistry
   */
  constructor(styleRegistry) {
    this.styleRegistry = styleRegistry;
  }

  /**
   * @param {Metro} metro
   * @returns {Group}
   */
  createTunnels(metro) {
    const tunnels = new Group();

    for (const tunnel of metro.tunnels) {
      const style = this.styleRegistry.get(tunnel.style);
      const curves = createTunnelCurves(tunnel, 0.3);
      const path = new CurvePath();
      curves.forEach((curve) => path.add(curve));

      const segments = new Group();
      for (const segment of createCurveSegments(path, style.segmentLength)) {
        const centerU = (segment.startU + segment.endU) / 2;
        const center = path.getPointAt(centerU);
        const localCurve = new OffsetCurve(path, center.clone().negate());
        const options = {
          ...segment,
        };

        const lod = buildLod(style.lodLevels, (level) => buildTunnelSegment(localCurve, level, style, options));
        lod.position.copy(center);
        segments.add(lod);
      }
      segments.userData.curve = path;
      tunnels.add(segments);
    }

    for (const metroNode of metro.nodes) {
      if (metroNode.type !== "junction") continue;

      const [config1, config2] = this.#createJunctionConfigs(metroNode);
      const [style1, style2] = [config1, config2].map((config) => {
        const styleTunnel =
          metro.tunnels.find((candidate) => candidate.from === config.stylePort || candidate.to === config.stylePort) ??
          metro.tunnels.find((candidate) => candidate.from === config.sharedPort || candidate.to === config.sharedPort);
        return this.styleRegistry.get(styleTunnel.style);
      });

      assertCompatibleLodLevels(style1, style2);

      const junctionLod = buildLod(style1.lodLevels, (level) => buildJunction(config1, config2, level, style1, style2, {}));
      junctionLod.position.copy(config1.curve.offset.clone().negate());
      tunnels.add(junctionLod);
    }

    return tunnels;
  }

  #createJunctionConfigs(metroNode) {
    const from = metroNode.ports.filter((port) => port.type === "from");
    const to = metroNode.ports.filter((port) => port.type === "to");

    if (from.length === 1 && to.length === 2) {
      const origin = from[0].getGlobalPosition();
      const center = getTriangleCenter(from[0].getGlobalPosition(), to[0].getGlobalPosition(), to[1].getGlobalPosition());

      const firstLeft = isLeft(to[1].localPosition, from[0].localPosition, to[0].localPosition);
      const config1 = {
        to: to[0],
        from: from[0],
        // This is the branch-specific end; the shared port is the fallback style source.
        stylePort: to[0],
        sharedPort: from[0],
        curve: new OffsetCurve(createCurve(to[0].getGlobalPosition(), to[0].getGlobalDirection(), from[0].getGlobalDirection().negate(), origin, 0.3), center.clone().negate()),
        isLeft: firstLeft,
      };
      const config2 = {
        to: to[1],
        from: from[0],
        // This is the branch-specific end; the shared port is the fallback style source.
        stylePort: to[1],
        sharedPort: from[0],
        curve: new OffsetCurve(createCurve(to[1].getGlobalPosition(), to[1].getGlobalDirection(), from[0].getGlobalDirection().negate(), origin, 0.3), center.clone().negate()),
        isLeft: !firstLeft,
      };
      return [config1, config2];
    }

    if (from.length === 2 && to.length === 1) {
      const origin = to[0].getGlobalPosition();
      const center = getTriangleCenter(from[0].getGlobalPosition(), from[1].getGlobalPosition(), to[0].getGlobalPosition());
      const firstLeft = isLeft(to[0].localPosition, from[1].localPosition, from[0].localPosition);
      const config1 = {
        to: to[0],
        from: from[0],
        // This is the branch-specific end; the shared port is the fallback style source.
        stylePort: from[0],
        sharedPort: to[0],
        curve: new OffsetCurve(createCurve(origin, to[0].getGlobalDirection(), from[0].getGlobalDirection().negate(), from[0].getGlobalPosition(), 0.3), center.clone().negate()),
        isLeft: firstLeft,
      };
      const config2 = {
        to: to[0],
        from: from[1],
        // This is the branch-specific end; the shared port is the fallback style source.
        stylePort: from[1],
        sharedPort: to[0],
        curve: new OffsetCurve(createCurve(origin, to[0].getGlobalDirection(), from[1].getGlobalDirection().negate(), from[1].getGlobalPosition(), 0.3), center.clone().negate()),
        isLeft: !firstLeft,
      };
      return [config1, config2];
    }

    throw new Error("Invalid port configuration for junction");
  }
}

/**
 * Ensures one buildLod can build both styled halves of a junction.
 * @param {import("./TunnelStyle").TunnelStyle} style1
 * @param {import("./TunnelStyle").TunnelStyle} style2
 */
function assertCompatibleLodLevels(style1, style2) {
  const areCompatible =
    style1.lodLevels.length === style2.lodLevels.length &&
    style1.lodLevels.every((level, index) => {
      const otherLevel = style2.lodLevels[index];
      return level.id === otherLevel.id && level.distance === otherLevel.distance;
    });

  if (!areCompatible) {
    throw new Error("Tunnel styles joined at a junction must use the same LOD levels");
  }
}

/**
 * returns true if point c is left relative to segment ab. Disregards y coordinate
 * @param {Vector3} a
 * @param {Vector3} b
 * @param {Vector3} c
 * @returns {boolean}
 */
function isLeft(a, b, c) {
  const cross = (b.x - a.x) * (c.z - a.z) - (b.z - a.z) * (c.x - a.x);

  return cross < 0;
}

function getTriangleCenter(a, b, c) {
  return a
    .clone()
    .add(b)
    .add(c)
    .multiplyScalar(1 / 3);
}

/**
 *
 * @param {*} config1
 * @param {*} config2
 * @param {string} lodLevel
 * @param {TunnelStyle} style1
 * @param {TunnelStyle} style2
 * @param {*} options
 * @returns
 */
function buildJunction(config1, config2, lodLevel, style1, style2 = style1, options = {}) {
  const group = new Group();

  const shell1 = style1.segmentFeatures.find((feature) => feature.name === "shell");
  const shell2 = style2.segmentFeatures.find((feature) => feature.name === "shell");
  if (!shell1 && !shell2) throw new Error("Style has to have shell feature to build junction");
  const cutter1 = shell1.createCutter(config1.curve, lodLevel);
  const cutter2 = shell2.createCutter(config2.curve, lodLevel);

  const segment1 = buildJunctionSegment(config1.curve, lodLevel, style1, { cutter: cutter2, isLeft: config1.isLeft, ...options });
  const segment2 = buildJunctionSegment(config2.curve, lodLevel, style2, { cutter: cutter1, isLeft: config2.isLeft, verticalOffset: 0.0005, ...options });

  group.add(segment1, segment2);
  return group;
}
