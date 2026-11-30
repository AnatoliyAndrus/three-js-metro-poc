import { BackSide, BoxGeometry, Color, Mesh, MeshBasicMaterial, MeshStandardMaterial, PointLight, Vector2 } from "three";
import { TunnelStyle } from "../../rendering/tunnels/TunnelStyle";
import { SymmetricShellFeature } from "../../rendering/tunnels/features/shells/SymmetricShellFeature";
import { FloorFeature } from "../../rendering/tunnels/features/FloorFeature";
import { LightsFeature } from "../../rendering/tunnels/features/LightsFeature";
import { LightPool } from "../../rendering/LightPool";
import { PipeFeature } from "../../rendering/tunnels/features/PipeFeature";
import { createRailsAndSleepers, createRoundProfile, getEllipseX, TRACK_FLOOR_OFFSET } from "./style-utils";

export function createTunnelStyle() {
  const floorOffset = TRACK_FLOOR_OFFSET;
  const floorHalfWidth = getEllipseX(2, 2, floorOffset);
  const detailedResolution = 1;
  const mediumResolution = 0.5;

  const shell = new SymmetricShellFeature({
    variants: {
      detailed: {
        halfProfile: [
          new Vector2(floorHalfWidth, floorOffset),
          new Vector2(1.82, -1.15),
          new Vector2(1.82, 0.75),
          new Vector2(1.55, 1.25),
          new Vector2(1.15, 1.5),
          new Vector2(0.55, 1.5),
          new Vector2(0, 1.5),
        ],
        resolution: detailedResolution,
        material: new MeshStandardMaterial({
          color: new Color().setRGB(0.22, 0.25, 0.28),
          roughness: 0.95,
          side: BackSide,
        }),
      },
      medium: {
        halfProfile: [
          new Vector2(floorHalfWidth, floorOffset),
          new Vector2(1.82, -1.15),
          new Vector2(1.82, 0.65),
          new Vector2(1.45, 1.5),
          new Vector2(0, 1.5),
        ],
        resolution: mediumResolution,
        material: new MeshStandardMaterial({
          color: new Color().setRGB(0.22, 0.25, 0.28),
          roughness: 0.95,
          side: BackSide,
        }),
      },
    },
  });

  const floor = new FloorFeature({
    profile: [new Vector2(floorHalfWidth, floorOffset), new Vector2(-floorHalfWidth, floorOffset)],
    variants: {
      detailed: {
        resolution: detailedResolution,
        material: new MeshStandardMaterial({ color: 0x514b43, roughness: 1 }),
      },
      medium: {
        resolution: mediumResolution,
        material: new MeshStandardMaterial({ color: 0x514b43, roughness: 1 }),
      },
    },
  });

  const { rails, sleepers } = createRailsAndSleepers(floorOffset, detailedResolution, mediumResolution);

  const pipeMaterial = new MeshStandardMaterial({ color: 0x090b0c, metalness: 0.65, roughness: 0.38 });
  const pipePoints = [
    [-1.7, -0.95],
    [-1.65, -0.4],
    [-1.48, 0.25],
    [-1.25, 0.85],
    [1.7, -0.95],
    [1.65, -0.4],
    [1.48, 0.25],
    [1.25, 0.85],
  ];
  const pipes = pipePoints.map(([x, y]) =>
    new PipeFeature({
      profile: createRoundProfile(0.055, 8),
      isLeft: x > 0,
      offset: new Vector2(x, y),
      variants: {
        detailed: { resolution: detailedResolution, material: pipeMaterial },
        medium: { resolution: mediumResolution, material: pipeMaterial },
      },
    }),
  );

  const lightPool = new LightPool(new PointLight(0xffd6a0, 3, 10, 1));
  const lightCasing = new Mesh(
    new BoxGeometry(0.18, 0.16, 0.45),
    new MeshBasicMaterial({ color: 0xffd68a, emissive: 0xffb347, emissiveIntensity: 1.6 }),
  );
  const createWallLights = (x) =>
    new LightsFeature({
      lightPool,
      lightRenderDistance: 40,
      variants: {
        detailed: {
          profilePoint: new Vector2(x, 0.3),
          resolution: 0.12,
          casing: lightCasing,
        },
      },
    });
  const wallLights = [createWallLights(-1.45), createWallLights(1.45)];

  return new TunnelStyle({
    segmentLength: 25,
    lodLevels: [
      { id: "detailed", distance: 0 },
      { id: "medium", distance: 50 },
      { id: "low", distance: 100 },
    ],
    segmentFeatures: [shell, floor, rails, sleepers, ...pipes, ...wallLights],
  });
}


