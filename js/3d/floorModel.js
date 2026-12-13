import * as THREE from '../vendor/three.module.js';
import { CAMPUS_CONFIG } from '../config.js';
import { FLOOR_SPECS, BUILDING_SPECS } from './modelSpecs.js';

let cachedSoftHaloTexture = null;
function getSoftHaloTexture() {
  if (cachedSoftHaloTexture) return cachedSoftHaloTexture;
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createRadialGradient(256, 256, 20, 256, 256, 256);
  grad.addColorStop(0, 'rgba(251, 191, 36, 1.0)');
  grad.addColorStop(0.28, 'rgba(245, 158, 11, 0.85)');
  grad.addColorStop(0.65, 'rgba(245, 158, 11, 0.40)');
  grad.addColorStop(1.0, 'rgba(245, 158, 11, 0.0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  cachedSoftHaloTexture = new THREE.CanvasTexture(canvas);
  return cachedSoftHaloTexture;
}

let cachedActiveFloorTexture = null;
function getActiveFloorTexture() {
  if (cachedActiveFloorTexture) return cachedActiveFloorTexture;
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createRadialGradient(256, 256, 30, 256, 256, 360);
  grad.addColorStop(0, '#fef08a');
  grad.addColorStop(0.4, '#fbbf24');
  grad.addColorStop(0.85, '#f59e0b');
  grad.addColorStop(1.0, '#d97706');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
  ctx.lineWidth = 4;
  for (let i = 64; i < 512; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, 0); ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i); ctx.lineTo(512, i);
    ctx.stroke();
  }

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 14;
  ctx.strokeRect(7, 7, 498, 498);

  cachedActiveFloorTexture = new THREE.CanvasTexture(canvas);
  return cachedActiveFloorTexture;
}

let cachedDoorSpillTexture = null;
function getDoorSpillTexture() {
  if (cachedDoorSpillTexture) return cachedDoorSpillTexture;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, 'rgba(254, 240, 138, 0.95)');
  grad.addColorStop(0.35, 'rgba(245, 158, 11, 0.65)');
  grad.addColorStop(0.80, 'rgba(245, 158, 11, 0.20)');
  grad.addColorStop(1.0, 'rgba(245, 158, 11, 0.0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 512);

  cachedDoorSpillTexture = new THREE.CanvasTexture(canvas);
  return cachedDoorSpillTexture;
}

