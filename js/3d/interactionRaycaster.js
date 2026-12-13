import * as THREE from '../vendor/three.module.js';

export class InteractionRaycaster {
  constructor(camera, domElement, onHoverChange, onObjectSelect) {
    this.camera = camera;
    this.domElement = domElement;
    this.onHoverChange = onHoverChange;
    this.onObjectSelect = onObjectSelect;

    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();
    this.interactiveObjects = [];
    this.hoveredObject = null;
    this.originalMaterial = null;

    this._bindEvents();
  }

  setInteractiveObjects(objects) {
    this.interactiveObjects = objects || [];
    this.clearHover();
  }

  _bindEvents() {
    this.domElement.addEventListener('pointermove', (e) => this._onPointerMove(e));
    this.domElement.addEventListener('click', (e) => this._onClick(e));
    this.domElement.addEventListener('pointerleave', () => this.clearHover());
  }

  _onPointerMove(event) {
    const rect = this.domElement.getBoundingClientRect();
    this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    this._checkIntersections(event.clientX, event.clientY);
  }

  _checkIntersections(clientX, clientY) {
    if (!this.interactiveObjects.length) {
      this.clearHover();
      return;
    }

    this.raycaster.setFromCamera(this.mouse, this.camera);
    const intersects = this.raycaster.intersectObjects(this.interactiveObjects, false);

    if (intersects.length > 0) {
      const topHit = intersects[0].object;

      if (this.hoveredObject !== topHit) {
        this.clearHover();
        this.hoveredObject = topHit;
        this.domElement.style.cursor = 'pointer';

        if (topHit.material && topHit.material.opacity !== undefined) {
          topHit.userData._prevOpacity = topHit.material.opacity;
          topHit.material.opacity = 0.45;
        }

        if (this.onHoverChange) {
          this.onHoverChange({
            active: true,
            data: topHit.userData,
            screenX: clientX,
            screenY: clientY
          });
        }
      } else {

        if (this.onHoverChange) {
          this.onHoverChange({
            active: true,
            data: topHit.userData,
            screenX: clientX,
            screenY: clientY,
            moveOnly: true
          });
        }
      }
    } else {
      this.clearHover();
    }
  }

  _onClick(event) {
    const rect = this.domElement.getBoundingClientRect();
    this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.mouse, this.camera);
    const intersects = this.raycaster.intersectObjects(this.interactiveObjects, false);

    if (intersects.length > 0 && this.onObjectSelect) {
      this.onObjectSelect(intersects[0].object.userData);
    } else if (this.hoveredObject && this.onObjectSelect) {
      this.onObjectSelect(this.hoveredObject.userData);
    }
  }

  clearHover() {
    if (this.hoveredObject) {
      if (this.hoveredObject.material && this.hoveredObject.userData._prevOpacity !== undefined) {
        this.hoveredObject.material.opacity = this.hoveredObject.userData._prevOpacity;
      }
      this.hoveredObject = null;
      this.domElement.style.cursor = 'default';

      if (this.onHoverChange) {
        this.onHoverChange({ active: false });
      }
    }
  }
}
