import { relayService } from '../services/relayService.js';

export class HudOverlay {
  constructor(container, onNavigate, onToggleLoad, onTurnAllOff, onToggleDroneTour, onToggleWalkOnFoot, onToggleTimetable) {
    this.container = container;
    this.onNavigate = onNavigate;
    this.onToggleLoad = onToggleLoad;
    this.onTurnAllOff = onTurnAllOff;
    this.onToggleDroneTour = onToggleDroneTour;
    this.onToggleWalkOnFoot = onToggleWalkOnFoot;
    this.onToggleTimetable = onToggleTimetable;

    this.currentView = 'BUILDING';
    this.currentFloor = 2;
    this.currentRoom = null;

    this.fanState = false;
    this.lightState = false;
    this.controllerOnline = false;
    this.controllerIp = null;
    this.lastSeen = null;

    this._createDom();
  }

  _createDom() {
    this.wrapper = document.createElement('div');
    this.wrapper.className = 'digital-twin-hud minimal-theme';
    this.wrapper.innerHTML = `
      <!-- Top Minimal Header -->
      <header class="hud-top-bar">
        <div class="hud-brand-minimal">
          <div class="hud-title-main">VOLTIWATT</div>
          <div class="hud-title-sub">SMART ENERGY DIGITAL TWIN</div>
        </div>

        <!-- Clean Hierarchical Breadcrumbs -->
        <nav class="hud-breadcrumbs-clean" id="hud-breadcrumbs">
          <button class="b-crumb active" data-level="BUILDING">Building</button>
        </nav>

        <!-- Hardware Status & Pairing Toolbar -->
        <div class="hud-hardware-bar">
          <button class="hud-timetable-btn" id="hud-timetable-btn" title="Toggle Classroom Timetable Schedule (Left Panel)" style="display: none;">
            <span class="pair-icon">📅</span>
            <span class="pair-btn-label">Class Timetable</span>
          </button>
          <button class="hud-pair-btn" id="hud-pair-btn" title="Manual ESP32 Pairing & IP Configuration">
            <span class="pair-icon">🔗</span>
            <span class="pair-btn-label">Pair ESP</span>
          </button>
          <div class="hud-online-pill" id="hud-online-pill" title="Click to view connection info or pair">
            <span class="pill-dot offline"></span>
            <span class="pill-text">ESP32 OFFLINE</span>
          </div>
        </div>
      </header>

      <!-- Dynamic Hover Tooltip -->
      <div class="hud-tooltip-clean" id="hud-tooltip" style="display: none;">
        <div class="tooltip-title" id="tooltip-title">Title</div>
        <div class="tooltip-sub" id="tooltip-desc">Description</div>
      </div>

      <!-- Right Classroom Control HUD (Active Only Inside Classroom) -->
      <aside class="hud-room-control" id="hud-classroom-panel" style="display: none;">
        <div class="room-control-header">
          <div class="rc-tag">ROOM CONTROL</div>
          <h3 class="rc-title">CLASSROOM 9206CR</h3>
          <div class="rc-meta">Civil Engineering • Wing-B • Second Floor</div>
          <div class="rc-device-status" id="panel-device-info">
            <span class="pill-dot offline"></span>
            <span>Controller OFFLINE</span>
          </div>
        </div>

        <div class="rc-load-items">
          <!-- Fan 1 -->
          <div class="rc-load-row">
            <div class="rc-load-info">
              <span class="rc-load-name">Fan 1</span>
              <span class="rc-load-gpio">GPIO 25 (Relay CH1)</span>
            </div>
            <button class="rc-toggle-btn" id="fan-toggle-btn">OFF</button>
          </div>

          <!-- Light 1 -->
          <div class="rc-load-row">
            <div class="rc-load-info">
              <span class="rc-load-name">Light 1</span>
              <span class="rc-load-gpio">GPIO 26 (Relay CH2)</span>
            </div>
            <button class="rc-toggle-btn" id="light-toggle-btn">OFF</button>
          </div>
        </div>

        <!-- PZEM-004T Live Energy Monitor -->
        <div class="rc-energy-section">
          <div class="rc-energy-header">
            <span class="rc-energy-title">AC ENERGY MONITOR (PZEM)</span>
            <span class="rc-energy-badge" id="meter-status">CONNECTING</span>
          </div>
          <div class="rc-energy-grid">
            <div class="rc-stat-box">
              <div class="rc-stat-top">
                <span class="rc-stat-val" id="meter-power">0.0</span>
                <span class="rc-stat-unit">W</span>
              </div>
              <span class="rc-stat-label">Active Power</span>
            </div>
            <div class="rc-stat-box">
              <div class="rc-stat-top">
                <span class="rc-stat-val" id="meter-voltage">0.0</span>
                <span class="rc-stat-unit">V</span>
              </div>
              <span class="rc-stat-label">Grid Voltage</span>
            </div>
            <div class="rc-stat-box">
              <div class="rc-stat-top">
                <span class="rc-stat-val" id="meter-current">0.00</span>
                <span class="rc-stat-unit">A</span>
              </div>
              <span class="rc-stat-label">Current</span>
            </div>
            <div class="rc-stat-box">
              <div class="rc-stat-top">
                <span class="rc-stat-val" id="meter-energy">0.000</span>
                <span class="rc-stat-unit">kWh</span>
              </div>
              <span class="rc-stat-label">Consumption</span>
            </div>
          </div>
        </div>

        <!-- Campus Manual Override & 1-Hour Automation Card -->
        <div class="rc-curfew-card" id="rc-curfew-card">
          <div class="rc-curfew-header">
            <div class="rc-curfew-tag">
              <span class="curfew-dot" id="curfew-dot"></span>
              <span class="curfew-title" id="curfew-title">MANUAL OVERRIDE (6:00 PM)</span>
            </div>
            <span class="curfew-badge" id="curfew-badge">OVERRIDE ARMED</span>
          </div>
          <div class="rc-curfew-body">
            <div class="curfew-countdown-box" id="curfew-countdown-box" style="display: none;">
              <div class="curfew-timer-main">
                <span class="curfew-countdown-icon">⏳</span>
                <span class="curfew-countdown-val" id="curfew-timer-val">60:00</span>
              </div>
              <span class="curfew-countdown-sub">1-Hour Manual Override active • Auto-cutoff on 00:00</span>
            </div>
            <div class="curfew-status-msg" id="curfew-status-msg">
              Manual override active (18:00–06:00). Turning ON loads initiates 1-hour auto-cutoff timer.
            </div>
          </div>
        </div>

        <!-- Master Actions -->
        <div class="rc-master-row">
          <button class="rc-master-btn on" id="master-all-on-btn">ALL ON</button>
          <button class="rc-master-btn off" id="master-all-off-btn">ALL OFF</button>
        </div>
      </aside>

      <!-- Bottom Navigation Bar & Architectural Floor Switcher -->
      <footer class="hud-bottom-bar">
        <button class="hud-nav-back-btn" id="hud-back-btn" style="display: none;">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
            <line x1="19" y1="12" x2="5" y2="12"></line>
            <polyline points="12 19 5 12 12 5"></polyline>
          </svg>
          <span id="hud-back-text">Back to Building</span>
        </button>

        <div class="hud-floor-switcher" id="hud-floor-switcher">
          <span class="floor-switcher-tag">FLOORS:</span>
          <button class="floor-pill" data-floor="0">GF</button>
          <button class="floor-pill" data-floor="1">1F</button>
          <button class="floor-pill blueprint active" data-floor="2" title="Active IoT Prototype: Room 9206CR">2F (IoT)</button>
          <button class="floor-pill blueprint" data-floor="3" title="Architectural Blueprint: 3rd Floor">3F</button>
          <button class="floor-pill" data-floor="4">4F</button>
        </div>

        <!-- Tour & Walk Navigation Mode Dock -->
        <div class="hud-nav-modes" id="hud-nav-modes">
          <button class="hud-mode-pill" id="hud-flythrough-btn" title="Cinematic Aerial Drone Flythrough">
            <span>🎬</span>
            <span>Drone Tour</span>
          </button>
          <button class="hud-mode-pill" id="hud-walk-btn" title="First-Person Walkthrough (WASD / Mouse)">
            <span>🚶</span>
            <span>Walk on Foot</span>
          </button>
        </div>

        <button class="hud-enter-room-cta" id="hud-enter-room-cta" style="display: none;">
          Enter Classroom 9206CR &rarr;
        </button>
      </footer>

      <!-- ESP32 Manual Pairing Modal -->
      <div class="hud-modal-backdrop" id="esp-pair-modal" style="display: none;">
        <div class="hud-modal-card">
          <div class="hud-modal-header">
            <div class="modal-header-left">
              <div class="modal-icon-badge">📡</div>
              <div>
                <h3 class="modal-title">ESP32 Hardware Pairing</h3>
                <div class="modal-sub">Classroom 9206CR • Device: <code>ESP32-9206CR</code></div>
              </div>
            </div>
            <button type="button" class="modal-close-btn" id="pair-modal-close-btn" title="Close dialog">✕</button>
          </div>

          <div class="hud-modal-body">
            <!-- Current Live Status Banner -->
            <div class="pair-status-banner" id="pair-status-banner">
              <div class="banner-status-indicator">
                <span class="pill-dot offline" id="pair-banner-dot"></span>
                <span class="banner-status-text" id="pair-banner-text">STATUS: OFFLINE</span>
              </div>
              <div class="banner-meta" id="pair-banner-meta">Last known IP: 192.168.137.180</div>
            </div>

            <!-- IP Address Configuration -->
            <div class="pair-form-group">
              <label class="pair-form-label" for="esp-pair-ip-input">
                <span>ESP32 IPv4 Address</span>
                <span class="pair-label-hint">Laptop Hotspot: 192.168.137.1</span>
              </label>
              <div class="pair-input-wrap">
                <span class="pair-input-prefix">http://</span>
                <input type="text" class="pair-text-input" id="esp-pair-ip-input" placeholder="192.168.137.180" value="192.168.137.180" spellcheck="false" autocomplete="off" />
              </div>
            </div>

            <!-- Quick Subnet / IP Preset Chips -->
            <div class="pair-presets-row">
              <span class="preset-label">Presets:</span>
              <button type="button" class="pair-preset-chip" data-ip="192.168.137.180">192.168.137.180 (Hotspot Default)</button>
              <button type="button" class="pair-preset-chip" data-ip="192.168.1.100">192.168.1.100 (LAN)</button>
              <button type="button" class="pair-preset-chip" data-ip="192.168.4.1">192.168.4.1 (AP Mode)</button>
            </div>

            <!-- Force Connect Checkbox Option -->
            <div class="pair-checkbox-row">
              <label class="pair-checkbox-label">
                <input type="checkbox" id="esp-pair-force-chk" />
                <span>Force Bind IP without ping verification (use if ESP32 is currently booting)</span>
              </label>
            </div>

            <!-- Live Feedback / Status Log Box -->
            <div class="pair-log-box" id="pair-log-box" style="display: none;">
              <div class="pair-log-spinner" id="pair-log-spinner" style="display: none;"></div>
              <span class="pair-log-text" id="pair-log-text"></span>
            </div>
          </div>

          <div class="hud-modal-footer">
            <button type="button" class="pair-btn-scan" id="pair-scan-btn">
              <span class="scan-icon">🔍</span>
              <span>Auto-Scan Subnet</span>
            </button>
            <div class="modal-footer-right">
              <button type="button" class="pair-btn-cancel" id="pair-cancel-btn">Cancel</button>
              <button type="button" class="pair-btn-submit" id="pair-submit-btn">
                <span class="connect-icon">⚡</span>
                <span id="pair-submit-label">Connect & Pair</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    `;

    this.container.appendChild(this.wrapper);
    this._bindDomEvents();
  }

