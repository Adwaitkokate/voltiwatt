import * as THREE from '../vendor/three.module.js';
import { BUILDING_SPECS } from './modelSpecs.js';

export function createBuildingModel(materials) {
  const buildingRoot = new THREE.Group();
  buildingRoot.name = 'CampusBuilding_Root';

  const LENGTH = BUILDING_SPECS.LENGTH;
  const DEPTH = BUILDING_SPECS.DEPTH;
  const FLOOR_H = BUILDING_SPECS.FLOOR_HEIGHT;
  const TOTAL_FLOORS = BUILDING_SPECS.TOTAL_STOREYS;
  const PLINTH_H = BUILDING_SPECS.PLINTH_HEIGHT;
  const BAY_W = BUILDING_SPECS.BAY_MODULE_WIDTH;

  const lawnGeo = new THREE.PlaneGeometry(360, 240);
  const lawnMesh = new THREE.Mesh(lawnGeo, materials.lawnGrass);
  lawnMesh.rotation.x = -Math.PI / 2;
  lawnMesh.position.y = -0.05;
  lawnMesh.receiveShadow = true;
  buildingRoot.add(lawnMesh);

  const roadGeo = new THREE.PlaneGeometry(340, 28);
  const roadMesh = new THREE.Mesh(roadGeo, materials.roadAsphalt);
  roadMesh.rotation.x = -Math.PI / 2;
  roadMesh.position.set(0, 0.02, 34);
  roadMesh.receiveShadow = true;
  buildingRoot.add(roadMesh);

  const stripeGeo = new THREE.PlaneGeometry(6.0, 0.35);
  for (let sx = -150; sx <= 150; sx += 12) {
    if (Math.abs(sx) < 8) continue;
    const stripe = new THREE.Mesh(stripeGeo, materials.roadStripe);
    stripe.rotation.x = -Math.PI / 2;
    stripe.position.set(sx, 0.03, 34);
    buildingRoot.add(stripe);
  }

  const zebraBarGeo = new THREE.PlaneGeometry(1.0, 8.0);
  for (let zx = -6.0; zx <= 6.0; zx += 1.8) {
    const zebra1 = new THREE.Mesh(zebraBarGeo, materials.roadStripe);
    zebra1.rotation.x = -Math.PI / 2;
    zebra1.position.set(zx, 0.03, 27.5);
    buildingRoot.add(zebra1);

    const zebra2 = new THREE.Mesh(zebraBarGeo, materials.roadStripe);
    zebra2.rotation.x = -Math.PI / 2;
    zebra2.position.set(zx, 0.03, 40.5);
    buildingRoot.add(zebra2);
  }

  const curbGeo = new THREE.BoxGeometry(340, 0.35, 0.7);
  const curbMesh = new THREE.Mesh(curbGeo, materials.roadCurb);
  curbMesh.position.set(0, 0.18, 20.2);
  curbMesh.receiveShadow = true;
  buildingRoot.add(curbMesh);

  const sidewalkGeo = new THREE.BoxGeometry(340, 0.22, 5.5);
  const sidewalkMesh = new THREE.Mesh(sidewalkGeo, materials.sidewalkPaving);
  sidewalkMesh.position.set(0, 0.11, 17.1);
  sidewalkMesh.receiveShadow = true;
  buildingRoot.add(sidewalkMesh);

  const plazaGeo = new THREE.BoxGeometry(22, 0.24, 4.0);
  const plazaMesh = new THREE.Mesh(plazaGeo, materials.sidewalkPaving);
  plazaMesh.position.set(0, 0.12, 14.2);
  plazaMesh.receiveShadow = true;
  buildingRoot.add(plazaMesh);

  createLandscapeVegetation(buildingRoot, materials);

  const plinthGeo = new THREE.BoxGeometry(LENGTH + 2.0, PLINTH_H, DEPTH + 2.0);
  const plinthMesh = new THREE.Mesh(plinthGeo, materials.facadeDarkAccent);
  plinthMesh.position.set(0, PLINTH_H / 2, 0);
  plinthMesh.receiveShadow = true;
  buildingRoot.add(plinthMesh);

  const floorStoreys = [];
  const floorHitboxes = [];

  for (let f = 0; f < TOTAL_FLOORS; f++) {
    const baseElevation = PLINTH_H + f * FLOOR_H;
    const storeyGroup = new THREE.Group();
    storeyGroup.name = `Storey_${f}`;
    storeyGroup.userData = {
      floorNumber: f,
      baseElevation: baseElevation,
      targetY: 0,
      currentY: 0,
      targetOpacity: 1.0,
      currentOpacity: 1.0
    };
    storeyGroup.position.set(0, baseElevation, 0);

    const isTopFloor = (f === TOTAL_FLOORS - 1);
    const isSecondFloor = (f === 2);
    const isThirdFloor = (f === 3);

    const slabGeo = new THREE.BoxGeometry(LENGTH, 0.8, DEPTH);
    const slabMesh = new THREE.Mesh(slabGeo, materials.facadeDarkAccent);
    slabMesh.position.set(0, 0.4, 0);
    slabMesh.castShadow = true;
    slabMesh.receiveShadow = true;
    storeyGroup.add(slabMesh);

    const shellGroup = new THREE.Group();
    shellGroup.name = `StoreyShell_${f}`;

    const rearFacade = new THREE.Group();
    rearFacade.name = `RearFacade_${f}`;
    createModularRearFacadeBaySection(rearFacade, materials, -LENGTH / 2, LENGTH / 2, FLOOR_H, DEPTH);
    shellGroup.add(rearFacade);

    const westWallGeo = new THREE.BoxGeometry(0.8, FLOOR_H - 0.8, DEPTH);
    const westWall = new THREE.Mesh(westWallGeo, materials.facadeConcrete);
    westWall.position.set(-LENGTH / 2 + 0.4, (FLOOR_H + 0.8) / 2, 0);
    westWall.castShadow = true;
    westWall.receiveShadow = true;
    shellGroup.add(westWall);

    const eastWall = new THREE.Mesh(westWallGeo, materials.facadeConcrete);
    eastWall.position.set(LENGTH / 2 - 0.4, (FLOOR_H + 0.8) / 2, 0);
    eastWall.castShadow = true;
    eastWall.receiveShadow = true;
    shellGroup.add(eastWall);

    const frontFacade = new THREE.Group();
    frontFacade.name = `FrontFacade_${f}`;

    const shaft1X = BUILDING_SPECS.CURTAIN_SHAFT_WEST_X;
    const shaft2X = BUILDING_SPECS.CURTAIN_SHAFT_EAST_X;
    const shaftW = BUILDING_SPECS.CURTAIN_SHAFT_WIDTH;

    createModularFacadeBaySection(frontFacade, materials, -LENGTH / 2, shaft1X - shaftW / 2, FLOOR_H, DEPTH);

    createModularFacadeBaySection(frontFacade, materials, shaft1X + shaftW / 2, shaft2X - shaftW / 2, FLOOR_H, DEPTH);

    createModularFacadeBaySection(frontFacade, materials, shaft2X + shaftW / 2, LENGTH / 2, FLOOR_H, DEPTH);

    const shaftD = 3.6;
    const shaft1 = createCurtainWallSegment(materials, shaftW, FLOOR_H, shaftD);
    shaft1.position.set(shaft1X, FLOOR_H / 2, DEPTH / 2 + shaftD / 2 - 0.4);
    storeyGroup.add(shaft1);

    const shaft2 = createCurtainWallSegment(materials, shaftW, FLOOR_H, shaftD);
    shaft2.position.set(shaft2X, FLOOR_H / 2, DEPTH / 2 + shaftD / 2 - 0.4);
    storeyGroup.add(shaft2);

    const westTowerGeo = new THREE.BoxGeometry(6.0, FLOOR_H, DEPTH + 1.2);
    const westTower = new THREE.Mesh(westTowerGeo, materials.facadeConcrete);
    westTower.position.set(-LENGTH / 2 - 3.0, FLOOR_H / 2, 0);
    westTower.castShadow = true;
    storeyGroup.add(westTower);

    const eastTowerGeo = new THREE.BoxGeometry(4.0, FLOOR_H, DEPTH + 1.2);
    const eastTower = new THREE.Mesh(eastTowerGeo, materials.facadeConcrete);
    eastTower.position.set(LENGTH / 2 + 2.0, FLOOR_H / 2, 0);
    eastTower.castShadow = true;
    storeyGroup.add(eastTower);

    const eastPunchGeo = new THREE.BoxGeometry(0.6, FLOOR_H * 0.65, 3.2);
    const eastPunchWin = new THREE.Mesh(eastPunchGeo, materials.curtainWallGlass);
    eastPunchWin.position.set(LENGTH / 2 + 4.1, FLOOR_H / 2, 0);
    storeyGroup.add(eastPunchWin);

    for (let ry = 1.0; ry < FLOOR_H; ry += 2.0) {
      const revealGeo = new THREE.BoxGeometry(4.2, 0.08, DEPTH + 1.25);
      const revealMesh = new THREE.Mesh(revealGeo, materials.facadeDarkAccent);
      revealMesh.position.set(LENGTH / 2 + 2.0, ry, 0);
      storeyGroup.add(revealMesh);
    }

    const punchGeo = new THREE.BoxGeometry(0.6, FLOOR_H * 0.65, 3.2);
    const punchWin = new THREE.Mesh(punchGeo, materials.curtainWallGlass);
    punchWin.position.set(-LENGTH / 2 - 6.1, FLOOR_H / 2, 0);
    storeyGroup.add(punchWin);

    if (f === 0) {
      const porticoGroup = new THREE.Group();
      porticoGroup.name = 'GrandEntrancePortico';

      const canopyGeo = new THREE.BoxGeometry(11.0, 0.45, 4.8);
      const canopy = new THREE.Mesh(canopyGeo, materials.entryPortico);
      canopy.position.set(0, FLOOR_H - 0.25, DEPTH / 2 + 2.4);
      canopy.castShadow = true;
      canopy.receiveShadow = true;
      porticoGroup.add(canopy);

      const canTrimGeo = new THREE.BoxGeometry(11.4, 0.15, 5.0);
      const canTrim = new THREE.Mesh(canTrimGeo, materials.accentOrange);
      canTrim.position.set(0, FLOOR_H - 0.05, DEPTH / 2 + 2.4);
      porticoGroup.add(canTrim);

      const colGeo = new THREE.BoxGeometry(0.75, FLOOR_H - 0.45, 0.75);
      const leftCol = new THREE.Mesh(colGeo, materials.facadeConcrete);
      leftCol.position.set(-4.6, (FLOOR_H - 0.45) / 2, DEPTH / 2 + 4.2);
      leftCol.castShadow = true;
      porticoGroup.add(leftCol);

      const rightCol = new THREE.Mesh(colGeo, materials.facadeConcrete);
      rightCol.position.set(4.6, (FLOOR_H - 0.45) / 2, DEPTH / 2 + 4.2);
      rightCol.castShadow = true;
      porticoGroup.add(rightCol);

      const doorFrameMesh = new THREE.Mesh(new THREE.BoxGeometry(3.6, 3.2, 0.3), materials.doorFrame);
      doorFrameMesh.position.set(0, 1.6, DEPTH / 2 + 0.1);
      porticoGroup.add(doorFrameMesh);

      const doorGlassMesh = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.9, 0.1), materials.curtainWallGlass);
      doorGlassMesh.position.set(0, 1.6, DEPTH / 2 + 0.12);
      porticoGroup.add(doorGlassMesh);

      for (let st = 1; st <= 3; st++) {
        const stepMesh = new THREE.Mesh(
          new THREE.BoxGeometry(11.0 + st * 0.6, 0.18, 0.7),
          materials.facadeConcrete
        );
        stepMesh.position.set(0, -st * 0.18, DEPTH / 2 + 4.6 + st * 0.7);
        stepMesh.receiveShadow = true;
        porticoGroup.add(stepMesh);
      }

      const signBoard = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.65, 0.12), materials.facadeDarkAccent);
      signBoard.position.set(0, FLOOR_H + 0.4, DEPTH / 2 + 2.4);
      porticoGroup.add(signBoard);

      const signTextPill = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.45, 0.16), materials.brassSignage);
      signTextPill.position.set(0, FLOOR_H + 0.4, DEPTH / 2 + 2.42);
      porticoGroup.add(signTextPill);

      storeyGroup.add(porticoGroup);
    }

    shellGroup.add(frontFacade);
    storeyGroup.add(shellGroup);
    storeyGroup.userData.shellGroup = shellGroup;
    storeyGroup.userData.frontFacade = frontFacade;
    storeyGroup.userData.rearFacade = rearFacade;

    if (isTopFloor) {
      const trimThick = BUILDING_SPECS.ORANGE_TRIM_THICKNESS;
      const trimDepth = 2.4;

      const topOrangeBeamGeo = new THREE.BoxGeometry(LENGTH + 6.0, trimThick, trimDepth);
      const topOrangeBeam = new THREE.Mesh(topOrangeBeamGeo, materials.accentOrange);
      topOrangeBeam.position.set(0, FLOOR_H - trimThick / 2, DEPTH / 2 + 0.6);
      topOrangeBeam.castShadow = true;
      storeyGroup.add(topOrangeBeam);

      const returnGeo = new THREE.BoxGeometry(trimDepth, trimThick, DEPTH + 1.2);
      const westReturn = new THREE.Mesh(returnGeo, materials.accentOrange);
      westReturn.position.set(-LENGTH / 2 - 3.0, FLOOR_H - trimThick / 2, 0);
      storeyGroup.add(westReturn);

      const eastReturn = new THREE.Mesh(returnGeo, materials.accentOrange);
      eastReturn.position.set(LENGTH / 2 + 0.8, FLOOR_H - trimThick / 2, 0);
      storeyGroup.add(eastReturn);

      const roofSurfaceGeo = new THREE.BoxGeometry(LENGTH + 2.0, 0.4, DEPTH + 2.0);
      const roofSurface = new THREE.Mesh(roofSurfaceGeo, materials.rooftopConcrete);
      roofSurface.position.set(0, FLOOR_H + 0.2, 0);
      roofSurface.receiveShadow = true;
      storeyGroup.add(roofSurface);

      const parapetGeo = new THREE.BoxGeometry(LENGTH + 2.0, 1.4, 0.6);
      const frontParapet = new THREE.Mesh(parapetGeo, materials.facadeConcrete);
      frontParapet.position.set(0, FLOOR_H + 0.9, DEPTH / 2);
      storeyGroup.add(frontParapet);

      const backParapet = new THREE.Mesh(parapetGeo, materials.facadeConcrete);
      backParapet.position.set(0, FLOOR_H + 0.9, -DEPTH / 2);
      storeyGroup.add(backParapet);

      const sideParapetGeo = new THREE.BoxGeometry(0.6, 1.4, DEPTH);
      const westParapet = new THREE.Mesh(sideParapetGeo, materials.facadeConcrete);
      westParapet.position.set(-LENGTH / 2, FLOOR_H + 0.9, 0);
      storeyGroup.add(westParapet);

      const eastParapet = new THREE.Mesh(sideParapetGeo, materials.facadeConcrete);
      eastParapet.position.set(LENGTH / 2, FLOOR_H + 0.9, 0);
      storeyGroup.add(eastParapet);

      const penthouseGeo = new THREE.BoxGeometry(14.0, 4.2, 16.0);
      const penthouse = new THREE.Mesh(penthouseGeo, materials.facadeConcrete);
      penthouse.position.set(-LENGTH / 2 + 10.0, FLOOR_H + 2.3, -2.0);
      penthouse.castShadow = true;
      storeyGroup.add(penthouse);

      const pentTrimGeo = new THREE.BoxGeometry(14.6, 0.6, 16.6);
      const pentTrim = new THREE.Mesh(pentTrimGeo, materials.accentOrange);
      pentTrim.position.set(-LENGTH / 2 + 10.0, FLOOR_H + 4.5, -2.0);
      storeyGroup.add(pentTrim);

      const centerPentGeo = new THREE.BoxGeometry(10.0, 3.6, 12.0);
      const centerPent = new THREE.Mesh(centerPentGeo, materials.facadeConcrete);
      centerPent.position.set(22.0, FLOOR_H + 2.0, -1.0);
      centerPent.castShadow = true;
      storeyGroup.add(centerPent);

      const tankGeo = new THREE.CylinderGeometry(1.6, 1.6, 3.2, 16);
      for (let t = 0; t < 2; t++) {
        const tank = new THREE.Mesh(tankGeo, materials.waterTank);
        tank.position.set(38.0 + t * 4.2, FLOOR_H + 2.2, -4.0);
        tank.castShadow = true;
        storeyGroup.add(tank);

        const cradle = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.6, 3.6), materials.metalLegsMat);
        cradle.position.set(38.0 + t * 4.2, FLOOR_H + 0.5, -4.0);
        storeyGroup.add(cradle);
      }

      const chillerGeo = new THREE.BoxGeometry(3.2, 2.2, 2.4);
      for (let c = 0; c < 3; c++) {
        const chiller = new THREE.Mesh(chillerGeo, materials.rooftopMEP);
        chiller.position.set(-20.0 + c * 4.8, FLOOR_H + 1.5, -4.0);
        chiller.castShadow = true;
        storeyGroup.add(chiller);

        const fanDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.2, 12), materials.metalLegsMat);
        fanDisc.position.set(-20.0 + c * 4.8, FLOOR_H + 2.7, -4.0);
        storeyGroup.add(fanDisc);
      }
    }

    const vertTrimGeo = new THREE.BoxGeometry(1.6, FLOOR_H, 1.8);
    const westVertTrim = new THREE.Mesh(vertTrimGeo, materials.accentOrange);
    westVertTrim.position.set(-76.5, FLOOR_H / 2, DEPTH / 2 + 0.6);
    storeyGroup.add(westVertTrim);

    const hitGeo = new THREE.BoxGeometry(LENGTH + 6, FLOOR_H, DEPTH + 6);
    const hitMat = new THREE.MeshBasicMaterial({
      color: isSecondFloor ? 0x0284c7 : 0x38bdf8,
      transparent: true,
      opacity: 0.0
    });
    const hitMesh = new THREE.Mesh(hitGeo, hitMat);
    hitMesh.position.set(0, FLOOR_H / 2, 0);
    hitMesh.name = `FloorHitbox_${f}`;
    hitMesh.userData = {
      type: 'FLOOR_SELECTION',
      floorNumber: f,
      floorName: f === 0 ? 'Ground Floor' : f === 1 ? 'First Floor' : f === 2 ? 'Second Floor' : f === 3 ? 'Third Floor' : 'Fourth Floor / Terrace',
      hasBlueprint: isSecondFloor || isThirdFloor,
      isPrototypeFloor: isSecondFloor,
      storeyGroup: storeyGroup
    };
    storeyGroup.add(hitMesh);
    floorHitboxes.push(hitMesh);

    buildingRoot.add(storeyGroup);
    floorStoreys.push(storeyGroup);
  }

  const extractionController = {
    root: buildingRoot,
    floorStoreys,
    floorHitboxes,
    selectedFloor: null,

    setExplodedFloor(targetFloorNumber) {
      this.selectedFloor = targetFloorNumber;

      floorStoreys.forEach((storey, index) => {
        if (targetFloorNumber === null) {

          storey.userData.targetY = 0;
          storey.userData.targetOpacity = 1.0;
          if (storey.userData.frontFacade) {
            storey.userData.frontFacade.visible = true;
          }
          if (storey.userData.rearFacade) {
            storey.userData.rearFacade.visible = true;
          }
        } else if (index === targetFloorNumber) {

          storey.userData.targetY = 0;
          storey.userData.targetOpacity = 1.0;

          if (storey.userData.frontFacade) {
            storey.userData.frontFacade.visible = false;
          }
          if (storey.userData.rearFacade) {
            storey.userData.rearFacade.visible = true;
          }
        } else if (index > targetFloorNumber) {

          const delta = (index - targetFloorNumber);
          storey.userData.targetY = 16 + delta * 7;
          storey.userData.targetOpacity = 0.2;
          if (storey.userData.frontFacade) {
            storey.userData.frontFacade.visible = true;
          }
          if (storey.userData.rearFacade) {
            storey.userData.rearFacade.visible = true;
          }
        } else {

          const delta = (targetFloorNumber - index);
          storey.userData.targetY = -(9 + delta * 5);
          storey.userData.targetOpacity = 0.28;
          if (storey.userData.frontFacade) {
            storey.userData.frontFacade.visible = true;
          }
          if (storey.userData.rearFacade) {
            storey.userData.rearFacade.visible = true;
          }
        }
      });
    },

    update(delta = 0.016) {
      const lerpSpeed = 0.085;
      floorStoreys.forEach(storey => {
        storey.userData.currentY += (storey.userData.targetY - storey.userData.currentY) * lerpSpeed;
        storey.position.y = (storey.userData.baseElevation) + storey.userData.currentY;

        storey.userData.currentOpacity += (storey.userData.targetOpacity - storey.userData.currentOpacity) * lerpSpeed;
        if (storey.userData.materialsList) {
          storey.userData.materialsList.forEach(mat => {
            mat.opacity = storey.userData.currentOpacity;
          });
        }
      });
    }
  };

  buildingRoot.userData = {
    extractionController,
    floorHitboxes,
    floorStoreys,
    totalHeight: FLOOR_H * TOTAL_FLOORS,
    length: LENGTH,
    depth: DEPTH
  };

  return buildingRoot;
}

