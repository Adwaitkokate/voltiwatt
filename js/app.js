import { SceneManager } from './3d/sceneManager.js?v=4.8';
import { HudOverlay } from './components/hudOverlay.js?v=4.8';
import { NoticeBoardPanel } from './components/noticeBoardPanel.js?v=4.8';
import { TimetablePanel } from './components/timetablePanel.js?v=4.8';
import { relayService } from './services/relayService.js?v=4.8';
import { toast } from './components/toast.js?v=4.8';

class SmartCampusApp {
  constructor() {
    this.webglContainer = document.getElementById('webgl-container');
    this.hudContainer = document.getElementById('hud-container');

    this.currentLevel = 'BUILDING';
    this.currentFloor = 2;
    this.currentRoomId = null;

    this._init();
  }

  _init() {

    this.sceneManager = new SceneManager(
      this.webglContainer,
      (hoverInfo) => this._handleHover(hoverInfo),
      (selectData) => this._handleSelect(selectData)
    );

    this.hud = new HudOverlay(
      this.hudContainer,
      (level, param) => this.navigateTo(level, param),
      (channel) => this.toggleLoad(channel),
      () => this.turnAllOff(),
      () => this.toggleDroneTour(),
      () => this.toggleWalkOnFoot(),
      () => this.toggleTimetablePanel()
    );

    this.timetablePanel = new TimetablePanel(
      document.body,
      relayService,
      (action, data) => {}
    );

    this.noticeBoard = new NoticeBoardPanel(
      document.body,
      (roomId) => this.navigateTo('CLASSROOM', roomId),
      (floorNum) => this.navigateTo('FLOOR', floorNum)
    );

    this.noticeBoard.onOpenStateChange = (isOpen) => {
      if (this.hud) {
        this.hud.setRightPanelCollapsed(isOpen);
      }
      if (this.timetablePanel && this.currentLevel === 'CLASSROOM') {
        if (isOpen) {
          this.timetablePanel.panelElement.classList.add('panel-collapsed');
        } else {
          this.timetablePanel.panelElement.classList.remove('panel-collapsed');
        }
      }
    };

    this._connectHardwareSync();

    this.hud.updateView('BUILDING');

    console.log("[VOLTIWATT] 3D Digital Twin Application initialized successfully.");
  }

  navigateTo(level, param) {

    if (this.sceneManager) {
      if (this.sceneManager.flythroughController && this.sceneManager.flythroughController.isPlaying) {
        this.sceneManager.flythroughController.stop();
        this.hud.setDroneTourActive(false);
      }
      if (this.sceneManager.walkController && this.sceneManager.walkController.isActive) {
        this.sceneManager.walkController.stop();
        this.hud.setWalkActive(false);
      }
    }

    if (level === 'BUILDING') {
      this.currentLevel = 'BUILDING';
      this.currentRoomId = null;
      this.sceneManager.showBuildingView();
      this.hud.updateView('BUILDING');
      if (this.timetablePanel) this.timetablePanel.hide();
    } else if (level === 'FLOOR') {
      const floorNum = (param !== undefined && param !== null) ? Number(param) : 2;
      this.currentLevel = 'FLOOR';
      this.currentFloor = floorNum;
      this.currentRoomId = null;
      this.sceneManager.showFloorView(floorNum);
      this.hud.updateView('FLOOR', floorNum);
      if (this.timetablePanel) this.timetablePanel.hide();
    } else if (level === 'CLASSROOM') {
      const roomId = param || 'CR-9206';
      this.currentLevel = 'CLASSROOM';
      this.currentRoomId = roomId;
      this.sceneManager.showClassroomView(roomId);
      this.hud.updateView('CLASSROOM', this.currentFloor, { id: roomId, code: '9206CR' });
      if (this.timetablePanel) this.timetablePanel.show();
    }
  }

  toggleTimetablePanel() {
    if (!this.timetablePanel) return;
    if (this.timetablePanel.isVisible) {
      this.timetablePanel.hide();
    } else {
      this.timetablePanel.show();
    }
  }

