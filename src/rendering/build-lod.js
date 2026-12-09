import { LOD } from "three";

export function buildLod(levels, buildLevel) {
  const lod = new LOD();

  for (const level of levels) {
    lod.addLevel(buildLevel(level.id), level.distance);
  }

  return lod;
}