export function createFloorModel(materials, floorNumber = 2) {
  const floorGroup = new THREE.Group();
  floorGroup.name = `FloorModel_${floorNumber}`;

  const FLOOR_WIDTH = BUILDING_SPECS.LENGTH - 2.0;
  const FLOOR_DEPTH = BUILDING_SPECS.DEPTH + 1.0;
  const WALL_H = FLOOR_SPECS.FULL_WALL_HEIGHT;
  const WALL_T = FLOOR_SPECS.WALL_THICKNESS;
  const CORRIDOR_W = FLOOR_SPECS.CORRIDOR_WIDTH;
  const SILL_H = FLOOR_SPECS.CUTAWAY_SILL_HEIGHT;

  const baseElevation = BUILDING_SPECS.PLINTH_HEIGHT + floorNumber * BUILDING_SPECS.FLOOR_HEIGHT;
  floorGroup.position.set(0, baseElevation, 0);

  const floorData = CAMPUS_CONFIG.floors.find(f => f.floorNumber === floorNumber) || CAMPUS_CONFIG.floors[2];
  const wingBData = floorData.wings?.wingB;
  const wingAData = floorData.wings?.wingA;

  const slabGeo = new THREE.BoxGeometry(FLOOR_WIDTH, FLOOR_SPECS.SLAB_THICKNESS, FLOOR_DEPTH);
  const slabMesh = new THREE.Mesh(slabGeo, materials.floorSlabMat);
  slabMesh.name = 'FloorSlabMesh';
  slabMesh.position.set(0, FLOOR_SPECS.SLAB_THICKNESS / 2, 0);
  slabMesh.receiveShadow = true;
  floorGroup.add(slabMesh);

  const usableWidth = FLOOR_WIDTH - 16.0;

  const corridorGeo = new THREE.PlaneGeometry(FLOOR_WIDTH - 8, CORRIDOR_W);
  const corridorMesh = new THREE.Mesh(corridorGeo, materials.corridorFloorMat);
  corridorMesh.rotation.x = -Math.PI / 2;
  corridorMesh.position.set(0, FLOOR_SPECS.SLAB_THICKNESS + 0.02, 0);
  corridorMesh.receiveShadow = true;
  floorGroup.add(corridorMesh);

  const borderW = FLOOR_WIDTH - 8;
  const borderDepth = 0.35;
  const borderGeo = new THREE.PlaneGeometry(borderW, borderDepth);
  const northBorder = new THREE.Mesh(borderGeo, materials.facadeDarkAccent);
  northBorder.rotation.x = -Math.PI / 2;
  northBorder.position.set(0, FLOOR_SPECS.SLAB_THICKNESS + 0.025, -CORRIDOR_W / 2 + borderDepth / 2);
  floorGroup.add(northBorder);

  const southBorder = new THREE.Mesh(borderGeo, materials.facadeDarkAccent);
  southBorder.rotation.x = -Math.PI / 2;
  southBorder.position.set(0, FLOOR_SPECS.SLAB_THICKNESS + 0.025, CORRIDOR_W / 2 - borderDepth / 2);
  floorGroup.add(southBorder);

  const trofferGeo = new THREE.BoxGeometry(1.2, 0.06, 0.4);
  const trofferSpacing = 6.0;
  for (let tx = -usableWidth / 2 + 3.0; tx <= usableWidth / 2 - 3.0; tx += trofferSpacing) {
    const troffer = new THREE.Mesh(trofferGeo, materials.ceilingLightOff);
    troffer.position.set(tx, WALL_H - 0.05, 0);
    floorGroup.add(troffer);
  }

  const northWallMesh = createWall(floorGroup, materials, 0, WALL_H / 2 + FLOOR_SPECS.SLAB_THICKNESS, -FLOOR_DEPTH / 2, FLOOR_WIDTH, WALL_H, WALL_T);
  northWallMesh.name = 'FloorNorthWallMesh';

  createWall(floorGroup, materials, 0, SILL_H / 2 + FLOOR_SPECS.SLAB_THICKNESS, FLOOR_DEPTH / 2, FLOOR_WIDTH, SILL_H, WALL_T);

  createWall(floorGroup, materials, -FLOOR_WIDTH / 2, WALL_H / 2 + FLOOR_SPECS.SLAB_THICKNESS, 0, WALL_T, WALL_H, FLOOR_DEPTH);

  createWall(floorGroup, materials, FLOOR_WIDTH / 2, WALL_H / 2 + FLOOR_SPECS.SLAB_THICKNESS, 0, WALL_T, WALL_H, FLOOR_DEPTH);

  const roomsMap = new Map();
  const roomHitboxes = [];
  const roomGlowMap = new Map();
  const roomDepth = (FLOOR_DEPTH - CORRIDOR_W) / 2 - WALL_T;
  const startX = -usableWidth / 2;

  function registerRoomGlow(room, components) {
    const entry = {
      ...components,
      roomId: room.id,
      roomCode: room.code,
      isProto: (room.id === 'CR-9206' || room.code === '9206CR'),
      isPowered: false,
      currentIntensity: 0.0,
      targetIntensity: 0.0,
      pulseTimer: Math.random() * Math.PI
    };
    roomGlowMap.set(room.id, entry);
    if (room.code) roomGlowMap.set(room.code, entry);
    if (room.id === 'CR-9206' || room.code === '9206CR') {
      roomGlowMap.set('9206CR', entry);
      roomGlowMap.set('CR-9206', entry);
    }
  }

  const wingBGroup = new THREE.Group();
  wingBGroup.name = `WingB_${floorNumber}`;
  floorGroup.add(wingBGroup);

  const zCenterB = -(CORRIDOR_W / 2 + roomDepth / 2);

  if (wingBData && wingBData.rooms) {
    const totalCols = wingBData.rooms.reduce((acc, r) => acc + (r.span || 1), 0);
    const colUnitWidth = usableWidth / totalCols;

    let currentX = startX;
    wingBData.rooms.forEach((room) => {
      const roomW = (room.span || 1) * colUnitWidth;
      const xCenter = currentX + roomW / 2;
      const isProto = (room.id === 'CR-9206' || room.code === '9206CR');

      const roomGroup = new THREE.Group();
      roomGroup.name = `RoomNode_${room.id}`;
      roomGroup.position.set(xCenter, FLOOR_SPECS.SLAB_THICKNESS, zCenterB);
      wingBGroup.add(roomGroup);

      const rMat = isProto ? materials.prototypeFloorMat : (room.type === 'Laboratory' ? materials.labFloorMat : materials.classroomFloorMat);
      const rFloorGeo = new THREE.PlaneGeometry(roomW - 0.2, roomDepth - 0.2);
      const rFloorMesh = new THREE.Mesh(rFloorGeo, rMat);
      rFloorMesh.rotation.x = -Math.PI / 2;
      rFloorMesh.position.set(0, 0.03, 0);
      rFloorMesh.receiveShadow = true;
      roomGroup.add(rFloorMesh);

      createWall(roomGroup, materials, roomW / 2, WALL_H / 2, 0, WALL_T, WALL_H, roomDepth);

      const doorW = FLOOR_SPECS.DOORWAY_WIDTH;
      const doorH = FLOOR_SPECS.DOORWAY_HEIGHT;
      const doorOffsetLocalX = roomW * 0.30;

      if (isProto) {

        const leftWallW = (roomW / 2 + doorOffsetLocalX) - doorW / 2;
        const leftWallCenterX = -roomW / 2 + leftWallW / 2;
        if (leftWallW > 0.1) {
          createWall(roomGroup, materials, leftWallCenterX, WALL_H / 2, roomDepth / 2, leftWallW, WALL_H, WALL_T);
        }

        const rightWallW = roomW / 2 - (doorOffsetLocalX + doorW / 2);
        const rightWallCenterX = roomW / 2 - rightWallW / 2;
        if (rightWallW > 0.1) {
          createWall(roomGroup, materials, rightWallCenterX, WALL_H / 2, roomDepth / 2, rightWallW, WALL_H, WALL_T);
        }

        const lintelH = WALL_H - doorH;
        if (lintelH > 0.1) {
          createWall(roomGroup, materials, doorOffsetLocalX, WALL_H - lintelH / 2, roomDepth / 2, doorW, lintelH, WALL_T);
        }

        const postGeo = new THREE.BoxGeometry(0.12, doorH, WALL_T + 0.05);
        const leftPost = new THREE.Mesh(postGeo, materials.facadeDarkAccent);
        leftPost.position.set(doorOffsetLocalX - doorW / 2, doorH / 2, roomDepth / 2);
        roomGroup.add(leftPost);

        const rightPost = leftPost.clone();
        rightPost.position.x = doorOffsetLocalX + doorW / 2;
        roomGroup.add(rightPost);

      } else {

        const standardDoorW = 1.4;
        createWall(roomGroup, materials, -standardDoorW / 2 - 0.5, WALL_H / 2, roomDepth / 2, roomW - standardDoorW - 1.0, WALL_H, WALL_T);

        createWall(roomGroup, materials, roomW / 2 - standardDoorW / 2 - 0.5, WALL_H - 0.8, roomDepth / 2, standardDoorW, 1.6, WALL_T);
      }

      const hitGeo = new THREE.BoxGeometry(roomW - 0.2, WALL_H * 1.6, roomDepth - 0.2);
      const hitMat = new THREE.MeshBasicMaterial({
        color: isProto ? 0x0284c7 : 0x38bdf8,
        transparent: true,
        opacity: 0.0
      });
      const hitMesh = new THREE.Mesh(hitGeo, hitMat);
      hitMesh.position.set(0, (WALL_H * 1.6) / 2, 0);
      hitMesh.name = `RoomHitbox_${room.id}`;
      hitMesh.userData = {
        type: 'ROOM_SELECTION',
        roomId: room.id,
        roomCode: room.code,
        roomName: room.name,
        dept: wingBData.dept,
        wing: wingBData.wing,
        floorNumber: floorNumber,
        isPrototype: isProto,
        roomNode: roomGroup,
        bounds: { width: roomW, depth: roomDepth, height: WALL_H },
        doorLocalPos: new THREE.Vector3(doorOffsetLocalX, 0, roomDepth / 2)
      };
      roomGroup.add(hitMesh);
      roomHitboxes.push(hitMesh);

      const badgeController = createRoomBadge(roomGroup, room.code, 0, WALL_H + 2.8, 0, isProto);

      createDoorPlaque(roomGroup, materials, doorOffsetLocalX, roomDepth / 2, doorW, doorH, room.code);

      if (isProto) {

      } else if (room.type === 'Classroom' || room.type === 'Lecture Hall') {
        createMiniDesks(roomGroup, materials, 0, 0, roomW * 0.7, roomDepth * 0.65);
      } else if (room.type === 'Laboratory') {
        createLabEquipment(roomGroup, materials, 0, 0, roomW * 0.75, roomDepth * 0.65);
      } else if (room.type === 'Cabin' || room.type === 'Staff Room' || room.id.includes('FACULTY') || room.id.includes('HOD')) {
        createOfficeFurniture(roomGroup, materials, 0, 0, roomW * 0.7, roomDepth * 0.6);
      } else if (room.type === 'Tutorial' || room.id.includes('TU')) {
        createTutorialLayout(roomGroup, materials, 0, 0, roomW * 0.75, roomDepth * 0.65);
      } else if (room.type === 'Utility' || room.id.includes('TOILET')) {
        createRestroomPartitions(roomGroup, materials, roomW, roomDepth, WALL_H);
      }

      const glowFloorGeo = new THREE.PlaneGeometry(roomW - 0.15, roomDepth - 0.15);
      const glowFloorMat = new THREE.MeshBasicMaterial({
        map: getActiveFloorTexture(),
        transparent: true,
        opacity: 0.0,
        depthWrite: false,
        side: THREE.DoubleSide
      });
      const glowFloorMesh = new THREE.Mesh(glowFloorGeo, glowFloorMat);
      glowFloorMesh.rotation.x = -Math.PI / 2;
      glowFloorMesh.position.set(0, 0.08, 0);
      glowFloorMesh.renderOrder = 10;
      glowFloorMesh.visible = false;
      roomGroup.add(glowFloorMesh);

      const haloGeo = new THREE.PlaneGeometry(roomW + 8.0, roomDepth + 8.0);
      const haloMat = new THREE.MeshBasicMaterial({
        map: getSoftHaloTexture(),
        transparent: true,
        opacity: 0.0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide
      });
      const haloMesh = new THREE.Mesh(haloGeo, haloMat);
      haloMesh.rotation.x = -Math.PI / 2;
      haloMesh.position.set(0, 0.06, 0);
      haloMesh.renderOrder = 8;
      haloMesh.visible = false;
      roomGroup.add(haloMesh);

      const baseFrame = new THREE.Group();
      baseFrame.position.set(0, 0.09, 0);
      baseFrame.visible = false;
      const baseFrameMat = new THREE.MeshBasicMaterial({
        color: 0xfbbf24,
        transparent: true,
        opacity: 0.0
      });
      const bNorth = new THREE.Mesh(new THREE.BoxGeometry(roomW, 0.14, 0.32), baseFrameMat);
      bNorth.position.set(0, 0, -roomDepth / 2);
      bNorth.renderOrder = 12;
      baseFrame.add(bNorth);

      const bSouth = new THREE.Mesh(new THREE.BoxGeometry(roomW, 0.14, 0.32), baseFrameMat);
      bSouth.position.set(0, 0, roomDepth / 2);
      bSouth.renderOrder = 12;
      baseFrame.add(bSouth);

      const bWest = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, roomDepth), baseFrameMat);
      bWest.position.set(-roomW / 2, 0, 0);
      bWest.renderOrder = 12;
      baseFrame.add(bWest);

      const bEast = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, roomDepth), baseFrameMat);
      bEast.position.set(roomW / 2, 0, 0);
      bEast.renderOrder = 12;
      baseFrame.add(bEast);
      roomGroup.add(baseFrame);

      const crownFrame = new THREE.Group();
      crownFrame.position.set(0, WALL_H + 0.04, 0);
      crownFrame.visible = false;
      const crownFrameMat = new THREE.MeshBasicMaterial({
        color: 0xfbbf24,
        transparent: true,
        opacity: 0.0
      });
      const cNorth = new THREE.Mesh(new THREE.BoxGeometry(roomW, 0.16, 0.35), crownFrameMat);
      cNorth.position.set(0, 0, -roomDepth / 2);
      cNorth.renderOrder = 12;
      crownFrame.add(cNorth);

      const cSouth = new THREE.Mesh(new THREE.BoxGeometry(roomW, 0.16, 0.35), crownFrameMat);
      cSouth.position.set(0, 0, roomDepth / 2);
      cSouth.renderOrder = 12;
      crownFrame.add(cSouth);

      const cWest = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.16, roomDepth), crownFrameMat);
      cWest.position.set(-roomW / 2, 0, 0);
      cWest.renderOrder = 12;
      crownFrame.add(cWest);

      const cEast = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.16, roomDepth), crownFrameMat);
      cEast.position.set(roomW / 2, 0, 0);
      cEast.renderOrder = 12;
      crownFrame.add(cEast);
      roomGroup.add(crownFrame);

      let doorSpillMesh = null;
      if (doorW > 0.5) {
        const spillGeo = new THREE.PlaneGeometry(doorW + 2.0, 5.8);
        const spillMat = new THREE.MeshBasicMaterial({
          map: getDoorSpillTexture(),
          transparent: true,
          opacity: 0.0,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          side: THREE.DoubleSide
        });
        doorSpillMesh = new THREE.Mesh(spillGeo, spillMat);
        doorSpillMesh.rotation.x = -Math.PI / 2;
        doorSpillMesh.position.set(doorOffsetLocalX, 0.085, (roomDepth / 2) + 2.9);
        doorSpillMesh.renderOrder = 11;
        doorSpillMesh.visible = false;
        roomGroup.add(doorSpillMesh);
      }

      const roomPointLight = new THREE.PointLight(0xffedd5, 0.0, 45.0, 1.2);
      roomPointLight.position.set(0, 3.4, 0);
      roomGroup.add(roomPointLight);

      registerRoomGlow(room, {
        floorWash: glowFloorMesh,
        halo: haloMesh,
        baseFrame: baseFrame,
        baseFrameMat: baseFrameMat,
        crownFrame: crownFrame,
        crownFrameMat: crownFrameMat,
        doorSpill: doorSpillMesh,
        pointLight: roomPointLight,
        badge: badgeController
      });

      roomsMap.set(room.id, {
        roomId: room.id,
        roomCode: room.code,
        roomName: room.name,
        group: roomGroup,
        width: roomW,
        depth: roomDepth,
        doorOffsetLocalX: doorOffsetLocalX,
        badge: badgeController
      });

      currentX += roomW;
    });
  }

  const wingAGroup = new THREE.Group();
  wingAGroup.name = `WingA_${floorNumber}`;
  floorGroup.add(wingAGroup);

  const zCenterA = +(CORRIDOR_W / 2 + roomDepth / 2);

  if (wingAData && wingAData.rooms) {
    const totalCols = wingAData.rooms.reduce((acc, r) => acc + (r.span || 1), 0);
    const colUnitWidth = usableWidth / totalCols;

    let currentX = startX;
    wingAData.rooms.forEach((room) => {
      const roomW = (room.span || 1) * colUnitWidth;
      const xCenter = currentX + roomW / 2;

      const roomGroup = new THREE.Group();
      roomGroup.name = `RoomNode_${room.id}`;
      roomGroup.position.set(xCenter, FLOOR_SPECS.SLAB_THICKNESS, zCenterA);
      wingAGroup.add(roomGroup);

      const rMat = (room.type === 'Stairs' ? materials.facadeDarkAccent : (room.type === 'Laboratory' ? materials.labFloorMat : materials.classroomFloorMat));
      const rFloorGeo = new THREE.PlaneGeometry(roomW - 0.2, roomDepth - 0.2);
      const rFloorMesh = new THREE.Mesh(rFloorGeo, rMat);
      rFloorMesh.rotation.x = -Math.PI / 2;
      rFloorMesh.position.set(0, 0.03, 0);
      rFloorMesh.receiveShadow = true;
      roomGroup.add(rFloorMesh);

      createWall(roomGroup, materials, roomW / 2, WALL_H / 2, 0, WALL_T, WALL_H, roomDepth);

      createWall(roomGroup, materials, 0, WALL_H / 2, -roomDepth / 2, roomW - 1.4, WALL_H, WALL_T);

      const hitGeo = new THREE.BoxGeometry(roomW - 0.2, WALL_H * 1.6, roomDepth - 0.2);
      const hitMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.0 });
      const hitMesh = new THREE.Mesh(hitGeo, hitMat);
      hitMesh.position.set(0, (WALL_H * 1.6) / 2, 0);
      hitMesh.name = `RoomHitbox_${room.id}`;
      hitMesh.userData = {
        type: 'ROOM_SELECTION',
        roomId: room.id,
        roomCode: room.code,
        roomName: room.name,
        dept: wingAData.dept,
        wing: wingAData.wing,
        floorNumber: floorNumber,
        isPrototype: false,
        roomNode: roomGroup,
        bounds: { width: roomW, depth: roomDepth, height: WALL_H }
      };
      roomGroup.add(hitMesh);
      roomHitboxes.push(hitMesh);

      const aBadgeController = createRoomBadge(roomGroup, room.code, 0, WALL_H + 2.8, 0, false);

      createDoorPlaque(roomGroup, materials, 0, -roomDepth / 2, 1.4, 2.4, room.code);

      if (room.type === 'Classroom') {
        createMiniDesks(roomGroup, materials, 0, 0, roomW * 0.7, roomDepth * 0.65);
      } else if (room.type === 'Laboratory') {
        createLabEquipment(roomGroup, materials, 0, 0, roomW * 0.75, roomDepth * 0.65);
      } else if (room.type === 'Staff Room' || room.type === 'Library' || room.type === 'Common Room') {
        createOfficeFurniture(roomGroup, materials, 0, 0, roomW * 0.7, roomDepth * 0.6);
      } else if (room.type === 'Stairs') {
        createStairSteps(roomGroup, materials, 0, 0, roomW * 0.75, roomDepth * 0.7);
      }

      roomsMap.set(room.id, {
        roomId: room.id,
        roomCode: room.code,
        roomName: room.name,
        group: roomGroup,
        width: roomW,
        depth: roomDepth,
        badge: aBadgeController
      });

      currentX += roomW;
    });
  }

  floorGroup.userData = {
    floorNumber,
    baseElevation,
    roomHitboxes,
    roomsMap,
    roomGlowMap,

    setBadgesVisible(visible) {
      roomsMap.forEach((entry) => {
        if (entry.badge && entry.badge.sprite) {
          entry.badge.sprite.visible = Boolean(visible);
        }
      });
    },

    setRoomPowerGlow(roomId, isPowered, powerWatts = 0) {
      const entry = roomGlowMap.get(roomId);
      if (!entry) return;
      entry.isPowered = Boolean(isPowered);
      entry.targetIntensity = isPowered ? 1.0 : 0.0;
      if (entry.badge && entry.badge.drawBadge) {
        entry.badge.drawBadge(Boolean(isPowered), powerWatts);
      }
    },

    updateRoomGlow(delta) {
      const processed = new Set();
      roomGlowMap.forEach((entry) => {
        if (processed.has(entry)) return;
        processed.add(entry);

        const diff = entry.targetIntensity - entry.currentIntensity;
        if (Math.abs(diff) > 0.001) {
          entry.currentIntensity += diff * Math.min(1.0, delta * 6.0);
        } else {
          entry.currentIntensity = entry.targetIntensity;
        }

        if (entry.isPowered) {
          entry.pulseTimer += delta * 2.5;
        }

        const pulse = entry.isPowered ? (Math.sin(entry.pulseTimer) * 0.12 + 0.95) : 1.0;
        const cur = entry.currentIntensity * pulse;
        const isVisible = cur > 0.01;

        if (entry.floorWash) {
          entry.floorWash.visible = isVisible;
          entry.floorWash.material.opacity = cur * 0.92;
        }
        if (entry.halo) {
          entry.halo.visible = isVisible;
          entry.halo.material.opacity = cur * 0.85;
        }
        if (entry.doorSpill) {
          entry.doorSpill.visible = isVisible;
          entry.doorSpill.material.opacity = cur * 0.90;
        }
        if (entry.pointLight) {
          entry.pointLight.intensity = cur * 4.5;
        }
      });
    },

    getRoomDerivedWorldData(roomId) {
      const entry = roomsMap.get(roomId);
      if (!entry) return null;

      floorGroup.updateMatrixWorld(true);
      const worldPos = new THREE.Vector3();
      entry.group.getWorldPosition(worldPos);

      return {
        roomId: entry.roomId,
        roomCode: entry.roomCode,
        roomName: entry.roomName,
        worldCenter: worldPos,
        width: entry.width,
        depth: entry.depth,
        doorLocalOffset: entry.doorOffsetLocalX || 0
      };
    }
  };

  return floorGroup;
}

