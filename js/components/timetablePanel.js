import { TIMETABLE_CONFIG } from '../data/timetableData.js';
import { toast } from './toast.js';

export class TimetablePanel {
  constructor(container, relayService, onAction) {
    this.container = container;
    this.relayService = relayService;
    this.onAction = onAction;

    this.isVisible = false;
    this.autoSchedule = true;
    this.extensions = {};

    this.slotStates = this._loadSlotStates();
    this.currentActiveSlotId = null;
    this.clockInterval = null;

    this._createDom();
    this._attachEvents();
    this.startClock();
    this.fetchServerTimetable();
  }

  async fetchServerTimetable() {
    try {
      const res = await fetch('/api/classrooms/9206CR/timetable');
      if (!res.ok) return;
      const data = await res.json();
      if (data.slotStates && Object.keys(data.slotStates).length > 0) {
        Object.assign(this.slotStates, data.slotStates);
        this._saveSlotStates();
      }
      if (data.extensions) {
        Object.assign(this.extensions, data.extensions);
      }
      if (this.isVisible) {
        this.renderTable();
      }
    } catch (e) {}
  }

  _getInitialDay() {
    const days = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
    const today = days[new Date().getDay()];
    return (today === 'SUN') ? 'MON' : today;
  }

  _loadSlotStates() {
    const states = {};
    Object.keys(TIMETABLE_CONFIG.schedule).forEach(day => {
      TIMETABLE_CONFIG.schedule[day].forEach(slot => {
        states[slot.id] = slot.defaultOn;
      });
    });

    try {
      const saved = localStorage.getItem('voltiwatt_timetable_slots_9206');
      if (saved) {
        const parsed = JSON.parse(saved);
        Object.assign(states, parsed);
      }
    } catch (e) {}
    return states;
  }

  _saveSlotStates() {
    try {
      localStorage.setItem('voltiwatt_timetable_slots_9206', JSON.stringify(this.slotStates));
    } catch (e) {}
  }

  _createDom() {
    this.panelElement = document.createElement('aside');
    this.panelElement.className = 'hud-timetable-panel wide-matrix-theme';
    this.panelElement.id = 'hud-timetable-panel';
    this.panelElement.style.display = 'none';

    this.panelElement.innerHTML = `
      <!-- Header -->
      <div class="tt-matrix-header">
        <div class="tt-matrix-header-top">
          <div class="tt-matrix-title-group">
            <span class="tt-matrix-icon">📅</span>
            <div class="tt-matrix-titles">
              <h3 class="tt-matrix-title">Weekly Schedule Matrix</h3>
              <span class="tt-matrix-sub">Classroom 9206CR • 9 Fans + 12 Lights (915W Peak) • MSEDCL LT-II (C)</span>
            </div>
          </div>

          <div class="tt-matrix-top-actions">
            <div class="tt-tariff-pill" title="MSEDCL LT-II (C) Commercial Tariff (>50 kW load)">
              <span class="tt-tariff-icon">⚡</span>
              <span>₹18.45/kWh</span>
            </div>
            <div class="tt-matrix-clock-pill">
              <span class="tt-clock-dot"></span>
              <span id="tt-live-clock">--:--:--</span>
            </div>
            <button class="tt-matrix-close-btn" id="tt-close-btn" title="Close Panel">✕</button>
          </div>
        </div>

        <!-- Quick Summary & Bulk Control Strip -->
        <div class="tt-matrix-toolbar">
          <div class="tt-today-highlight-strip" id="tt-current-info">
            <span class="tt-today-label">TODAY: <strong id="tt-today-name">...</strong></span>
            <span class="tt-today-sep">•</span>
            <span class="tt-active-period-text" id="tt-live-slot-text">Synchronizing schedule...</span>
          </div>

          <div class="tt-matrix-bulk-btns">
            <button class="tt-bulk-btn danger" id="tt-today-off-btn" title="Turn OFF all lights & mark Today as Day Off">⏻ Today Off</button>
            <button class="tt-bulk-btn" id="tt-all-on-btn" title="Turn all week slots ON">⚡ All ON</button>
            <button class="tt-bulk-btn" id="tt-all-off-btn" title="Turn all week slots OFF">⏻ All OFF</button>
            <button class="tt-bulk-btn secondary" id="tt-reset-btn" title="Reset defaults">↻ Reset</button>
          </div>
        </div>
      </div>

      <!-- Main Weekly Grid (All Days In One Table) -->
      <div class="tt-matrix-body" id="tt-matrix-body">
        <!-- Rendered dynamically -->
      </div>
    `;

    this.container.appendChild(this.panelElement);
  }