function createModularFacadeBaySection(parentGroup, materials, startX, endX, floorH, buildingDepth) {
  const sectionW = endX - startX;
  if (sectionW <= 2) return;

  const bayModuleW = BUILDING_SPECS.BAY_MODULE_WIDTH;
  const numBays = Math.max(1, Math.round(sectionW / bayModuleW));
  const actualBayW = sectionW / numBays;

  const zWall = buildingDepth / 2 - 0.4;
  const zWin = buildingDepth / 2 + 0.1;
  const zPilaster = buildingDepth / 2 + 0.35;

  const spandrelH = BUILDING_SPECS.SPANDREL_HEIGHT;
  const windowH = BUILDING_SPECS.WINDOW_HEIGHT;
  const lintelH = floorH - 0.8 - spandrelH - windowH;

  const ySpandrel = 0.8 + spandrelH / 2;
  const yWindow = 0.8 + spandrelH + windowH / 2;
  const yLintel = 0.8 + spandrelH + windowH + lintelH / 2;

  for (let b = 0; b < numBays; b++) {
    const bayCenterX = startX + b * actualBayW + actualBayW / 2;

    const spandrelGeo = new THREE.BoxGeometry(actualBayW - 0.1, spandrelH, 0.6);
    const spandrelMesh = new THREE.Mesh(spandrelGeo, materials.facadeConcrete);
    spandrelMesh.position.set(bayCenterX, ySpandrel, zWall);
    spandrelMesh.castShadow = true;
    parentGroup.add(spandrelMesh);

    const winGeo = new THREE.BoxGeometry(actualBayW - 0.6, windowH, 0.25);
    const winMesh = new THREE.Mesh(winGeo, materials.windowGlass);
    winMesh.position.set(bayCenterX, yWindow, zWin);
    parentGroup.add(winMesh);

    const hMullionGeo = new THREE.BoxGeometry(actualBayW - 0.6, 0.1, 0.3);
    const hMullion = new THREE.Mesh(hMullionGeo, materials.mullionDark);
    hMullion.position.set(bayCenterX, yWindow, zWin + 0.05);
    parentGroup.add(hMullion);

    if (lintelH > 0.1) {
      const lintelGeo = new THREE.BoxGeometry(actualBayW - 0.1, lintelH, 0.6);
      const lintelMesh = new THREE.Mesh(lintelGeo, materials.facadeConcrete);
      lintelMesh.position.set(bayCenterX, yLintel, zWall);
      parentGroup.add(lintelMesh);
    }

    const pilasterGeo = new THREE.BoxGeometry(BUILDING_SPECS.PILASTER_WIDTH, floorH - 0.8, 0.7);
    const pilasterMesh = new THREE.Mesh(pilasterGeo, materials.facadeConcrete);
    pilasterMesh.position.set(startX + b * actualBayW, (floorH + 0.8) / 2, zPilaster);
    pilasterMesh.castShadow = true;
    parentGroup.add(pilasterMesh);
  }

  const endPilasterGeo = new THREE.BoxGeometry(BUILDING_SPECS.PILASTER_WIDTH, floorH - 0.8, 0.7);
  const endPilasterMesh = new THREE.Mesh(endPilasterGeo, materials.facadeConcrete);
  endPilasterMesh.position.set(endX, (floorH + 0.8) / 2, zPilaster);
  endPilasterMesh.castShadow = true;
  parentGroup.add(endPilasterMesh);
}

