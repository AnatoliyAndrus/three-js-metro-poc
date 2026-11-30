import { Group } from "three";

export class JunctionFactory {
  create(config1, config2, lodLevel, featureAssembler1, featureAssembler2 = featureAssembler1, options = {}) {
    const group = new Group();

    const cutter1 = featureAssembler1.shellFeature.createCutter(config1.curve, lodLevel);
    const cutter2 = featureAssembler2.shellFeature.createCutter(config2.curve, lodLevel);

    const segment1 = featureAssembler1.buildJunctionSegment(config1.curve, lodLevel, { cutter: cutter2, isLeft: config1.isLeft, ...options });

    const segment2 = featureAssembler2.buildJunctionSegment(config2.curve, lodLevel, { cutter: cutter1, isLeft: config2.isLeft, verticalOffset: 0.0005, ...options });

    group.add(segment1, segment2);
    return group;
  }
}
