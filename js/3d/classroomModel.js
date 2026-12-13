import * as THREE from '../vendor/three.module.js';
import { CLASSROOM_SPECS, FLOOR_SPECS } from './modelSpecs.js';

export function createClassroomModel(materials, originX = 0, originY = 0, originZ = 0, roomWidth = 18.0, roomDepth = 14.0) {
  const classroomGroup = new THREE.Group();
  classroomGroup.name = 'ClassroomInterior_9206CR';
  classroomGroup.position.set(originX, originY, originZ);

  const ROOM_W = roomWidth;
  const ROOM_D = roomDepth;
  const ROOM_H = CLASSROOM_SPECS.CEILING_HEIGHT || 4.0;
  const FLOOR_ELEV = 0.02;

  const tileTexture = createCeramicTileTexture();
  const floorMat = new THREE.MeshStandardMaterial({
    map: tileTexture,
    roughness: 0.25,
    metalness: 0.04,
    name: 'classroomCeramicTiles'
  });

  const floorGeo = new THREE.PlaneGeometry(ROOM_W, ROOM_D);
  const floorMesh = new THREE.Mesh(floorGeo, floorMat);
  floorMesh.rotation.x = -Math.PI / 2;
  floorMesh.position.y = FLOOR_ELEV;
  floorMesh.receiveShadow = true;
  classroomGroup.add(floorMesh);

  const baseboardMat = materials.facadeDarkAccent;
  const bbH = 0.12;
  const bbT = 0.04;

  const bbNorth = new THREE.Mesh(new THREE.BoxGeometry(ROOM_W, bbH, bbT), baseboardMat);
  bbNorth.position.set(0, FLOOR_ELEV + bbH / 2, -ROOM_D / 2 + bbT / 2);
  classroomGroup.add(bbNorth);

  const bbEast = new THREE.Mesh(new THREE.BoxGeometry(bbT, bbH, ROOM_D), baseboardMat);
  bbEast.position.set(ROOM_W / 2 - bbT / 2, FLOOR_ELEV + bbH / 2, 0);
  classroomGroup.add(bbEast);

  const bbWest = new THREE.Mesh(new THREE.BoxGeometry(bbT, bbH, ROOM_D), baseboardMat);
  bbWest.position.set(-ROOM_W / 2 + bbT / 2, FLOOR_ELEV + bbH / 2, 0);
  classroomGroup.add(bbWest);

  const ceilingGeo = new THREE.PlaneGeometry(ROOM_W, ROOM_D);
  const ceilingMesh = new THREE.Mesh(ceilingGeo, materials.classroomWall);
  ceilingMesh.rotation.x = Math.PI / 2;
  ceilingMesh.position.y = ROOM_H;
  ceilingMesh.receiveShadow = true;
  classroomGroup.add(ceilingMesh);

  const gridMat = materials.mullionDark;
  [-3.0, 0, 3.0].forEach(gx => {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.04, ROOM_D), gridMat);
    beam.position.set(gx, ROOM_H - 0.02, 0);
    classroomGroup.add(beam);
  });
  [-4.0, 0, 4.0].forEach(gz => {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(ROOM_W, 0.04, 0.06), gridMat);
    beam.position.set(0, ROOM_H - 0.02, gz);
    classroomGroup.add(beam);
  });

  const winSillH = 1.0;
  const winTopH = 3.3;
  const winH = winTopH - winSillH;

  const northApron = new THREE.Mesh(new THREE.BoxGeometry(ROOM_W, winSillH, 0.2), materials.classroomWall);
  northApron.position.set(0, winSillH / 2, -ROOM_D / 2 - 0.1);
  classroomGroup.add(northApron);

  const northHeaderH = ROOM_H - winTopH;
  const northHeader = new THREE.Mesh(new THREE.BoxGeometry(ROOM_W, northHeaderH, 0.2), materials.classroomWall);
  northHeader.position.set(0, winTopH + northHeaderH / 2, -ROOM_D / 2 - 0.1);
  classroomGroup.add(northHeader);

  const daylightTex = createOutdoorDaylightTexture();
  const outdoorPlaneGeo = new THREE.PlaneGeometry(ROOM_W + 2.0, winH + 0.4);
  const outdoorPlaneMat = new THREE.MeshBasicMaterial({
    map: daylightTex,
    side: THREE.DoubleSide
  });
  const outdoorPlane = new THREE.Mesh(outdoorPlaneGeo, outdoorPlaneMat);
  outdoorPlane.position.set(0, winSillH + winH / 2, -ROOM_D / 2 - 0.04);
  classroomGroup.add(outdoorPlane);

  const daylightSun = new THREE.DirectionalLight(0xfef08a, 0.75);
  daylightSun.position.set(0, ROOM_H + 2.0, -ROOM_D / 2 - 3.0);
  daylightSun.target.position.set(0, 1.0, 0);
  classroomGroup.add(daylightSun);
  classroomGroup.add(daylightSun.target);

  const daylightGlassMat = new THREE.MeshStandardMaterial({
    color: 0xbae6fd,
    roughness: 0.1,
    metalness: 0.1,
    transparent: true,
    opacity: 0.20,
    name: 'daylightGlassMat'
  });

  const bayWidth = 4.4;
  const bayPositionsX = [-5.2, 0.0, 5.2];

  bayPositionsX.forEach(bx => {

    const winPane = new THREE.Mesh(new THREE.BoxGeometry(bayWidth - 0.14, winH - 0.14, 0.02), daylightGlassMat);
    winPane.position.set(bx, winSillH + winH / 2, -ROOM_D / 2 + 0.01);
    classroomGroup.add(winPane);

    const frameT = 0.07;
    const frameD = 0.08;

    const fTop = new THREE.Mesh(new THREE.BoxGeometry(bayWidth, frameT, frameD), materials.mullionDark);
    fTop.position.set(bx, winTopH - frameT / 2, -ROOM_D / 2 + frameD / 2);
    classroomGroup.add(fTop);

    const fBottom = new THREE.Mesh(new THREE.BoxGeometry(bayWidth, frameT, frameD), materials.mullionDark);
    fBottom.position.set(bx, winSillH + frameT / 2, -ROOM_D / 2 + frameD / 2);
    classroomGroup.add(fBottom);

    const fLeft = new THREE.Mesh(new THREE.BoxGeometry(frameT, winH, frameD), materials.mullionDark);
    fLeft.position.set(bx - bayWidth / 2 + frameT / 2, winSillH + winH / 2, -ROOM_D / 2 + frameD / 2);
    classroomGroup.add(fLeft);

    const fRight = new THREE.Mesh(new THREE.BoxGeometry(frameT, winH, frameD), materials.mullionDark);
    fRight.position.set(bx + bayWidth / 2 - frameT / 2, winSillH + winH / 2, -ROOM_D / 2 + frameD / 2);
    classroomGroup.add(fRight);

    const vMullion = new THREE.Mesh(new THREE.BoxGeometry(0.06, winH, frameD), materials.mullionDark);
    vMullion.position.set(bx, winSillH + winH / 2, -ROOM_D / 2 + frameD / 2);
    classroomGroup.add(vMullion);

    const hTransom = new THREE.Mesh(new THREE.BoxGeometry(bayWidth, 0.06, frameD), materials.mullionDark);
    hTransom.position.set(bx, winSillH + winH * 0.70, -ROOM_D / 2 + frameD / 2);
    classroomGroup.add(hTransom);

    const sillLedge = new THREE.Mesh(new THREE.BoxGeometry(bayWidth + 0.1, 0.05, 0.28), materials.facadeDarkAccent);
    sillLedge.position.set(bx, winSillH, -ROOM_D / 2 + 0.12);
    classroomGroup.add(sillLedge);
  });

  const doorW = FLOOR_SPECS.DOORWAY_WIDTH || 1.8;
  const doorH = FLOOR_SPECS.DOORWAY_HEIGHT || 2.6;
  const doorOffsetLocalX = ROOM_W * 0.30;

  const leftWallW = (ROOM_W / 2 + doorOffsetLocalX) - doorW / 2;
  const leftWallCenterX = -ROOM_W / 2 + leftWallW / 2;
  if (leftWallW > 0.1) {
    const sLeft = new THREE.Mesh(new THREE.BoxGeometry(leftWallW, ROOM_H, 0.2), materials.classroomWall);
    sLeft.position.set(leftWallCenterX, ROOM_H / 2, ROOM_D / 2 + 0.1);
    sLeft.receiveShadow = true;
    classroomGroup.add(sLeft);

    const bbSouthLeft = new THREE.Mesh(new THREE.BoxGeometry(leftWallW, bbH, bbT), baseboardMat);
    bbSouthLeft.position.set(leftWallCenterX, FLOOR_ELEV + bbH / 2, ROOM_D / 2 - bbT / 2);
    classroomGroup.add(bbSouthLeft);
  }

  const rightWallW = ROOM_W / 2 - (doorOffsetLocalX + doorW / 2);
  const rightWallCenterX = ROOM_W / 2 - rightWallW / 2;
  if (rightWallW > 0.1) {
    const sRight = new THREE.Mesh(new THREE.BoxGeometry(rightWallW, ROOM_H, 0.2), materials.classroomWall);
    sRight.position.set(rightWallCenterX, ROOM_H / 2, ROOM_D / 2 + 0.1);
    sRight.receiveShadow = true;
    classroomGroup.add(sRight);

    const bbSouthRight = new THREE.Mesh(new THREE.BoxGeometry(rightWallW, bbH, bbT), baseboardMat);
    bbSouthRight.position.set(rightWallCenterX, FLOOR_ELEV + bbH / 2, ROOM_D / 2 - bbT / 2);
    classroomGroup.add(bbSouthRight);
  }

  const lintelH = ROOM_H - doorH;
  if (lintelH > 0.1) {
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(doorW, lintelH, 0.2), materials.classroomWall);
    lintel.position.set(doorOffsetLocalX, ROOM_H - lintelH / 2, ROOM_D / 2 + 0.1);
    classroomGroup.add(lintel);
  }

  const dPostGeo = new THREE.BoxGeometry(0.08, doorH, 0.24);
  const dPostLeft = new THREE.Mesh(dPostGeo, materials.facadeDarkAccent);
  dPostLeft.position.set(doorOffsetLocalX - doorW / 2, doorH / 2, ROOM_D / 2);
  classroomGroup.add(dPostLeft);

  const dPostRight = dPostLeft.clone();
  dPostRight.position.x = doorOffsetLocalX + doorW / 2;
  classroomGroup.add(dPostRight);

  const dHeadMesh = new THREE.Mesh(new THREE.BoxGeometry(doorW + 0.16, 0.08, 0.24), materials.facadeDarkAccent);
  dHeadMesh.position.set(doorOffsetLocalX, doorH + 0.04, ROOM_D / 2);
  classroomGroup.add(dHeadMesh);

  const westWall = new THREE.Mesh(new THREE.BoxGeometry(0.2, ROOM_H, ROOM_D), materials.classroomWall);
  westWall.position.set(-ROOM_W / 2 - 0.1, ROOM_H / 2, 0);
  westWall.receiveShadow = true;
  classroomGroup.add(westWall);

  const eastWall = new THREE.Mesh(new THREE.BoxGeometry(0.2, ROOM_H, ROOM_D), materials.classroomWall);
  eastWall.position.set(ROOM_W / 2 + 0.1, ROOM_H / 2, 0);
  eastWall.receiveShadow = true;
  classroomGroup.add(eastWall);

  const daisDepth = 2.2;
  const daisHeight = 0.18;
  const daisWidth = 9.0;
  const daisGeo = new THREE.BoxGeometry(daisDepth, daisHeight, daisWidth);
  const dais = new THREE.Mesh(daisGeo, materials.woodDeskMat);
  dais.position.set(-ROOM_W / 2 + daisDepth / 2, FLOOR_ELEV + daisHeight / 2, 0);
  dais.receiveShadow = true;
  classroomGroup.add(dais);

  const nosingGeo = new THREE.BoxGeometry(0.04, daisHeight + 0.01, daisWidth);
  const nosing = new THREE.Mesh(nosingGeo, materials.facadeDarkAccent);
  nosing.position.set(-ROOM_W / 2 + daisDepth, FLOOR_ELEV + daisHeight / 2, 0);
  classroomGroup.add(nosing);

  const wbWidth = 7.2;
  const wbHeight = 1.5;
  const wbElev = 1.20;
  const wbMat = new THREE.MeshBasicMaterial({
    map: createWhiteboardTexture(),
    side: THREE.DoubleSide
  });

  const wbGeo = new THREE.PlaneGeometry(wbWidth, wbHeight);
  const wb = new THREE.Mesh(wbGeo, wbMat);
  wb.rotation.y = -Math.PI / 2;
  wb.position.set(-ROOM_W / 2 + 0.32, FLOOR_ELEV + wbElev + wbHeight / 2, 0);
  wb.renderOrder = 5;
  classroomGroup.add(wb);

  const wbFrame = new THREE.Mesh(new THREE.BoxGeometry(0.05, wbHeight + 0.10, wbWidth + 0.10), materials.metalLegsMat);
  wbFrame.position.set(-ROOM_W / 2 + 0.28, FLOOR_ELEV + wbElev + wbHeight / 2, 0);
  classroomGroup.add(wbFrame);

  const tray = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.02, wbWidth), materials.metalLegsMat);
  tray.position.set(-ROOM_W / 2 + 0.34, FLOOR_ELEV + wbElev - 0.02, 0);
  classroomGroup.add(tray);

  [0x0f172a, 0x2563eb, 0xdc2626].forEach((col, idx) => {
    const marker = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.14, 8), new THREE.MeshBasicMaterial({ color: col }));
    marker.rotation.z = Math.PI / 2;
    marker.position.set(-ROOM_W / 2 + 0.36, FLOOR_ELEV + wbElev + 0.01, -0.6 + idx * 0.18);
    classroomGroup.add(marker);
  });

  createTeacherExecutiveStation(classroomGroup, materials, -ROOM_W / 2 + 1.2, FLOOR_ELEV + daisHeight, -2.4);

  const podiumGeo = new THREE.BoxGeometry(0.65, 1.15, 0.85);
  const podium = new THREE.Mesh(podiumGeo, materials.woodDeskMat);
  podium.position.set(-ROOM_W / 2 + 1.3, FLOOR_ELEV + daisHeight + 1.15 / 2, 2.2);
  podium.castShadow = true;
  classroomGroup.add(podium);

  const lipGeo = new THREE.BoxGeometry(0.65, 0.08, 0.87);
  const lip = new THREE.Mesh(lipGeo, materials.facadeDarkAccent);
  lip.rotation.z = -0.22;
  lip.position.set(-ROOM_W / 2 + 1.3, FLOOR_ELEV + daisHeight + 1.18, 2.2);
  classroomGroup.add(lip);

  const scrHousing = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 3.4), materials.facadeDarkAccent);
  scrHousing.position.set(-ROOM_W / 2 + 0.18, ROOM_H - 0.12, 0);
  classroomGroup.add(scrHousing);

  const scrFabricMat = new THREE.MeshStandardMaterial({
    map: createProjectorScreenTexture(),
    roughness: 0.35,
    metalness: 0.02,
    side: THREE.DoubleSide
  });
  const scrFabric = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.8), scrFabricMat);
  scrFabric.rotation.y = Math.PI / 2;
  scrFabric.position.set(-ROOM_W / 2 + 0.18, ROOM_H - 1.05, 0);
  classroomGroup.add(scrFabric);

  const projMount = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.7, 8), materials.metalLegsMat);
  projMount.position.set(-ROOM_W / 2 + 4.8, ROOM_H - 0.35, 0);
  classroomGroup.add(projMount);

  const projBody = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.16, 0.36), materials.metalLegsMat);
  projBody.position.set(-ROOM_W / 2 + 4.8, ROOM_H - 0.76, 0);
  classroomGroup.add(projBody);

  const projLens = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.08, 12), materials.curtainWallGlass);
  projLens.rotation.z = Math.PI / 2;
  projLens.position.set(-ROOM_W / 2 + 4.52, ROOM_H - 0.76, 0);
  classroomGroup.add(projLens);

  const numRows = 4;
  const rowPositionsX = [-4.6, -2.9, -1.2, 0.5];
  const zBankNorth = -3.1;
  const zBankSouth = 3.1;

  for (let r = 0; r < numRows; r++) {
    const rx = rowPositionsX[r];

    createHumanScaleDeskAndChairs(classroomGroup, materials, rx, zBankNorth, FLOOR_ELEV);

    createHumanScaleDeskAndChairs(classroomGroup, materials, rx, zBankSouth, FLOOR_ELEV);
  }

  const fanGroup = new THREE.Group();
  fanGroup.name = 'Fan1_HardwareEntity';
  fanGroup.position.set(0.0, ROOM_H, 0.0);

  const rodH = CLASSROOM_SPECS.FAN_DOWNROD_LENGTH || 0.65;
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, rodH, 8), materials.fanMotorMat);
  rod.position.y = -rodH / 2;
  fanGroup.add(rod);

  const motor = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.18, 16), materials.fanMotorMat);
  motor.position.y = -rodH - 0.09;
  fanGroup.add(motor);

  const fanBladePivot = new THREE.Group();
  fanBladePivot.position.y = -rodH - 0.14;

  const bladeLen = (CLASSROOM_SPECS.FAN_SWEEP_DIAMETER || 1.3) / 2;
  for (let i = 0; i < 3; i++) {
    const angle = i * (Math.PI * 2 / 3);
    const blade = new THREE.Mesh(new THREE.BoxGeometry(bladeLen, 0.015, 0.14), materials.fanBladeMat);
    blade.position.set(Math.cos(angle) * (bladeLen / 2 + 0.1), 0, Math.sin(angle) * (bladeLen / 2 + 0.1));
    blade.rotation.y = -angle;
    blade.rotation.x = 0.06;
    fanBladePivot.add(blade);
  }
  fanGroup.add(fanBladePivot);
  classroomGroup.add(fanGroup);

  const lightFixtures = [];
  const lightPoints = [];
  const panelW = 1.2;
  const panelD = 0.6;
  const panelT = 0.04;

  const lightPositions = [
    { x: -2.8, z: -3.1 },
    { x: 0.5, z: -3.1 },
    { x: -2.8, z: 3.1 },
    { x: 0.5, z: 3.1 }
  ];

  lightPositions.forEach(pos => {

    const fix = new THREE.Mesh(new THREE.BoxGeometry(panelW, panelT, panelD), materials.ceilingLightOff);
    fix.position.set(pos.x, ROOM_H - panelT / 2, pos.z);
    classroomGroup.add(fix);
    lightFixtures.push(fix);

    const ptLight = new THREE.PointLight(0xfff7ed, 0.0, 14, 1.2);
    ptLight.position.set(pos.x, ROOM_H - 0.15, pos.z);
    classroomGroup.add(ptLight);
    lightPoints.push(ptLight);
  });

  const dbPosX = doorOffsetLocalX - doorW / 2 - 0.75;
  const dbPosY = 1.45;
  const dbPosZ = ROOM_D / 2 - 0.12;

  const iotDistributionBox = createIoTDistributionBox(classroomGroup, materials, dbPosX, dbPosY, dbPosZ);

  const ambient = new THREE.AmbientLight(0xf8fafc, 0.78);
  classroomGroup.add(ambient);

  let isFanRunning = false;
  let currentSpeed = 0.0;
  const maxSpeed = 0.25;
  let isLightActive = false;

  const controller = {
    group: classroomGroup,
    roomBounds: {
      minX: originX - ROOM_W / 2 + 0.4,
      maxX: originX + ROOM_W / 2 - 0.4,
      minY: originY + 0.6,
      maxY: originY + ROOM_H - 0.4,
      minZ: originZ - ROOM_D / 2 + 0.4,
      maxZ: originZ + ROOM_D / 2 - 0.4
    },

    setFanState(running) {
      isFanRunning = Boolean(running);
      if (iotDistributionBox) iotDistributionBox.setFanRelay(isFanRunning);
    },

    setLightState(active) {
      isLightActive = Boolean(active);
      lightFixtures.forEach(fix => {
        fix.material = isLightActive ? materials.ceilingLightOn : materials.ceilingLightOff;
      });
      lightPoints.forEach(pt => {
        pt.intensity = isLightActive ? 1.8 : 0.0;
      });
      if (iotDistributionBox) iotDistributionBox.setLightRelay(isLightActive);
    },

    update(delta = 0.016) {
      if (isFanRunning) {
        if (currentSpeed < maxSpeed) currentSpeed += 0.007;
      } else {
        if (currentSpeed > 0.001) currentSpeed *= 0.94;
        else currentSpeed = 0.0;
      }

      if (currentSpeed > 0) {
        fanBladePivot.rotation.y += currentSpeed;
      }

      if (iotDistributionBox) {
        iotDistributionBox.update(delta);
      }
    }
  };

  classroomGroup.userData.controller = controller;
  return controller;
}

