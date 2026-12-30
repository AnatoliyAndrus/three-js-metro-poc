import { Group, LOD, Vector2 } from "three";
import { Metro } from "../../domain/Metro";
import { MetroNode } from "../../domain/MetroNode";
import { Port } from "../../domain/Port";
import { Tunnel } from "../../domain/Tunnel";
import { TunnelStyle } from "../tunnels/TunnelStyle";
import { TunnelStyleRegistry } from "../tunnels/TunnelStyleRegistry";
import { StationLayoutRegistry } from "./StationLayoutRegistry";
import { StationStyleRegistry } from "./StationStyleRegistry";
import { buildLod } from "../build-lod";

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

    const buildElement = (entry) => {
      const element = stationStyle.getElement(entry.elementKey);
      if (!element) {
        throw new Error(`StationStyle has no element registered as '${entry.elementKey}'`);
      }
      const buildOneElement = (parameters) => {
        const object = new Group();

        //vertical surfaced elements
        if (element.isVerticalSurfaced && Array.isArray(parameters.decorations)) {
          const decorations = new Group();
          const verticalSurfaces = element.getVerticalSurfaces(parameters);
          for (let decorationEntry of parameters.decorations) {
            const decorationElement = stationStyle.getElement(decorationEntry.elementKey);
            if (!decorationElement) throw new Error(`Style doesn't have decoration ${decorationEntry.elementKey}`);
            if (!decorationElement.isSurfaceDecoration) throw new Error(`${decorationEntry.elementKey} is not a surface decoration`);

            //vertical surface decorations may have different parameters that describe their position and dimentions, for now they are described here
            //if no parameters provided, decoration spans the whole surface
            // there are 8 parameters and 2 ways of defining decoration
            //r stands for 'relative'
            // these two ways can be used simultaneously, but beware of unexpected results
            //way 1
            //'rStartWidth', 'rEndWidth', 'rBottomHeight', 'rTopHeight' - all numbers from 0 to 1, coordinates in terms of surface dimensions
            //way 2
            //'rHorizontalPosition' - number from 0 to 1, horisontal center of decoration. Will be ignored if two of following three are defined: 'rStartWidth', 'rEndWidth', 'width'
            //'rVerticalPosition' - number from 0 to 1, vertical center of decoration. Will be ignored if two of following three are defined: 'rBottomHeight', 'rTopHeight', 'height'
            //'width' - number in scene units. Ignored if both 'startWidth' and 'endWidth' are defined
            //'height' - number in scene units. Ignored if both 'bottomHeight' and 'topHeight' are defined
            // all dimensions will be clipped to the dimensions of surface
            const surfaceNumbers = decorationEntry.parameters.surfaceNumbers ?? [0];

            for (let surfaceNumber of surfaceNumbers) {
              if (surfaceNumber >= verticalSurfaces.length) continue;
              const surface = verticalSurfaces[surfaceNumber];

              // Decorations extend along local +X, which must point to the right of the wall.
              const rotationY = Math.atan2(surface.end.x - surface.start.x, surface.end.y - surface.start.y);

              //surface width and height set in scene units
              const surfaceWidth = surface.start.distanceTo(surface.end);
              const surfaceHeight = surface.topHeight - surface.bottomHeight;

              //width, any 2 of 4 parameters are enough
              let rStartWidth = decorationEntry.parameters.rStartWidth ?? -1;
              let rEndWidth = decorationEntry.parameters.rEndWidth ?? -1;
              if (rStartWidth >= 0 && rEndWidth >= 0) {
              } else if (rStartWidth >= 0 && decorationEntry.parameters.width != null) rEndWidth = rStartWidth + decorationEntry.parameters.width / surfaceWidth;
              else if (rEndWidth >= 0 && decorationEntry.parameters.width != null) rStartWidth = rEndWidth - decorationEntry.parameters.width / surfaceWidth;
              else if (rStartWidth >= 0 && decorationEntry.parameters.rHorizontalPosition != null) rEndWidth = 2 * decorationEntry.parameters.rHorizontalPosition - rStartWidth;
              else if (rEndWidth >= 0 && decorationEntry.parameters.rHorizontalPosition != null) rStartWidth = 2 * decorationEntry.parameters.rHorizontalPosition - rEndWidth;
              else if (decorationEntry.parameters.width != null && decorationEntry.parameters.rHorizontalPosition != null) {
                rStartWidth = decorationEntry.parameters.rHorizontalPosition - decorationEntry.parameters.width / surfaceWidth / 2;
                rEndWidth = decorationEntry.parameters.rHorizontalPosition + decorationEntry.parameters.width / surfaceWidth / 2;
              }
              if (rStartWidth < 0) rStartWidth = 0;
              else if (rStartWidth > 1) rStartWidth = 1;
              if (rEndWidth < 0) rEndWidth = 1;
              else if (rEndWidth > 1) rEndWidth = 1;
              if (rEndWidth < rStartWidth) rEndWidth = rStartWidth;

              //height, any 2 of 4 parameters are enough
              let rBottomHeight = decorationEntry.parameters.rBottomHeight ?? -1;
              let rTopHeight = decorationEntry.parameters.rTopHeight ?? -1;

              if (rBottomHeight >= 0 && rTopHeight >= 0) {
              } else if (rBottomHeight >= 0 && decorationEntry.parameters.height != null) rTopHeight = rBottomHeight + decorationEntry.parameters.height / surfaceHeight;
              else if (rTopHeight >= 0 && decorationEntry.parameters.height != null) rBottomHeight = rTopHeight - decorationEntry.parameters.height / surfaceHeight;
              else if (rBottomHeight >= 0 && decorationEntry.parameters.rVerticalPosition != null) rTopHeight = 2 * decorationEntry.parameters.rVerticalPosition - rBottomHeight;
              else if (rTopHeight >= 0 && decorationEntry.parameters.rVerticalPosition != null) rBottomHeight = 2 * decorationEntry.parameters.rVerticalPosition - rTopHeight;
              else if (decorationEntry.parameters.height != null && decorationEntry.parameters.rVerticalPosition != null) {
                rBottomHeight = decorationEntry.parameters.rVerticalPosition - decorationEntry.parameters.height / surfaceHeight / 2;
                rTopHeight = decorationEntry.parameters.rVerticalPosition + decorationEntry.parameters.height / surfaceHeight / 2;
              }
              if (rBottomHeight < 0) rBottomHeight = 0;
              else if (rBottomHeight > 1) rBottomHeight = 1;
              if (rTopHeight < 0) rTopHeight = 1;
              else if (rTopHeight > 1) rTopHeight = 1;
              if (rTopHeight < rBottomHeight) rTopHeight = rBottomHeight;

              //position, width, height
              const surfaceVector = surface.end.clone().sub(surface.start);
              const sPoint = surface.start.clone().addScaledVector(surfaceVector, rStartWidth);
              const ePoint = surface.start.clone().addScaledVector(surfaceVector, rEndWidth);
              const position = sPoint.clone().add(ePoint).divideScalar(2);

              const width = surfaceWidth * (rEndWidth - rStartWidth);

              const bottomHeight = surface.bottomHeight + rBottomHeight * surfaceHeight;
              const topHeight = surface.topHeight + rTopHeight * surfaceHeight;

              const decoration = decorationElement.buildOnSurface({ ...decorationEntry.parameters, position, width, rotationY, bottomHeight, topHeight }, lodLevel, context);
              if (decoration) decorations.add(decoration);
            }
          }
          object.add(decorations);
        }
        const objectItself = element.build(parameters, lodLevel, context);
        if (objectItself) object.add(objectItself);
        return object;
      };

      if (entry.parameters.placement?.type === "grid") {
        const objects = new Group();
        const points = createPointsGrid(entry.parameters.placement);
        for (const point of points) {
          const object = buildOneElement({ ...entry.parameters, position: point });
          if (object) objects.add(object);
        }
        return objects;
      }
      if (entry.parameters.placement?.type === "row") {
        const objects = new Group();
        const points = createPointsRow(entry.parameters.placement);
        for (const point of points) {
          const object = buildOneElement({ ...entry.parameters, position: point });
          if (object) objects.add(object);
        }
        return objects;
      }
      return buildOneElement(entry.parameters);
    };

    for (const entry of stationLayout.elements) {
      //
      const object = buildElement(entry);
      // Like tunnel features, station elements may omit a variant at a given LOD.
      if (object === null) continue;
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

/**
 * Function that creates grid of points in 2d space
 * @param {GridPlacementParameter} placement
 * @returns {Vector2[]} points
 */
function createPointsGrid(placement) {
  const points = [];
  const rowVector = new Vector2().copy(placement.gridPoints[1]).sub(placement.gridPoints[0]);
  const columnVector = new Vector2().copy(placement.gridPoints[2]).sub(placement.gridPoints[0]);

  for (let i = 0; i < placement.rows; i++) {
    for (let j = 0; j < placement.columns; j++) {
      const point = new Vector2()
        .copy(placement.gridPoints[0])
        .addScaledVector(rowVector, i / (placement.rows - 1))
        .addScaledVector(columnVector, j / (placement.columns - 1));
      points.push(point);
    }
  }

  return points;
}
/**
 * @typedef {object} GridPlacementParameter parameter to define paralellogram grid of elements.
 * @property {"grid"} type
 * @property {Vector2[]} gridPoints three poins that define grid vertices. First and second points define first row, first and third points define first column. Fourth vertix is automatically defined by first three.
 * @property {number} rows number of rows in grid (at least 2)
 * @property {number} columns number of columns in grid (at least 2)
 */

/**
 * Function that creates row of points in 2d space
 * @param {RowPlacementParameter} placement
 * @returns {Vector2[]} points
 */
function createPointsRow(placement) {
  const points = [];

  const rowVector = new Vector2().copy(placement.endPoint).sub(placement.startPoint);

  for (let i = 0; i < placement.elementsNumber; i++) {
    const point = new Vector2().copy(placement.startPoint).addScaledVector(rowVector, i / (placement.elementsNumber - 1));
    points.add(point);
  }

  return points;
}

/**
 * @typedef {object} RowPlacementParameter parameter to define row of elements.
 * @property {"row"} type
 * @property {Vector2} startPoint point from which to start element placement
 * @property {Vector2} endPoint point where last element is placed
 * @property {number} elementsNumber number of elements in row (at least 2)
 */