function createWall(group, materials, x, y, z, width, height, depth) {
  const wallGeo = new THREE.BoxGeometry(width, height, depth);
  const wallMesh = new THREE.Mesh(wallGeo, materials.interiorWallMat);
  wallMesh.position.set(x, y, z);
  wallMesh.castShadow = true;
  wallMesh.receiveShadow = true;
  group.add(wallMesh);
  return wallMesh;
}

function createRoomBadge(group, text, x, y, z, isProto = false) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const texture = new THREE.CanvasTexture(canvas);
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = false;

  function drawBadge(isPowered = false, powerWatts = 0) {
    ctx.clearRect(0, 0, 512, 128);

    const rx = 10, ry = 10, rw = 492, rh = 108, radius = 54;

    ctx.fillStyle = isPowered ? 'rgba(15, 23, 42, 0.96)' : (isProto ? 'rgba(10, 20, 38, 0.94)' : 'rgba(15, 23, 42, 0.92)');
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(rx, ry, rw, rh, radius); else ctx.rect(rx, ry, rw, rh);
    ctx.fill();

    ctx.strokeStyle = isPowered ? '#f59e0b' : (isProto ? '#38bdf8' : 'rgba(148, 163, 184, 0.6)');
    ctx.lineWidth = isPowered ? 4 : (isProto ? 3.5 : 2.5);
    ctx.stroke();

    const dotColor = isPowered ? '#22c55e' : (isProto ? '#38bdf8' : '#94a3b8');
    ctx.save();
    ctx.shadowColor = dotColor;
    ctx.shadowBlur = 10;
    ctx.fillStyle = dotColor;
    ctx.beginPath();
    ctx.arc(60, 64, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.95)';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 2;
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 36px Inter, system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';

    if (isPowered) {
      const pStr = powerWatts > 0 ? ` • ${powerWatts}W` : ' • ACTIVE';
      ctx.fillText(`${text}${pStr}`, 96, 64);
    } else {
      ctx.fillText(`${text}`, 96, 64);
    }
    ctx.restore();

    texture.needsUpdate = true;
  }

  drawBadge(false);

  const spriteMat = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthTest: false,
    depthWrite: false
  });
  const sprite = new THREE.Sprite(spriteMat);
  sprite.renderOrder = 999;
  sprite.position.set(x, y + 0.6, z);
  sprite.scale.set(isProto ? 9.6 : 7.6, isProto ? 2.4 : 1.9, 1);
  group.add(sprite);

  return { sprite, drawBadge };
}