function createHumanScaleDeskAndChairs(group, materials, x, z, floorY = 0.02) {
  const furnitureGroup = new THREE.Group();
  furnitureGroup.position.set(x, floorY, z);

  const deskW = 1.80;
  const deskD = 0.50;
  const deskH = 0.74;
  const topT = 0.035;

  const topGeo = new THREE.BoxGeometry(deskD, topT, deskW);
  const top = new THREE.Mesh(topGeo, materials.woodDeskMat);
  top.position.set(0, deskH - topT / 2, 0);
  top.castShadow = true;
  furnitureGroup.add(top);

  const modestyGeo = new THREE.BoxGeometry(0.018, 0.32, deskW - 0.06);
  const modesty = new THREE.Mesh(modestyGeo, materials.woodDeskMat);
  modesty.position.set(-deskD / 2 + 0.02, deskH - 0.20, 0);
  furnitureGroup.add(modesty);

  const shelfGeo = new THREE.BoxGeometry(deskD * 0.72, 0.02, deskW - 0.08);
  const shelf = new THREE.Mesh(shelfGeo, materials.metalLegsMat);
  shelf.position.set(0.02, 0.42, 0);
  furnitureGroup.add(shelf);

  const legGeo = new THREE.BoxGeometry(0.04, deskH - topT, 0.04);
  const shoeGeo = new THREE.BoxGeometry(0.05, 0.02, 0.05);

  const legOffsets = [
    [-deskD / 2 + 0.04, (deskH - topT) / 2, -deskW / 2 + 0.06],
    [deskD / 2 - 0.04, (deskH - topT) / 2, -deskW / 2 + 0.06],
    [-deskD / 2 + 0.04, (deskH - topT) / 2, deskW / 2 - 0.06],
    [deskD / 2 - 0.04, (deskH - topT) / 2, deskW / 2 - 0.06]
  ];

  legOffsets.forEach(pos => {
    const leg = new THREE.Mesh(legGeo, materials.metalLegsMat);
    leg.position.set(...pos);
    furnitureGroup.add(leg);

    const shoe = new THREE.Mesh(shoeGeo, materials.facadeDarkAccent);
    shoe.position.set(pos[0], 0.01, pos[2]);
    furnitureGroup.add(shoe);
  });

  const chairOffsetZ = deskW * 0.25;
  createSingleChair(furnitureGroup, materials, deskD / 2 + 0.38, -chairOffsetZ);
  createSingleChair(furnitureGroup, materials, deskD / 2 + 0.38, chairOffsetZ);

  group.add(furnitureGroup);
}

