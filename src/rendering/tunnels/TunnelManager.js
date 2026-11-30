import { CurvePath, Group, Vector3 } from "three";
import { JunctionFactory } from "./JunctionFactory";
import { LodAssembler } from "../LodAssembler";
import { OffsetCurve } from "../OffsetCurve";
import { TunnelFeatureAssembler } from "./TunnelFeatureAssembler";
import { createCurveSegments, createCurve, createTunnelCurves } from "./tunnel-utils";
import { Metro } from "../../domain/Metro";

/** Coordinates path planning, feature composition, and LOD assembly. */
export class TunnelManager {
  constructor(styleRegistry) {
    this.styleRegistry = styleRegistry;
    this.styleRuntimes = new Map();
    this.junctionFactory = new JunctionFactory();
  }

  /**
   * @param {Metro} metro
   * @returns {Group}
   */
  createTunnels(metro) {
    const tunnels = new Group();

    for (const tunnel of metro.tunnels) {
      const runtime = this.#getStyleRuntime(tunnel.style);
      const curves = createTunnelCurves(tunnel, 0.3);
      const path = new CurvePath();
      curves.forEach((curve) => path.add(curve));

      const segments = new Group();
      for (const segment of createCurveSegments(path, runtime.style.segmentLength)) {
        const centerU = (segment.startU + segment.endU) / 2;
        const center = path.getPointAt(centerU);
        const localCurve = new OffsetCurve(path, center.clone().negate());
        const options = {
          ...segment,
        };

        const lod = runtime.lodAssembler.create((level) => runtime.featureAssembler.buildSegment(localCurve, level, options));
        lod.position.copy(center);
        segments.add(lod);
      }
      segments.userData.curve = path;
      tunnels.add(segments);
    }

    for (const metroNode of metro.nodes) {
      if (metroNode.type !== "junction") continue;

      const [config1, config2] = this.#createJunctionConfigs(metroNode);
      const runtime1 = this.#getJunctionBranchRuntime(config1, metro.tunnels);
      const runtime2 = this.#getJunctionBranchRuntime(config2, metro.tunnels);
      assertCompatibleLodLevels(runtime1.style, runtime2.style);

      const junctionLod = runtime1.lodAssembler.create((level) =>
        this.junctionFactory.create(config1, config2, level, runtime1.featureAssembler, runtime2.featureAssembler),
      );
      junctionLod.position.copy(config1.curve.offset.clone().negate());
      tunnels.add(junctionLod);
    }

    return tunnels;
  }

  /**
   * Resolves a requested tunnel style and lazily creates its reusable assemblers.
   * Runtimes are keyed by the resolved style object so fallback names share the same cache entry.
   * @param {string} styleName
   * @returns {{style: import("./TunnelStyle").TunnelStyle, featureAssembler: TunnelFeatureAssembler, lodAssembler: LodAssembler}}
   */
  #getStyleRuntime(styleName) {
    const style = this.styleRegistry.get(styleName);
    if (!style) throw new Error(`No tunnel style is registered for '${styleName}' and no default is available`);

    let runtime = this.styleRuntimes.get(style);
    if (!runtime) {
      runtime = {
        style,
        featureAssembler: new TunnelFeatureAssembler(style),
        lodAssembler: new LodAssembler(style.lodLevels),
      };
      this.styleRuntimes.set(style, runtime);
    }

    return runtime;
  }

  /**
   * Finds the external tunnel that determines a junction branch's style.
   * The branch-specific port takes priority; its shared port is used when no tunnel is attached there.
   * @param {{stylePort: import("../../domain/Port").Port, sharedPort: import("../../domain/Port").Port}} config
   * @param {import("../../domain/Tunnel").Tunnel[]} tunnels
   * @returns {{style: import("./TunnelStyle").TunnelStyle, featureAssembler: TunnelFeatureAssembler, lodAssembler: LodAssembler}}
   */
  #getJunctionBranchRuntime(config, tunnels) {
    const tunnel =
      tunnels.find((candidate) => candidate.from === config.stylePort || candidate.to === config.stylePort) ??
      tunnels.find((candidate) => candidate.from === config.sharedPort || candidate.to === config.sharedPort);

    return this.#getStyleRuntime(tunnel?.style ?? "");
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
 * Ensures one LOD assembler can build both styled halves of a junction.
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
