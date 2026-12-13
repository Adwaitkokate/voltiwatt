import * as THREE from '../vendor/three.module.js';

export const BUILDING_SPECS = {

  TOTAL_STOREYS: 5,

  LENGTH: 168.0,
  DEPTH: 34.0,
  FLOOR_HEIGHT: 8.0,
  PLINTH_HEIGHT: 1.2,

  BAY_MODULE_WIDTH: 4.8,
  SPANDREL_HEIGHT: 1.6,
  WINDOW_HEIGHT: 3.2,
  PILASTER_WIDTH: 0.5,
  PILASTER_PROTRUSION: 0.3,

  CURTAIN_SHAFT_WEST_X: -44.0,
  CURTAIN_SHAFT_EAST_X: 22.0,
  CURTAIN_SHAFT_WIDTH: 8.4,

  ORANGE_TRIM_THICKNESS: 2.0,
  ORANGE_TRIM_PROTRUSION: 0.8
};

export const FLOOR_SPECS = {

  SLAB_THICKNESS: 0.6,
  WALL_THICKNESS: 0.45,
  FULL_WALL_HEIGHT: 4.4,
  CUTAWAY_SILL_HEIGHT: 1.2,

  CORRIDOR_WIDTH: 5.6,

  DOORWAY_WIDTH: 1.8,
  DOORWAY_HEIGHT: 2.6
};

export const CLASSROOM_SPECS = {

  CEILING_HEIGHT: 4.0,

  DESK_WIDTH: 1.20,
  DESK_DEPTH: 0.45,
  DESK_HEIGHT: 0.74,
  DESK_TOP_THICKNESS: 0.03,

  CHAIR_WIDTH: 0.42,
  CHAIR_DEPTH: 0.42,
  CHAIR_SEAT_HEIGHT: 0.45,
  CHAIR_BACK_HEIGHT: 0.82,

  DESK_ROW_SPACING: 1.6,
  CENTER_AISLE_WIDTH: 1.8,
  SIDE_AISLE_WIDTH: 1.2,

  DAIS_HEIGHT: 0.18,
  DAIS_DEPTH: 1.8,
  WHITEBOARD_WIDTH: 6.0,
  WHITEBOARD_HEIGHT: 1.4,
  WHITEBOARD_ELEVATION: 1.2,
  TEACHER_PODIUM_WIDTH: 1.0,
  TEACHER_PODIUM_DEPTH: 0.6,
  TEACHER_PODIUM_HEIGHT: 1.1,

  FAN_SWEEP_DIAMETER: 1.3,
  FAN_DOWNROD_LENGTH: 0.65,

  LED_PANEL_WIDTH: 1.2,
  LED_PANEL_DEPTH: 0.6,
  LED_PANEL_THICKNESS: 0.05
};

export function getRoomLocalCameraAnchors(roomWidth, roomDepth, roomHeight = 4.0) {
  return {

    HERO_VIEW: {
      localPos: new THREE.Vector3(roomWidth * 0.36, roomHeight * 0.46, roomDepth * 0.34),
      localTarget: new THREE.Vector3(-roomWidth * 0.45, roomHeight * 0.36, 0.0),
      fov: 72,
      minDistance: 0.8,
      maxDistance: 14.0
    },

    CORRIDOR_APPROACH: {
      localPos: new THREE.Vector3(roomWidth * 0.30, 1.8, roomDepth * 0.5 + 2.2),
      localTarget: new THREE.Vector3(roomWidth * 0.30, 1.8, roomDepth * 0.5 - 2.0),
      fov: 52
    },

    DOORWAY_THRESHOLD: {
      localPos: new THREE.Vector3(roomWidth * 0.30, 1.8, roomDepth * 0.5 - 0.4),
      localTarget: new THREE.Vector3(-roomWidth * 0.2, 1.8, 0.0),
      fov: 58
    }
  };
}

export function deriveWorldPosition(object3D) {
  const worldPos = new THREE.Vector3();
  object3D.getWorldPosition(worldPos);
  return worldPos;
}
