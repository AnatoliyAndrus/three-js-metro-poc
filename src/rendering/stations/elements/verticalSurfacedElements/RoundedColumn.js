import { Vector2, Group, Mesh } from "three";
import { VerticalSurfacedElement } from "./VerticalSurfacedElement";
import { createVerticalSurface, rotateAndShiftVector } from "../element-utils";
import { CylinderGeometry } from "three";

export class RoundedColumn extends VerticalSurfacedElement {
  hasVerticalSurfaces = true;

  /**
   * Element that builds vertical column with rounded corners.
   * Note that wallMaterial must be present in each variant, while cornerMaterial is optional
   * @param {{variants: object, cornerRadius: number|undefined}} params
   */
  constructor({ variants, cornerRadius = 0 }) {
    super({ variants });
    this.cornerRadius = cornerRadius;
  }

  build(parameters, lodLevel, context) {
    if (!this.hasVariant(lodLevel)) return null;
    const variant = this.getVariant(lodLevel);

    const wallMaterial = variant.wallMaterial;
    if (!wallMaterial) throw new Error(`wallMaterial expected for lod level '${lodLevel}'`);
    // if there is no cornerMaterial, wallMaterial is used instead
    const cornerMaterial = variant.cornerMaterial ?? wallMaterial;

    const column = new Group();
    const definition = this.#getDefinition(parameters);

    for (let surface of definition.surfaces) {
      column.add(createVerticalSurface(surface, wallMaterial));
    }
    if (this.cornerRadius > 0) {
      let thetaStart = Math.PI;
      const cornerGeometry = new CylinderGeometry(this.cornerRadius, this.cornerRadius, parameters.topHeight - parameters.bottomHeight, variant.cornerSegments ?? 3, 1, true, 0, Math.PI / 2);
      for (let corner of definition.cornerCentres) {
        const mesh = new Mesh(cornerGeometry, cornerMaterial);
        mesh.position.set(corner.x, (parameters.topHeight + parameters.bottomHeight) / 2, corner.y);
        mesh.rotateY(thetaStart);
        thetaStart += Math.PI / 2;
        column.add(mesh);
      }
    }

    if (parameters.position) column.position.set(parameters.position.x, column.position.y, parameters.position.y);
    console.log(column.position);
    return column;
  }

  getVerticalSurfaces(parameters) {
    const definition = this.#getDefinition(parameters);

    const surfaces = definition.surfaces;
    surfaces.forEach((surface) => {
      rotateAndShiftVector(surface.start, definition.rotationY, definition.position);
      rotateAndShiftVector(surface.end, definition.rotationY, definition.position);
    });
    return surfaces;
  }

  #getDefinition(parameters) {
    const topHeight = parameters.topHeight;
    const bottomHeight = parameters.bottomHeight;
    const position = parameters.position ?? new Vector2(0, 0);
    const rotationY = parameters.rotationY ?? 0;

    const width = parameters.width ?? 1;
    const depth = parameters.depth ?? 1;

    const surface1 = { start: new Vector2(width / 2, -depth / 2 + this.cornerRadius), end: new Vector2(width / 2, depth / 2 - this.cornerRadius), topHeight, bottomHeight };
    const surface2 = { start: new Vector2(width / 2 - this.cornerRadius, depth / 2), end: new Vector2(-width / 2 + this.cornerRadius, depth / 2), topHeight, bottomHeight };
    const surface3 = { start: new Vector2(-width / 2, depth / 2 - this.cornerRadius), end: new Vector2(-width / 2, -depth / 2 + this.cornerRadius), topHeight, bottomHeight };
    const surface4 = { start: new Vector2(-width / 2 + this.cornerRadius, -depth / 2), end: new Vector2(width / 2 - this.cornerRadius, -depth / 2), topHeight, bottomHeight };

    const corner1 = new Vector2(-width / 2 + this.cornerRadius, -depth / 2 + this.cornerRadius);
    const corner2 = new Vector2(-width / 2 + this.cornerRadius, depth / 2 - this.cornerRadius);
    const corner3 = new Vector2(width / 2 - this.cornerRadius, depth / 2 - this.cornerRadius);
    const corner4 = new Vector2(width / 2 - this.cornerRadius, -depth / 2 + this.cornerRadius);
    return { surfaces: [surface1, surface2, surface3, surface4], cornerCentres: [corner1, corner2, corner3, corner4], rotationY, position };
  }
}