  _attachEvents() {
    const closeBtn = this.panelElement.querySelector('#tt-close-btn');
    if (closeBtn) closeBtn.addEventListener('click', () => this.hide());

    const todayOffBtn = this.panelElement.querySelector('#tt-today-off-btn');
    if (todayOffBtn) todayOffBtn.addEventListener('click', () => {
      const today = this._getInitialDay();
      this.toggleDayOff(today);
    });

    const allOnBtn = this.panelElement.querySelector('#tt-all-on-btn');
    if (allOnBtn) allOnBtn.addEventListener('click', () => this.setAllWeekSlots(true));

    const allOffBtn = this.panelElement.querySelector('#tt-all-off-btn');
    if (allOffBtn) allOffBtn.addEventListener('click', () => this.setAllWeekSlots(false));

    const resetBtn = this.panelElement.querySelector('#tt-reset-btn');
    if (resetBtn) resetBtn.addEventListener('click', () => this.resetDefaults());

    // Event delegation for table switches, day off buttons, and break extension buttons
    const bodyEl = this.panelElement.querySelector('#tt-matrix-body');
    bodyEl.addEventListener('click', (e) => {
      const dayOffBtn = e.target.closest('.tt-day-off-btn');
      if (dayOffBtn) {
        this.toggleDayOff(dayOffBtn.dataset.day);
        return;
      }

      const toggleBtn = e.target.closest('.tt-matrix-switch');
      if (toggleBtn) {
        this.toggleSlot(toggleBtn.dataset.slotId);
        return;
      }

      const extendBtn = e.target.closest('.tt-matrix-extend-btn');
      if (extendBtn) {
        this.extendLectureIntoBreak(extendBtn.dataset.breakId);
        return;
      }
    });
  }

  show() {
    this.isVisible = true;
    this.panelElement.style.display = 'flex';
    this.renderTable();
    this._evaluateCurrentTimeSlot(false);
  }

  hide() {
    this.isVisible = false;
    this.panelElement.style.display = 'none';
  }

  startClock() {
    if (this.clockInterval) clearInterval(this.clockInterval);
    this._updateClock();
    this.clockInterval = setInterval(() => {
      this._updateClock();
      if (this.isVisible) {
        this._evaluateCurrentTimeSlot(false);
      }
    }, 1000);
  }

  _updateClock() {
    const now = new Date();
    const clockEl = this.panelElement.querySelector('#tt-live-clock');
    if (clockEl) {
      clockEl.textContent = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    }
  }