  toggleDroneTour() {
    const isPlaying = this.sceneManager.toggleFlythrough(() => {
      this.hud.setDroneTourActive(false);
      toast.info('Drone tour ended');
    });
    this.hud.setDroneTourActive(isPlaying);
    if (isPlaying) {
      toast.info('🎬 Drone tour started • Sit back and enjoy the campus flythrough!');
    }
  }

  toggleWalkOnFoot() {
    const isActive = this.sceneManager.toggleWalkMode(() => {
      this.hud.setWalkActive(false);
      toast.info('Walk mode exited');
    });
    this.hud.setWalkActive(isActive);
    if (isActive) {
      toast.info('🚶 Walk mode active • Use WASD / Arrow keys to move, mouse to look');
    }
  }

  _handleHover(hoverInfo) {
    this.hud.showTooltip(hoverInfo);
  }

  _handleSelect(data) {
    if (!data) return;

    if (data.type === 'FLOOR_SELECTION') {
      if (data.hasBlueprint) {
        this.navigateTo('FLOOR', data.floorNumber);
        toast.info(`Exploring ${data.floorName}`);
      } else {
        toast.warning(`${data.floorName}: Interior Blueprint Coming Soon. Active blueprints: 2nd & 3rd Floor.`);
      }
    } else if (data.type === 'ROOM_SELECTION') {
      if (data.isPrototype) {
        this.navigateTo('CLASSROOM', data.roomId);
        toast.success(`Entered Classroom ${data.roomCode} (Active IoT Prototype)`);
      } else {
        toast.info(`${data.roomCode} (${data.roomName}): IoT Controller integration pending physical wiring.`);
      }
    }
  }

  _connectHardwareSync() {

    this._syncHardwareStates();

    relayService.subscribe((channel, logicalState) => {
      this._syncHardwareStates();
    });
  }

  _syncHardwareStates() {
    const isOnline = relayService.isControllerOnline();
    const registeredIp = relayService.registeredIp;
    const lastSeen = relayService.lastSeen;

    const fanOn = relayService.getRelayState(1);
    const lightOn = relayService.getRelayState(2);
    const energy = relayService.getEnergyData();
    const curfew = relayService.getCurfewData();

    if (curfew && curfew.lastCutoffTime && this.lastCutoffTime && curfew.lastCutoffTime !== this.lastCutoffTime) {
      toast.warning(`🌙 Manual Override: ${curfew.lastCutoffReason || 'Overstay Expired'}. All electricity cut off.`);
    }
    if (curfew && curfew.lastCutoffTime) {
      this.lastCutoffTime = curfew.lastCutoffTime;
    }

    const isPowered = Boolean(fanOn || lightOn || (energy && Number(energy.power) > 10.0));

    this.sceneManager.setFanState(fanOn);
    this.sceneManager.setLightState(lightOn);
    this.sceneManager.setRoomPowerState('CR-9206', isPowered, energy ? energy.power : 0);

    this.hud.updateTelemetry(isOnline, registeredIp, lastSeen);
    this.hud.updateLoadStates(fanOn, lightOn);
    this.hud.updateEnergy(energy);
    this.hud.updateCurfew(curfew, fanOn || lightOn);

    if (this.noticeBoard) {
      this.noticeBoard.fetchData();
    }
  }

  async toggleLoad(channel) {
    const currentState = relayService.getRelayState(channel);
    const targetState = !currentState;
    const loadName = channel === 1 ? 'Fan 1' : 'Light 1';

    toast.info(`Sending command: ${loadName} -> ${targetState ? 'ON' : 'OFF'}...`);
    try {
      const res = await relayService.setRelayState(channel, targetState);
      if (res && res.success) {
        toast.success(`${loadName} is now ${targetState ? 'ON' : 'OFF'} (Verified on ESP32)`);
      } else {
        toast.warning(`Command queued: ${res?.message || 'ESP32 offline, saved locally.'}`);
      }
    } catch (err) {
      toast.error(`Hardware command failed: ${err.message}`);
    }

    this._syncHardwareStates();
  }

  async turnAllOff() {
    toast.info("Sending Master Command: Turn All Loads OFF...");
    try {
      await relayService.turnAllOff();
      toast.success("All classroom loads have been turned OFF.");
    } catch (err) {
      toast.error(`Master command error: ${err.message}`);
    }
    this._syncHardwareStates();
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.app = new SmartCampusApp();
});