function createCurtainWallSegment(materials, width, height, depth) {
  const seg = new THREE.Group();

  const glassGeo = new THREE.BoxGeometry(width - 0.4, height - 0.4, depth);
  const glass = new THREE.Mesh(glassGeo, materials.curtainWallGlass);
  glass.position.set(0, height / 2, 0);
  glass.castShadow = true;
  seg.add(glass);

  const finGeo = new THREE.BoxGeometry(0.5, height, depth + 0.4);
  const leftFin = new THREE.Mesh(finGeo, materials.mullionDark);
  leftFin.position.set(-width / 2 + 0.25, height / 2, 0);
  seg.add(leftFin);

  const rightFin = leftFin.clone();
  rightFin.position.x = width / 2 - 0.25;
  seg.add(rightFin);

  const divGeo = new THREE.BoxGeometry(width, 0.45, depth + 0.2);
  const div = new THREE.Mesh(divGeo, materials.facadeDarkAccent);
  div.position.set(0, 0.2, 0);
  seg.add(div);

  return seg;
}

function createModularRearFacadeBaySection(parentGroup, materials, startX, endX, floorH, buildingDepth) {
  const sectionW = endX - startX;
  if (sectionW <= 2) return;

  const bayModuleW = BUILDING_SPECS.BAY_MODULE_WIDTH;
  const numBays = Math.max(1, Math.round(sectionW / bayModuleW));
  const actualBayW = sectionW / numBays;

  const zWall = -buildingDepth / 2 + 0.3;
  const zWin = -buildingDepth / 2 + 0.15;
  const zPilaster = -buildingDepth / 2 - 0.05;

  const spandrelH = 2.0;
  const windowH = 3.4;
  const lintelH = floorH - 0.8 - spandrelH - windowH;

  const ySpandrel = 0.8 + spandrelH / 2;
  const yWindow = 0.8 + spandrelH + windowH / 2;
  const yLintel = 0.8 + spandrelH + windowH + lintelH / 2;

  for (let b = 0; b < numBays; b++) {
    const bayCenterX = startX + b * actualBayW + actualBayW / 2;

    const spandrelGeo = new THREE.BoxGeometry(actualBayW + 0.02, spandrelH, 0.6);
    const spandrelMesh = new THREE.Mesh(spandrelGeo, materials.facadeConcrete);
    spandrelMesh.position.set(bayCenterX, ySpandrel, zWall);
    spandrelMesh.castShadow = true;
    spandrelMesh.receiveShadow = true;
    parentGroup.add(spandrelMesh);

    const winGeo = new THREE.BoxGeometry(actualBayW - 0.4, windowH, 0.25);
    const winMesh = new THREE.Mesh(winGeo, materials.windowGlass);
    winMesh.position.set(bayCenterX, yWindow, zWin);
    parentGroup.add(winMesh);

    const hMullionGeo = new THREE.BoxGeometry(actualBayW - 0.4, 0.1, 0.3);
    const hMullion = new THREE.Mesh(hMullionGeo, materials.mullionDark);
    hMullion.position.set(bayCenterX, yWindow, zWin - 0.05);
    parentGroup.add(hMullion);

    if (lintelH > 0.1) {
      const lintelGeo = new THREE.BoxGeometry(actualBayW + 0.02, lintelH, 0.6);
      const lintelMesh = new THREE.Mesh(lintelGeo, materials.facadeConcrete);
      lintelMesh.position.set(bayCenterX, yLintel, zWall);
      lintelMesh.castShadow = true;
      lintelMesh.receiveShadow = true;
      parentGroup.add(lintelMesh);
    }

    const pilasterGeo = new THREE.BoxGeometry(BUILDING_SPECS.PILASTER_WIDTH, floorH - 0.8, 0.65);
    const pilasterMesh = new THREE.Mesh(pilasterGeo, materials.facadeConcrete);
    pilasterMesh.position.set(startX + b * actualBayW, (floorH + 0.8) / 2, zPilaster);
    pilasterMesh.castShadow = true;
    pilasterMesh.receiveShadow = true;
    parentGroup.add(pilasterMesh);
  }

  const endPilasterGeo = new THREE.BoxGeometry(BUILDING_SPECS.PILASTER_WIDTH, floorH - 0.8, 0.65);
  const endPilaster = new THREE.Mesh(endPilasterGeo, materials.facadeConcrete);
  endPilaster.position.set(endX, (floorH + 0.8) / 2, zPilaster);
  endPilaster.castShadow = true;
  endPilaster.receiveShadow = true;
  parentGroup.add(endPilaster);
}

