import { TunnelStyleRegistry } from "../../rendering/tunnels/TunnelStyleRegistry";
import { createTunnelStyle as createDefaultTunnelStyle } from "./tunnel-style-2";
import { createTunnelStyle as createBrightTunnelStyle } from "./tunnel-style-3";

export function createTestTunnelStyleRegistry() {
  return new TunnelStyleRegistry(
    new Map([
      ["default", createDefaultTunnelStyle()],
      ["bright-style", createBrightTunnelStyle()],
    ]),
  );
}
