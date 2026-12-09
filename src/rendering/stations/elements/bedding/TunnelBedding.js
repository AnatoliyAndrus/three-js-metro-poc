import { BufferGeometry, Float32BufferAttribute, Mesh } from "three";
import { StationElement } from "../StationElement";

/**
 * One horizontal bedding surface spanning the tunnel mouths in a station.
 * Layout points are Vector2 values in station-local X/Z coordinates; list them
 * around the perimeter in clockwise order so the face normal points upward.
 */
export class TunnelBedding extends StationElement {
  constructor({ variants }) {
    super({ variants });
  }

  /**
   * @param {{points: import("three").Vector2[], height: number}} parameters
   * @param {string} lodLevel
   * @returns {Mesh|null}
   */
  build({ points, height }, lodLevel, context) {
    const variant = this.getVariant(lodLevel);
    if (!variant) return null;

    const positions = [];
    const uvs = [];
    for (const point of points) {
      // Layout X/Z coordinates double as UVs, keeping the texture aligned to
      // world dimensions instead of stretching it to fit the quadrilateral.
      positions.push(point.x, height, point.y);
      uvs.push(point.x, point.y);
    }

    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
    geometry.setAttribute("uv", new Float32BufferAttribute(uvs, 2));
    // Two triangles form the four-point surface. Clockwise X/Z points face +Y.
    geometry.setIndex([0, 1, 2, 0, 2, 3]);
    geometry.computeVertexNormals();
    geometry.computeBoundingBox();
    geometry.computeBoundingSphere();

    return new Mesh(geometry, variant.material);
  }
}
