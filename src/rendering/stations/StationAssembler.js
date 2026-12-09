import { Group, LOD, Object3D } from "three";
import { Metro } from "../../domain/Metro";
import { MetroNode } from "../../domain/MetroNode";
import { Port } from "../../domain/Port";
import { Tunnel } from "../../domain/Tunnel";
import { TunnelStyle } from "../tunnels/TunnelStyle";
import { TunnelStyleRegistry } from "../tunnels/TunnelStyleRegistry";
import { StationLayoutRegistry } from "./StationLayoutRegistry";
import { StationStyleRegistry } from "./StationStyleRegistry";
import { buildLod } from "../build-lod";
import { buildElement, buildGrid, buildRow } from "./elements/element-utils";
import { StationElement } from "./elements/StationElement";

/**
 * Holds the metro graph and the shared tunnel-style registry needed while
 * assembling stations. Station styles and layouts can vary per build call.
 */
export class StationAssembler {
  /** @type {TunnelStyleRegistry} */
  tunnelStyleRegistry;
  /** @type {StationStyleRegistry} */
  stationStyleRegistry;
  /** @type {StationLayoutRegistry} */
  stationLayoutRegistry;

  /**
   * @param {TunnelStyleRegistry} tunnelStyleRegistry
   * @param {StationStyleRegistry} stationStyleRegistry
   * @param {StationLayoutRegistry} stationLayoutRegistry
   */
  constructor(tunnelStyleRegistry, stationStyleRegistry, stationLayoutRegistry) {
    if (!(tunnelStyleRegistry instanceof TunnelStyleRegistry)) {
      throw new TypeError("StationAssembler expects a TunnelStyleRegistry");
    }
    if (!(stationStyleRegistry instanceof StationStyleRegistry)) {
      throw new TypeError("StationAssembler expects a StationStyleRegistry");
    }
    if (!(stationLayoutRegistry instanceof StationLayoutRegistry)) {
      throw new TypeError("StationAssembler expects a StationLayoutRegistry");
    }

    this.tunnelStyleRegistry = tunnelStyleRegistry;
    this.stationStyleRegistry = stationStyleRegistry;
    this.stationLayoutRegistry = stationLayoutRegistry;
  }

  /**
   * Build one station by its MetroNode.
   *
   * @param {Metro} metro
   * @param {MetroNode} node
   * @param {string} lodLevel
   * @returns {Group}
   */
  #buildStation(metro, node, lodLevel) {
    const stationLayout = this.stationLayoutRegistry.get(node.id);
    if (!stationLayout) {
      throw new Error(`No layout is registered for station '${node.id}'`);
    }
    const stationStyle = this.stationStyleRegistry.get(node.style);

    if (!stationStyle.lodLevels.some((level) => level.id === lodLevel)) {
      throw new Error(`StationStyle has no LOD level '${lodLevel}'`);
    }

    const station = new Group();

    const tunnelStyleRegistry = this.tunnelStyleRegistry;
    // The context resolves topology once per station and lets individual elements
    // request only the port/tunnel details they need.
    const context = {
      metro,
      node,
      getPort(portId) {
        const port = node.ports.find((candidate) => candidate.id === portId);
        if (!port) {
          throw new Error(`Station '${node.id}' has no port with id '${portId}'`);
        }
        return port;
      },
      getTunnelForPort(portId) {
        const port = this.getPort(portId);
        const tunnels = metro.tunnels.filter((tunnel) => tunnel.from === port || tunnel.to === port);
        if (tunnels.length !== 1) {
          throw new Error(`Expected one tunnel at station port '${portId}', found ${tunnels.length}`);
        }
        return tunnels[0];
      },
      getTunnelStyle(tunnel) {
        if (!(tunnel instanceof Tunnel)) {
          throw new TypeError("getTunnelStyle expects a Tunnel");
        }
        const style = tunnelStyleRegistry.get(tunnel.style);
        if (!style) {
          throw new Error(`No TunnelStyle registered for key '${tunnel.style}'`);
        }
        return style;
      },
    };

    for (const entry of stationLayout.elements) {
      const element = stationStyle.getElement(entry.elementKey);
      if (!element) {
        throw new Error(`StationStyle has no element registered as '${entry.elementKey}'`);
      }

      const object = buildElement(element, entry.parameters, lodLevel, context);
      // Like tunnel features, station elements may omit a variant at a given LOD.
      if (object === null) continue;
      if (!(object instanceof Object3D)) {
        throw new TypeError(`Element '${entry.elementKey}' must return a Three.js Object3D`);
      }

      station.add(object);
    }

    return station;
  }

  /**
   * @param {Metro} metro
   * @param {MetroNode} node
   * @returns {LOD}
   */
  buildStationLod(metro, node) {
    const levels = this.stationStyleRegistry.get(node.style).lodLevels;
    const stationLod = buildLod(levels, (lodLevel) => this.#buildStation(metro, node, lodLevel));
    stationLod.position.copy(node.position);
    stationLod.rotation.copy(node.rotation);

    return stationLod;
  }

  /**
   * @param {Metro} metro
   * @returns {Group}
   */
  buildMetroStations(metro) {
    const stations = new Group();
    metro.nodes.forEach((node) => {
      if (node.type === "station") {
        stations.add(this.buildStationLod(metro, node));
      }
    });
    return stations;
  }
}

/**
 * @typedef {object} StationElementBuildContext
 * @property {Metro} metro The metro graph used to resolve connected tunnels.
 * @property {MetroNode} node The station node being assembled.
 * @property {(portId: string) => Port} getPort Finds a port belonging to this station.
 * @property {(portId: string) => Tunnel} getTunnelForPort Finds the tunnel attached to a station port.
 * @property {(tunnel: Tunnel) => TunnelStyle} getTunnelStyle Resolves a tunnel's style key.
 */