function createSingleChair(parentGroup, materials, cx, cz) {
  const chairGroup = new THREE.Group();
  chairGroup.position.set(cx, 0, cz);

  const seatW = 0.42;
  const seatD = 0.40;
  const seatH = 0.45;
  const backH = 0.80;

  const seatGeo = new THREE.BoxGeometry(seatD, 0.025, seatW);
  const seat = new THREE.Mesh(seatGeo, materials.woodDeskMat);
  seat.position.set(0, seatH, 0);
  seat.castShadow = true;
  chairGroup.add(seat);

  const backGeo = new THREE.BoxGeometry(0.02, 0.18, seatW * 0.90);
  const back = new THREE.Mesh(backGeo, materials.woodDeskMat);
  back.position.set(seatD / 2 - 0.02, seatH + 0.22, 0);
  back.castShadow = true;
  chairGroup.add(back);

  const legGeo = new THREE.BoxGeometry(0.028, seatH, 0.028);
  const shoeGeo = new THREE.BoxGeometry(0.036, 0.015, 0.036);
  const legMarginX = 0.04;
  const legMarginZ = 0.04;

  const legOffsets = [
    [-seatD / 2 + legMarginX, seatH / 2, -seatW / 2 + legMarginZ],
    [seatD / 2 - legMarginX, seatH / 2, -seatW / 2 + legMarginZ],
    [-seatD / 2 + legMarginX, seatH / 2, seatW / 2 - legMarginZ],
    [seatD / 2 - legMarginX, seatH / 2, seatW / 2 - legMarginZ]
  ];
  legOffsets.forEach(p => {
    const leg = new THREE.Mesh(legGeo, materials.metalLegsMat);
    leg.position.set(...p);
    chairGroup.add(leg);

    const shoe = new THREE.Mesh(shoeGeo, materials.facadeDarkAccent);
    shoe.position.set(p[0], 0.0075, p[2]);
    chairGroup.add(shoe);
  });

  const uprightH = backH - seatH;
  const supportGeo = new THREE.BoxGeometry(0.022, uprightH, 0.022);
  const sup1 = new THREE.Mesh(supportGeo, materials.metalLegsMat);
  sup1.position.set(seatD / 2 - legMarginX, seatH + uprightH / 2, -seatW / 2 + legMarginZ);
  chairGroup.add(sup1);

  const sup2 = new THREE.Mesh(supportGeo, materials.metalLegsMat);
  sup2.position.set(seatD / 2 - legMarginX, seatH + uprightH / 2, seatW / 2 - legMarginZ);
  chairGroup.add(sup2);

  parentGroup.add(chairGroup);
}

