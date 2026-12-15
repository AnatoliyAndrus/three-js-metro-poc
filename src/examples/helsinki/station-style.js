import { StationStyle } from "../../rendering/stations/StationStyle";
import { Color, MeshStandardMaterial, RepeatWrapping, TextureLoader } from "three";
import { TunnelBedding } from "../../rendering/stations/elements/bedding/TunnelBedding";
import { StationPlatform } from "../../rendering/stations/elements/platform/StationPlatform";
import { RoundedColumn } from "../../rendering/stations/elements/verticalSurfacedElements/RoundedColumn";
import { Bench } from "../../rendering/stations/elements/verticalSurfacedElements/surfaceDecorations/Bench";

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
const paleBrickTexture = loadRepeatingTexture("../resources/textures/station/tile-pale-brick.jpg");
const verticalCornerDecoration = loadRepeatingTexture("../resources/textures/station/vertical-corner-decoration.jpg");
const benchSeatBrown = loadRepeatingTexture("../resources/textures/station/vertical-corner-decoration.jpg", 3, 3);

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

const roundedColumnMaterials = {
  wallMaterial: new MeshStandardMaterial({ map: paleBrickTexture }),
  cornerMaterial: new MeshStandardMaterial({ map: verticalCornerDecoration }),
};
const roundedColumn = new RoundedColumn({
  cornerRadius: 0.5,
  variants: {
    detailed: { ...roundedColumnMaterials, cornerSegments: 10 },
    medium: { ...roundedColumnMaterials, cornerSegments: 3 },
  },
});

const bench = new Bench({
  variants: {
    detailed: {
      seatMaterial: new MeshStandardMaterial({ map: benchSeatBrown }),
      baseMaterial: new MeshStandardMaterial({ color: new Color().setRGB(0.1, 0.1, 0.15), roughness: 0.4 }),
    },
  },
});

/** Shared Helsinki station appearance used by the hand-authored examples. */
export const helsinkiStationStyle = new StationStyle({
  elements: {
    bedding: ballastTunnelBedding,
    platform: helsinkiStationPlatform,
    roundedColumn: roundedColumn,
    bench: bench,
  },
});
