const fs = require('fs');
const path = require('path');

const STATE_FILE = path.join(__dirname, 'last_known_state.json');

class DeviceRegistry {
  constructor() {
    this.devices = {
      "ESP32-9206CR": {
        deviceId: "ESP32-9206CR",
        classroom: "9206CR",
        floor: 2,
        deviceType: "ESP32",
        ip: null,
        status: "OFFLINE",
        lastSeen: null,
        relays: {
          1: { name: "Fan 1", loadId: "fan1", gpio: 25, state: "OFF" },
          2: { name: "Light 1", loadId: "light1", gpio: 26, state: "OFF" }
        }
      }
    };

    this.HEARTBEAT_TIMEOUT_MS = 25000;

    this._loadFromDisk();
  }

  _saveToDisk() {
    try {
      const dataToSave = {};
      for (const [id, dev] of Object.entries(this.devices)) {
        dataToSave[id] = {
          deviceId: dev.deviceId,
          classroom: dev.classroom,
          floor: dev.floor,
          deviceType: dev.deviceType,
          ip: dev.ip,
          lastSeen: dev.lastSeen,
          relays: dev.relays
        };
      }
      fs.writeFileSync(STATE_FILE, JSON.stringify(dataToSave, null, 2), 'utf-8');
    } catch (err) {
      console.error("[REGISTRY] Failed to save state to disk:", err.message);
    }
  }

  _loadFromDisk() {
    try {
      if (fs.existsSync(STATE_FILE)) {
        const raw = fs.readFileSync(STATE_FILE, 'utf-8');
        const saved = JSON.parse(raw);
        for (const [id, dev] of Object.entries(saved)) {
          if (this.devices[id]) {
            this.devices[id].classroom = dev.classroom || this.devices[id].classroom;
            this.devices[id].floor = dev.floor || this.devices[id].floor;
            this.devices[id].ip = dev.ip || this.devices[id].ip;
            this.devices[id].lastSeen = dev.lastSeen || this.devices[id].lastSeen;
            if (dev.relays) {
              this.devices[id].relays = dev.relays;
            }
          } else {
            this.devices[id] = { ...dev, status: "OFFLINE" };
          }
        }
        console.log(`[REGISTRY] Loaded last known hardware positions from ${STATE_FILE}`);
      }
    } catch (err) {
      console.warn("[REGISTRY] Could not load state file, using defaults:", err.message);
    }
  }

  registerDevice({ deviceId, classroom, floor, ip, deviceType }) {
    if (!deviceId) throw new Error("Missing deviceId");

    const now = new Date().toISOString();
    const existing = this.devices[deviceId] || {
      deviceId,
      classroom: classroom || "9206CR",
      floor: floor || 2,
      deviceType: deviceType || "ESP32",
      relays: {
        1: { name: "Fan 1", loadId: "fan1", gpio: 25, state: "OFF" },
        2: { name: "Light 1", loadId: "light1", gpio: 26, state: "OFF" }
      }
    };

    const previousIp = existing.ip;
    existing.ip = ip;
    existing.status = "ONLINE";
    existing.lastSeen = now;
    if (classroom) existing.classroom = classroom;
    if (floor) existing.floor = floor;

    this.devices[deviceId] = existing;
    this._saveToDisk();

    console.log(`[REGISTRY] Device ${deviceId} registered.`);
    console.log(`  Classroom: ${existing.classroom} (Floor ${existing.floor})`);
    console.log(`  Assigned IP: ${ip} ${previousIp && previousIp !== ip ? `(Changed from ${previousIp})` : ''}`);
    console.log(`  Status: ONLINE at ${now}`);

    return existing;
  }

  recordHeartbeat({ deviceId, ip, relay1, relay2, energy }) {
    const device = this.devices[deviceId];
    if (!device) {

      return this.registerDevice({ deviceId, ip });
    }

    device.lastSeen = new Date().toISOString();
    if (!device.simulateOffline) {
      device.status = "ONLINE";
    }
    if (ip && device.ip !== ip) {
      console.log(`[HEARTBEAT] IP update detected for ${deviceId}: ${device.ip} -> ${ip}`);
      device.ip = ip;
    }

    if (relay1 !== undefined && device.relays[1]) {
      device.relays[1].state = relay1 ? "ON" : "OFF";
    }
    if (relay2 !== undefined && device.relays[2]) {
      device.relays[2].state = relay2 ? "ON" : "OFF";
    }

    if (energy) {
      device.energy = energy;
    }

    this._saveToDisk();
    return device;
  }

  checkTimeouts() {
    const now = Date.now();
    for (const [id, dev] of Object.entries(this.devices)) {
      if (dev.status === "ONLINE" && dev.lastSeen) {
        const elapsed = now - new Date(dev.lastSeen).getTime();
        if (elapsed > this.HEARTBEAT_TIMEOUT_MS) {
          dev.status = "OFFLINE";
          console.warn(`[WATCHDOG] Device ${id} missed heartbeat for ${(elapsed / 1000).toFixed(1)}s -> Marked OFFLINE.`);
          console.warn(`[WATCHDOG] RETAINING LAST KNOWN POSITION for ${id}: Relay 1=${dev.relays[1].state}, Relay 2=${dev.relays[2].state}`);
          this._saveToDisk();
        }
      }
    }
  }

  getDevice(deviceId) {
    return this.devices[deviceId] || null;
  }

  getDeviceByClassroom(classroom) {
    return Object.values(this.devices).find(d => d.classroom === classroom) || null;
  }

  getAllDevices() {
    return Object.values(this.devices);
  }

  updateRelayState(deviceId, relayChannel, state) {
    const dev = this.devices[deviceId];
    if (dev && dev.relays[relayChannel]) {
      dev.relays[relayChannel].state = state ? "ON" : "OFF";
      this._saveToDisk();
      console.log(`[REGISTRY] Saved relay ${relayChannel} -> ${dev.relays[relayChannel].state} to disk`);
    }
  }

  updateAllRelaysOff(deviceId) {
    const dev = this.devices[deviceId];
    if (dev) {
      for (const ch of Object.keys(dev.relays)) {
        dev.relays[ch].state = "OFF";
      }
      this._saveToDisk();
      console.log(`[REGISTRY] Saved all relays OFF to disk`);
    }
  }
}

module.exports = new DeviceRegistry();
