import * as THREE from '../vendor/three.module.js';

export function createMaterials() {

  const facadeConcrete = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.78,
    metalness: 0.05,
    name: 'facadeConcrete'
  });

  const facadeDarkAccent = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.65,
    metalness: 0.25,
    name: 'facadeDarkAccent'
  });

  const accentOrange = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    roughness: 0.45,
    metalness: 0.12,
    name: 'accentOrange'
  });

  const curtainWallGlass = new THREE.MeshPhysicalMaterial({
    color: 0x1e293b,
    metalness: 0.85,
    roughness: 0.14,
    transmission: 0.65,
    transparent: true,
    opacity: 0.88,
    reflectivity: 0.9,
    name: 'curtainWallGlass'
  });

  const windowGlass = new THREE.MeshPhysicalMaterial({
    color: 0x233142,
    metalness: 0.8,
    roughness: 0.18,
    transparent: true,
    opacity: 0.82,
    reflectivity: 0.85,
    name: 'windowGlass'
  });

  const mullionDark = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.6,
    metalness: 0.6,
    name: 'mullionDark'
  });

  const rooftopConcrete = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.88,
    metalness: 0.02,
    name: 'rooftopConcrete'
  });

  const lawnGrass = new THREE.MeshStandardMaterial({
    color: 0x226b3a,
    roughness: 0.92,
    metalness: 0.0,
    name: 'lawnGrass'
  });

  const treeFoliage = new THREE.MeshStandardMaterial({
    color: 0x27592e,
    roughness: 0.82,
    metalness: 0.0,
    flatShading: false,
    name: 'treeFoliage'
  });

  const treeFoliageAlt = new THREE.MeshStandardMaterial({
    color: 0x1b4324,
    roughness: 0.85,
    metalness: 0.0,
    flatShading: false,
    name: 'treeFoliageAlt'
  });

  const foliageWarm = new THREE.MeshStandardMaterial({
    color: 0x3d6e36,
    roughness: 0.8,
    metalness: 0.0,
    name: 'foliageWarm'
  });

  const foliageDeep = new THREE.MeshStandardMaterial({
    color: 0x15361b,
    roughness: 0.88,
    metalness: 0.0,
    name: 'foliageDeep'
  });

  const treeBark = new THREE.MeshStandardMaterial({
    color: 0x3e2b1b,
    roughness: 0.94,
    metalness: 0.05,
    name: 'treeBark'
  });

  const treePit = new THREE.MeshStandardMaterial({
    color: 0x221811,
    roughness: 0.96,
    metalness: 0.0,
    name: 'treePit'
  });

  const roadAsphalt = new THREE.MeshStandardMaterial({
    color: 0x2c3545,
    roughness: 0.82,
    metalness: 0.06,
    name: 'roadAsphalt'
  });

  const roadCurb = new THREE.MeshStandardMaterial({
    color: 0x8a99ad,
    roughness: 0.72,
    metalness: 0.05,
    name: 'roadCurb'
  });

  const roadStripe = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.5,
    metalness: 0.05,
    name: 'roadStripe'
  });

  const sidewalkPaving = new THREE.MeshStandardMaterial({
    color: 0xa4b1c2,
    roughness: 0.68,
    metalness: 0.06,
    name: 'sidewalkPaving'
  });

  const entryPortico = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.65,
    metalness: 0.08,
    name: 'entryPortico'
  });

  const brassSignage = new THREE.MeshStandardMaterial({
    color: 0xd97706,
    metalness: 0.75,
    roughness: 0.32,
    name: 'brassSignage'
  });

  const doorWood = new THREE.MeshStandardMaterial({
    color: 0x6d3612,
    roughness: 0.58,
    metalness: 0.04,
    name: 'doorWood'
  });

  const doorFrame = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.52,
    metalness: 0.45,
    name: 'doorFrame'
  });

  const rooftopMEP = new THREE.MeshStandardMaterial({
    color: 0x64748b,
    metalness: 0.55,
    roughness: 0.42,
    name: 'rooftopMEP'
  });

  const waterTank = new THREE.MeshStandardMaterial({
    color: 0x0284c7,
    metalness: 0.4,
    roughness: 0.38,
    name: 'waterTank'
  });

  const blackboardGreen = new THREE.MeshStandardMaterial({
    color: 0x1a382d,
    roughness: 0.76,
    metalness: 0.02,
    name: 'blackboardGreen'
  });

  const dbEnclosure = new THREE.MeshStandardMaterial({
    color: 0xd1d5db,
    metalness: 0.35,
    roughness: 0.4,
    name: 'dbEnclosure'
  });

  const relayBlue = new THREE.MeshStandardMaterial({
    color: 0x1d4ed8,
    metalness: 0.1,
    roughness: 0.48,
    name: 'relayBlue'
  });

  const touchSensorRed = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    roughness: 0.38,
    emissive: 0xdc2626,
    emissiveIntensity: 0.2,
    name: 'touchSensorRed'
  });

  const floorSlabMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.7,
    metalness: 0.15,
    name: 'floorSlabMat'
  });

  const interiorWallMat = new THREE.MeshStandardMaterial({
    color: 0xf1f5f9,
    roughness: 0.82,
    metalness: 0.04,
    name: 'interiorWallMat'
  });

  const corridorFloorMat = new THREE.MeshStandardMaterial({
    color: 0xdde3ea,
    roughness: 0.38,
    metalness: 0.1,
    name: 'corridorFloorMat'
  });

  const labFloorMat = new THREE.MeshStandardMaterial({
    color: 0xc8d1dc,
    roughness: 0.45,
    metalness: 0.08,
    name: 'labFloorMat'
  });

  const classroomFloorMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.4,
    metalness: 0.06,
    name: 'classroomFloorMat'
  });

  const prototypeFloorMat = new THREE.MeshStandardMaterial({
    color: 0x0284c7,
    emissive: 0x0284c7,
    emissiveIntensity: 0.12,
    roughness: 0.35,
    metalness: 0.1,
    name: 'prototypeFloorMat'
  });

  const classroomWall = new THREE.MeshStandardMaterial({
    color: 0xfafafa,
    roughness: 0.85,
    name: 'classroomWall'
  });

  const polishedTiles = new THREE.MeshStandardMaterial({
    color: 0xeaeef4,
    roughness: 0.28,
    metalness: 0.1,
    name: 'polishedTiles'
  });

  const whiteboardMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.12,
    metalness: 0.02,
    name: 'whiteboardMat'
  });

  const woodDeskMat = new THREE.MeshStandardMaterial({
    color: 0xb58455,
    roughness: 0.52,
    metalness: 0.02,
    name: 'woodDeskMat'
  });

  const metalLegsMat = new THREE.MeshStandardMaterial({
    color: 0x1f2937,
    roughness: 0.6,
    metalness: 0.75,
    name: 'metalLegsMat'
  });

  const fanMotorMat = new THREE.MeshStandardMaterial({
    color: 0xf1f5f9,
    roughness: 0.38,
    metalness: 0.25,
    name: 'fanMotorMat'
  });

  const fanBladeMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.35,
    metalness: 0.15,
    name: 'fanBladeMat'
  });

  const ceilingLightOff = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    roughness: 0.4,
    metalness: 0.1,
    emissive: 0x000000,
    name: 'ceilingLightOff'
  });

  const ceilingLightOn = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.2,
    metalness: 0.0,
    emissive: 0xfffbeb,
    emissiveIntensity: 1.6,
    name: 'ceilingLightOn'
  });

  return {
    facadeConcrete,
    facadeDarkAccent,
    accentOrange,
    curtainWallGlass,
    windowGlass,
    mullionDark,
    mullionBlack: mullionDark,
    rooftopConcrete,
    lawnGrass,
    treeFoliage,
    treeFoliageAlt,
    roadAsphalt,
    roadCurb,
    foliageWarm,
    foliageDeep,
    treeBark,
    treePit,
    roadStripe,
    sidewalkPaving,
    entryPortico,
    brassSignage,
    doorWood,
    doorFrame,
    rooftopMEP,
    waterTank,
    blackboardGreen,
    dbEnclosure,
    relayBlue,
    touchSensorRed,
    floorSlabMat,
    interiorWallMat,
    corridorFloorMat,
    labFloorMat,
    classroomFloorMat,
    prototypeFloorMat,
    classroomWall,
    polishedTiles,
    whiteboardMat,
    woodDeskMat,
    metalLegsMat,
    fanMotorMat,
    fanBladeMat,
    ceilingLightOff,
    ceilingLightOn
  };
}