  _bindDomEvents() {

    this.timetableBtn = this.wrapper.querySelector('#hud-timetable-btn');
    if (this.timetableBtn) {
      this.timetableBtn.addEventListener('click', () => {
        if (this.onToggleTimetable) this.onToggleTimetable();
      });
    }

    this.breadcrumbsEl = this.wrapper.querySelector('#hud-breadcrumbs');
    this.breadcrumbsEl.addEventListener('click', (e) => {
      const target = e.target.closest('.b-crumb');
      if (!target) return;
      const level = target.dataset.level;
      if (level === 'BUILDING') {
        if (this.onNavigate) this.onNavigate('BUILDING');
      } else if (level === 'FLOOR') {
        const floor = parseInt(target.dataset.floor || 2, 10);
        if (this.onNavigate) this.onNavigate('FLOOR', floor);
      } else if (level === 'CLASSROOM') {
        const room = target.dataset.room || 'CR-9206';
        if (this.onNavigate) this.onNavigate('CLASSROOM', room);
      }
    });

    this.floorSwitcherEl = this.wrapper.querySelector('#hud-floor-switcher');
    this.floorSwitcherEl.addEventListener('click', (e) => {
      const btn = e.target.closest('.floor-pill');
      if (!btn) return;
      const floor = parseInt(btn.dataset.floor, 10);
      if (this.onNavigate) this.onNavigate('FLOOR', floor);
    });

    this.enterRoomCta = this.wrapper.querySelector('#hud-enter-room-cta');
    this.enterRoomCta.addEventListener('click', () => {
      if (this.onNavigate) this.onNavigate('CLASSROOM', 'CR-9206');
    });

    this.flythroughBtn = this.wrapper.querySelector('#hud-flythrough-btn');
    if (this.flythroughBtn) {
      this.flythroughBtn.addEventListener('click', () => {
        if (this.onToggleDroneTour) this.onToggleDroneTour();
      });
    }

    this.walkBtn = this.wrapper.querySelector('#hud-walk-btn');
    if (this.walkBtn) {
      this.walkBtn.addEventListener('click', () => {
        if (this.onToggleWalkOnFoot) this.onToggleWalkOnFoot();
      });
    }

    this.backBtn = this.wrapper.querySelector('#hud-back-btn');
    this.backBtnText = this.wrapper.querySelector('#hud-back-text');
    this.backBtn.addEventListener('click', () => {
      if (this.currentView === 'CLASSROOM') {
        if (this.onNavigate) this.onNavigate('FLOOR', this.currentFloor);
      } else if (this.currentView === 'FLOOR') {
        if (this.onNavigate) this.onNavigate('BUILDING');
      }
    });

    this.fanToggleBtn = this.wrapper.querySelector('#fan-toggle-btn');
    this.lightToggleBtn = this.wrapper.querySelector('#light-toggle-btn');

    this.fanToggleBtn.addEventListener('click', () => {
      if (this.onToggleLoad) this.onToggleLoad(1);
    });

    this.lightToggleBtn.addEventListener('click', () => {
      if (this.onToggleLoad) this.onToggleLoad(2);
    });

    this.wrapper.querySelector('#master-all-on-btn').addEventListener('click', async () => {
      if (!this.fanState && this.onToggleLoad) await this.onToggleLoad(1);
      if (!this.lightState && this.onToggleLoad) await this.onToggleLoad(2);
    });

    this.wrapper.querySelector('#master-all-off-btn').addEventListener('click', () => {
      if (this.onTurnAllOff) this.onTurnAllOff();
    });

    this.onlinePill = this.wrapper.querySelector('#hud-online-pill');
    this.tooltipEl = this.wrapper.querySelector('#hud-tooltip');
    this.tooltipTitle = this.wrapper.querySelector('#tooltip-title');
    this.tooltipDesc = this.wrapper.querySelector('#tooltip-desc');
    this.classroomPanel = this.wrapper.querySelector('#hud-classroom-panel');
    this.panelDeviceInfo = this.wrapper.querySelector('#panel-device-info');

    this.meterStatus = this.wrapper.querySelector('#meter-status');
    this.meterPower = this.wrapper.querySelector('#meter-power');
    this.meterVoltage = this.wrapper.querySelector('#meter-voltage');
    this.meterCurrent = this.wrapper.querySelector('#meter-current');
    this.meterEnergy = this.wrapper.querySelector('#meter-energy');

    this.curfewCard = this.wrapper.querySelector('#rc-curfew-card');
    this.curfewDot = this.wrapper.querySelector('#curfew-dot');
    this.curfewTitle = this.wrapper.querySelector('#curfew-title');
    this.curfewBadge = this.wrapper.querySelector('#curfew-badge');
    this.curfewCountdownBox = this.wrapper.querySelector('#curfew-countdown-box');
    this.curfewTimerVal = this.wrapper.querySelector('#curfew-timer-val');
    this.curfewStatusMsg = this.wrapper.querySelector('#curfew-status-msg');

    this.pairBtn = this.wrapper.querySelector('#hud-pair-btn');
    this.pairModal = this.wrapper.querySelector('#esp-pair-modal');
    this.pairModalCloseBtn = this.wrapper.querySelector('#pair-modal-close-btn');
    this.pairCancelBtn = this.wrapper.querySelector('#pair-cancel-btn');
    this.pairSubmitBtn = this.wrapper.querySelector('#pair-submit-btn');
    this.pairSubmitLabel = this.wrapper.querySelector('#pair-submit-label');
    this.pairScanBtn = this.wrapper.querySelector('#pair-scan-btn');
    this.pairIpInput = this.wrapper.querySelector('#esp-pair-ip-input');
    this.pairForceChk = this.wrapper.querySelector('#esp-pair-force-chk');
    this.pairLogBox = this.wrapper.querySelector('#pair-log-box');
    this.pairLogSpinner = this.wrapper.querySelector('#pair-log-spinner');
    this.pairLogText = this.wrapper.querySelector('#pair-log-text');
    this.pairBannerDot = this.wrapper.querySelector('#pair-banner-dot');
    this.pairBannerText = this.wrapper.querySelector('#pair-banner-text');
    this.pairBannerMeta = this.wrapper.querySelector('#pair-banner-meta');

    if (this.pairBtn) {
      this.pairBtn.addEventListener('click', () => this.openPairingModal());
    }
    if (this.onlinePill) {
      this.onlinePill.addEventListener('click', () => this.openPairingModal());
    }
    if (this.pairModalCloseBtn) {
      this.pairModalCloseBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.closePairingModal();
      });
    }
    if (this.pairCancelBtn) {
      this.pairCancelBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.closePairingModal();
      });
    }
    if (this.pairModal) {
      this.pairModal.addEventListener('click', (e) => {
        if (e.target === this.pairModal || e.target.closest('#pair-modal-close-btn') || e.target.closest('.modal-close-btn') || e.target.closest('#pair-cancel-btn')) {
          this.closePairingModal();
        }
      });
    }

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.pairModal && this.pairModal.style.display !== 'none') {
        this.closePairingModal();
      }
    });

    this.wrapper.querySelectorAll('.pair-preset-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        if (this.pairIpInput && chip.dataset.ip) {
          this.pairIpInput.value = chip.dataset.ip;
          this.pairIpInput.focus();
        }
      });
    });

    if (this.pairIpInput) {
      this.pairIpInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          this.executePair();
        }
      });
    }

    if (this.pairSubmitBtn) {
      this.pairSubmitBtn.addEventListener('click', () => this.executePair());
    }

    if (this.pairScanBtn) {
      this.pairScanBtn.addEventListener('click', () => this.executeScan());
    }
  }

  openPairingModal() {
    if (!this.pairModal) return;

    const currentIp = this.controllerIp || relayService.registeredIp || '192.168.137.180';
    if (this.pairIpInput) {
      this.pairIpInput.value = currentIp;
    }
    this._updatePairModalStatus();

    if (this.pairLogBox) {
      this.pairLogBox.style.display = 'none';
      this.pairLogBox.className = 'pair-log-box';
      this.pairLogText.textContent = '';
      this.pairLogSpinner.style.display = 'none';
    }

    this.pairModal.style.display = 'flex';
    setTimeout(() => {
      if (this.pairIpInput) this.pairIpInput.focus();
    }, 100);
  }

  closePairingModal() {
    if (this.pairModal) {
      this.pairModal.style.display = 'none';
    }
  }

  _updatePairModalStatus() {
    if (!this.pairBannerDot || !this.pairBannerText) return;
    const online = this.controllerOnline;
    const ip = this.controllerIp || relayService.registeredIp || '192.168.137.180';

    this.pairBannerDot.className = `pill-dot ${online ? 'online' : 'offline'}`;
    this.pairBannerText.textContent = online ? `STATUS: ONLINE (${ip})` : `STATUS: OFFLINE`;
    if (this.pairBannerMeta) {
      this.pairBannerMeta.textContent = online
        ? `Controller actively responding to gateway commands`
        : `Target controller: ESP32-9206CR • Last known IP: ${ip}`;
    }
  }

  async executePair() {
    const rawIp = this.pairIpInput ? this.pairIpInput.value.trim() : '';
    const force = Boolean(this.pairForceChk && this.pairForceChk.checked);

    if (!rawIp) {
      this._showPairLog("Please enter a valid IPv4 address.", "error");
      return;
    }

    this._setPairBusy(true, "Connecting...", force ? "Forcing pair..." : `Pinging http://${rawIp}/status...`);

    try {
      const result = await relayService.pairDevice(rawIp, force);

      if (result.success) {
        this.controllerOnline = true;
        this.controllerIp = result.ip || rawIp;
        this._updatePairModalStatus();

        const successMsg = result.forced
          ? `✓ Paired IP ${result.ip} (Forced). System is listening for heartbeats.`
          : `✓ Successfully verified and paired ESP32 at ${result.ip}!`;

        this._showPairLog(successMsg, "success");

        setTimeout(() => {
          this.closePairingModal();
        }, 1500);
      } else {
        const errorMsg = result.message || result.error || "Failed to connect to ESP32.";
        this._showPairLog(`⚠ ${errorMsg}`, "error");
      }
    } catch (err) {
      this._showPairLog(`⚠ Communication failed: ${err.message}`, "error");
    } finally {
      this._setPairBusy(false);
    }
  }

  async executeScan() {
    this._setPairBusy(true, "Scanning...", "Probing subnet (192.168.137.x) for responsive ESP32...");

    try {
      const result = await relayService.scanSubnet();

      if (result.success && result.found) {
        if (this.pairIpInput) this.pairIpInput.value = result.ip;
        this.controllerOnline = true;
        this.controllerIp = result.ip;
        this._updatePairModalStatus();
        this._showPairLog(`✓ Found and paired ESP32 at ${result.ip}!`, "success");

        setTimeout(() => {
          this.closePairingModal();
        }, 1500);
      } else {
        const msg = result.message || "No responsive ESP32 found in common addresses. You can enter the exact IP manually.";
        this._showPairLog(`ℹ ${msg}`, "info");
      }
    } catch (err) {
      this._showPairLog(`⚠ Subnet scan error: ${err.message}`, "error");
    } finally {
      this._setPairBusy(false);
    }
  }

  _setPairBusy(busy, btnText = "Connecting...", logMsg = "") {
    if (this.pairSubmitBtn) {
      this.pairSubmitBtn.disabled = busy;
      if (this.pairSubmitLabel) {
        this.pairSubmitLabel.textContent = busy ? btnText : "Connect & Pair";
      }
    }
    if (this.pairScanBtn) {
      this.pairScanBtn.disabled = busy;
    }
    if (this.pairIpInput) {
      this.pairIpInput.disabled = busy;
    }

    if (busy && logMsg) {
      this._showPairLog(logMsg, "loading");
    }
  }

  _showPairLog(msg, type = "info") {
    if (!this.pairLogBox || !this.pairLogText) return;

    this.pairLogBox.style.display = 'flex';
    this.pairLogBox.className = `pair-log-box ${type}`;
    this.pairLogText.textContent = msg;

    if (this.pairLogSpinner) {
      this.pairLogSpinner.style.display = type === 'loading' ? 'inline-block' : 'none';
    }
  }

  updateView(level, floorNumber = 2, roomData = null) {
    this.currentView = level;
    this.currentFloor = floorNumber;
    this.currentRoom = roomData;

    if (level === 'BUILDING') {
      this.breadcrumbsEl.innerHTML = `
        <button class="b-crumb active" data-level="BUILDING">Building</button>
      `;
      this.backBtn.style.display = 'none';
      this.classroomPanel.style.display = 'none';
      if (this.timetableBtn) this.timetableBtn.style.display = 'none';
      if (this.enterRoomCta) this.enterRoomCta.style.display = 'none';
      if (this.floorSwitcherEl) {
        this.floorSwitcherEl.style.display = 'flex';
        this.floorSwitcherEl.querySelectorAll('.floor-pill').forEach(btn => {
          btn.classList.remove('active');
        });
      }
    } else if (level === 'FLOOR') {
      const fName = floorNumber === 2 ? 'Second Floor' : (floorNumber === 3 ? 'Third Floor' : `Floor ${floorNumber}`);
      const isSecond = (floorNumber === 2);
      this.breadcrumbsEl.innerHTML = `
        <button class="b-crumb" data-level="BUILDING">Building</button>
        <span class="b-sep">&gt;</span>
        <button class="b-crumb ${isSecond ? '' : 'active'}" data-level="FLOOR" data-floor="${floorNumber}">${fName}</button>
        ${isSecond ? `
          <span class="b-sep">&gt;</span>
          <span class="b-text">Wing-B</span>
          <span class="b-sep">&gt;</span>
          <button class="b-crumb cta-room" data-level="CLASSROOM" data-room="CR-9206">9206CR</button>
        ` : ''}
      `;
      this.backBtn.style.display = 'flex';
      this.backBtnText.textContent = 'Back to Building';
      this.classroomPanel.style.display = 'none';
      if (this.timetableBtn) this.timetableBtn.style.display = 'none';

      if (this.floorSwitcherEl) {
        this.floorSwitcherEl.style.display = 'flex';
        this.floorSwitcherEl.querySelectorAll('.floor-pill').forEach(btn => {
          const fn = parseInt(btn.dataset.floor, 10);
          btn.classList.toggle('active', fn === floorNumber);
        });
      }
      if (this.enterRoomCta) {
        this.enterRoomCta.style.display = isSecond ? 'flex' : 'none';
      }
    } else if (level === 'CLASSROOM') {
      this.breadcrumbsEl.innerHTML = `
        <button class="b-crumb" data-level="BUILDING">Building</button>
        <span class="b-sep">&gt;</span>
        <button class="b-crumb" data-level="FLOOR" data-floor="2">Second Floor</button>
        <span class="b-sep">&gt;</span>
        <span class="b-text">Wing-B</span>
        <span class="b-sep">&gt;</span>
        <button class="b-crumb active">9206CR</button>
      `;
      this.backBtn.style.display = 'flex';
      this.backBtnText.textContent = 'Back to Floor';
      this.classroomPanel.style.display = 'flex';
      if (this.timetableBtn) this.timetableBtn.style.display = 'inline-flex';
      if (this.floorSwitcherEl) this.floorSwitcherEl.style.display = 'none';
      if (this.enterRoomCta) this.enterRoomCta.style.display = 'none';
    }
  }

  updateTelemetry(online, ip, lastSeen) {
    this.controllerOnline = online;
    this.controllerIp = ip;
    this.lastSeen = lastSeen;

    const pillHtml = online
      ? `<span class="pill-dot online"></span><span class="pill-text">ESP32 ONLINE (${ip || '192.168.137.xx'})</span>`
      : `<span class="pill-dot offline"></span><span class="pill-text">ESP32 OFFLINE</span>`;

    this.onlinePill.innerHTML = pillHtml;

    const deviceHtml = online
      ? `<span class="pill-dot online"></span><span>Controller ONLINE (${ip || '192.168.137.xx'})</span>`
      : `<span class="pill-dot offline"></span><span>Controller OFFLINE</span>`;

    if (this.panelDeviceInfo) {
      this.panelDeviceInfo.innerHTML = deviceHtml;
    }

    if (this.pairModal && this.pairModal.style.display !== 'none') {
      this._updatePairModalStatus();
    }
  }

  updateLoadStates(fanOn, lightOn) {
    this.fanState = fanOn;
    this.lightState = lightOn;

    if (this.fanToggleBtn) {
      this.fanToggleBtn.textContent = fanOn ? 'ON' : 'OFF';
      this.fanToggleBtn.classList.toggle('active', fanOn);
    }

    if (this.lightToggleBtn) {
      this.lightToggleBtn.textContent = lightOn ? 'ON' : 'OFF';
      this.lightToggleBtn.classList.toggle('active', lightOn);
    }
  }

  updateEnergy(energy) {
    if (!energy) return;

    if (this.meterStatus) {
      const isConnected = energy.connected === true;
      this.meterStatus.textContent = isConnected ? 'LIVE' : (energy.status || 'NO AC');
      this.meterStatus.className = `rc-energy-badge ${isConnected ? 'active' : 'offline'}`;
    }

    if (this.meterPower && energy.power !== undefined) {
      this.meterPower.textContent = Number(energy.power).toFixed(1);
    }
    if (this.meterVoltage && energy.voltage !== undefined) {
      this.meterVoltage.textContent = Number(energy.voltage).toFixed(1);
    }
    if (this.meterCurrent && energy.current !== undefined) {
      this.meterCurrent.textContent = Number(energy.current).toFixed(2);
    }
    if (this.meterEnergy && energy.energy !== undefined) {
      this.meterEnergy.textContent = Number(energy.energy).toFixed(3);
    }
  }

  updateCurfew(curfewData, anyLoadOn) {
    if (!curfewData) return;

    const isOverstayActive = Boolean(curfewData.overstayActive && curfewData.overstayRemainingSeconds > 0 && anyLoadOn);

    if (isOverstayActive) {
      const remaining = Math.max(0, Math.floor(curfewData.overstayRemainingSeconds));
      const mins = Math.floor(remaining / 60);
      const secs = remaining % 60;
      const formatted = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

      if (this.curfewCountdownBox) this.curfewCountdownBox.style.display = 'flex';
      if (this.curfewTimerVal) this.curfewTimerVal.textContent = formatted;
      if (this.curfewBadge) {
        this.curfewBadge.textContent = '1-HR OVERRIDE';
        this.curfewBadge.className = 'curfew-badge warning-pulse';
      }
      if (this.curfewDot) this.curfewDot.className = 'curfew-dot warning';
      if (this.curfewStatusMsg) {
        this.curfewStatusMsg.innerHTML = `<span style="color:#fbbf24; font-weight:600;">⚠️ 1-Hour Override:</span> Auto-cutoff in <b>${formatted}</b>.`;
      }
    } else if (curfewData.active) {

      if (this.curfewCountdownBox) this.curfewCountdownBox.style.display = 'none';
      if (this.curfewBadge) {
        this.curfewBadge.textContent = 'OVERRIDE ARMED';
        this.curfewBadge.className = 'curfew-badge armed';
      }
      if (this.curfewDot) this.curfewDot.className = 'curfew-dot armed';
      if (this.curfewStatusMsg) {
        this.curfewStatusMsg.textContent = 'Manual override active (18:00–06:00). Turning ON loads initiates 1-hour auto-cutoff timer.';
      }
    } else {

      if (this.curfewCountdownBox) this.curfewCountdownBox.style.display = 'none';
      if (this.curfewBadge) {
        this.curfewBadge.textContent = 'DAYTIME';
        this.curfewBadge.className = 'curfew-badge normal';
      }
      if (this.curfewDot) this.curfewDot.className = 'curfew-dot normal';
      if (this.curfewStatusMsg) {
        this.curfewStatusMsg.textContent = 'Normal campus hours. Scheduled master shutoff at 6:00 PM.';
      }
    }
  }

  showTooltip(info) {
    if (!info || !info.active) {
      this.tooltipEl.style.display = 'none';
      return;
    }

    const { data, screenX, screenY } = info;
    if (!data) return;

    if (data.type === 'FLOOR_SELECTION') {
      this.tooltipTitle.textContent = `${data.floorName}`;
      if (data.isPrototypeFloor) {
        this.tooltipDesc.innerHTML = `Second Floor • Active Classroom 9206CR<br><span style="color:#60a5fa;">👉 Click to Extract Floor</span>`;
      } else if (data.hasBlueprint) {
        this.tooltipDesc.innerHTML = `Third Floor • Civil & Mech Wings<br><span style="color:#60a5fa;">👉 Click to Extract Floor</span>`;
      } else {
        this.tooltipDesc.innerHTML = `<span style="color:#94a3b8;">Interior Blueprint Inactive</span>`;
      }
    } else if (data.type === 'ROOM_SELECTION') {
      this.tooltipTitle.textContent = `${data.roomCode} — ${data.roomName}`;
      if (data.isPrototype) {
        const isPowered = this.fanState || this.lightState;
        const statusHtml = isPowered
          ? `<span style="color:#22c55e; font-weight:700;">● Active • Power In Use</span><br>`
          : `<span style="color:#94a3b8;">○ Idle • Loads Dormant</span><br>`;
        this.tooltipDesc.innerHTML = `${data.dept} • ${data.wing}<br>${statusHtml}<span style="color:#60a5fa; font-weight:600;">⚡ Click to Enter Classroom</span>`;
      } else {
        this.tooltipDesc.innerHTML = `${data.dept} • ${data.wing}`;
      }
    }

    this.tooltipEl.style.display = 'block';
    this.tooltipEl.style.left = `${Math.min(screenX + 16, window.innerWidth - 240)}px`;
    this.tooltipEl.style.top = `${Math.min(screenY + 16, window.innerHeight - 100)}px`;
  }

  setDroneTourActive(active) {
    if (this.flythroughBtn) {
      this.flythroughBtn.classList.toggle('active', Boolean(active));
      const label = this.flythroughBtn.querySelector('span:last-child');
      if (label) label.textContent = active ? 'Stop Tour' : 'Drone Tour';
    }
  }

  setWalkActive(active) {
    if (this.walkBtn) {
      this.walkBtn.classList.toggle('active', Boolean(active));
      const label = this.walkBtn.querySelector('span:last-child');
      if (label) label.textContent = active ? 'Exit Walk' : 'Walk on Foot';
    }
  }

  setRightPanelCollapsed(collapsed) {
    const panel = this.wrapper.querySelector('#hud-classroom-panel');
    if (panel) {
      panel.classList.toggle('panel-collapsed', Boolean(collapsed));
    }
  }
}
