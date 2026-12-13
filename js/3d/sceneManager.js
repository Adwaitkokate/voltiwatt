import * as THREE from '../vendor/three.module.js';
import { OrbitControls } from '../vendor/OrbitControls.js';
import { createMaterials } from './materials.js?v=2.6';
import { createBuildingModel } from './buildingModel.js?v=2.6';
import { createFloorModel } from './floorModel.js?v=3.6';
import { createClassroomModel } from './classroomModel.js?v=4.0';
import { CameraRig } from './cameraRig.js?v=2.6';
import { InteractionRaycaster } from './interactionRaycaster.js?v=2.6';
import { CinematicFlythroughController } from './flythroughSpline.js?v=2.6';
import { WalkController } from './walkController.js?v=2.6';

export class SceneManager {
  constructor(containerElement, onHoverCallback, onSelectCallback) {
    this.container = containerElement;
    this.onHover = onHoverCallback;
    this.onSelect = onSelectCallback;

    this.currentLevel = 'BUILDING';
    this.currentFloorNumber = 2;

    this._initThree();
    this._initLighting();
    this._initScenes();
    this._initControls();
    this._initRaycaster();
    this._animate();

    window.addEventListener('resize', () => this._onResize());
  }

  _initThree() {
    this.scene = new THREE.Scene();

    this.scene.background = new THREE.Color(0xdbeafe);
    this.scene.fog = new THREE.FogExp2(0xe2e8f0, 0.0016);

    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;

    this.camera = new THREE.PerspectiveCamera(45, width / height, 0.5, 1200);
    this.camera.position.set(142, 86, 136);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.18;

    this.container.appendChild(this.renderer.domElement);
  }

  _initLighting() {

    const hemiLight = new THREE.HemisphereLight(0xf8fafc, 0x64748b, 0.95);
    hemiLight.position.set(0, 180, 0);
    this.scene.add(hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfffbeb, 1.85);
    this.sunLight.position.set(130, 160, 90);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.width = 2048;
    this.sunLight.shadow.mapSize.height = 2048;
    this.sunLight.shadow.camera.near = 10;
    this.sunLight.shadow.camera.far = 420;
    const d = 115;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0004;
    this.scene.add(this.sunLight);

    const softFill = new THREE.AmbientLight(0xcfd8dc, 0.45);
    this.scene.add(softFill);
  }

  _initScenes() {
    this.materials = createMaterials();

    this.buildingModel = createBuildingModel(this.materials);
    this.extractionController = this.buildingModel.userData.extractionController;
    this.scene.add(this.buildingModel);

    this.floorModel2 = createFloorModel(this.materials, 2);
    this.floorModel2.visible = false;
    this.scene.add(this.floorModel2);

    this.floorModel3 = createFloorModel(this.materials, 3);
    this.floorModel3.visible = false;
    this.scene.add(this.floorModel3);

    const room9206Data = this.floorModel2.userData.getRoomDerivedWorldData('CR-9206');
    const rx = room9206Data ? room9206Data.worldCenter.x : -9.0;
    const ry = room9206Data ? room9206Data.worldCenter.y : 17.8;
    const rz = room9206Data ? room9206Data.worldCenter.z : -9.8;
    const rw = room9206Data ? room9206Data.width : 18.0;
    const rd = room9206Data ? room9206Data.depth : 14.0;

    this.classroomController = createClassroomModel(this.materials, rx, ry, rz, rw, rd);
    this.classroomModel = this.classroomController.group;
    this.classroomModel.visible = false;
    this.scene.add(this.classroomModel);
  }

  _initControls() {
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.target.set(0, 18, 0);

    this.cameraRig = new CameraRig(this.camera, this.controls);
    this.flythroughController = new CinematicFlythroughController(this.camera, this.controls);
    this.walkController = new WalkController(this.camera, this.renderer.domElement, this.controls);
  }

  _initRaycaster() {
    this.raycaster = new InteractionRaycaster(
      this.camera,
      this.renderer.domElement,
      (hoverInfo) => {
        if (this.onHover) this.onHover(hoverInfo);
      },
      (selectedData) => {
        if (this.onSelect) this.onSelect(selectedData);
      }
    );

    this._updateRaycasterTargets();
  }

