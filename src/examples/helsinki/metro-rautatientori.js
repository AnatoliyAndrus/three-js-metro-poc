import { Vector3 } from "three";
import { Metro } from "../../domain/Metro";
import { MetroNode } from "../../domain/MetroNode";
import { Port } from "../../domain/Port";

function createHelsinkiMetro() {
  const rautatientori = new MetroNode(new Vector3(0, 0, 0), undefined, "station", "rautatientori");

  const port1_1 = new Port(new Vector3(-10, 0, -25), new Vector3(0, -1, 0), rautatientori, "from", undefined, "rautatientori-1-1");
  const port1_2 = new Port(new Vector3(-10, 0, 25), new Vector3(0, -1, 0), rautatientori, "to", [port1_1], "rautatientori-1-2");

  const port2_1 = new Port(new Vector3(10, 0, -25), new Vector3(0, 1, 0), rautatientori, "to", undefined, "rautatientori-2-1");
  const port2_2 = new Port(new Vector3(10, 0, 25), new Vector3(0, 1, 0), rautatientori, "from", [port2_1], "rautatientori-2-2");

  const metro = new Metro([rautatientori], [port1_1, port1_2, port2_1, port2_2], []);

  return metro;
}

export const helsinkiMetro = createHelsinkiMetro();