function createTeacherExecutiveStation(parentGroup, materials, x, y, z) {
  const stationGroup = new THREE.Group();
  stationGroup.position.set(x, y, z);

  const deskTop = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.04, 1.6), materials.woodDeskMat);
  deskTop.position.set(0, 0.75 - 0.02, 0);
  stationGroup.add(deskTop);

  const deskFront = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.65, 1.5), materials.facadeDarkAccent);
  deskFront.position.set(0.36, 0.35, 0);
  stationGroup.add(deskFront);

  const sidePed1 = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.68, 0.4), materials.woodDeskMat);
  sidePed1.position.set(0, 0.34, -0.55);
  stationGroup.add(sidePed1);

  const sidePed2 = sidePed1.clone();
  sidePed2.position.z = 0.55;
  stationGroup.add(sidePed2);

  const chairBase = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.44, 8), materials.metalLegsMat);
  chairBase.position.set(-0.6, 0.22, 0);
  stationGroup.add(chairBase);

  const chairSeat = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.06, 0.50), materials.facadeDarkAccent);
  chairSeat.position.set(-0.6, 0.46, 0);
  stationGroup.add(chairSeat);

  const chairBack = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.58, 0.46), materials.facadeDarkAccent);
  chairBack.position.set(-0.82, 0.76, 0);
  stationGroup.add(chairBack);

  parentGroup.add(stationGroup);
}

function createCeramicTileTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#f1f5f9';
  ctx.fillRect(0, 0, 512, 512);

  const tileSize = 256;
  for (let x = 0; x < 512; x += tileSize) {
    for (let y = 0; y < 512; y += tileSize) {

      const grad = ctx.createLinearGradient(x, y, x + tileSize, y + tileSize);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.5, '#f8fafc');
      grad.addColorStop(1, '#e2e8f0');
      ctx.fillStyle = grad;
      ctx.fillRect(x + 2, y + 2, tileSize - 4, tileSize - 4);

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 3, y + 3, tileSize - 6, tileSize - 6);
    }
  }

  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 256); ctx.lineTo(512, 256);
  ctx.moveTo(256, 0); ctx.lineTo(256, 512);
  ctx.stroke();

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(16, 12);
  texture.minFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

function createOutdoorDaylightTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  const skyGrad = ctx.createLinearGradient(0, 0, 0, 320);
  skyGrad.addColorStop(0, '#0284c7');
  skyGrad.addColorStop(0.4, '#38bdf8');
  skyGrad.addColorStop(1, '#bae6fd');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, 1024, 320);

  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(820, 80, 50, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  const drawCloud = (cx, cy, r) => {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.arc(cx + r * 0.8, cy - r * 0.2, r * 0.9, 0, Math.PI * 2);
    ctx.arc(cx + r * 1.6, cy, r * 0.8, 0, Math.PI * 2);
    ctx.fill();
  };
  drawCloud(160, 100, 48);
  drawCloud(520, 80, 58);

  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(60, 220, 150, 100);
  ctx.fillRect(290, 200, 190, 120);
  ctx.fillRect(680, 210, 170, 110);

  ctx.fillStyle = '#15803d';
  for (let x = 0; x < 1024; x += 36) {
    const h = 70 + Math.sin(x * 0.05) * 22;
    ctx.beginPath();
    ctx.arc(x + 18, 320, h, 0, Math.PI, true);
    ctx.fill();
  }

  ctx.fillStyle = '#16a34a';
  for (let x = 0; x < 1024; x += 28) {
    const h = 85 + Math.sin(x * 0.08) * 28;
    ctx.beginPath();
    ctx.arc(x + 14, 350, h, 0, Math.PI, true);
    ctx.fill();
  }

  ctx.fillStyle = '#22c55e';
  ctx.fillRect(0, 320, 1024, 192);

  const texture = new THREE.CanvasTexture(canvas);
  texture.minFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

function createWhiteboardTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 2048, 1024);

  ctx.strokeStyle = 'rgba(203, 213, 225, 0.5)';
  ctx.lineWidth = 1.5;
  for (let x = 0; x < 2048; x += 64) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 1024); ctx.stroke();
  }
  for (let y = 0; y < 1024; y += 64) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(2048, y); ctx.stroke();
  }

  ctx.fillStyle = '#1e3a8a';
  ctx.fillRect(0, 0, 2048, 90);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 42px Inter, sans-serif';
  ctx.fillText('CIVIL ENGINEERING DEPT. — STRUCTURAL ANALYSIS & IOT DIGITAL TWIN (ROOM 9206CR)', 50, 62);

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 36px monospace';
  ctx.fillText('1. MOMENT DISTRIBUTION & SHEAR STRESS:', 60, 160);

  ctx.font = 'bold 30px monospace';
  ctx.fillText('• M_max = (w · L²) / 8   [Simply Supported Beam]', 80, 225);
  ctx.fillText('• σ_max = (M · y) / I_xx  [Euler-Bernoulli Flexure]', 80, 285);
  ctx.fillText('• τ = (V · Q) / (I_xx · b) [Shear Stress Flow]', 80, 345);

  ctx.strokeStyle = '#2563eb';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(80, 560); ctx.lineTo(260, 440); ctx.lineTo(540, 680); ctx.lineTo(720, 560);
  ctx.stroke();

  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(60, 560); ctx.lineTo(740, 560);
  ctx.stroke();

  ctx.fillStyle = '#2563eb';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('+V (Shear Force Diagram)', 260, 420);
  ctx.fillText('-V', 540, 720);

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 36px monospace';
  ctx.fillText('2. IOT DISTRIBUTION & RELAY CIRCUIT:', 1060, 160);

  ctx.font = 'bold 28px monospace';
  ctx.fillText('• Microcontroller: ESP32 DevKit V1 (WiFi/WS)', 1080, 225);
  ctx.fillText('• Load CH1: Ceiling Fan 1   [GPIO 25 / Active-Low]', 1080, 285);
  ctx.fillText('• Load CH2: Lighting 4xLED  [GPIO 26 / Active-Low]', 1080, 345);
  ctx.fillText('• Power Meter: PZEM-004T   [UART / 230V Mains]', 1080, 405);
  ctx.fillText('• Manual Override Button:  [GPIO 27 / Touch]', 1080, 465);

  ctx.fillStyle = '#dcfce7';
  ctx.strokeStyle = '#16a34a';
  ctx.lineWidth = 4;
  ctx.fillRect(1060, 540, 920, 380);
  ctx.strokeRect(1060, 540, 920, 380);

  ctx.fillStyle = '#15803d';
  ctx.font = 'bold 34px Inter, sans-serif';
  ctx.fillText('CAMPUS ENERGY OPTIMIZATION PROTOCOL', 1100, 605);

  ctx.fillStyle = '#166534';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('✓ Manual Override: 1-Hour Auto-Cutoff Safety Guard', 1100, 670);
  ctx.fillText('✓ Real-Time PZEM-004T Voltage, Current & Wattage Telemetry', 1100, 735);
  ctx.fillText('✓ Active Hardware Sync: Fan 1 (CH1) & LED Troffers (CH2)', 1100, 800);
  ctx.fillText('✓ WebSocket Link: Automated Actuation & Cloud Reporting', 1100, 865);

  const texture = new THREE.CanvasTexture(canvas);
  texture.minFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

function createProjectorScreenTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 640;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 1024, 640);

  ctx.fillStyle = '#0284c7';
  ctx.fillRect(40, 40, 12, 50);

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 30px Inter, sans-serif';
  ctx.fillText('VOLTIWATT DIGITAL TWIN', 68, 76);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '17px Inter, sans-serif';
  ctx.fillText('Real-Time Energy Analytics & Load Automation • Room 9206CR', 68, 110);

  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 3;
  ctx.beginPath();
  const graphY = 300;
  for (let x = 60; x <= 960; x += 30) {
    const val = Math.sin((x - 60) * 0.02) * 50 + Math.cos((x - 60) * 0.05) * 20;
    if (x === 60) ctx.moveTo(x, graphY + val);
    else ctx.lineTo(x, graphY + val);
  }
  ctx.stroke();

  const metrics = [
    { label: 'MAINS VOLTAGE', val: '228.4 V', col: '#38bdf8' },
    { label: 'ACTIVE POWER', val: '142.8 W', col: '#10b981' },
    { label: 'ENERGY TODAY', val: '1.84 kWh', col: '#f59e0b' }
  ];
  metrics.forEach((m, i) => {
    const mx = 60 + i * 310;
    ctx.fillStyle = 'rgba(30, 41, 59, 0.85)';
    ctx.fillRect(mx, 420, 280, 150);
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1;
    ctx.strokeRect(mx, 420, 280, 150);

    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 15px Inter, sans-serif';
    ctx.fillText(m.label, mx + 20, 460);

    ctx.fillStyle = m.col;
    ctx.font = 'bold 36px monospace';
    ctx.fillText(m.val, mx + 20, 515);
  });

  const texture = new THREE.CanvasTexture(canvas);
  texture.minFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