  _updateRaycasterTargets() {
    if (this.currentLevel === 'BUILDING') {
      const hitboxes = this.buildingModel.userData.floorHitboxes || [];
      this.raycaster.setInteractiveObjects(hitboxes);
    } else if (this.currentLevel === 'FLOOR') {
      const activeFloor = this.currentFloorNumber === 3 ? this.floorModel3 : this.floorModel2;
      const roomBoxes = activeFloor.userData.roomHitboxes || [];
      this.raycaster.setInteractiveObjects(roomBoxes);
    } else {
      this.raycaster.setInteractiveObjects([]);
    }
  }

  _setVegetationVisible(visible) {
    if (this.buildingModel) {
      const veg = this.buildingModel.getObjectByName('SurroundingVegetation');
      if (veg) veg.visible = Boolean(visible);
    }
  }

  _setFloorBadgesVisible(visible) {
    if (this.floorModel2 && this.floorModel2.userData && this.floorModel2.userData.setBadgesVisible) {
      this.floorModel2.userData.setBadgesVisible(visible);
    }
    if (this.floorModel3 && this.floorModel3.userData && this.floorModel3.userData.setBadgesVisible) {
      this.floorModel3.userData.setBadgesVisible(visible);
    }
  }

  showBuildingView() {
    const prevLevel = this.currentLevel;
    this.currentLevel = 'BUILDING';

    this._setVegetationVisible(true);
    this._setFloorBadgesVisible(true);

    this.extractionController.setExplodedFloor(null);
    this.buildingModel.visible = true;
    this.floorModel2.visible = false;
    this.floorModel3.visible = false;
    this.classroomModel.visible = false;

    const room9206Node = this.floorModel2.getObjectByName('RoomNode_CR-9206');
    if (room9206Node) room9206Node.visible = true;
    const room9205Node = this.floorModel2.getObjectByName('RoomNode_CR-9205');
    if (room9205Node) room9205Node.visible = true;
    const slabMesh = this.floorModel2.getObjectByName('FloorSlabMesh');
    if (slabMesh) slabMesh.visible = true;
    const northWall = this.floorModel2.getObjectByName('FloorNorthWallMesh');
    if (northWall) northWall.visible = true;

    this._updateRaycasterTargets();
    this.cameraRig.transitionTo('BUILDING', () => {
      this._updateRaycasterTargets();
    });
  }

  showFloorView(floorNumber = 2) {
    const prevLevel = this.currentLevel;
    this.currentLevel = 'FLOOR';
    this.currentFloorNumber = floorNumber;

    this._setVegetationVisible(false);
    this._setFloorBadgesVisible(true);

    const room9206Node = this.floorModel2.getObjectByName('RoomNode_CR-9206');
    if (room9206Node) room9206Node.visible = true;
    const room9205Node = this.floorModel2.getObjectByName('RoomNode_CR-9205');
    if (room9205Node) room9205Node.visible = true;
    const slabMesh = this.floorModel2.getObjectByName('FloorSlabMesh');
    if (slabMesh) slabMesh.visible = true;
    const northWallMesh = this.floorModel2.getObjectByName('FloorNorthWallMesh');
    if (northWallMesh) northWallMesh.visible = true;

    this.extractionController.setExplodedFloor(floorNumber);
    this.buildingModel.visible = true;

    if (floorNumber === 3) {
      this.floorModel2.visible = false;
      this.floorModel3.visible = true;
      this.classroomModel.visible = false;
      this._updateRaycasterTargets();
      this.cameraRig.transitionTo('FLOOR_3', () => {
        this._updateRaycasterTargets();
      });
    } else {
      this.floorModel3.visible = false;
      this.floorModel2.visible = true;

      if (prevLevel === 'CLASSROOM') {
        const roomEntry = this.floorModel2.userData.roomsMap.get('CR-9206');
        const rw = roomEntry ? roomEntry.width : 18.0;
        const rd = roomEntry ? roomEntry.depth : 14.0;
        const roomObj = roomEntry ? roomEntry.group : this.floorModel2;

        this._updateRaycasterTargets();
        this.cameraRig.transitionThroughDoorwayOutOfRoom(roomObj, rw, rd, 'FLOOR_2', () => {
          this.classroomModel.visible = false;
          this._updateRaycasterTargets();
        });
      } else {
        this.classroomModel.visible = false;
        this._updateRaycasterTargets();
        this.cameraRig.transitionTo('FLOOR_2', () => {
          this._updateRaycasterTargets();
        });
      }
    }
  }

