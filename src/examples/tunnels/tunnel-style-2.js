import {
  BackSide,
  BoxGeometry,
  Color,
  CylinderGeometry,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PointLight,
  RepeatWrapping,
  TextureLoader,
  Vector2,
  Vector3,
} from "three";
import { EllipticLinedShellFeature } from "../../rendering/tunnels/features/shells/EllipticLinedShellFeature";
import { TunnelStyle } from "../../rendering/tunnels/TunnelStyle";
import { LightsFeature } from "../../rendering/tunnels/features/LightsFeature";
import { LightPool } from "../../rendering/LightPool";
import { FloorFeature } from "../../rendering/tunnels/features/FloorFeature";
import { PipeFeature } from "../../rendering/tunnels/features/PipeFeature";
import { WalkingPathFeature } from "../../rendering/tunnels/features/WalkingPathFeature";
import { FireExitFeature } from "../../rendering/tunnels/features/FireExitFeature";
import { createFireExit } from "./fire-exit-room";
import { VerticalVentilationFeature } from "../../rendering/tunnels/features/VerticalVentilationFeature";
import { createRailsAndSleepers, createRoundProfile, getEllipseX, TRACK_FLOOR_OFFSET } from "./style-utils";

export function createTunnelStyle() {
  const loader = new TextureLoader();
  const ballastTexture = loader.load("../resources/textures/ballast.jpg");
  ballastTexture.wrapS = RepeatWrapping;
  ballastTexture.wrapT = RepeatWrapping;
  ballastTexture.repeat.set(0.5, 0.5);

  const concreteTexture = loader.load("../resources/textures/concrete.jpg");
  concreteTexture.wrapS = RepeatWrapping;
  concreteTexture.wrapT = RepeatWrapping;
  concreteTexture.repeat.set(0.5, 0.5);

  //specs
  const floorOffset = TRACK_FLOOR_OFFSET;
  const xRadius = 2;
  const yRadius = 2;

  const detailedResolution = 1;
  const mediumResolution = 0.5;

  const floorProfileX = getEllipseX(xRadius, yRadius, floorOffset);

  const linedShellFeature = new EllipticLinedShellFeature({
    xRadius,
    yRadius,
    floorOffset,
    variants: {
      detailed: {
        shell: {
          crossResolution: 2,
          resolution: detailedResolution,
          material: new MeshStandardMaterial({
            color: new Color().setRGB(0.3, 0.3, 0.5),
            side: BackSide,
            map: concreteTexture,
          }),
        },
        lining: {
          material: new MeshStandardMaterial({
            color: 0x70412d,
            metalness: 0.75,
            roughness: 0.85,
            flatShading: true,
          }),
          segmentNumber: 8,
          subSegmentsPerSegment: 2,
          segmentWidth: 0.15,
          segmentDepth: 0.2,
          subSegmentWidth: 0.07,
          subSegmentDepth: 0.1,
          crossSegmentWidth: 0.1,
          crossSegmentDepth: 0.2,
          crossSegmentResolution: 0.5,
        },
      },
      medium: {
        shell: {
          crossResolution: 0.5,
          resolution: mediumResolution,
          material: new MeshStandardMaterial({
            color: new Color().setRGB(0.3, 0.3, 0.5),
            side: BackSide,
            map: concreteTexture,
          }),
        },
      },
    },
  });

  const floor = new FloorFeature({
    profile: [new Vector2(floorProfileX, floorOffset), new Vector2(-floorProfileX, floorOffset)],
    variants: {
      detailed: {
        resolution: detailedResolution,
        material: new MeshStandardMaterial({
          color: new Color().setRGB(0.4, 0.4, 0.4),
          map: ballastTexture,
        }),
      },
      medium: {
        resolution: mediumResolution,
        material: new MeshStandardMaterial({
          color: new Color().setRGB(0.5, 0.5, 0.5),
        }),
      },
    },
  });

  const { rails, sleepers } = createRailsAndSleepers(floorOffset, detailedResolution, mediumResolution);

  const lightInstance = new PointLight(0xffd6a0, 3, 10, 1);
  const lights = new LightsFeature({
    lightPool: new LightPool(lightInstance),
    lightRenderDistance: 40,
    variants: {
      detailed: {
        profilePoint: new Vector2(xRadius - 0.4, 0),
        resolution: 0.1,
        casing: new Mesh(new BoxGeometry(0.2, 0.2, 0.5), new MeshBasicMaterial({ color: new Color(0.7, 0.7, 0.3), emissive: 0xffd6a0, emissiveIntensity: 1.8 })),
      },
    },
  });
  const walkwayMaterial = new MeshStandardMaterial({
    color: new Color().setRGB(0.1, 0.1, 0.15),
  });
  const walkingPath = new WalkingPathFeature({
    profile: [
      new Vector2(xRadius, floorOffset),
      new Vector2(getEllipseX(xRadius, yRadius, 0.5 + floorOffset), 0.5 + floorOffset),
      new Vector2(xRadius / 3, 0.5 + floorOffset),
      new Vector2(xRadius / 3, 0.4 + floorOffset),
      new Vector2(xRadius / 3 + 0.1, 0.3 + floorOffset),
      new Vector2(xRadius / 3 + 0.1, floorOffset),
    ],
    range: { startU: 0.2, endU: 0.8 },
    variants: {
      detailed: { resolution: detailedResolution, material: walkwayMaterial },
      medium: { resolution: mediumResolution, material: walkwayMaterial },
      // low: { resolution: 0.6, material: walkwayMaterial },
    },
  });

  const pipeMaterial = new MeshStandardMaterial({
    color: 0x3f4445,
  });
  const fastenerGeometry = new CylinderGeometry(0.2, 0.2, 0.1, 16, 1);
  fastenerGeometry.rotateX(Math.PI / 2);
  const fastenerMaterial = new MeshStandardMaterial({
    color: new Color().setRGB(0.1, 0.15, 0.1),
  });
  const pipeOffsetY = -0.5;
  const pipe1 = new PipeFeature({
    profile: createRoundProfile(0.15, 16),
    isLeft: false,
    offset: new Vector2(-getEllipseX(xRadius, yRadius, pipeOffsetY) + 0.3, pipeOffsetY),
    variants: {
      detailed: {
        resolution: detailedResolution,
        material: pipeMaterial,
        fastener: { geometry: fastenerGeometry, material: fastenerMaterial, resolution: 0.2 },
      },
      medium: {
        resolution: mediumResolution,
        material: pipeMaterial,
      },
    },
  });

  const fireExitYOffset = floorOffset + 0.5;
  const fireExit = new FireExitFeature({
    variants: {
      detailed: {
        entrance: {
          profile: [new Vector2(2, 0), new Vector2(2, 2), new Vector2(-2, 2), new Vector2(-2, 0)],
          material: new MeshStandardMaterial({ color: new Color().setRGB(0.5, 0.5, 0.5), side: BackSide, map: concreteTexture }),
        },
        roomInstance: createFireExit(Math.PI, new Vector3(2, 2, 2)),
      },
    },
    entranceDepth: 3,
    entranceOffset: new Vector2(getEllipseX(xRadius, yRadius, fireExitYOffset) - 0.4, fireExitYOffset),
    roomOffset: new Vector2(getEllipseX(xRadius, yRadius, fireExitYOffset) + 5.3, fireExitYOffset - 0.15),
    range: { startU: 0.1, endU: 0.9 },
  });

  const verticalVentilation = new VerticalVentilationFeature({
    variants: {
      detailed: {
        shaft: {
          profile: createRoundProfile(1, 16),
          resolution: 1,
          material: new MeshStandardMaterial({ color: 0x969696, side: BackSide, map: concreteTexture }),
        },
        fan: {
          scale: 0.4,
          material: new MeshStandardMaterial({ color: 0xcfcfcf, metalness: 0.3, roughness: 0.5 }),
        },
      },
    },
    range: { startU: 0.2, endU: 1 },
    spacing: 70,
    minLength: 50,
    shaftHeight: 6,
    shaftOffset: new Vector2(0, yRadius / 2),
  });

  return new TunnelStyle({
    segmentLength: 25,
    lodLevels: [
      { id: "detailed", distance: 0 },
      { id: "medium", distance: 50 },
      { id: "low", distance: 100 },
    ],
    segmentFeatures: [linedShellFeature, floor, lights, rails, sleepers, pipe1],
    tunnelFeatures: [walkingPath, fireExit, verticalVentilation],
  });
}

