export class RelayService {
  constructor() {
    this.classroom = "9206CR";
    this.deviceId = "ESP32-9206CR";
    this.controllerOnline = false;
    this.registeredIp = null;
    this.lastSeen = null;

    let savedState = null;
    try {
      const raw = localStorage.getItem('smartclass_last_position_9206');
      if (raw) savedState = JSON.parse(raw);
    } catch (e) {}

    this.relayState = savedState || {
      1: false,
      2: false
    };

    this.subscribers = new Set();
    this.pollTimer = null;

    this.startBackgroundSync();
  }

  subscribe(callback) {
    this.subscribers.add(callback);
    return () => this.subscribers.delete(callback);
  }

  _notifySubscribers(channel, logicalState) {
    this.subscribers.forEach(cb => {
      try {
        cb(channel, logicalState);
      } catch (err) {
        console.error("RelayService subscriber error:", err);
      }
    });
  }

  isControllerOnline() {
    return this.controllerOnline;
  }

  isRetainingLastPosition() {
    return !this.controllerOnline;
  }

  getRelayState(channel) {
    return Boolean(this.relayState[channel]);
  }

  startBackgroundSync() {

    this.syncWithBackend();

    this.pollTimer = setInterval(() => {
      this.syncWithBackend();
    }, 750);
  }

  async syncWithBackend() {
    try {
      const res = await fetch(`/api/classrooms/${this.classroom}/status`);
      if (!res.ok) return;

      const data = await res.json();
      const prevOnline = this.controllerOnline;

      this.controllerOnline = data.controller && data.controller.status === "ONLINE";
      this.registeredIp = data.controller ? data.controller.ip : null;
      this.lastSeen = data.controller ? data.controller.lastSeen : null;

      if (data.loads) {
        const fanOn = data.loads.fan1 && data.loads.fan1.state === "ON";
        const lightOn = data.loads.light1 && data.loads.light1.state === "ON";

        if (this.relayState[1] !== fanOn) {
          this.relayState[1] = fanOn;
          this._notifySubscribers(1, fanOn);
        }
        if (this.relayState[2] !== lightOn) {
          this.relayState[2] = lightOn;
          this._notifySubscribers(2, lightOn);
        }

        try {
          localStorage.setItem('smartclass_last_position_9206', JSON.stringify(this.relayState));
        } catch (e) {}
      }

      if (data.energyMeter) {
        this.energyData = data.energyMeter;
      }

      if (data.curfew) {
        this.curfewData = data.curfew;
      }

      this._notifySubscribers('TELEMETRY', { energy: this.energyData, curfew: this.curfewData });

      if (prevOnline !== this.controllerOnline) {
        this._notifySubscribers(null, null);
      }
    } catch (err) {

      this.controllerOnline = false;
    }
  }

  getEnergyData() {
    return this.energyData || null;
  }

  getCurfewData() {
    return this.curfewData || null;
  }

  async setRelayState(channel, logicalState) {
    const loadKey = channel === 1 ? "fan1" : "light1";
    const action = logicalState ? "on" : "off";
    const endpoint = `/api/classrooms/${this.classroom}/loads/${loadKey}/${action}`;

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });

      const result = await res.json();

      if (!res.ok || !result.success) {
        throw new Error(result.message || result.error || "Hardware command failed");
      }

      const isNowOn = result.state === "ON";
      this.relayState[channel] = isNowOn;
      try {
        localStorage.setItem('smartclass_last_position_9206', JSON.stringify(this.relayState));
      } catch (e) {}
      this._notifySubscribers(channel, isNowOn);

      return {
        success: true,
        channel,
        state: isNowOn,
        gpio: result.gpio,
        level: result.level
      };
    } catch (err) {
      console.error(`[ERROR] Failed to set relay channel ${channel}:`, err.message);
      throw err;
    }
  }

  async turnAllOff() {
    const endpoint = `/api/classrooms/${this.classroom}/all-off`;

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });

      const result = await res.json();

      if (!res.ok || !result.success) {
        throw new Error(result.message || result.error || "Master shutoff command failed");
      }

      this.relayState[1] = false;
      this.relayState[2] = false;
      try {
        localStorage.setItem('smartclass_last_position_9206', JSON.stringify(this.relayState));
      } catch (e) {}
      this._notifySubscribers(1, false);
      this._notifySubscribers(2, false);

      return true;
    } catch (err) {
      console.error("[ERROR] Failed to execute master turn all off:", err.message);
      throw err;
    }
  }

  async pairDevice(ip, force = false) {
    try {
      const res = await fetch('/api/devices/pair', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ip, force, deviceId: this.deviceId })
      });

      const result = await res.json();
      if (result.success) {
        this.registeredIp = result.ip || ip;
        this.controllerOnline = result.status === "ONLINE";
        await this.syncWithBackend();
      }
      return result;
    } catch (err) {
      console.error("[ERROR] Failed to pair device:", err.message);
      return { success: false, error: err.message };
    }
  }

  async scanSubnet(subnet = null) {
    try {
      const res = await fetch('/api/devices/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subnet })
      });

      const result = await res.json();
      if (result.success && result.found) {
        this.registeredIp = result.ip;
        this.controllerOnline = true;
        await this.syncWithBackend();
      }
      return result;
    } catch (err) {
      console.error("[ERROR] Failed to scan subnet:", err.message);
      return { success: false, error: err.message };
    }
  }
}

export const relayService = new RelayService();