  showClassroomView(roomId = 'CR-9206') {
    this.currentLevel = 'CLASSROOM';

    this._setVegetationVisible(false);
    this._setFloorBadgesVisible(false);

    const room9206Node = this.floorModel2.getObjectByName('RoomNode_CR-9206');
    if (room9206Node) room9206Node.visible = false;
    const room9205Node = this.floorModel2.getObjectByName('RoomNode_CR-9205');
    if (room9205Node) room9205Node.visible = false;

    this.buildingModel.visible = false;
    const slabMesh = this.floorModel2.getObjectByName('FloorSlabMesh');
    if (slabMesh) slabMesh.visible = false;
    const northWall = this.floorModel2.getObjectByName('FloorNorthWallMesh');
    if (northWall) northWall.visible = false;

    this.floorModel2.visible = true;
    this.floorModel3.visible = false;

    const slabTopY = this.floorModel2.position.y + 0.6;
    this.classroomModel.position.y = slabTopY;
    this.classroomModel.visible = true;

    const roomEntry = this.floorModel2.userData.roomsMap.get('CR-9206');
    const rw = roomEntry ? roomEntry.width : 18.0;
    const rd = roomEntry ? roomEntry.depth : 14.0;
    const roomObj = roomEntry ? roomEntry.group : this.floorModel2;

    this._updateRaycasterTargets();

    this.cameraRig.transitionThroughDoorwayIntoRoom(roomObj, rw, rd, () => {
      this._updateRaycasterTargets();
    });
  }

  setFanState(running) {
    if (this.classroomController) {
      this.classroomController.setFanState(running);
    }
  }

  setLightState(active) {
    if (this.classroomController) {
      this.classroomController.setLightState(active);
    }
  }

  setRoomPowerState(roomId, isPowered, powerWatts = 0) {
    if (this.floorModel2 && this.floorModel2.userData && this.floorModel2.userData.setRoomPowerGlow) {
      this.floorModel2.userData.setRoomPowerGlow(roomId, isPowered, powerWatts);
    }
    if (this.floorModel3 && this.floorModel3.userData && this.floorModel3.userData.setRoomPowerGlow) {
      this.floorModel3.userData.setRoomPowerGlow(roomId, isPowered, powerWatts);
    }
  }

  toggleFlythrough(onStop) {
    if (this.walkController && this.walkController.isActive) {
      this.walkController.stop();
    }
    return this.flythroughController.toggle(onStop);
  }

  toggleWalkMode(onStop) {
    if (this.flythroughController && this.flythroughController.isPlaying) {
      this.flythroughController.stop();
    }

    if (this.currentLevel === 'BUILDING') {
      this.walkController.setBounds(-70, 70, -50, 70, 0);
    } else if (this.currentLevel === 'FLOOR') {
      const baseY = this.currentFloorNumber === 3 ? 25.2 : 17.2;
      this.walkController.setBounds(-42, 42, -18, 18, baseY);
    } else if (this.currentLevel === 'CLASSROOM') {
      const rx = -9.0, ry = 17.8, rz = -9.8;
      this.walkController.setBounds(rx - 8.2, rx + 8.2, rz - 6.2, rz + 6.2, ry);
    }

    return this.walkController.toggle(onStop);
  }

  _animate() {
    requestAnimationFrame(() => this._animate());

    if (this.extractionController) {
      this.extractionController.update(0.016);
    }

    if (this.flythroughController && this.flythroughController.isPlaying) {
      this.flythroughController.update(0.016);
    } else if (this.walkController && this.walkController.isActive) {
      this.walkController.update(0.016);
    } else {
      this.cameraRig.update();
      this.controls.update();
    }

    if (this.floorModel2 && this.floorModel2.userData && this.floorModel2.userData.updateRoomGlow) {
      this.floorModel2.userData.updateRoomGlow(0.016);
    }
    if (this.floorModel3 && this.floorModel3.userData && this.floorModel3.userData.updateRoomGlow) {
      this.floorModel3.userData.updateRoomGlow(0.016);
    }

    if (this.classroomController && this.classroomModel.visible) {
      this.classroomController.update(0.016);
    }

    this.renderer.render(this.scene, this.camera);
  }

  _onResize() {
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;

    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }
}
