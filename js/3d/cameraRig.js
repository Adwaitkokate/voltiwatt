import * as THREE from '../vendor/three.module.js';
import { getRoomLocalCameraAnchors } from './modelSpecs.js';

export class CameraRig {
  constructor(camera, controls) {
    this.camera = camera;
    this.controls = controls;

    this.defaultFov = 45;
    this.classroomFov = 65;

    this.views = {
      BUILDING: {
        pos: new THREE.Vector3(142, 86, 136),
        target: new THREE.Vector3(0, 18, 0),
        fov: 45,
        minDistance: 35,
        maxDistance: 360,
        maxPolarAngle: Math.PI / 2 - 0.04
      },
      FLOOR_2: {
        pos: new THREE.Vector3(0, 76, 54),
        target: new THREE.Vector3(0, 17.8, -2),
        fov: 48,
        minDistance: 15,
        maxDistance: 200,
        maxPolarAngle: Math.PI / 2.1
      },
      FLOOR_3: {
        pos: new THREE.Vector3(0, 86, 54),
        target: new THREE.Vector3(0, 26.2, -2),
        fov: 48,
        minDistance: 15,
        maxDistance: 200,
        maxPolarAngle: Math.PI / 2.1
      }
    };

    this.waypointQueue = [];
    this.activeWaypoint = null;
    this.isTransitioning = false;

    this.startPos = new THREE.Vector3();
    this.endPos = new THREE.Vector3();
    this.startTarget = new THREE.Vector3();
    this.endTarget = new THREE.Vector3();
    this.startFov = 45;
    this.endFov = 45;
  }

  transitionTo(viewKey, onComplete) {
    const config = this.views[viewKey] || this.views.BUILDING;
    this.waypointQueue = [
      {
        pos: config.pos,
        target: config.target,
        fov: config.fov || 45,
        duration: 1200,
        constraints: config
      }
    ];
    this.onAllComplete = onComplete;
    this._startNextWaypoint();
  }

  transitionThroughDoorwayIntoRoom(roomObject, roomWidth = 18.0, roomDepth = 14.0, onComplete) {
    roomObject.updateMatrixWorld(true);

    const anchors = getRoomLocalCameraAnchors(roomWidth, roomDepth, 4.0);

    const corridorWorldPos = anchors.CORRIDOR_APPROACH.localPos.clone();
    roomObject.localToWorld(corridorWorldPos);

    const corridorWorldTarget = anchors.CORRIDOR_APPROACH.localTarget.clone();
    roomObject.localToWorld(corridorWorldTarget);

    const doorwayWorldPos = anchors.DOORWAY_THRESHOLD.localPos.clone();
    roomObject.localToWorld(doorwayWorldPos);

    const doorwayWorldTarget = anchors.DOORWAY_THRESHOLD.localTarget.clone();
    roomObject.localToWorld(doorwayWorldTarget);

    const heroWorldPos = anchors.HERO_VIEW.localPos.clone();
    roomObject.localToWorld(heroWorldPos);

    const heroWorldTarget = anchors.HERO_VIEW.localTarget.clone();
    roomObject.localToWorld(heroWorldTarget);

    const heroConstraints = {
      minDistance: anchors.HERO_VIEW.minDistance,
      maxDistance: anchors.HERO_VIEW.maxDistance,
      minPolarAngle: Math.PI / 4,
      maxPolarAngle: Math.PI / 1.95
    };

    this.waypointQueue = [

      {
        pos: corridorWorldPos,
        target: corridorWorldTarget,
        fov: 52,
        duration: 750
      },

      {
        pos: doorwayWorldPos,
        target: doorwayWorldTarget,
        fov: 58,
        duration: 550
      },

      {
        pos: heroWorldPos,
        target: heroWorldTarget,
        fov: anchors.HERO_VIEW.fov,
        duration: 700,
        constraints: heroConstraints
      }
    ];

    this.onAllComplete = onComplete;
    this._startNextWaypoint();
  }

  transitionThroughDoorwayOutOfRoom(roomObject, roomWidth = 18.0, roomDepth = 14.0, targetFloorView = 'FLOOR_2', onComplete) {
    roomObject.updateMatrixWorld(true);

    const anchors = getRoomLocalCameraAnchors(roomWidth, roomDepth, 4.0);

    const doorwayWorldPos = anchors.DOORWAY_THRESHOLD.localPos.clone();
    roomObject.localToWorld(doorwayWorldPos);

    const corridorWorldPos = anchors.CORRIDOR_APPROACH.localPos.clone();
    roomObject.localToWorld(corridorWorldPos);

    const corridorLookAhead = new THREE.Vector3(0, 1.8, 4.0);
    roomObject.localToWorld(corridorLookAhead);

    const floorConfig = this.views[targetFloorView] || this.views.FLOOR_2;

    this.waypointQueue = [

      {
        pos: doorwayWorldPos,
        target: corridorWorldPos,
        fov: 58,
        duration: 450
      },

      {
        pos: corridorWorldPos,
        target: corridorLookAhead,
        fov: 52,
        duration: 450
      },

      {
        pos: floorConfig.pos,
        target: floorConfig.target,
        fov: floorConfig.fov,
        duration: 800,
        constraints: floorConfig
      }
    ];

    this.onAllComplete = onComplete;
    this._startNextWaypoint();
  }

  _startNextWaypoint() {
    if (!this.waypointQueue.length) {
      this.isTransitioning = false;
      this.controls.enabled = true;
      if (this.onAllComplete) {
        this.onAllComplete();
        this.onAllComplete = null;
      }
      return;
    }

    const wp = this.waypointQueue.shift();
    this.activeWaypoint = wp;

    this.startPos.copy(this.camera.position);
    this.endPos.copy(wp.pos);

    this.startTarget.copy(this.controls.target);
    this.endTarget.copy(wp.target);

    this.startFov = this.camera.fov;
    this.endFov = wp.fov || 45;

    this.transitionStart = performance.now();
    this.transitionDuration = wp.duration || 1000;
    this.isTransitioning = true;
    this.controls.enabled = false;

    if (wp.constraints) {
      if (wp.constraints.minDistance !== undefined) this.controls.minDistance = wp.constraints.minDistance;
      if (wp.constraints.maxDistance !== undefined) this.controls.maxDistance = wp.constraints.maxDistance;
      if (wp.constraints.minPolarAngle !== undefined) this.controls.minPolarAngle = wp.constraints.minPolarAngle;
      if (wp.constraints.maxPolarAngle !== undefined) this.controls.maxPolarAngle = wp.constraints.maxPolarAngle;
    }
  }

  update() {
    if (!this.isTransitioning || !this.activeWaypoint) return;

    const now = performance.now();
    const elapsed = now - this.transitionStart;
    const progress = Math.min(elapsed / this.transitionDuration, 1.0);

    const ease = progress < 0.5
      ? 4 * progress * progress * progress
      : 1 - Math.pow(-2 * progress + 2, 3) / 2;

    this.camera.position.lerpVectors(this.startPos, this.endPos, ease);
    this.controls.target.lerpVectors(this.startTarget, this.endTarget, ease);

    this.camera.fov = this.startFov + (this.endFov - this.startFov) * ease;
    this.camera.updateProjectionMatrix();

    this.controls.update();

    if (progress >= 1.0) {
      this._startNextWaypoint();
    }
  }
}