function createDoorPlaque(group, materials, x, z, doorW, doorH, code) {
  const plaqueGroup = new THREE.Group();
  plaqueGroup.position.set(x, 0, z);

  const frameGeo = new THREE.BoxGeometry(doorW + 0.12, doorH + 0.08, 0.22);
  const frameMesh = new THREE.Mesh(frameGeo, materials.doorFrame);
  frameMesh.position.set(0, doorH / 2, 0);
  plaqueGroup.add(frameMesh);

  const plaqueGeo = new THREE.BoxGeometry(0.35, 0.18, 0.04);
  const plaqueMesh = new THREE.Mesh(plaqueGeo, materials.brassSignage);
  plaqueMesh.position.set(doorW / 2 + 0.35, 1.6, 0.12);
  plaqueGroup.add(plaqueMesh);

  group.add(plaqueGroup);
}

function createLabEquipment(group, materials, cx, cz, w, d) {
  const labGroup = new THREE.Group();
  labGroup.position.set(cx, 0, cz);

  const benchTopGeo = new THREE.BoxGeometry(w * 0.8, 0.15, d * 0.45);
  const benchTop = new THREE.Mesh(benchTopGeo, materials.rooftopMEP);
  benchTop.position.set(0, 0.85, 0);
  labGroup.add(benchTop);

  const pedGeo = new THREE.BoxGeometry(w * 0.72, 0.75, d * 0.38);
  const ped = new THREE.Mesh(pedGeo, materials.facadeDarkAccent);
  ped.position.set(0, 0.38, 0);
  labGroup.add(ped);

  const testStandGeo = new THREE.BoxGeometry(0.8, 1.4, 0.8);
  const testStand = new THREE.Mesh(testStandGeo, materials.metalLegsMat);
  testStand.position.set(-w * 0.3, 0.7, 0);
  labGroup.add(testStand);

  const cylGeo = new THREE.CylinderGeometry(0.12, 0.12, 0.6, 12);
  const cyl = new THREE.Mesh(cylGeo, materials.waterTank);
  cyl.position.set(-w * 0.3, 1.4, 0);
  labGroup.add(cyl);

  const shakerGeo = new THREE.CylinderGeometry(0.25, 0.25, 0.8, 12);
  const shaker = new THREE.Mesh(shakerGeo, materials.waterTank);
  shaker.position.set(w * 0.3, 0.4, 0);
  labGroup.add(shaker);

  group.add(labGroup);
}

