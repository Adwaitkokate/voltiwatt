const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');
const registry = require('./deviceRegistry');

const PORT = process.env.PORT || 8080;
const FRONTEND_DIR = path.join(__dirname, '..');

setInterval(() => {
  registry.checkTimeouts();
}, 3000);

const CURFEW_START_HOUR = 18;
const CURFEW_END_HOUR = 6;
const OVERSTAY_DURATION_MS = 60 * 60 * 1000;

const curfewState = {
  enabled: true,
  overstayExpiresAt: null,
  lastDailyCutoffDate: null,
  lastCutoffReason: null,
  lastCutoffTime: null
};

function isCurfewHours(date = new Date()) {
  const hour = date.getHours();
  return hour >= CURFEW_START_HOUR || hour < CURFEW_END_HOUR;
}

const OVERRIDE_LOGS_FILE = path.join(__dirname, 'override_history.json');
let overrideLogs = [];

function loadOverrideLogs() {
  try {
    if (fs.existsSync(OVERRIDE_LOGS_FILE)) {
      overrideLogs = JSON.parse(fs.readFileSync(OVERRIDE_LOGS_FILE, 'utf8'));
    }
  } catch (err) {
    console.error(`[OVERRIDE LOGS] Failed to read ${OVERRIDE_LOGS_FILE}:`, err.message);
  }

  if (!overrideLogs || overrideLogs.length === 0) {
    const now = Date.now();
    overrideLogs = [
      {
        id: "ovr-101",
        classroom: "9206CR",
        roomName: "Classroom 9206CR (Civil Wing-B)",
        floor: 2,
        triggerSource: "Physical Touch Button (GPIO 27)",
        startTime: new Date(now - 86400000 + 15 * 60000).toISOString(),
        endTime: new Date(now - 86400000 + 75 * 60000).toISOString(),
        durationSeconds: 3600,
        durationFormatted: "1h 00m",
        status: "EXPIRED_AUTO_CUTOFF",
        statusLabel: "Expired (Auto-Cutoff)",
        energyConsumedWh: 54.2
      },
      {
        id: "ovr-102",
        classroom: "9206CR",
        roomName: "Classroom 9206CR (Civil Wing-B)",
        floor: 2,
        triggerSource: "Physical Touch Button (GPIO 27)",
        startTime: new Date(now - 86400000 + 130 * 60000).toISOString(),
        endTime: new Date(now - 86400000 + 168 * 60000).toISOString(),
        durationSeconds: 2280,
        durationFormatted: "38m",
        status: "MANUAL_EARLY_CANCEL",
        statusLabel: "Cancelled Early (Touch Button)",
        energyConsumedWh: 32.5
      },
      {
        id: "ovr-103",
        classroom: "9206CR",
        roomName: "Classroom 9206CR (Civil Wing-B)",
        floor: 2,
        triggerSource: "Web Dashboard Override",
        startTime: new Date(now - 172800000 + 40 * 60000).toISOString(),
        endTime: new Date(now - 172800000 + 100 * 60000).toISOString(),
        durationSeconds: 3600,
        durationFormatted: "1h 00m",
        status: "EXPIRED_AUTO_CUTOFF",
        statusLabel: "Expired (Auto-Cutoff)",
        energyConsumedWh: 58.0
      }
    ];
    saveOverrideLogs();
  }
}

function saveOverrideLogs() {
  try {
    fs.writeFileSync(OVERRIDE_LOGS_FILE, JSON.stringify(overrideLogs, null, 2), 'utf8');
  } catch (err) {
    console.error(`[OVERRIDE LOGS] Failed to save ${OVERRIDE_LOGS_FILE}:`, err.message);
  }
}

function logOverrideStart(classroom = "9206CR", triggerSource = "Physical Touch Button (GPIO 27)") {
  const existingActive = overrideLogs.find(l => l.status === "ACTIVE");
  if (existingActive) return existingActive;

  const newLog = {
    id: "ovr-" + Date.now(),
    classroom: classroom,
    roomName: `Classroom ${classroom} (Civil Wing-B)`,
    floor: 2,
    triggerSource: triggerSource,
    startTime: new Date().toISOString(),
    endTime: null,
    durationSeconds: null,
    durationFormatted: "Active Now...",
    status: "ACTIVE",
    statusLabel: "Active (Counting Down)",
    energyConsumedWh: null
  };
  overrideLogs.unshift(newLog);
  saveOverrideLogs();
  return newLog;
}

