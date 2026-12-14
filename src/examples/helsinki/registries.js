import { StationStyleRegistry } from "../../rendering/stations/StationStyleRegistry";
import { StationLayoutRegistry } from "../../rendering/stations/StationLayoutRegistry";
import { createTestTunnelStyleRegistry } from "../tunnels/test-style-registry";
import { helsinkiStationStyle } from "./station-style";
import { layouts } from "./station-layouts";

export const tunnelStyleRegistry = createTestTunnelStyleRegistry();

/** Create a test registry whose only registered style is the default. */
export const stationStyleRegistry = new StationStyleRegistry(new Map([["default", helsinkiStationStyle]]));

/** Hand-authored Helsinki layouts keyed by MetroNode id. */
export const stationLayoutRegistry = new StationLayoutRegistry(layouts);