function createOfficeFurniture(group, materials, cx, cz, w, d) {
  const officeGroup = new THREE.Group();
  officeGroup.position.set(cx, 0, cz);

  const deskMainGeo = new THREE.BoxGeometry(w * 0.6, 0.76, 0.8);
  const deskMain = new THREE.Mesh(deskMainGeo, materials.doorWood);
  deskMain.position.set(0, 0.38, -d * 0.15);
  officeGroup.add(deskMain);

  const deskReturnGeo = new THREE.BoxGeometry(0.7, 0.74, d * 0.4);
  const deskReturn = new THREE.Mesh(deskReturnGeo, materials.doorWood);
  deskReturn.position.set(-w * 0.25, 0.37, 0.2);
  officeGroup.add(deskReturn);

  const chairBaseGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.45, 8);
  const chairBase = new THREE.Mesh(chairBaseGeo, materials.facadeDarkAccent);
  chairBase.position.set(0, 0.22, -d * 0.15 - 0.7);
  officeGroup.add(chairBase);

  const chairBackGeo = new THREE.BoxGeometry(0.5, 0.6, 0.12);
  const chairBack = new THREE.Mesh(chairBackGeo, materials.facadeDarkAccent);
  chairBack.position.set(0, 0.75, -d * 0.15 - 0.75);
  officeGroup.add(chairBack);

  [-0.5, 0.5].forEach(vx => {
    const vChair = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.6, 0.5), materials.woodDeskMat);
    vChair.position.set(vx, 0.35, -d * 0.15 + 0.8);
    officeGroup.add(vChair);
  });

  const credGeo = new THREE.BoxGeometry(w * 0.7, 1.8, 0.4);
  const cred = new THREE.Mesh(credGeo, materials.doorWood);
  cred.position.set(0, 0.9, -d * 0.42);
  officeGroup.add(cred);

  group.add(officeGroup);
}