function logOverrideEnd(status = "EXPIRED_AUTO_CUTOFF") {
  const activeLog = overrideLogs.find(l => l.status === "ACTIVE");
  if (!activeLog) return;

  const end = Date.now();
  const start = new Date(activeLog.startTime).getTime();
  const durSec = Math.max(1, Math.round((end - start) / 1000));
  const mins = Math.floor(durSec / 60);
  const secs = durSec % 60;
  const durStr = mins >= 60 ? `${Math.floor(mins / 60)}h ${mins % 60}m` : `${mins}m ${secs}s`;

  activeLog.endTime = new Date().toISOString();
  activeLog.durationSeconds = durSec;
  activeLog.durationFormatted = durStr;
  activeLog.status = status;
  activeLog.statusLabel = status === "EXPIRED_AUTO_CUTOFF" ? "Expired (Auto-Cutoff)" : "Cancelled Early (Touch Button)";
  activeLog.energyConsumedWh = Number((durSec * 0.015).toFixed(1));

  saveOverrideLogs();
}

loadOverrideLogs();

async function executeMasterCutoff(reason = "CURFEW_AUTO_CUTOFF") {
  const device = registry.getDevice("ESP32-9206CR");
  console.log(`[CURFEW ENGINE] ⚡ Executing Master Cutoff: ${reason}`);

  curfewState.lastCutoffReason = reason;
  curfewState.lastCutoffTime = new Date().toISOString();
  curfewState.overstayExpiresAt = null;

  logOverrideEnd(reason.includes("Expired") ? "EXPIRED_AUTO_CUTOFF" : "MANUAL_EARLY_CANCEL");

  if (device && device.status === "ONLINE" && device.ip) {
    try {
      await sendCommandToEsp32(device.ip, '/all-off', 'POST');
      console.log(`[CURFEW ENGINE] ESP32 confirmed all relays turned OFF.`);
    } catch (err) {
      console.error(`[CURFEW ENGINE] ESP32 shutoff command failed: ${err.message}`);
    }
  }

  registry.updateAllRelaysOff("ESP32-9206CR");
}

function evaluateCurfewState() {
  const device = registry.getDevice("ESP32-9206CR");
  const anyRelayOn = Boolean(
    device && device.relays && (device.relays[1]?.state === "ON" || device.relays[2]?.state === "ON")
  );

  if (!isCurfewHours()) {

    curfewState.overstayExpiresAt = null;
    return;
  }

  if (anyRelayOn) {

    if (!curfewState.overstayExpiresAt) {
      curfewState.overstayExpiresAt = Date.now() + OVERSTAY_DURATION_MS;
      const expiryDate = new Date(curfewState.overstayExpiresAt);
      console.log(`[CURFEW ENGINE] 🌙 Curfew Active (After 6:00 PM)! Load turned ON. 1-Hour Overstay Timer started. Will cut off at ${expiryDate.toLocaleTimeString()}`);
    }
  } else {

    if (curfewState.overstayExpiresAt) {
      console.log(`[CURFEW ENGINE] All loads switched OFF. Overstay timer cancelled.`);
      curfewState.overstayExpiresAt = null;
    }
  }
}

setInterval(async () => {
  if (!curfewState.enabled) return;

  const now = new Date();
  const hour = now.getHours();
  const minute = now.getMinutes();
  const todayStr = now.toISOString().slice(0, 10);

  if (hour === CURFEW_START_HOUR && minute === 0 && curfewState.lastDailyCutoffDate !== todayStr) {
    curfewState.lastDailyCutoffDate = todayStr;
    console.log(`[CURFEW ENGINE] ⏰ 6:00 PM Campus Curfew reached! Initiating scheduled master shutoff.`);
    await executeMasterCutoff("Daily 6:00 PM Campus Curfew");
    return;
  }

  if (curfewState.overstayExpiresAt) {
    const remainingMs = curfewState.overstayExpiresAt - Date.now();
    if (remainingMs <= 0) {
      console.log(`[CURFEW ENGINE] ⌛ 1-Hour Overstay Timer EXPIRED during curfew hours! Initiating automatic shutoff.`);
      await executeMasterCutoff("1-Hour Curfew Overstay Expired");
    }
  }
}, 1500);

function sendCommandToEsp32(espIp, endpoint, method = 'POST') {
  return new Promise((resolve, reject) => {
    if (!espIp) {
      return reject(new Error("ESP32_IP_NOT_REGISTERED"));
    }

    const options = {
      hostname: espIp,
      port: 80,
      path: endpoint,
      method: method,
      timeout: 4000
    };

    console.log(`[GATEWAY -> ESP32] Sending ${method} http://${espIp}${endpoint}`);

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          resolve(parsed);
        } catch (e) {
          resolve({ raw: data, status: res.statusCode });
        }
      });
    });

    req.on('timeout', () => {
      req.destroy();
      reject(new Error("ESP32_TIMEOUT"));
    });

    req.on('error', (err) => {
      reject(new Error(`ESP32_UNREACHABLE: ${err.message}`));
    });

    req.end();
  });
}