function createIoTDistributionBox(parentGroup, materials, x, y, z) {
  const boxGroup = new THREE.Group();
  boxGroup.name = 'IoT_DistributionBox_9206CR';
  boxGroup.position.set(x, y, z);

  const bw = 0.58;
  const bh = 0.74;
  const bd = 0.14;

  const bodyMesh = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), materials.dbEnclosure);
  boxGroup.add(bodyMesh);

  const winMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.1,
    metalness: 0.9,
    transparent: true,
    opacity: 0.82
  });
  const winMesh = new THREE.Mesh(new THREE.BoxGeometry(bw * 0.85, bh * 0.80, 0.02), winMat);
  winMesh.position.set(0, 0, -bd / 2 - 0.01);
  boxGroup.add(winMesh);

  const plaqueMesh = new THREE.Mesh(new THREE.BoxGeometry(bw * 0.82, 0.06, 0.02), materials.brassSignage);
  plaqueMesh.position.set(0, bh / 2 - 0.06, -bd / 2 - 0.012);
  boxGroup.add(plaqueMesh);

  const railMesh = new THREE.Mesh(new THREE.BoxGeometry(bw * 0.75, 0.035, 0.015), materials.metalLegsMat);
  railMesh.position.set(0, 0.05, -bd / 4);
  boxGroup.add(railMesh);

  const relayModuleGroup = new THREE.Group();
  relayModuleGroup.position.set(-0.12, 0.06, -bd / 4 - 0.02);

  const pcbMesh = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.015), materials.facadeDarkAccent);
  relayModuleGroup.add(pcbMesh);

  const r1Mesh = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 0.05), materials.relayBlue);
  r1Mesh.position.set(-0.04, 0, -0.025);
  relayModuleGroup.add(r1Mesh);

  const r1LedMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
  const r1LedMesh = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.012, 0.01), r1LedMat);
  r1LedMesh.position.set(-0.04, 0.055, -0.05);
  relayModuleGroup.add(r1LedMesh);

  const r2Mesh = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 0.05), materials.relayBlue);
  r2Mesh.position.set(0.04, 0, -0.025);
  relayModuleGroup.add(r2Mesh);

  const r2LedMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
  const r2LedMesh = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.012, 0.01), r2LedMat);
  r2LedMesh.position.set(0.04, 0.055, -0.05);
  relayModuleGroup.add(r2LedMesh);

  boxGroup.add(relayModuleGroup);

  const pzemGroup = new THREE.Group();
  pzemGroup.position.set(0.12, 0.06, -bd / 4 - 0.02);

  const pzemPcb = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.015), materials.corridorFloorMat);
  pzemGroup.add(pzemPcb);

  const ctMesh = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.01, 8, 16), materials.facadeDarkAccent);
  ctMesh.position.set(0, 0, -0.025);
  pzemGroup.add(ctMesh);

  boxGroup.add(pzemGroup);

  const espGroup = new THREE.Group();
  espGroup.position.set(0, -0.16, -bd / 4 - 0.02);

  const espPcb = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.18, 0.012), materials.facadeDarkAccent);
  espGroup.add(espPcb);

  const shieldMesh = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.08, 0.01), materials.metalLegsMat);
  shieldMesh.position.set(0, 0.03, -0.012);
  espGroup.add(shieldMesh);

  const espLedMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  const espLed = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.014, 0.01), espLedMat);
  espLed.position.set(-0.035, -0.05, -0.012);
  espGroup.add(espLed);

  boxGroup.add(espGroup);

  const touchGroup = new THREE.Group();
  touchGroup.position.set(0.16, -0.16, -bd / 4 - 0.02);

  const touchPcb = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.01), materials.facadeDarkAccent);
  touchGroup.add(touchPcb);

  const touchPad = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.01, 16), materials.touchSensorRed);
  touchPad.rotation.x = Math.PI / 2;
  touchPad.position.set(0, 0, -0.012);
  touchGroup.add(touchPad);

  boxGroup.add(touchGroup);

  parentGroup.add(boxGroup);

  let pulseTimer = 0;

  return {
    setFanRelay(active) {
      r1LedMat.color.setHex(active ? 0x22c55e : 0xef4444);
    },
    setLightRelay(active) {
      r2LedMat.color.setHex(active ? 0x22c55e : 0xef4444);
    },
    update(delta = 0.016) {
      pulseTimer += delta * 4.0;
      const intensity = Math.sin(pulseTimer) > 0 ? 1.0 : 0.2;
      espLedMat.color.setHex(intensity > 0.5 ? 0x38bdf8 : 0x0369a1);
    }
  };
}
