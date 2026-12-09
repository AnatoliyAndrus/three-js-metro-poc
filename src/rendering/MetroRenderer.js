import * as THREE from "three";
import { Metro } from "../domain/Metro";
import { TunnelManager } from "./tunnels/TunnelManager";
import { TunnelStyleRegistry } from "./tunnels/TunnelStyleRegistry";
import { StationStyleRegistry } from "./stations/StationStyleRegistry";
import { StationLayoutRegistry } from "./stations/StationLayoutRegistry";
import { StationAssembler } from "./stations/StationAssembler";

export class MetroRenderer {
  #scene;
  tunnelManager;

  /**
   * @param {THREE.Scene} scene
   * @param {TunnelStyleRegistry} tunnelStyleRegistry
   * @param {StationStyleRegistry} stationStyleRegistry
   * @param {StationLayoutRegistry} stationLayoutRegistry
   */
  constructor(scene, tunnelStyleRegistry, stationStyleRegistry, stationLayoutRegistry) {
    this.#scene = scene;
    this.tunnelStyleRegistry = tunnelStyleRegistry;
    this.stationStyleRegistry = stationStyleRegistry;
    this.stationLayoutRegistry = stationLayoutRegistry;

    this.tunnelManager = new TunnelManager(this.tunnelStyleRegistry);
    this.stationAssembler = new StationAssembler(this.tunnelStyleRegistry, this.stationStyleRegistry, this.stationLayoutRegistry);
  }

  /**
   *
   * @param {Metro} metro
   */
  render(metro) {
    this.#scene.add(this.tunnelManager.createTunnels(metro));
    this.#scene.add(this.stationAssembler.buildMetroStations(metro));
  }
}