function createTutorialLayout(group, materials, cx, cz, w, d) {
  const tutGroup = new THREE.Group();
  tutGroup.position.set(cx, 0, cz);

  const t1 = new THREE.Mesh(new THREE.BoxGeometry(w * 0.7, 0.74, 0.8), materials.woodDeskMat);
  t1.position.set(0, 0.37, -d * 0.15);
  tutGroup.add(t1);

  const t2 = new THREE.Mesh(new THREE.BoxGeometry(w * 0.7, 0.74, 0.8), materials.woodDeskMat);
  t2.position.set(0, 0.37, d * 0.15);
  tutGroup.add(t2);

  for (let i = -2; i <= 2; i++) {
    const c1 = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.7, 0.38), materials.facadeDarkAccent);
    c1.position.set(i * (w * 0.15), 0.35, -d * 0.32);
    tutGroup.add(c1);

    const c2 = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.7, 0.38), materials.facadeDarkAccent);
    c2.position.set(i * (w * 0.15), 0.35, d * 0.32);
    tutGroup.add(c2);
  }

  group.add(tutGroup);
}

function createMiniDesks(group, materials, cx, cz, w, d) {
  const desksGroup = new THREE.Group();
  const rows = 3;
  const cols = 2;
  const rw = (w / cols) * 0.72;
  const rd = (d / rows) * 0.45;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const dx = cx - w / 2 + (c + 0.5) * (w / cols);
      const dz = cz - d / 2 + (r + 0.5) * (d / rows);

      const dGeo = new THREE.BoxGeometry(rw, 0.4, rd);
      const dMesh = new THREE.Mesh(dGeo, materials.woodDeskMat);
      dMesh.position.set(dx, 0.25, dz);
      desksGroup.add(dMesh);
    }
  }
  group.add(desksGroup);
}

function createStairSteps(group, materials, cx, cz, w, d) {
  const numSteps = 6;
  for (let i = 0; i < numSteps; i++) {
    const sGeo = new THREE.BoxGeometry(w, 0.2, d / numSteps);
    const sMesh = new THREE.Mesh(sGeo, materials.facadeDarkAccent);
    sMesh.position.set(cx, 0.1 + i * 0.18, cz - d / 2 + i * (d / numSteps));
    group.add(sMesh);
  }
}

function createRestroomPartitions(group, materials, w, d, h) {

  for (let i = -1; i <= 1; i++) {
    createWall(group, materials, i * (w * 0.25), h * 0.35, 0, 0.15, h * 0.7, d * 0.6);
  }
}