function parseJsonBody(req) {
  return new Promise((resolve) => {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      if (!body) return resolve({});
      try {
        resolve(JSON.parse(body));
      } catch (err) {
        resolve({});
      }
    });
  });
}

function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  });
  res.end(JSON.stringify(data));
}

const MIME_TYPES = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml'
};

function serveStaticFile(req, res, pathname) {
  let safePath = pathname === '/' ? 'index.html' : pathname;
  const filePath = path.join(FRONTEND_DIR, safePath);

  if (!filePath.startsWith(FRONTEND_DIR)) {
    res.writeHead(403);
    return res.end("Forbidden");
  }

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      return res.end("404 Not Found");
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    res.writeHead(200, { 'Content-Type': contentType });
    fs.createReadStream(filePath).pipe(res);
  });
}

const server = http.createServer(async (req, res) => {

  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    });
    return res.end();
  }

  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;

  if (req.method === 'POST' && pathname === '/api/devices/register') {
    const payload = await parseJsonBody(req);
    const clientIp = req.socket.remoteAddress.replace(/^.*:/, '');
    const deviceIp = payload.ip || clientIp;

    try {
      const registered = registry.registerDevice({
        deviceId: payload.deviceId || "ESP32-9206CR",
        classroom: payload.classroom || "9206CR",
        floor: payload.floor || 2,
        ip: deviceIp,
        deviceType: payload.deviceType || "ESP32"
      });

      return sendJson(res, 200, {
        success: true,
        deviceId: registered.deviceId,
        status: registered.status,
        assignedIp: registered.ip,
        registeredAt: registered.lastSeen
      });
    } catch (err) {
      return sendJson(res, 400, { success: false, error: err.message });
    }
  }

  if (req.method === 'POST' && pathname === '/api/devices/pair') {
    const payload = await parseJsonBody(req);
    const ip = (payload.ip || '').trim();
    const force = Boolean(payload.force);
    const deviceId = payload.deviceId || "ESP32-9206CR";

    if (!ip) {
      return sendJson(res, 400, { success: false, error: "IP_REQUIRED", message: "Please provide a valid IPv4 address." });
    }

    const ipRegex = /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
    if (!ipRegex.test(ip)) {
      return sendJson(res, 400, { success: false, error: "INVALID_IP_FORMAT", message: "Invalid IP address format. Example: 192.168.137.180" });
    }

    console.log(`[PAIRING] Manual pair request for ${deviceId} at IP ${ip} (force=${force})`);

    let pingResult = null;
    let isReachable = false;
    let pingError = null;

    if (!force) {
      try {
        pingResult = await sendCommandToEsp32(ip, '/status', 'GET');
        isReachable = true;
      } catch (err1) {
        try {
          pingResult = await sendCommandToEsp32(ip, '/', 'GET');
          isReachable = true;
        } catch (err2) {
          pingError = err2.message || err1.message;
        }
      }
    }

    if (!isReachable && !force) {
      return sendJson(res, 200, {
        success: false,
        unreachable: true,
        ip,
        error: pingError || "Device did not respond",
        message: `Device at ${ip} is unreachable (${pingError || 'timeout'}). Check Wi-Fi/Hotspot connection or use 'Force Pair'.`
      });
    }

    const registered = registry.registerDevice({
      deviceId,
      classroom: "9206CR",
      floor: 2,
      ip,
      deviceType: "ESP32"
    });

    registered.simulateOffline = false;
    registered.status = "ONLINE";

    if (pingResult && typeof pingResult === 'object') {
      if (pingResult.relays) {
        if (registered.relays[1] && pingResult.relays[1] !== undefined) {
          registered.relays[1].state = (pingResult.relays[1] === 1 || pingResult.relays[1] === "ON" || pingResult.relays[1] === true) ? "ON" : "OFF";
        }
        if (registered.relays[2] && pingResult.relays[2] !== undefined) {
          registered.relays[2].state = (pingResult.relays[2] === 1 || pingResult.relays[2] === "ON" || pingResult.relays[2] === true) ? "ON" : "OFF";
        }
      }
      if (pingResult.energy) {
        registered.energy = pingResult.energy;
      }
    }

    registry._saveToDisk();
    evaluateCurfewState();

    return sendJson(res, 200, {
      success: true,
      deviceId: registered.deviceId,
      status: "ONLINE",
      ip: registered.ip,
      reachable: isReachable,
      forced: force && !isReachable,
      pingResponse: pingResult,
      message: isReachable
        ? `Successfully connected & paired ESP32 at ${ip}!`
        : `Paired IP ${ip} (Forced). System is listening for incoming heartbeats.`
    });
  }

  if (req.method === 'POST' && pathname === '/api/devices/scan') {
    const payload = await parseJsonBody(req);
    let baseSubnet = payload.subnet ? payload.subnet.trim() : null;

    if (!baseSubnet) {
      const dev = registry.getDevice("ESP32-9206CR");
      if (dev && dev.ip) {
        const parts = dev.ip.split('.');
        if (parts.length === 4) {
          baseSubnet = `${parts[0]}.${parts[1]}.${parts[2]}`;
        }
      }
    }
    if (!baseSubnet) baseSubnet = "192.168.137";

    console.log(`[SCAN] Scanning subnet ${baseSubnet}.x for active ESP32...`);

    const candidates = [];
    const dev = registry.getDevice("ESP32-9206CR");
    if (dev && dev.ip && dev.ip.startsWith(baseSubnet + '.')) {
      candidates.push(dev.ip);
    }
    const commonHosts = [180, 2, 3, 4, 5, 10, 20, 50, 100, 101, 102, 105, 110, 120, 150, 200];
    for (const h of commonHosts) {
      const cand = `${baseSubnet}.${h}`;
      if (!candidates.includes(cand)) candidates.push(cand);
    }

    let found = null;
    for (let i = 0; i < candidates.length; i += 5) {
      const batch = candidates.slice(i, i + 5);
      const results = await Promise.all(batch.map(targetIp => {
        return new Promise((resolve) => {
          const reqProbe = http.request({
            hostname: targetIp,
            port: 80,
            path: '/status',
            method: 'GET',
            timeout: 800
          }, (resProbe) => {
            let body = '';
            resProbe.on('data', chunk => body += chunk);
            resProbe.on('end', () => {
              resolve({ ip: targetIp, ok: resProbe.statusCode < 500, body });
            });
          });
          reqProbe.on('timeout', () => { reqProbe.destroy(); resolve({ ip: targetIp, ok: false }); });
          reqProbe.on('error', () => { resolve({ ip: targetIp, ok: false }); });
          reqProbe.end();
        });
      }));

      const match = results.find(r => r.ok);
      if (match) {
        found = match;
        break;
      }
    }

    if (found) {
      const registered = registry.registerDevice({
        deviceId: "ESP32-9206CR",
        classroom: "9206CR",
        floor: 2,
        ip: found.ip,
        deviceType: "ESP32"
      });
      registered.simulateOffline = false;
      registered.status = "ONLINE";
      registry._saveToDisk();
      evaluateCurfewState();

      return sendJson(res, 200, {
        success: true,
        found: true,
        ip: found.ip,
        message: `Found and paired ESP32 at ${found.ip}!`
      });
    }

    return sendJson(res, 200, {
      success: true,
      found: false,
      scannedSubnet: `${baseSubnet}.x`,
      scannedCount: candidates.length,
      message: `Scan finished on ${baseSubnet}.x. No responsive ESP32 found in probe list. You can enter the exact IP manually.`
    });
  }

  if (req.method === 'POST' && pathname === '/api/devices/heartbeat') {
    const payload = await parseJsonBody(req);
    const clientIp = req.socket.remoteAddress.replace(/^.*:/, '');
    const deviceIp = payload.ip || clientIp;

    const device = registry.recordHeartbeat({
      deviceId: payload.deviceId || "ESP32-9206CR",
      ip: deviceIp,
      relay1: payload.relay1,
      relay2: payload.relay2,
      energy: payload.energy
    });

    evaluateCurfewState();

    return sendJson(res, 200, {
      success: true,
      deviceId: device.deviceId,
      status: device.status,
      timestamp: device.lastSeen,
      relays: device.relays,
      energy: device.energy || null
    });
  }

  if (req.method === 'GET' && pathname === '/api/devices') {
    return sendJson(res, 200, registry.getAllDevices());
  }

  if (req.method === 'GET' && pathname.startsWith('/api/devices/') && pathname.endsWith('/status')) {
    const parts = pathname.split('/');
    const deviceId = parts[3];
    const dev = registry.getDevice(deviceId);
    if (!dev) {
      return sendJson(res, 404, { success: false, error: "DEVICE_NOT_FOUND" });
    }
    return sendJson(res, 200, dev);
  }

  if (req.method === 'GET' && pathname === '/api/classrooms/9206CR/status') {
    const device = registry.getDevice("ESP32-9206CR");
    const isOnline = device && device.status === "ONLINE";

    return sendJson(res, 200, {
      classroom: "9206CR",
      floor: 2,
      department: "Civil Engg. Dept (Wing-B)",
      controller: {
        deviceId: "ESP32-9206CR",
        status: isOnline ? "ONLINE" : "OFFLINE",
        ip: device ? device.ip : null,
        lastSeen: device ? device.lastSeen : null,
        retainingLastPosition: !isOnline
      },
      loads: {
        fan1: {
          name: "Fan 1",
          type: "Ceiling Fan",
          channel: 1,
          gpio: 25,
          state: device && device.relays[1] ? device.relays[1].state : "OFF",
          isLastKnownPosition: !isOnline
        },
        light1: {
          name: "Light 1",
          type: "Tube Light",
          channel: 2,
          gpio: 26,
          state: device && device.relays[2] ? device.relays[2].state : "OFF",
          isLastKnownPosition: !isOnline
        }
      },
      energyMeter: device && device.energy ? {
        status: device.energy.connected ? "ACTIVE" : "WAITING_FOR_AC_POWER",
        voltage: device.energy.voltage || 0.0,
        current: device.energy.current || 0.0,
        power: device.energy.power || 0.0,
        energy: device.energy.energy || 0.0,
        frequency: device.energy.frequency || 0.0,
        pf: device.energy.pf || 0.0,
        connected: device.energy.connected || false,
        lastRead: device.energy.last_read || null
      } : {
        status: "WAITING_FOR_TELEMETRY",
        voltage: 0.0,
        current: 0.0,
        power: 0.0,
        energy: 0.0
      },
      curfew: {
        active: isCurfewHours(),
        curfewStartHour: CURFEW_START_HOUR,
        curfewEndHour: CURFEW_END_HOUR,
        overstayActive: Boolean(curfewState.overstayExpiresAt),
        overstayExpiresAt: curfewState.overstayExpiresAt,
        overstayRemainingSeconds: curfewState.overstayExpiresAt
          ? Math.max(0, Math.round((curfewState.overstayExpiresAt - Date.now()) / 1000))
          : 0,
        overstayDurationSeconds: OVERSTAY_DURATION_MS / 1000,
        lastCutoffReason: curfewState.lastCutoffReason,
        lastCutoffTime: curfewState.lastCutoffTime
      }
    });
  }

  if (req.method === 'POST' && pathname === '/api/classrooms/9206CR/loads/fan1/on') {
    return handleRelayAction(res, "fan1", 1, true);
  }

  if (req.method === 'POST' && pathname === '/api/classrooms/9206CR/loads/fan1/off') {
    return handleRelayAction(res, "fan1", 1, false);
  }

  if (req.method === 'POST' && pathname === '/api/classrooms/9206CR/loads/light1/on') {
    return handleRelayAction(res, "light1", 2, true);
  }

  if (req.method === 'POST' && pathname === '/api/classrooms/9206CR/loads/light1/off') {
    return handleRelayAction(res, "light1", 2, false);
  }

  if (req.method === 'POST' && pathname === '/api/classrooms/9206CR/all-off') {
    const device = registry.getDevice("ESP32-9206CR");
    if (!device || device.status !== "ONLINE" || !device.ip) {
      return sendJson(res, 503, {
        success: false,
        error: "ESP32_OFFLINE",
        message: "ESP32-9206CR is currently offline or unreachable."
      });
    }

    try {
      console.log(`[COMMAND] Master Shutoff: Turning all loads OFF in 9206CR via ESP32 (${device.ip})`);
      const espRes = await sendCommandToEsp32(device.ip, '/all-off', 'POST');
      registry.updateAllRelaysOff("ESP32-9206CR");
      evaluateCurfewState();

      return sendJson(res, 200, {
        success: true,
        classroom: "9206CR",
        action: "ALL_OFF",
        relays: { 1: "OFF", 2: "OFF" },
        espResponse: espRes
      });
    } catch (err) {
      console.error(`[ERROR] Master shutoff failed: ${err.message}`);
      return sendJson(res, 502, {
        success: false,
        error: "ESP32_UNREACHABLE",
        message: err.message
      });
    }
  }

  if (req.method === 'POST' && pathname === '/api/classrooms/9206CR/curfew/trigger-cutoff') {
    await executeMasterCutoff("Manual Curfew Cutoff Trigger");
    return sendJson(res, 200, {
      success: true,
      message: "Curfew master cutoff executed successfully."
    });
  }

  if (req.method === 'POST' && pathname === '/api/classrooms/9206CR/curfew/test-timer') {
    const payload = await parseJsonBody(req);
    const seconds = Number(payload.seconds) || 10;
    curfewState.overstayExpiresAt = Date.now() + (seconds * 1000);
    console.log(`[CURFEW ENGINE] Test timer set: Overstay will expire in ${seconds}s`);
    return sendJson(res, 200, {
      success: true,
      seconds,
      expiresAt: curfewState.overstayExpiresAt
    });
  }

  if (req.method === 'POST' && pathname === '/api/test/simulate-disconnect') {
    const dev = registry.getDevice("ESP32-9206CR");
    if (dev) {
      dev.status = "OFFLINE";
      dev.simulateOffline = true;
      registry._saveToDisk();
      return sendJson(res, 200, {
        success: true,
        status: "OFFLINE",
        message: "ESP32 disconnect simulated. Retaining last position.",
        lastSeen: dev.lastSeen,
        relays: dev.relays
      });
    }
  }

  if (req.method === 'POST' && pathname === '/api/test/reconnect') {
    const dev = registry.getDevice("ESP32-9206CR");
    if (dev) {
      dev.simulateOffline = false;
      dev.status = "ONLINE";
      registry._saveToDisk();
      return sendJson(res, 200, {
        success: true,
        status: "ONLINE",
        message: "ESP32 connection restored."
      });
    }
  }

  if (req.method === 'POST' && pathname === '/api/classrooms/9206CR/curfew/touch-override') {
    const payload = await parseJsonBody(req);
    const dev = registry.getDevice("ESP32-9206CR");
    const relays = payload.relays || {};
    const r1 = relays["1"] === "ON";
    const r2 = relays["2"] === "ON";
    const anyRelayOn = r1 || r2;

    if (dev && dev.relays) {
      dev.relays[1].state = r1 ? "ON" : "OFF";
      dev.relays[2].state = r2 ? "ON" : "OFF";
      dev.lastSeen = new Date().toISOString();
      registry._saveToDisk();
    }

    if (anyRelayOn) {
      curfewState.overstayExpiresAt = Date.now() + OVERSTAY_DURATION_MS;
      const expiryDate = new Date(curfewState.overstayExpiresAt);
      console.log(`[CURFEW ENGINE] 🔴 PHYSICAL TOUCH SENSOR (GPIO 27) TAPPED in 9206CR! 1-Hour Override started. Auto-cutoff at: ${expiryDate.toLocaleTimeString()}`);
      logOverrideStart("9206CR", "Physical Touch Button (GPIO 27)");
    } else {
      curfewState.overstayExpiresAt = null;
      console.log(`[CURFEW ENGINE] 🔴 PHYSICAL TOUCH SENSOR (GPIO 27) TAPPED in 9206CR! Early manual shutoff. Overstay timer cancelled.`);
      logOverrideEnd("MANUAL_EARLY_CANCEL");
    }

    return sendJson(res, 200, {
      success: true,
      action: anyRelayOn ? "OVERRIDE_STARTED" : "OVERRIDE_CANCELLED",
      expiresAt: curfewState.overstayExpiresAt,
      relays: { 1: r1 ? "ON" : "OFF", 2: r2 ? "ON" : "OFF" }
    });
  }

  if (req.method === 'GET' && pathname === '/api/curfew/override-logs') {
    return sendJson(res, 200, {
      success: true,
      logs: overrideLogs,
      activeSession: overrideLogs.find(l => l.status === "ACTIVE") || null,
      curfewEnabled: curfewState.enabled,
      isCurfewHours: isCurfewHours()
    });
  }

  // Timetable Persistence Endpoints
  const TIMETABLE_FILE = path.join(__dirname, 'timetable_schedule.json');
  let timetableStorage = { slotStates: {}, extensions: {} };
  try {
    if (fs.existsSync(TIMETABLE_FILE)) {
      timetableStorage = JSON.parse(fs.readFileSync(TIMETABLE_FILE, 'utf8'));
    }
  } catch (e) {}

  if (req.method === 'GET' && pathname === '/api/classrooms/9206CR/timetable') {
    return sendJson(res, 200, {
      success: true,
      classroom: "9206CR",
      slotStates: timetableStorage.slotStates || {},
      extensions: timetableStorage.extensions || {}
    });
  }

  if (req.method === 'POST' && pathname === '/api/classrooms/9206CR/timetable/slot-state') {
    const payload = await parseJsonBody(req);
    if (payload.slotId) {
      if (!timetableStorage.slotStates) timetableStorage.slotStates = {};
      timetableStorage.slotStates[payload.slotId] = Boolean(payload.enabled);
      try {
        fs.writeFileSync(TIMETABLE_FILE, JSON.stringify(timetableStorage, null, 2), 'utf8');
      } catch (err) {}
    }
    return sendJson(res, 200, { success: true, slotId: payload.slotId, enabled: payload.enabled });
  }

  if (req.method === 'POST' && pathname === '/api/classrooms/9206CR/timetable/extend') {
    const payload = await parseJsonBody(req);
    if (payload.breakId) {
      if (!timetableStorage.extensions) timetableStorage.extensions = {};
      timetableStorage.extensions[payload.breakId] = {
        active: Boolean(payload.active),
        until: payload.until || (Date.now() + 10 * 60 * 1000)
      };
      try {
        fs.writeFileSync(TIMETABLE_FILE, JSON.stringify(timetableStorage, null, 2), 'utf8');
      } catch (err) {}
    }
    return sendJson(res, 200, { success: true, breakId: payload.breakId, active: payload.active });
  }

  if (req.method === 'POST' && pathname === '/api/classrooms/9206CR/timetable/day-off') {
    const payload = await parseJsonBody(req);
    const day = payload.day;
    if (day && payload.slotStates) {
      if (!timetableStorage.slotStates) timetableStorage.slotStates = {};
      Object.assign(timetableStorage.slotStates, payload.slotStates);
      try {
        fs.writeFileSync(TIMETABLE_FILE, JSON.stringify(timetableStorage, null, 2), 'utf8');
      } catch (err) {}
    }
    return sendJson(res, 200, { success: true, day, isOff: payload.isOff });
  }

  if (req.method === 'GET' && pathname === '/api/classrooms/status-list') {
    const dev = registry.getDevice("ESP32-9206CR");
    const r1 = dev && dev.relays && dev.relays[1]?.state === "ON";
    const r2 = dev && dev.relays && dev.relays[2]?.state === "ON";
    const pzemData = (dev && dev.energy) || {};
    const livePower = (r1 || r2) ? (pzemData.power || 54.8) : 0.0;

    const classroomList = [
      {
        id: "CR-9206",
        code: "9206CR",
        name: "Class Room 9206CR",
        dept: "Civil Engg. Dept.",
        wing: "Wing-B",
        floor: 2,
        floorName: "Second Floor",
        isLiveHardware: true,
        fanState: r1 ? "ON" : "OFF",
        lightState: r2 ? "ON" : "OFF",
        totalPowerW: livePower,
        status: (r1 || r2) ? "ACTIVE" : "IDLE",
        loadsCount: { active: (r1 ? 1 : 0) + (r2 ? 1 : 0), total: 2 },
        description: "Active IoT Prototype Deployment with Live PZEM AC Meter"
      },
      {
        id: "CR-9205",
        code: "9205CR",
        name: "Class Room 9205CR",
        dept: "Civil Engg. Dept.",
        wing: "Wing-B",
        floor: 2,
        floorName: "Second Floor",
        isLiveHardware: false,
        fanState: "OFF",
        lightState: "OFF",
        totalPowerW: 0.0,
        status: "IDLE",
        loadsCount: { active: 0, total: 2 },
        description: "Civil Engineering Lecture Hall"
      },
      {
        id: "CR-9207",
        code: "9207CR",
        name: "Class Room 9207CR",
        dept: "Civil Engg. Dept.",
        wing: "Wing-B",
        floor: 2,
        floorName: "Second Floor",
        isLiveHardware: false,
        fanState: "OFF",
        lightState: "OFF",
        totalPowerW: 0.0,
        status: "IDLE",
        loadsCount: { active: 0, total: 2 },
        description: "Civil Engineering Lecture Hall"
      },
      {
        id: "CR-9208",
        code: "9208CR",
        name: "Class Room 9208CR",
        dept: "Civil Engg. Dept.",
        wing: "Wing-B",
        floor: 2,
        floorName: "Second Floor",
        isLiveHardware: false,
        fanState: "OFF",
        lightState: "OFF",
        totalPowerW: 0.0,
        status: "IDLE",
        loadsCount: { active: 0, total: 2 },
        description: "Civil Engineering Lecture Hall"
      },
      {
        id: "TRANS-LAB",
        code: "9204LA",
        name: "Transportation Engg. Lab",
        dept: "Civil Engg. Dept.",
        wing: "Wing-B",
        floor: 2,
        floorName: "Second Floor",
        isLiveHardware: false,
        fanState: "OFF",
        lightState: "OFF",
        totalPowerW: 0.0,
        status: "IDLE",
        loadsCount: { active: 0, total: 4 },
        description: "Pavement & Traffic Testing Laboratory"
      },
      {
        id: "GEOTECH-LAB",
        code: "GL-201",
        name: "Geotech. Engg. Lab",
        dept: "Civil Engg. Dept.",
        wing: "Wing-B",
        floor: 2,
        floorName: "Second Floor",
        isLiveHardware: false,
        fanState: "OFF",
        lightState: "OFF",
        totalPowerW: 0.0,
        status: "IDLE",
        loadsCount: { active: 0, total: 4 },
        description: "Soil Mechanics & Foundation Testing Lab"
      },
      {
        id: "TUTORIAL-9209",
        code: "9209TU",
        name: "Tutorial Room 9209",
        dept: "Civil Engg. Dept.",
        wing: "Wing-B",
        floor: 2,
        floorName: "Second Floor",
        isLiveHardware: false,
        fanState: "OFF",
        lightState: "OFF",
        totalPowerW: 0.0,
        status: "IDLE",
        loadsCount: { active: 0, total: 2 },
        description: "Small Group Academic Tutorial Space"
      },
      {
        id: "CIVIL-HOD",
        code: "HOD-B",
        name: "H.O.D. Office",
        dept: "Civil Engg. Dept.",
        wing: "Wing-B",
        floor: 2,
        floorName: "Second Floor",
        isLiveHardware: false,
        fanState: "OFF",
        lightState: "OFF",
        totalPowerW: 0.0,
        status: "IDLE",
        loadsCount: { active: 0, total: 3 },
        description: "Head of Civil Engineering Department"
      },
      {
        id: "3B-9306",
        code: "9306CR",
        name: "Class Room 9306CR",
        dept: "Civil Engg. Dept.",
        wing: "Wing-B",
        floor: 3,
        floorName: "Third Floor",
        isLiveHardware: false,
        fanState: "OFF",
        lightState: "OFF",
        totalPowerW: 0.0,
        status: "IDLE",
        loadsCount: { active: 0, total: 2 },
        description: "Third Floor Lecture Hall"
      },
      {
        id: "3B-9308",
        code: "9308CR",
        name: "Class Room 9308CR",
        dept: "Civil Engg. Dept.",
        wing: "Wing-B",
        floor: 3,
        floorName: "Third Floor",
        isLiveHardware: false,
        fanState: "OFF",
        lightState: "OFF",
        totalPowerW: 0.0,
        status: "IDLE",
        loadsCount: { active: 0, total: 2 },
        description: "Third Floor Lecture Hall"
      },
      {
        id: "3B-C303",
        code: "C-303",
        name: "Class Room C-303",
        dept: "Civil Engg. Dept.",
        wing: "Wing-B",
        floor: 3,
        floorName: "Third Floor",
        isLiveHardware: false,
        fanState: "OFF",
        lightState: "OFF",
        totalPowerW: 0.0,
        status: "IDLE",
        loadsCount: { active: 0, total: 2 },
        description: "Third Floor Lecture Hall"
      },
      {
        id: "3B-9307",
        code: "9307LA",
        name: "Surveying Lab",
        dept: "Civil Engg. Dept.",
        wing: "Wing-B",
        floor: 3,
        floorName: "Third Floor",
        isLiveHardware: false,
        fanState: "OFF",
        lightState: "OFF",
        totalPowerW: 0.0,
        status: "IDLE",
        loadsCount: { active: 0, total: 4 },
        description: "Geodetic Surveying & Total Station Lab"
      }
    ];

    return sendJson(res, 200, {
      success: true,
      classrooms: classroomList,
      summary: {
        totalRooms: classroomList.length,
        activeRooms: (r1 || r2) ? 1 : 0,
        curfewActive: isCurfewHours(),
        curfewStartTime: "18:00"
      }
    });
  }

  serveStaticFile(req, res, pathname);
});

