import { Vector2 } from "three";
import { StationLayout } from "../../rendering/stations/StationLayout";

const rautatientoriLayout = new StationLayout([
  {
    elementKey: "platform",
    parameters: {
      center: new Vector2(0, 0),
      length: 50,
      width: 20,
      rotationY: 0,
      topHeight: 0,
      bottomHeight: -1.5,
      lineWidth: 0.5,
      behindLineWidth: 1.0,
    },
  },
  {
    elementKey: "bedding",
    parameters: {
      points: [new Vector2(-13, -25), new Vector2(-13, 25), new Vector2(13, 25), new Vector2(13, -25)],
      height: -1.5,
    },
  },
  {
    elementKey: "roundedColumn",
    parameters: {
      width: 3,
      depth: 2,
      topHeight: 3,
      bottomHeight: 0,
      placement: {
        type: "grid",
        gridPoints: [new Vector2(-6, -20), new Vector2(6, -20), new Vector2(-6, 20)],
        rows: 2,
        columns: 6,
      },
      decorations: [
        {
          elementKey: "bench",
          parameters: {
            position: new Vector2(0, 0),
            rBottomHeight: 0,
            height: 1,
            rStartWidth: 0,
            rEndWidth: 1,
            surfaceNumbers: [1, 3],
          },
        },
      ],
      rotationY: 0,
    },
  },
  // {
  //   elementKey: "bench",
  //   parameters: {
  //     position: new Vector2(0, 0),
  //     bottomHeight: 0,
  //     width: 3,
  //   },
  // },
]);

export const layouts = new Map([["rautatientori", rautatientoriLayout]]);
