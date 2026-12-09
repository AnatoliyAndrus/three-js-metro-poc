import { StationStyle } from "../../rendering/stations/StationStyle";
import { StationStyleRegistry } from "../../rendering/stations/StationStyleRegistry";
import { Vector2 } from "three";
import { StationLayout } from "../../rendering/stations/StationLayout";
import { StationLayoutRegistry } from "../../rendering/stations/StationLayoutRegistry";
import { MeshStandardMaterial, RepeatWrapping, TextureLoader } from "three";
import { TunnelBedding } from "../../rendering/stations/elements/bedding/TunnelBedding";
import { StationPlatform } from "../../rendering/stations/elements/platform/StationPlatform";
import { createTestTunnelStyleRegistry } from "../tunnels/test-style-registry";

const textureLoader = new TextureLoader();

function loadRepeatingTexture(path, repeatX = 1, repeatY = 1) {
  const texture = textureLoader.load(path);
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.repeat.set(repeatX, repeatY);
  return texture;
}

const ballastTexture = loadRepeatingTexture("../resources/textures/ballast.jpg", 0.5, 0.5);
const marbleTexture = loadRepeatingTexture("../resources/textures/platform/tile-marble.png");
const lineTexture = loadRepeatingTexture("../resources/textures/platform/tile-line.png");
const darkLineTexture = loadRepeatingTexture("../resources/textures/platform/tile-line-dark.png");
const concreteTexture = loadRepeatingTexture("../resources/textures/platform/polished-concrete.jpg");

/**
 * Helsinki example bedding element. Materials live here with the example
 * configuration; the element implementation itself only defines geometry.
 */
const ballastTunnelBedding = new TunnelBedding({
  variants: {
    detailed: {
      material: new MeshStandardMaterial({ color: 0xffffff, map: ballastTexture }),
    },
    medium: {
      material: new MeshStandardMaterial({ color: 0xffffff, map: ballastTexture }),
    },
    low: {
      material: new MeshStandardMaterial({ color: 0x777777 }),
    },
  },
});

const texturedPlatformMaterials = {
  platformMaterial: new MeshStandardMaterial({ map: marbleTexture }),
  lineMaterial: new MeshStandardMaterial({ map: lineTexture }),
  behindLineMaterial: new MeshStandardMaterial({ map: darkLineTexture }),
  sideMaterial: new MeshStandardMaterial({ map: concreteTexture }),
};

/** Helsinki example platform element, with untextured materials at far LOD. */
const helsinkiStationPlatform = new StationPlatform({
  variants: {
    detailed: texturedPlatformMaterials,
    medium: texturedPlatformMaterials,
    low: {
      platformMaterial: new MeshStandardMaterial({ color: 0xb9b8b2 }),
      lineMaterial: new MeshStandardMaterial({ color: 0xd8bd32 }),
      behindLineMaterial: new MeshStandardMaterial({ color: 0x555653 }),
      sideMaterial: new MeshStandardMaterial({ color: 0x777875 }),
    },
  },
});

/** Shared Helsinki station appearance used by the hand-authored examples. */
const helsinkiStationStyle = new StationStyle({
  elements: {
    bedding: ballastTunnelBedding,
    platform: helsinkiStationPlatform,
  },
});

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
]);

export const tunnelStyleRegistry = createTestTunnelStyleRegistry();

/** Create a test registry whose only registered style is the default. */
export const stationStyleRegistry = new StationStyleRegistry(new Map([["default", helsinkiStationStyle]]));

/** Hand-authored Helsinki layouts keyed by MetroNode id. */
export const stationLayoutRegistry = new StationLayoutRegistry(new Map([["rautatientori", rautatientoriLayout]]));
