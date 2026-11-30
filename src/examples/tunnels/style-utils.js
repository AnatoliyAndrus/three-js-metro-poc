import { ExtrudeGeometry, MeshStandardMaterial, Shape, Vector2 } from "three";
import { RailsFeature } from "../../rendering/tunnels/features/RailsFeature";
import { SleepersFeature } from "../../rendering/tunnels/features/SleepersFeature";

export const TRACK_FLOOR_OFFSET = -1.5;

export function getEllipseX(radiusX, radiusY, y) {
  return Math.abs(y) < radiusY ? Math.sqrt(1 - y ** 2 / radiusY ** 2) * radiusX : 0;
}

export function createRoundProfile(radius, numberOfPoints, startAngle = 0, endAngle = Math.PI * 2) {
  if (numberOfPoints === 1) return [new Vector2(Math.cos(startAngle) * radius, Math.sin(startAngle) * radius)];

  const points = [];
  for (let i = 0; i < numberOfPoints; i++) {
    const angle = (i * (endAngle - startAngle)) / (numberOfPoints - 1) + startAngle;
    points.push(new Vector2(Math.cos(angle) * radius, Math.sin(angle) * radius));
  }
  return points;
}

export function createRailsAndSleepers(floorOffset, detailedResolution, mediumResolution) {
  const railsMaterial = new MeshStandardMaterial({
    color: 0x615e5a,
    metalness: 0.7,
    roughness: 0.5,
  });
  const rails = new RailsFeature({
    offset: new Vector2(0, floorOffset),
    distanceBetween: 0.5,
    variants: {
      detailed: {
        profile: [new Vector2(0.04, 0), new Vector2(0.04, 0.02), new Vector2(0.025, 0.035), new Vector2(0.02, 0.055), new Vector2(0.025, 0.075), new Vector2(0.04, 0.09), new Vector2(0.04, 0.11)],
        resolution: detailedResolution,
        material: railsMaterial,
      },
      medium: {
        profile: [new Vector2(0.04, 0), new Vector2(0.04, 0.03), new Vector2(0.02, 0.06), new Vector2(0.04, 0.09)],
        resolution: mediumResolution,
        material: railsMaterial,
      },
    },
  });

  const sleepers = new SleepersFeature({
    profilePoint: new Vector2(0, 0.025 + floorOffset),
    variants: {
      detailed: {
        resolution: 4,
        geometry: createSleeperGeometry(),
        material: new MeshStandardMaterial({ color: 0x909396 }),
      },
    },
  });

  return { rails, sleepers };
}

function createSleeperGeometry() {
  const shape = new Shape([
    new Vector2(-0.35, -0.05),
    new Vector2(-0.35, 0.02),
    new Vector2(-0.3, 0.05),
    new Vector2(-0.15, 0.02),
    new Vector2(0.15, 0.02),
    new Vector2(0.3, 0.05),
    new Vector2(0.35, 0.02),
    new Vector2(0.35, -0.05),
  ]);
  shape.closePath();

  return new ExtrudeGeometry(shape, { depth: 0.1, bevelEnabled: false });
}
