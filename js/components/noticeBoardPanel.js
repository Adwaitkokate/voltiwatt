export class NoticeBoardPanel {
  constructor(container, onNavigateToRoom, onNavigateToFloor) {
    this.container = container;
    this.onNavigateToRoom = onNavigateToRoom;
    this.onNavigateToFloor = onNavigateToFloor;

    this.isOpen = false;
    this.activeTab = 'notices';
    this.floorFilter = 'all';

    this.logs = [];
    this.classrooms = [];
    this.activeSession = null;
    this.pollInterval = null;

    this._createDom();
    this._attachEvents();
    this.fetchData();
    this.startPolling();
  }

  _createDom() {
    this.panelElement = document.createElement('div');
    this.panelElement.className = 'notice-board-panel minimal-slate-panel';
    this.panelElement.id = 'notice-board-panel';
    this.panelElement.style.display = 'none';

    this.panelElement.innerHTML = `
      <div class="nb-panel-inner">
        <!-- Minimal Header -->
        <div class="nb-header">
          <div class="nb-header-left">
            <span class="nb-tag-badge">AUDIT & DIRECTORY</span>
            <h2 class="nb-title">Campus Operations</h2>
          </div>
          <button class="nb-close-btn" id="nb-close-btn" aria-label="Close panel">✕</button>
        </div>

        <!-- Clean Segmented Tabs -->
        <div class="nb-tab-bar">
          <button class="nb-tab-btn active" data-tab="notices" id="tab-btn-notices">
            <span>Notice Board</span>
            <span class="nb-tab-pill" id="nb-log-pill">0</span>
          </button>
          <button class="nb-tab-btn" data-tab="classrooms" id="tab-btn-classrooms">
            <span>Classrooms</span>
            <span class="nb-tab-pill" id="nb-room-pill">12</span>
          </button>
        </div>

        <!-- TAB 1: Notice Board Content -->
        <div class="nb-tab-content active" id="tab-content-notices">
          <!-- Live Active Override Banner -->
          <div class="nb-active-banner" id="nb-active-banner" style="display: none;">
            <div class="nb-banner-header">
              <span class="nb-pulse-dot"></span>
              <span class="nb-banner-title">1-HOUR OVERRIDE IN PROGRESS</span>
            </div>
            <div class="nb-banner-body">
              <div class="nb-banner-room" id="nb-active-room">Classroom 9206CR</div>
              <div class="nb-banner-meta" id="nb-active-meta">Triggered via Touch Button (GPIO 27)</div>
            </div>
          </div>

          <!-- History Section Header -->
          <div class="nb-section-label">
            <span>OVERRIDE HISTORY LOG</span>
            <button class="nb-refresh-btn" id="nb-refresh-logs-btn" title="Refresh">↻ Refresh</button>
          </div>

          <!-- Scrollable Log List -->
          <div class="nb-logs-list" id="nb-logs-list">
            <div class="nb-empty-state">Loading override logs...</div>
          </div>
        </div>

        <!-- TAB 2: Classrooms Directory Content -->
        <div class="nb-tab-content" id="tab-content-classrooms">
          <!-- Floor Filter Chips -->
          <div class="nb-filter-bar">
            <button class="nb-chip active" data-floor="all">All Floors</button>
            <button class="nb-chip" data-floor="2">Second Floor</button>
            <button class="nb-chip" data-floor="3">Third Floor</button>
          </div>

          <!-- Summary Bar -->
          <div class="nb-section-label">
            <span id="nb-room-count-label">CAMPUS CLASSROOMS</span>
            <span class="nb-subtle-hint">Click row to view in 3D</span>
          </div>

          <!-- Scrollable Classroom Grid -->
          <div class="nb-rooms-list" id="nb-rooms-list">
            <div class="nb-empty-state">Loading classrooms...</div>
          </div>
        </div>
      </div>
    `;

    this.dockBtn = document.createElement('div');
    this.dockBtn.className = 'nb-dock-trigger minimal-slate-dock';
    this.dockBtn.id = 'nb-dock-trigger';
    this.dockBtn.innerHTML = `
      <button class="nb-dock-btn" id="dock-btn-notices" title="Notice Board (Override Logs)">
        <span class="nb-dock-icon">📋</span>
        <span class="nb-dock-text">Notice Board</span>
        <span class="nb-dock-badge" id="dock-notice-badge" style="display: none;">1</span>
      </button>
      <div class="nb-dock-divider"></div>
      <button class="nb-dock-btn" id="dock-btn-rooms" title="Classrooms Directory">
        <span class="nb-dock-icon">🏛️</span>
        <span class="nb-dock-text">Classrooms</span>
        <span class="nb-dock-dot" id="dock-room-dot"></span>
      </button>
    `;

    this.container.appendChild(this.panelElement);
    this.container.appendChild(this.dockBtn);
  }

  _attachEvents() {

    const closeBtn = this.panelElement.querySelector('#nb-close-btn');
    closeBtn.addEventListener('click', () => this.close());

    const dockNotices = this.dockBtn.querySelector('#dock-btn-notices');
    dockNotices.addEventListener('click', () => {
      this.switchTab('notices');
      this.toggle();
    });

    const dockRooms = this.dockBtn.querySelector('#dock-btn-rooms');
    dockRooms.addEventListener('click', () => {
      this.switchTab('classrooms');
      this.toggle();
    });

    const tabNotices = this.panelElement.querySelector('#tab-btn-notices');
    const tabRooms = this.panelElement.querySelector('#tab-btn-classrooms');

    tabNotices.addEventListener('click', () => this.switchTab('notices'));
    tabRooms.addEventListener('click', () => this.switchTab('classrooms'));

    const chips = this.panelElement.querySelectorAll('.nb-chip');
    chips.forEach(chip => {
      chip.addEventListener('click', () => {
        chips.forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        this.floorFilter = chip.getAttribute('data-floor');
        this._renderClassrooms();
      });
    });

    const refreshBtn = this.panelElement.querySelector('#nb-refresh-logs-btn');
    refreshBtn.addEventListener('click', () => this.fetchData());
  }

  switchTab(tabName) {
    this.activeTab = tabName;
    const tabNotices = this.panelElement.querySelector('#tab-btn-notices');
    const tabRooms = this.panelElement.querySelector('#tab-btn-classrooms');
    const contentNotices = this.panelElement.querySelector('#tab-content-notices');
    const contentRooms = this.panelElement.querySelector('#tab-content-classrooms');

    if (tabName === 'notices') {
      tabNotices.classList.add('active');
      tabRooms.classList.remove('active');
      contentNotices.classList.add('active');
      contentRooms.classList.remove('active');
    } else {
      tabRooms.classList.add('active');
      tabNotices.classList.remove('active');
      contentRooms.classList.add('active');
      contentNotices.classList.remove('active');
    }
  }

  open() {
    this.isOpen = true;
    this.panelElement.style.display = 'block';
    this.panelElement.classList.add('open');
    this.fetchData();
    if (this.onOpenStateChange) this.onOpenStateChange(true);
  }

  close() {
    this.isOpen = false;
    this.panelElement.classList.remove('open');
    if (this.onOpenStateChange) this.onOpenStateChange(false);
    setTimeout(() => {
      if (!this.isOpen) this.panelElement.style.display = 'none';
    }, 240);
  }

  toggle() {
    if (this.isOpen) {
      this.close();
    } else {
      this.open();
    }
  }

  async fetchData() {
    try {
      const [logsRes, roomsRes] = await Promise.all([
        fetch('/api/curfew/override-logs').then(r => r.json()),
        fetch('/api/classrooms/status-list').then(r => r.json())
      ]);

      if (logsRes && logsRes.success) {
        this.logs = logsRes.logs || [];
        this.activeSession = logsRes.activeSession || null;
        this._renderLogs();
      }

      if (roomsRes && roomsRes.success) {
        this.classrooms = roomsRes.classrooms || [];
        this._renderClassrooms();
      }
    } catch (err) {
      console.warn('[NOTICE BOARD] Failed to fetch data:', err.message);
    }
  }

  startPolling() {
    if (this.pollInterval) clearInterval(this.pollInterval);
    this.pollInterval = setInterval(() => {
      this.fetchData();
    }, 4000);
  }

  _renderLogs() {
    const listEl = this.panelElement.querySelector('#nb-logs-list');
    const pillEl = this.panelElement.querySelector('#nb-log-pill');
    const activeBanner = this.panelElement.querySelector('#nb-active-banner');
    const dockBadge = this.dockBtn.querySelector('#dock-notice-badge');

    pillEl.textContent = this.logs.length;

    if (this.activeSession) {
      activeBanner.style.display = 'block';
      this.panelElement.querySelector('#nb-active-room').textContent = this.activeSession.roomName || 'Classroom 9206CR';
      this.panelElement.querySelector('#nb-active-meta').textContent = `Activated via ${this.activeSession.triggerSource} • Started at ${new Date(this.activeSession.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
      dockBadge.style.display = 'inline-block';
      dockBadge.textContent = 'Active';
      dockBadge.className = 'nb-dock-badge active-ochre';
    } else {
      activeBanner.style.display = 'none';
      dockBadge.style.display = 'none';
    }

    if (!this.logs || this.logs.length === 0) {
      listEl.innerHTML = `<div class="nb-empty-state">No previous manual override events recorded.</div>`;
      return;
    }

    listEl.innerHTML = this.logs.map(log => {
      const startDate = new Date(log.startTime);
      const timeStr = startDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const dateStr = startDate.toLocaleDateString([], { month: 'short', day: 'numeric' });

      const isTouch = log.triggerSource && log.triggerSource.includes('Touch');
      const isAutoCutoff = log.status === 'EXPIRED_AUTO_CUTOFF';
      const isActive = log.status === 'ACTIVE';

      let statusBadgeClass = 'status-slate';
      if (isActive) statusBadgeClass = 'status-brass';
      else if (isAutoCutoff) statusBadgeClass = 'status-muted-green';

      return `
        <div class="nb-log-card ${isActive ? 'is-active-card' : ''}">
          <div class="nb-log-top">
            <div class="nb-log-room">${log.classroom || '9206CR'}</div>
            <span class="nb-status-tag ${statusBadgeClass}">${log.statusLabel || log.status}</span>
          </div>

          <div class="nb-log-details">
            <div class="nb-log-meta-item">
              <span class="nb-meta-label">TRIGGER</span>
              <span class="nb-meta-val">${isTouch ? '🔴 Touch Sensor' : '💻 Web Dashboard'}</span>
            </div>
            <div class="nb-log-meta-item">
              <span class="nb-meta-label">DURATION</span>
              <span class="nb-meta-val highlight">${log.durationFormatted || '1h 00m'}</span>
            </div>
            <div class="nb-log-meta-item">
              <span class="nb-meta-label">DATE & TIME</span>
              <span class="nb-meta-val">${dateStr}, ${timeStr}</span>
            </div>
          </div>
        </div>
      `;
    }).join('');
  }

  _renderClassrooms() {
    const listEl = this.panelElement.querySelector('#nb-rooms-list');
    const pillEl = this.panelElement.querySelector('#nb-room-pill');
    const countLabel = this.panelElement.querySelector('#nb-room-count-label');
    const dockDot = this.dockBtn.querySelector('#dock-room-dot');

    let filtered = this.classrooms;
    if (this.floorFilter !== 'all') {
      const fNum = parseInt(this.floorFilter, 10);
      filtered = this.classrooms.filter(r => r.floor === fNum);
    }

    pillEl.textContent = this.classrooms.length;
    countLabel.textContent = `${filtered.length} ROOMS SHOWING`;

    const anyOn = this.classrooms.some(r => r.status === 'ACTIVE');
    if (anyOn) {
      dockDot.className = 'nb-dock-dot active-sage';
    } else {
      dockDot.className = 'nb-dock-dot idle-slate';
    }

    if (!filtered || filtered.length === 0) {
      listEl.innerHTML = `<div class="nb-empty-state">No classrooms found for this filter.</div>`;
      return;
    }

    listEl.innerHTML = filtered.map(room => {
      const isActive = room.status === 'ACTIVE';
      const isFanOn = room.fanState === 'ON';
      const isLightOn = room.lightState === 'ON';

      return `
        <div class="nb-room-card ${isActive ? 'is-active-room' : ''}" data-room-id="${room.id}" data-floor="${room.floor}">
          <div class="nb-rc-main">
            <div class="nb-rc-header">
              <div class="nb-rc-code">${room.code}</div>
              <span class="nb-rc-floor-tag">${room.floorName}</span>
              ${room.isLiveHardware ? `<span class="nb-rc-live-pill">LIVE IOT</span>` : ''}
            </div>
            <div class="nb-rc-name">${room.name}</div>
          </div>

          <div class="nb-rc-status-group">
            <div class="nb-equip-pill ${isLightOn ? 'on-sage' : 'off-slate'}">
              <span class="equip-dot"></span>
              <span>Light ${isLightOn ? 'ON' : 'OFF'}</span>
            </div>
            <div class="nb-equip-pill ${isFanOn ? 'on-sage' : 'off-slate'}">
              <span class="equip-dot"></span>
              <span>Fan ${isFanOn ? 'ON' : 'OFF'}</span>
            </div>
            <div class="nb-power-tag ${isActive ? 'active-power' : ''}">
              ${room.totalPowerW > 0 ? `${room.totalPowerW.toFixed(0)}W` : '0W'}
            </div>
          </div>

          <button class="nb-fly-btn" title="Focus in 3D">
            <span>Fly to room</span> →
          </button>
        </div>
      `;
    }).join('');

    listEl.querySelectorAll('.nb-room-card').forEach(card => {
      card.addEventListener('click', () => {
        const roomId = card.getAttribute('data-room-id');
        const floorNum = parseInt(card.getAttribute('data-floor'), 10);

        if (roomId === 'CR-9206' && this.onNavigateToRoom) {
          this.onNavigateToRoom(roomId);
        } else if (this.onNavigateToFloor) {
          this.onNavigateToFloor(floorNum);
        }
      });
    });
  }
}