  renderTable() {
    const bodyEl = this.panelElement.querySelector('#tt-matrix-body');
    if (!bodyEl) return;

    const days = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
    const today = this._getInitialDay();
    const timeSlots = TIMETABLE_CONFIG.schedule['MON'] || [];
    const now = new Date();
    const currentMins = now.getHours() * 60 + now.getMinutes();

    const todayNameEl = this.panelElement.querySelector('#tt-today-name');
    if (todayNameEl) todayNameEl.textContent = this._getDayFullName(today);

    let html = `
      <div class="tt-table-container">
        <table class="tt-matrix-table">
          <thead>
            <tr>
              <th class="tt-th-hour">Time Slot</th>
              ${days.map(d => {
                const daySlots = TIMETABLE_CONFIG.schedule[d] || [];
                const isDayAllOff = daySlots.length > 0 && daySlots.every(s => !this.slotStates[s.id]);
                const isToday = (d === today);
                return `
                <th class="tt-th-day-col ${isToday ? 'is-today-col' : ''} ${isDayAllOff ? 'day-off-col' : ''}">
                  <div class="tt-th-day-box">
                    <div class="tt-th-day-title-row">
                      <span class="tt-th-day-name">${d}</span>
                      ${isToday ? '<span class="tt-th-today-pill">TODAY</span>' : ''}
                    </div>
                    <button class="tt-day-off-btn ${isDayAllOff ? 'is-off' : ''}" data-day="${d}" 
                            title="${isDayAllOff ? `${d} is OFF. Click to restore schedule.` : `Turn OFF all lights/power for ${d}`}">
                      ${isDayAllOff ? '✓ Day is OFF' : '⏻ Day Off'}
                    </button>
                  </div>
                </th>
              `}).join('')}
            </tr>
          </thead>
          <tbody>
            ${timeSlots.map(sampleSlot => {
              const [sh, sm] = sampleSlot.start.split(':').map(Number);
              const [eh, em] = sampleSlot.end.split(':').map(Number);
              const startMins = sh * 60 + sm;
              const endMins = eh * 60 + em;
              const isCurrentHour = (currentMins >= startMins && currentMins < endMins);

              const isBreak = sampleSlot.isBreak;
              const is10mBreak = sampleSlot.id.includes('B1');
              const isLunch = sampleSlot.id.includes('LUNCH');

              let rowClass = 'tt-matrix-tr';
              if (isBreak) rowClass += ' is-break-row';
              if (isCurrentHour) rowClass += ' is-current-hour-row';

              return `
                <tr class="${rowClass}">
                  <!-- Time Slot Header Cell -->
                  <td class="tt-matrix-td-time ${isCurrentHour ? 'active-hour' : ''}">
                    <div class="tt-time-cell-inner">
                      ${isCurrentHour ? '<span class="tt-live-beacon"></span>' : ''}
                      <span class="tt-time-text">${sampleSlot.time}</span>
                      ${is10mBreak ? `
                        <div class="tt-break-chip-row">
                          <span class="tt-break-chip">☕ 10m Break</span>
                          <button class="tt-matrix-extend-btn ${this._isAnyDayExtended(sampleSlot.start) ? 'extended' : ''}" 
                                  data-break-id="${sampleSlot.id}" title="Extend class into break (Keep Power ON)">
                            ${this._isAnyDayExtended(sampleSlot.start) ? 'Extended' : '+10m'}
                          </button>
                        </div>
                      ` : ''}
                      ${isLunch ? '<span class="tt-break-chip lunch">🍽️ Lunch</span>' : ''}
                    </div>
                  </td>

                  <!-- 6 Day Columns (MON to SAT) with Individual Switches -->
                  ${days.map(day => {
                    const daySlots = TIMETABLE_CONFIG.schedule[day] || [];
                    const slot = daySlots.find(s => s.start === sampleSlot.start) || sampleSlot;
                    const isTurnedOn = Boolean(this.slotStates[slot.id]);
                    const isLiveCell = (day === today) && isCurrentHour;

                    return `
                      <td class="tt-matrix-td-switch ${day === today ? 'is-today-td' : ''} ${isLiveCell ? 'is-live-cell' : ''}">
                        <button class="tt-matrix-switch ${isTurnedOn ? 'on' : 'off'}" data-slot-id="${slot.id}" title="${day} ${slot.time}: ${isTurnedOn ? 'ON' : 'OFF'}">
                          <span class="tt-switch-knob"></span>
                          <span class="tt-switch-label">${isTurnedOn ? 'ON' : 'OFF'}</span>
                        </button>
                      </td>
                    `;
                  }).join('')}
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    `;

    bodyEl.innerHTML = html;
  }

  _isAnyDayExtended(startTime) {
    return Object.keys(this.extensions).some(id => {
      return this.extensions[id] && this.extensions[id].active && id.includes('B1');
    });
  }

  _getDayFullName(day) {
    const map = {
      'MON': 'Monday',
      'TUE': 'Tuesday',
      'WED': 'Wednesday',
      'THU': 'Thursday',
      'FRI': 'Friday',
      'SAT': 'Saturday'
    };
    return map[day] || day;
  }

  toggleSlot(slotId) {
    const currentState = Boolean(this.slotStates[slotId]);
    const newState = !currentState;
    this.slotStates[slotId] = newState;
    this._saveSlotStates();
    this.renderTable();

    let foundSlot = null;
    let slotDay = null;
    Object.keys(TIMETABLE_CONFIG.schedule).forEach(day => {
      const s = TIMETABLE_CONFIG.schedule[day].find(item => item.id === slotId);
      if (s) {
        foundSlot = s;
        slotDay = day;
      }
    });

    const now = new Date();
    const currentMins = now.getHours() * 60 + now.getMinutes();
    let isCurrentlyActive = false;
    if (foundSlot && slotDay === this._getInitialDay()) {
      const [sh, sm] = foundSlot.start.split(':').map(Number);
      const [eh, em] = foundSlot.end.split(':').map(Number);
      if (currentMins >= (sh * 60 + sm) && currentMins < (eh * 60 + em)) {
        isCurrentlyActive = true;
      }
    }

    if (isCurrentlyActive) {
      if (newState) {
        toast.success(`⚡ [LIVE] ${slotDay} ${foundSlot.time} turned ON -> Energizing Classroom 9206CR`);
        if (this.relayService) {
          this.relayService.setRelayState(1, true);
          this.relayService.setRelayState(2, true);
        }
      } else {
        toast.warning(`⏻ [LIVE] ${slotDay} ${foundSlot.time} turned OFF -> Shutting down Classroom 9206CR`);
        if (this.relayService) {
          this.relayService.turnAllOff();
        }
      }
    } else {
      toast.info(`${slotDay} ${foundSlot ? foundSlot.time : slotId}: ${newState ? 'ON' : 'OFF'}`);
    }

    fetch('/api/classrooms/9206CR/timetable/slot-state', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ slotId, enabled: newState })
    }).catch(() => {});
  }

  extendLectureIntoBreak(breakId) {
    const isCurrentlyExtended = Boolean(this.extensions[breakId] && this.extensions[breakId].active);
    const newExtendState = !isCurrentlyExtended;

    // Apply to all days break slots or current day's break slot
    const today = this._getInitialDay();
    const targetBreakId = `${today}-B1`;

    this.extensions[targetBreakId] = {
      active: newExtendState,
      until: Date.now() + 10 * 60 * 1000
    };

    if (newExtendState) {
      this.slotStates[targetBreakId] = true;
      this._saveSlotStates();
      toast.success(`⏱️ 10-Minute Lecture Extension Activated! Power Kept ON during break.`);
      if (this.relayService) {
        this.relayService.setRelayState(1, true);
        this.relayService.setRelayState(2, true);
      }
    } else {
      this.slotStates[targetBreakId] = false;
      this._saveSlotStates();
      toast.info(`Lecture extension ended. Resumed standard break state.`);
    }

    this.renderTable();

    fetch('/api/classrooms/9206CR/timetable/extend', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ breakId: targetBreakId, active: newExtendState })
    }).catch(() => {});
  }

  toggleDayOff(day) {
    const slots = TIMETABLE_CONFIG.schedule[day] || [];
    const isCurrentlyAllOff = slots.length > 0 && slots.every(s => !this.slotStates[s.id]);
    const today = this._getInitialDay();
    const isToday = (day === today);

    const updatedMap = {};
    if (isCurrentlyAllOff) {
      // Re-enable default schedule
      slots.forEach(s => {
        this.slotStates[s.id] = s.defaultOn;
        updatedMap[s.id] = s.defaultOn;
      });
      this._saveSlotStates();
      this.renderTable();
      toast.info(`↻ ${this._getDayFullName(day)} schedule restored.`);
      if (isToday) {
        this._evaluateCurrentTimeSlot(true);
      }
    } else {
      // Turn OFF all slots for this day
      slots.forEach(s => {
        this.slotStates[s.id] = false;
        updatedMap[s.id] = false;
      });
      this._saveSlotStates();
      this.renderTable();

      if (isToday) {
        toast.warning(`⏻ Today (${this._getDayFullName(day)}) set to DAY OFF: All classroom lights turned OFF!`);
        if (this.relayService) {
          this.relayService.turnAllOff();
        }
        this._evaluateCurrentTimeSlot(true);
      } else {
        toast.info(`⏻ ${this._getDayFullName(day)} marked as Day Off: all time slots set to OFF.`);
      }
    }

    // Persist to server
    fetch('/api/classrooms/9206CR/timetable/day-off', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ day, isOff: !isCurrentlyAllOff, slotStates: updatedMap })
    }).catch(() => {});
  }

  setAllWeekSlots(state) {
    Object.keys(TIMETABLE_CONFIG.schedule).forEach(day => {
      TIMETABLE_CONFIG.schedule[day].forEach(s => {
        this.slotStates[s.id] = state;
      });
    });
    this._saveSlotStates();
    this.renderTable();
    toast.success(`All weekly slots switched ${state ? 'ON' : 'OFF'}.`);
    this._evaluateCurrentTimeSlot(true);
  }

  resetDefaults() {
    Object.keys(TIMETABLE_CONFIG.schedule).forEach(day => {
      TIMETABLE_CONFIG.schedule[day].forEach(s => {
        this.slotStates[s.id] = s.defaultOn;
      });
    });
    this.extensions = {};
    this._saveSlotStates();
    this.renderTable();
    toast.info(`Reset to default schedule.`);
    this._evaluateCurrentTimeSlot(true);
  }

  _evaluateCurrentTimeSlot(forceSyncHardware = false) {
    const today = this._getInitialDay();
    const slots = TIMETABLE_CONFIG.schedule[today] || [];
    const now = new Date();
    const currentMins = now.getHours() * 60 + now.getMinutes();

    let activeSlot = null;
    for (const slot of slots) {
      const [sh, sm] = slot.start.split(':').map(Number);
      const [eh, em] = slot.end.split(':').map(Number);
      if (currentMins >= (sh * 60 + sm) && currentMins < (eh * 60 + em)) {
        activeSlot = slot;
        break;
      }
    }

    const liveSlotText = this.panelElement.querySelector('#tt-live-slot-text');
    if (activeSlot) {
      const shouldBeOn = Boolean(this.slotStates[activeSlot.id]);
      if (liveSlotText) {
        liveSlotText.innerHTML = `Active Slot: <strong>${activeSlot.time}</strong> • Power <strong>${shouldBeOn ? 'ON' : 'OFF'}</strong>`;
      }

      if (this.currentActiveSlotId !== activeSlot.id || forceSyncHardware) {
        const prevSlotId = this.currentActiveSlotId;
        this.currentActiveSlotId = activeSlot.id;

        if (this.autoSchedule && prevSlotId !== null) {
          if (shouldBeOn) {
            if (this.relayService) {
              this.relayService.setRelayState(1, true);
              this.relayService.setRelayState(2, true);
            }
          } else {
            if (this.relayService) {
              this.relayService.turnAllOff();
            }
          }
        }
      }
    } else {
      this.currentActiveSlotId = null;
      if (liveSlotText) {
        liveSlotText.textContent = 'Outside Class Hours (08:00 AM – 06:10 PM) • Room Idle';
      }
    }
  }
}
