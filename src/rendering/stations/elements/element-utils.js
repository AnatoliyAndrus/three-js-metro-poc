import { Group, Vector2 } from "three";
import { StationElement } from "./StationElement";

/**
 * Function that builds repeatable station elements, such as columns, in grid
 * It calls build method on element several times with adding "center" in XZ plane to parameters
 * @param {StationElement} element
 * @param {{ placement: GridPlacementParameter, [key: string]: * }} parameters contains placement for grid
 * @param {string} lodLevel
 * @param {import("../StationAssembler").StationElementBuildContext} context
 */
export function buildGrid(element, parameters, lodLevel, context) {
  const grid = new Group();

  const placement = parameters.placement;

  const rowVector = new Vector2().copy(placement.gridPoints[1]).sub(placement.gridPoints[0]);
  const columnVector = new Vector2().copy(placement.gridPoints[2]).sub(placement.gridPoints[0]);

  for (let i = 0; i < placement.rows; i++) {
    for (let j = 0; j < placement.columns; j++) {
      const center = new Vector2()
        .copy(placement.gridPoints[0])
        .addScaledVector(rowVector, i / (placement.rows - 1))
        .addScaledVector(columnVector, j / (placement.columns - 1));
      const elementInstance = element.build({ ...parameters, center }, lodLevel, context);
      grid.add(elementInstance);
    }
  }

  return grid;
}
/**
 * @typedef {object} GridPlacementParameter parameter to define paralellogram grid of elements.
 * @property {"grid"} type
 * @property {Vector2[]} gridPoints three poins that define grid vertices. First and second points define first row, first and third points define first column. Fourth vertix will be automatically defined by first three.
 * @property {number} rows number of rows in grid (at least 2)
 * @property {number} columns number of columns in grid (at least 2)
 */

/**
 * Function that builds repeatable station elements, such as columns, in row
 * It calls build method on element several times with adding "center" in XZ plane to parameters
 * @param {StationElement} element
 * @param {{ placement: RowPlacementParameter, [key: string]: * }} parameters
 * @param {string} lodLevel
 * @param {import("../StationAssembler").StationElementBuildContext} context
 */
export function buildRow(element, parameters, lodLevel, context) {
  const row = new Group();

  const placement = parameters.placement;

  const rowVector = new Vector2().copy(placement.endPoint).sub(placement.startPoint);

  for (let i = 0; i < placement.elementsNumber; i++) {
    const center = new Vector2().copy(placement.startPoint).addScaledVector(rowVector, i / (placement.elementsNumber - 1));
    const elementInstance = element.build({ ...parameters, center }, lodLevel, context);
    row.add(elementInstance);
  }

  return row;
}

/**
 * @typedef {object} RowPlacementParameter parameter to define row of elements.
 * @property {"row"} type
 * @property {Vector2} startPoint point from which to start element placement
 * @property {Vector2} endPoint point where last element is placed
 * @property {number} elementsNumber number of elements in row (at least 2)
 */

/**
 * Wrapper function to build element. It is needed, because some elements have specific placement rules, for example, same elements are placed in grid.
 * @param {StationElement} element
 * @param {*} parameters
 * @param {string} lodLevel
 * @param {StationElementBuildContext} context
 * @returns {Object3D}
 */
export function buildElement(element, parameters, lodLevel, context) {
  if (parameters.placement?.type === "grid") {
    return buildGrid(element, parameters, lodLevel, context);
  } else if (parameters.placement?.type === "row") {
    return buildRow(element, parameters, lodLevel, context);
  }
  return element.build(parameters, lodLevel, context);
}
