import {
  BufferGeometry,
  Float32BufferAttribute,
  Group,
  Mesh,
} from "three";
import { StationElement } from "../StationElement";

/**
 * Rectangular raised platform with safety lines along both long sides.
 * Length runs along local Z, width across local X, and the layout center is X/Z.
 */
export class StationPlatform extends StationElement {
  constructor({ variants }) {
    super({ variants });
  }

  /**
   * @param {{center: import("three").Vector2, length: number, width: number, rotationY?: number,
   *          topHeight: number, bottomHeight: number, lineWidth: number,
   *          behindLineWidth: number}} parameters
   * @param {string} lodLevel
   * @returns {Group|null}
   */
  build(parameters, lodLevel) {
    const variant = this.getVariant(lodLevel);
    if (!variant) return null;

    const {
      center,
      length,
      width,
      rotationY = 0,
      topHeight,
      bottomHeight,
      lineWidth,
      behindLineWidth,
    } = parameters;

    const group = new Group();
    group.position.set(center.x, 0, center.y);
    group.rotation.y = rotationY;

    const halfLength = length / 2;
    const halfWidth = width / 2;
    const edgeInnerX = -halfWidth + behindLineWidth;
    const lineInnerX = edgeInnerX + lineWidth;
    const edgeOuterX = halfWidth - behindLineWidth;
    const lineOuterX = edgeOuterX - lineWidth;

    // Both edges have the dark strip at the edge and the safety line just behind it.
    // The five adjacent regions share edges, avoiding coplanar overlap and
    // eliminating the need for polygonOffset.
    group.add(
      createTopRegion(-halfWidth, edgeInnerX, halfLength, topHeight, variant.behindLineMaterial),
      createTopRegion(edgeInnerX, lineInnerX, halfLength, topHeight, variant.lineMaterial),
      createTopRegion(lineInnerX, lineOuterX, halfLength, topHeight, variant.platformMaterial),
      createTopRegion(lineOuterX, edgeOuterX, halfLength, topHeight, variant.lineMaterial),
      createTopRegion(edgeOuterX, halfWidth, halfLength, topHeight, variant.behindLineMaterial),
    );

    const sideMaterial = variant.sideMaterial;
    group.add(
      createSide(
        [
          [-halfWidth, bottomHeight, -halfLength],
          [halfWidth, bottomHeight, -halfLength],
          [halfWidth, topHeight, -halfLength],
          [-halfWidth, topHeight, -halfLength],
        ],
        [0, 0, -1],
        sideMaterial,
        true,
      ),
      createSide(
        [
          [-halfWidth, bottomHeight, halfLength],
          [halfWidth, bottomHeight, halfLength],
          [halfWidth, topHeight, halfLength],
          [-halfWidth, topHeight, halfLength],
        ],
        [0, 0, 1],
        sideMaterial,
      ),
      createSide(
        [
          [-halfWidth, bottomHeight, -halfLength],
          [-halfWidth, bottomHeight, halfLength],
          [-halfWidth, topHeight, halfLength],
          [-halfWidth, topHeight, -halfLength],
        ],
        [-1, 0, 0],
        sideMaterial,
      ),
      createSide(
        [
          [halfWidth, bottomHeight, -halfLength],
          [halfWidth, bottomHeight, halfLength],
          [halfWidth, topHeight, halfLength],
          [halfWidth, topHeight, -halfLength],
        ],
        [1, 0, 0],
        sideMaterial,
        true,
      ),
    );

    return group;
  }
}

function createTopRegion(minX, maxX, halfLength, height, material) {
  return createQuad(
    [
      [minX, height, -halfLength],
      [maxX, height, -halfLength],
      [maxX, height, halfLength],
      [minX, height, halfLength],
    ],
    [[minX, -halfLength], [maxX, -halfLength], [maxX, halfLength], [minX, halfLength]],
    [0, 1, 0],
    material,
    // Reverse the winding so the top face normal points upward.
    [0, 2, 1, 0, 3, 2],
  );
}

function createSide(points, normal, material, reverseWinding = false) {
  const [a, b, c] = points;
  const horizontalLength = Math.hypot(b[0] - a[0], b[2] - a[2]);
  const sideHeight = c[1] - b[1];
  return createQuad(
    points,
    [[0, 0], [horizontalLength, 0], [horizontalLength, sideHeight], [0, sideHeight]],
    normal,
    material,
    reverseWinding ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3],
  );
}

/** Make one textured quad with explicit normals and UV coordinates. */
function createQuad(points, uvs, normal, material, indices) {
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(points.flat(), 3));
  geometry.setAttribute("uv", new Float32BufferAttribute(uvs.flat(), 2));
  geometry.setAttribute(
    "normal",
    new Float32BufferAttribute([...normal, ...normal, ...normal, ...normal], 3),
  );
  geometry.setIndex(indices);
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
  return new Mesh(geometry, material);
}