function createLandscapeVegetation(group, materials) {
  const treesGroup = new THREE.Group();
  treesGroup.name = 'SurroundingVegetation';

  const treeConfigs = [
    { x: -82, z: 25.5, s: 1.15, type: 'SHADE' },
    { x: -68, z: 26.5, s: 1.30, type: 'AVENUE' },
    { x: -52, z: 25.0, s: 1.10, type: 'SHADE' },
    { x: -36, z: 26.0, s: 1.25, type: 'AVENUE' },
    { x: -20, z: 25.5, s: 1.35, type: 'SHADE' },
    { x: 20,  z: 25.5, s: 1.35, type: 'SHADE' },
    { x: 36,  z: 26.0, s: 1.25, type: 'AVENUE' },
    { x: 52,  z: 25.0, s: 1.10, type: 'SHADE' },
    { x: 68,  z: 26.5, s: 1.30, type: 'AVENUE' },
    { x: 84,  z: 25.5, s: 1.20, type: 'SHADE' },

    { x: -96, z: 12,   s: 1.35, type: 'SHADE' },
    { x: -98, z: -8,   s: 1.25, type: 'SHADE' },
    { x: -94, z: -24,  s: 1.30, type: 'AVENUE' },
    { x: -58, z: -34,  s: 1.20, type: 'SHADE' },
    { x: -18, z: -35,  s: 1.40, type: 'SHADE' },
    { x: 28,  z: -34,  s: 1.30, type: 'SHADE' },
    { x: 68,  z: -33,  s: 1.35, type: 'AVENUE' },
    { x: 96,  z: 14,   s: 1.25, type: 'SHADE' },
    { x: 98,  z: -10,  s: 1.35, type: 'SHADE' }
  ];

  const leafSphereGeo = new THREE.IcosahedronGeometry(1.0, 2);
  const trunkGeo = new THREE.CylinderGeometry(0.24, 0.42, 4.8, 8);
  const boughGeo = new THREE.CylinderGeometry(0.12, 0.20, 2.2, 6);
  const pitGeo = new THREE.CylinderGeometry(1.4, 1.5, 0.15, 12);

  treeConfigs.forEach(cfg => {
    const tree = new THREE.Group();
    tree.position.set(cfg.x, 0, cfg.z);
    const s = cfg.s;

    const pit = new THREE.Mesh(pitGeo, materials.treePit);
    pit.scale.set(s, 1.0, s);
    pit.position.y = 0.08;
    pit.receiveShadow = true;
    tree.add(pit);

    const trunk = new THREE.Mesh(trunkGeo, materials.treeBark);
    trunk.scale.set(s, s, s);
    trunk.position.y = 2.4 * s;
    trunk.castShadow = true;
    trunk.receiveShadow = true;
    tree.add(trunk);

    const bough1 = new THREE.Mesh(boughGeo, materials.treeBark);
    bough1.scale.set(s, s, s);
    bough1.position.set(0.35 * s, 3.8 * s, 0);
    bough1.rotation.z = -0.55;
    bough1.castShadow = true;
    tree.add(bough1);

    const bough2 = new THREE.Mesh(boughGeo, materials.treeBark);
    bough2.scale.set(s, s, s);
    bough2.position.set(-0.30 * s, 4.0 * s, 0.2 * s);
    bough2.rotation.z = 0.50;
    bough2.rotation.y = 0.60;
    bough2.castShadow = true;
    tree.add(bough2);

    const crown = new THREE.Group();

    if (cfg.type === 'AVENUE') {

      const clusters = [
        { x: 0,    y: 4.8, z: 0,    rx: 2.1, ry: 2.8, rz: 2.1, mat: materials.foliageDeep },
        { x: 0.2,  y: 6.2, z: 0.1,  rx: 1.8, ry: 2.6, rz: 1.8, mat: materials.treeFoliage },
        { x: -0.1, y: 7.6, z: -0.1, rx: 1.4, ry: 2.2, rz: 1.4, mat: materials.foliageWarm },
        { x: 0,    y: 8.8, z: 0,    rx: 0.9, ry: 1.6, rz: 0.9, mat: materials.foliageWarm }
      ];

      clusters.forEach(cl => {
        const mesh = new THREE.Mesh(leafSphereGeo, cl.mat);
        mesh.position.set(cl.x * s, cl.y * s, cl.z * s);
        mesh.scale.set(cl.rx * s, cl.ry * s, cl.rz * s);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        crown.add(mesh);
      });
    } else {

      const clusters = [
        { x: 0,     y: 5.0, z: 0,     rx: 3.2, ry: 2.2, rz: 3.0, mat: materials.foliageDeep },
        { x: 1.5,   y: 5.6, z: 0.8,   rx: 2.4, ry: 1.9, rz: 2.2, mat: materials.treeFoliage },
        { x: -1.4,  y: 5.4, z: -0.6,  rx: 2.5, ry: 1.8, rz: 2.3, mat: materials.treeFoliageAlt },
        { x: 0.4,   y: 6.4, z: -1.0,  rx: 2.0, ry: 1.6, rz: 2.0, mat: materials.foliageWarm },
        { x: -0.5,  y: 6.5, z: 0.9,   rx: 2.1, ry: 1.7, rz: 1.9, mat: materials.foliageWarm },
        { x: 0,     y: 7.2, z: 0,     rx: 1.6, ry: 1.3, rz: 1.6, mat: materials.foliageWarm }
      ];

      clusters.forEach(cl => {
        const mesh = new THREE.Mesh(leafSphereGeo, cl.mat);
        mesh.position.set(cl.x * s, cl.y * s, cl.z * s);
        mesh.scale.set(cl.rx * s, cl.ry * s, cl.rz * s);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        crown.add(mesh);
      });
    }

    tree.add(crown);
    treesGroup.add(tree);
  });

  group.add(treesGroup);
}
