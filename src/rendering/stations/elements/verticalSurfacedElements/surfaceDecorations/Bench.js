import { ExtrudeGeometry, Vector2, Mesh, Group } from "three";
import { SurfaceDecoration } from "./SurfaceDecoration";
import { Shape } from "three";
import { BoxGeometry } from "three";

export class Bench extends SurfaceDecoration {
  /**
   * build method of bench depends on center, width and rotationY parameters, therefore element is repeatable
   */
  build(parameters, lodLevel, context) {
    const variant = this.getVariant(lodLevel);
    if (!variant) return null;

    const seatsProfile = new Shape([new Vector2(0, 0.8), new Vector2(0.05, 0.8), new Vector2(0.1, 0.4), new Vector2(0.4, 0.4), new Vector2(0.4, 0.35), new Vector2(0.05, 0.35)]);

    const position = parameters.position ?? new Vector2(0, 0);
    const width = parameters.width ?? 1;
    const bottomHeight = parameters.bottomHeight ?? 0;
    const rotationY = parameters.rotationY ?? 0;

    const seatsGeometry = new ExtrudeGeometry(seatsProfile, { depth: width, bevelEnabled: false });
    const seats = new Mesh(seatsGeometry, variant.seatMaterial);
    seats.position.setZ(-width / 2);
    console.log(seats);

    const base = new Mesh(new BoxGeometry(0.05, 0.05, width), variant.baseMaterial);

    base.position.set(0.15, 0.33, 0);
    const legGeometry = parameters.buildOnSurface ? new BoxGeometry(0.35, 0.04, 0.04) : new BoxGeometry(0.04, 0.35, 0.04);
    const leg1 = new Mesh(legGeometry, variant.baseMaterial);
    const leg2 = new Mesh(legGeometry, variant.baseMaterial);

    if (!parameters.buildOnSurface) {
      leg1.position.set(0.15, 0.175, -width / 2 + 0.05);
      leg2.position.set(0.15, 0.175, width / 2 - 0.05);
    } else {
      leg1.position.set(0.175, 0.31, -width / 2 + 0.05);
      leg2.position.set(0.175, 0.31, width / 2 - 0.05);
    }

    const bench = new Group();
    bench.add(seats, base, leg1, leg2);

    bench.position.set(position.x, bottomHeight, position.y);
    bench.rotateY(rotationY);

    return bench;
  }

  buildOnSurface(parameters, lodLevel, context) {
    return this.build({ ...parameters, buildOnSurface: true }, lodLevel, context);
  }
}