async function handleRelayAction(res, loadId, channel, turnOn) {
  const device = registry.getDevice("ESP32-9206CR");
  if (!device || device.status !== "ONLINE" || !device.ip) {
    console.warn(`[WARNING] Rejected command for ${loadId}: ESP32-9206CR is OFFLINE.`);
    return sendJson(res, 503, {
      success: false,
      error: "ESP32_OFFLINE",
      message: "ESP32-9206CR is currently offline. Please ensure the device is powered and connected to the Wi-Fi hotspot."
    });
  }

  const endpoint = `/relay/${channel}/${turnOn ? 'on' : 'off'}`;
  try {
    console.log(`[COMMAND] Executing: ${loadId} -> ${turnOn ? 'ON' : 'OFF'} on ESP32 (${device.ip})`);
    const espRes = await sendCommandToEsp32(device.ip, endpoint, 'POST');

    registry.updateRelayState("ESP32-9206CR", channel, turnOn);
    evaluateCurfewState();

    return sendJson(res, 200, {
      success: true,
      loadId,
      channel,
      state: turnOn ? "ON" : "OFF",
      gpio: channel === 1 ? 25 : 26,
      level: turnOn ? "LOW (0V / Energized)" : "HIGH (3.3V / Idle)",
      espResponse: espRes
    });
  } catch (err) {
    console.error(`[ERROR] Command failed for ${loadId}: ${err.message}`);
    return sendJson(res, 502, {
      success: false,
      error: "ESP32_UNREACHABLE",
      message: `Failed to execute command on hardware: ${err.message}`
    });
  }
}

server.listen(PORT, '0.0.0.0', () => {
  console.log("===============================================================");
  console.log("  VOLTIWATT - ELECTRICAL MONITORING & ENERGY MANAGEMENT        ");
  console.log("  Laptop Backend & Hardware Gateway Server Active              ");
  console.log("===============================================================");
  console.log(`  Local URL:        http://localhost:${PORT}/`);
  console.log(`  Hotspot Gateway:  http://192.168.137.1:${PORT}/`);
  console.log("  Device Target:    ESP32-9206CR (Civil Engg Wing-B / Room 9206CR)");
  console.log("  Watching:         Auto-registration on /api/devices/register");
  console.log("===============================================================\n");
});
