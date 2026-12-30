import { BufferGeometry, Float32BufferAttribute, Mesh, Vector2, Material } from "three";

/**
 * Create a vertical rectangular surface facing right from the direction
 * start -> end in the station's X/Z plane.
 * @param {{start: Vector2, end: Vector2, bottomHeight: number, topHeight: number}} definition
 * @param {Material} material
 * @returns {Mesh}
 */
export function createVerticalSurface(definition, material) {
  const { start, end, bottomHeight, topHeight } = definition;
  const length = start.distanceTo(end);
  const height = topHeight - bottomHeight;

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute([start.x, bottomHeight, start.y, start.x, topHeight, start.y, end.x, topHeight, end.y, end.x, bottomHeight, end.y], 3));
  geometry.setAttribute("uv", new Float32BufferAttribute([0, 0, 0, height, length, height, length, 0], 2));
  // This winding gives the face a normal to the right of start -> end.
  geometry.setIndex([0, 1, 2, 0, 2, 3]);
  geometry.computeVertexNormals();
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();

  return new Mesh(geometry, material);
}

export function rotateAndShiftVector(vector, angle, position) {
  // Match Object3D.rotateY when mapping local X/Z coordinates to X/Z.
  const x = vector.x * Math.cos(angle) + vector.y * Math.sin(angle) + position.x;
  const y = -vector.x * Math.sin(angle) + vector.y * Math.cos(angle) + position.y;

  vector.set(x, y);
  return vector;
}
