import * as THREE from '../vendor/three.module.js';

export class WalkController {
  constructor(camera, domElement, controls) {
    this.camera = camera;
    this.domElement = domElement;
    this.controls = controls;

    this.isActive = false;
    this.walkSpeed = 4.2;
    this.sprintSpeed = 7.0;
    this.eyeHeight = 1.65;

    this.yaw = 0;
    this.pitch = 0;
    this.bobTimer = 0;

    this.keys = {
      forward: false,
      backward: false,
      left: false,
      right: false,
      sprint: false
    };

    this.bounds = {
      minX: -45, maxX: 45,
      minZ: -20, maxZ: 20,
      baseY: 0
    };

    this.onStopCallback = null;

    this._onKeyDown = this._onKeyDown.bind(this);
    this._onKeyUp = this._onKeyUp.bind(this);
    this._onMouseMove = this._onMouseMove.bind(this);
    this._onPointerLockChange = this._onPointerLockChange.bind(this);
    this._onPointerDown = this._onPointerDown.bind(this);
  }

  setBounds(minX, maxX, minZ, maxZ, baseY) {
    this.bounds = { minX, maxX, minZ, maxZ, baseY };
  }

  start(onStop) {
    this.onStopCallback = onStop || null;
    this.isActive = true;

    if (this.controls) {
      this.controls.enabled = false;
    }

    const forward = new THREE.Vector3();
    this.camera.getWorldDirection(forward);
    this.yaw = Math.atan2(forward.x, forward.z);
    this.pitch = Math.asin(Math.max(-0.99, Math.min(0.99, forward.y)));

    this.camera.position.y = this.bounds.baseY + this.eyeHeight;

    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
    document.addEventListener('mousemove', this._onMouseMove);
    document.addEventListener('pointerlockchange', this._onPointerLockChange);
    this.domElement.addEventListener('click', this._onPointerDown);

    this._showWalkHint(true);
  }

  stop() {
    if (!this.isActive) return;
    this.isActive = false;

    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
    document.removeEventListener('mousemove', this._onMouseMove);
    document.removeEventListener('pointerlockchange', this._onPointerLockChange);
    this.domElement.removeEventListener('click', this._onPointerDown);

    if (document.pointerLockElement === this.domElement) {
      document.exitPointerLock();
    }

    if (this.controls) {
      this.controls.enabled = true;
      const forward = new THREE.Vector3();
      this.camera.getWorldDirection(forward);
      this.controls.target.copy(this.camera.position).addScaledVector(forward, 15);
      this.controls.update();
    }

    this._showWalkHint(false);

    if (this.onStopCallback) {
      this.onStopCallback();
    }
  }

  toggle(onStop) {
    if (this.isActive) {
      this.stop();
      return false;
    } else {
      this.start(onStop);
      return true;
    }
  }

  _onPointerDown() {
    if (this.isActive && document.pointerLockElement !== this.domElement) {
      this.domElement.requestPointerLock();
    }
  }

  _onPointerLockChange() {

  }

  _onMouseMove(e) {
    if (!this.isActive) return;

    const sensitivity = 0.0022;

    if (document.pointerLockElement === this.domElement || e.buttons === 1) {
      this.yaw -= e.movementX * sensitivity;
      this.pitch -= e.movementY * sensitivity;

      const maxPitch = (Math.PI / 2) * 0.94;
      this.pitch = Math.max(-maxPitch, Math.min(maxPitch, this.pitch));
    }
  }

  _onKeyDown(e) {
    if (e.code === 'KeyW' || e.code === 'ArrowUp') this.keys.forward = true;
    if (e.code === 'KeyS' || e.code === 'ArrowDown') this.keys.backward = true;
    if (e.code === 'KeyA' || e.code === 'ArrowLeft') this.keys.left = true;
    if (e.code === 'KeyD' || e.code === 'ArrowRight') this.keys.right = true;
    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') this.keys.sprint = true;
    if (e.code === 'Escape') this.stop();
  }

