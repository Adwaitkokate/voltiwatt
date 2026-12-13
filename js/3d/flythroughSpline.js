import * as THREE from '../vendor/three.module.js';

export class CinematicFlythroughController {
  constructor(camera, controls) {
    this.camera = camera;
    this.controls = controls;

    this.isPlaying = false;
    this.progress = 0.0;
    this.flightSpeed = 0.032;
    this.onStopCallback = null;

    this._buildFlightCurves();
  }

  _buildFlightCurves() {

    const cameraWaypoints = [
      new THREE.Vector3(0, 26, 78),
      new THREE.Vector3(58, 28, 48),
      new THREE.Vector3(70, 32, -6),
      new THREE.Vector3(38, 46, -42),
      new THREE.Vector3(-28, 38, -52),
      new THREE.Vector3(-66, 26, -14),
      new THREE.Vector3(-48, 22, 48),
      new THREE.Vector3(0, 16, 52)
    ];

    const targetWaypoints = [
      new THREE.Vector3(0, 15, 0),
      new THREE.Vector3(12, 17, 0),
      new THREE.Vector3(26, 22, 0),
      new THREE.Vector3(0, 34, 0),
      new THREE.Vector3(-10, 24, -8),
      new THREE.Vector3(-18, 18, 0),
      new THREE.Vector3(-10, 14, 10),
      new THREE.Vector3(0, 6, 18)
    ];

    this.cameraCurve = new THREE.CatmullRomCurve3(cameraWaypoints, true, 'centripetal');
    this.targetCurve = new THREE.CatmullRomCurve3(targetWaypoints, true, 'centripetal');
  }

  start(onStop) {
    this.onStopCallback = onStop || null;
    this.isPlaying = true;
    this.progress = 0.0;

    if (this.controls) {
      this.controls.enabled = false;
    }
  }

  stop() {
    if (!this.isPlaying) return;
    this.isPlaying = false;

    if (this.controls) {
      this.controls.enabled = true;

      const forward = new THREE.Vector3();
      this.camera.getWorldDirection(forward);
      this.controls.target.copy(this.camera.position).addScaledVector(forward, 35);
      this.controls.update();
    }

    if (this.onStopCallback) {
      this.onStopCallback();
    }
  }

  toggle(onStop) {
    if (this.isPlaying) {
      this.stop();
      return false;
    } else {
      this.start(onStop);
      return true;
    }
  }

  update(delta = 0.016) {
    if (!this.isPlaying) return;

    this.progress += delta * this.flightSpeed;
    if (this.progress >= 1.0) {
      this.progress -= 1.0;
    }

    const pos = this.cameraCurve.getPointAt(this.progress);
    const target = this.targetCurve.getPointAt(this.progress);

    this.camera.position.copy(pos);
    this.camera.lookAt(target);

    if (this.controls) {
      this.controls.target.copy(target);
    }
  }
}