  _onKeyUp(e) {
    if (e.code === 'KeyW' || e.code === 'ArrowUp') this.keys.forward = false;
    if (e.code === 'KeyS' || e.code === 'ArrowDown') this.keys.backward = false;
    if (e.code === 'KeyA' || e.code === 'ArrowLeft') this.keys.left = false;
    if (e.code === 'KeyD' || e.code === 'ArrowRight') this.keys.right = false;
    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') this.keys.sprint = false;
  }

  update(delta = 0.016) {
    if (!this.isActive) return;

    const speed = (this.keys.sprint ? this.sprintSpeed : this.walkSpeed) * delta;
    const moveX = (this.keys.right ? 1 : 0) - (this.keys.left ? 1 : 0);
    const moveZ = (this.keys.forward ? 1 : 0) - (this.keys.backward ? 1 : 0);

    const isMoving = moveX !== 0 || moveZ !== 0;

    if (isMoving) {
      const cosYaw = Math.cos(this.yaw);
      const sinYaw = Math.sin(this.yaw);

      const fwdX = sinYaw;
      const fwdZ = cosYaw;

      const rightX = cosYaw;
      const rightZ = -sinYaw;

      const deltaX = (fwdX * moveZ + rightX * moveX) * speed;
      const deltaZ = (fwdZ * moveZ + rightZ * moveX) * speed;

      const newX = this.camera.position.x + deltaX;
      const newZ = this.camera.position.z + deltaZ;

      if (newX >= this.bounds.minX && newX <= this.bounds.maxX) {
        this.camera.position.x = newX;
      }
      if (newZ >= this.bounds.minZ && newZ <= this.bounds.maxZ) {
        this.camera.position.z = newZ;
      }

      this.bobTimer += delta * (this.keys.sprint ? 14 : 9);
      const bobOffset = Math.sin(this.bobTimer) * 0.04;
      this.camera.position.y = this.bounds.baseY + this.eyeHeight + bobOffset;
    } else {
      this.camera.position.y = this.bounds.baseY + this.eyeHeight;
    }

    const cosPitch = Math.cos(this.pitch);
    const targetDir = new THREE.Vector3(
      Math.sin(this.yaw) * cosPitch,
      Math.sin(this.pitch),
      Math.cos(this.yaw) * cosPitch
    );

    const lookTarget = new THREE.Vector3().copy(this.camera.position).add(targetDir);
    this.camera.lookAt(lookTarget);
  }

  _showWalkHint(visible) {
    let hintEl = document.getElementById('walk-mode-hud-toast');
    if (visible) {
      if (!hintEl) {
        hintEl = document.createElement('div');
        hintEl.id = 'walk-mode-hud-toast';
        hintEl.style.cssText = `
          position: fixed;
          bottom: 84px;
          left: 50%;
          transform: translateX(-50%);
          background: rgba(15, 23, 42, 0.88);
          backdrop-filter: blur(12px);
          border: 1px solid rgba(56, 189, 248, 0.4);
          color: #f8fafc;
          padding: 10px 22px;
          border-radius: 9999px;
          font-family: Inter, system-ui, sans-serif;
          font-size: 13px;
          font-weight: 500;
          letter-spacing: 0.02em;
          box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.5), 0 0 15px rgba(56, 189, 248, 0.2);
          z-index: 9999;
          display: flex;
          align-items: center;
          gap: 12px;
          pointer-events: none;
          transition: opacity 0.25s ease;
        `;
        document.body.appendChild(hintEl);
      }
      hintEl.innerHTML = `
        <span style="color: #38bdf8; font-size: 16px;">🚶</span>
        <span><b>Walk Mode:</b> WASD to move &bull; Mouse to look &bull; <b>ESC</b> or click button to exit</span>
      `;
      hintEl.style.opacity = '1';
    } else if (hintEl) {
      hintEl.style.opacity = '0';
      setTimeout(() => {
        if (hintEl && hintEl.parentNode) hintEl.parentNode.removeChild(hintEl);
      }, 300);
    }
  }
}
