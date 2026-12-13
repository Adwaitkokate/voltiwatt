# VoltiWatt - Smart Campus Digital Twin & IoT Energy Management System
## Hardware ↔ Laptop Wi-Fi Setup, Deployment & Architecture Guide
**Classroom:** `9206CR` (Civil Engg. Dept / Wing-B, Second Floor)  
**Target Device:** `ESP32-9206CR` | **Active Port:** `8080`

---

## 1. Physical Hardware Connection & Wiring Scheme

### A. ESP32 to 2-Channel Relay Module Connections
| ESP32 Pin | Relay Module Pin | Function / Description |
| :--- | :--- | :--- |
| `VIN` or `5V` | `VCC` | 5V Power Supply for Relay Coils |
| `GND` | `GND` | Common Ground reference |
| `GPIO 25` | `IN1` (CH1) | **Fan 1** Relay Trigger (Active-LOW) |
| `GPIO 26` | `IN2` (CH2) | **Light 1** Relay Trigger (Active-LOW) |

> **Active-LOW Relay Operation Rules:**
> - `digitalWrite(PIN, LOW)` (0V) $\rightarrow$ Optocoupler activates, Relay Coil energizes, NO (Normally Open) contacts close $\rightarrow$ **Load ON**.
> - `digitalWrite(PIN, HIGH)` (3.3V) $\rightarrow$ Optocoupler de-activates, Relay Coil releases $\rightarrow$ **Load OFF**.
> - **Boot Safeguard:** At power-on/reboot, both GPIO 25 and GPIO 26 are driven `HIGH` before configuring `pinMode(PIN, OUTPUT)` to prevent transient relay clicks.

---

## 2. Wi-Fi Hotspot & Networking Architecture

### Step 1: Enable Windows Mobile Hotspot
1. Open Windows **Settings** $\rightarrow$ **Network & Internet** $\rightarrow$ **Mobile Hotspot**.
2. Click **Edit** and set:
   - **Network Name (SSID):** `SmartClass`
   - **Network Password:** `SmartClass123`
   - **Network Band:** `2.4 GHz` (ESP32 only supports 2.4 GHz Wi-Fi).
3. Toggle Mobile Hotspot to **ON**.
4. The Laptop automatically acts as the DHCP server and Gateway with IP address:
   ```
   192.168.137.1
   ```

### Step 2: Flash Firmware to ESP32
1. Open [hardware/esp32/esp32_smart_classroom_9206cr.ino](file:///c:/Users/Acer/.gemini/antigravity-ide/SCRATCH/ENERGY/hardware/esp32/esp32_smart_classroom_9206cr.ino) in the Arduino IDE.
2. Under **Tools** $\rightarrow$ **Board**, select **ESP32 Dev Module** (or your specific ESP32 variant).
3. Select the correct COM Port under **Tools** $\rightarrow$ **Port**.
4. Click **Upload**.
5. Open the **Serial Monitor** at baud rate `115200`. You will observe:
   ```
   Connecting to Wi-Fi SSID: SmartClass ....
   [WIFI] Connected!
   [WIFI] IP Address: 192.168.137.xxx
   [GATEWAY] Auto-registering with Laptop Backend at http://192.168.137.1:8080/api/devices/register
   [GATEWAY] Registration successful: HTTP 200
   ```

---

## 3. Running the Backend & Web Application

The system uses a single unified Node.js server on port **8080** that handles both API requests and static UI serving:

```bash
# From the project root directory:
node backend/server.js
```

Access the dashboard at:
- **Local Laptop Browser:** `http://localhost:8080/`
- **Any Device on Hotspot:** `http://192.168.137.1:8080/`

---

## 4. End-to-End Control & Communication Flow

```mermaid
sequenceDiagram
    autonumber
    actor User as User Browser
    participant LaptopServer as Laptop Backend (Port 8080)
    participant Registry as Device Registry
    participant ESP32 as ESP32 Hardware (Port 80)
    participant Relays as Relay Module (GPIO 25/26)

    Note over ESP32,LaptopServer: 1. Network Discovery & Registration
    ESP32->>LaptopServer: POST /api/devices/register {deviceId: "ESP32-9206CR", ip: "192.168.137.84"}
    LaptopServer->>Registry: Map IP to Classroom 9206CR & mark ONLINE

    loop Every 10 Seconds
        ESP32->>LaptopServer: POST /api/devices/heartbeat {deviceId: "ESP32-9206CR"}
        LaptopServer->>Registry: Update lastSeen timestamp
    end

    Note over User,Relays: 2. Interactive Control Execution
    User->>LaptopServer: POST /api/classrooms/9206CR/loads/fan1/on
    LaptopServer->>Registry: Lookup IP for Classroom 9206CR
    LaptopServer->>ESP32: POST http://192.168.137.84:80/relay/1/on
    ESP32->>Relays: digitalWrite(25, LOW)
    Relays-->>ESP32: Relay Closes (Fan Starts Spinning)
    ESP32-->>LaptopServer: 200 OK {relay: 1, state: "ON", gpio: 25}
    LaptopServer-->>User: 200 OK {success: true, load: "fan1", state: "ON"}
    User->>User: UI Fan blade rotates continuously & active counter increments
```

---

## 5. Answers to Architectural Questions (A – H)

### A. Physical Connection & IP Resolution
- The laptop creates a local WPA2 Wi-Fi Hotspot (`SmartClass`).
- When the ESP32 boots up, its Wi-Fi radio joins this network in Station (STA) mode.
- The Windows Hotspot DHCP service dynamically leases an IP (e.g. `192.168.137.84`) to the ESP32.
- The ESP32's gateway is guaranteed to be `192.168.137.1` (the laptop's internal hotspot adapter).
- The ESP32 immediately fires an HTTP `POST` to `http://192.168.137.1:8080/api/devices/register` transmitting its assigned IP address, device ID (`ESP32-9206CR`), and classroom identifier (`9206CR`).
- The laptop backend stores this mapping in `deviceRegistry.js`. Neither the user nor the code needs hardcoded ESP32 IPs.

### B. Dynamic IP Handling & Auto-Discovery
- **Auto-Registration:** Whenever the ESP32 connects or re-connects after a network drop, it re-announces its current IP to the laptop backend.
- **Heartbeat Protocol:** The ESP32 posts a lightweight heartbeat payload every 10 seconds.
- **Watchdog Timeout:** The laptop backend runs an internal watchdog every 3 seconds. If no heartbeat is received from `ESP32-9206CR` within 25 seconds, its state is marked `OFFLINE`. The UI immediately reflects this status and prevents relay commands until connection is restored.

### C. Web Browser to ESP32 Relay Trigger Flow
1. User clicks the **Fan 1** control on the UI.
2. The browser JavaScript sends a `POST /api/classrooms/9206CR/loads/fan1/on` request to `http://localhost:8080`.
3. The laptop Node.js server receives this request, validates authorization and controller status, and retrieves the registered IP from `deviceRegistry`.
4. The server acts as an HTTP gateway, executing an outbound HTTP `POST` to `http://<ESP32_IP>:80/relay/1/on`.
5. The ESP32's internal WebServer matches the route and executes `digitalWrite(PIN_RELAY_1, LOW)`.
6. The optocoupler diode forward-biases, sinking coil current, closing the mechanical relay contact, and powering Fan 1.
7. The ESP32 replies with JSON confirmation to the laptop backend, which forwards the response to the browser.
8. The browser UI triggers the CSS continuous rotational animation on the 3-blade fan symbol and updates the corner active badge (`Fans: 1 ON | Lights: 0 ON`).

### D. Relay Module Logic (Active-LOW Protection)
- Relay modules utilize optocouplers configured in Active-LOW topology to protect microcontroller pins from inductive back-EMF spikes.
- **Critical Startup Sequence:**
  ```cpp
  digitalWrite(PIN_RELAY_1, HIGH); // Pre-set latch to HIGH (OFF)
  digitalWrite(PIN_RELAY_2, HIGH);
  pinMode(PIN_RELAY_1, OUTPUT);    // Now configure as OUTPUT
  pinMode(PIN_RELAY_2, OUTPUT);
  ```
  Setting the output high before calling `pinMode` guarantees that relays never click or activate during boot or reboot cycles.

### E. "Turn All Off" Energy Reduction Logic
- The master **TURN ALL OFF** button allows instantaneous de-energization of empty classrooms.
- Clicking the button prompts an Energy Reduction confirmation dialog showing target room loads (Fan 1 & Light 1).
- Upon confirmation, the browser issues `POST /api/classrooms/9206CR/all-off` to the laptop backend.
- The backend dispatches `POST /all-off` to the ESP32.
- The ESP32 drives all relay GPIO pins `HIGH` (`digitalWrite(25, HIGH); digitalWrite(26, HIGH);`), setting all loads to `OFF`.
- The UI stops the fan animation, sets the fixture pills to `OFF`, and resets the corner active load counter to `Fans: 0 ON | Lights: 0 ON`.

### F. Hardware State Persistence & Re-sync
- In the current prototype, the ESP32 hardware memory stores the live relay states.
- If the browser page is refreshed, `relayService.js` automatically calls `GET /api/classrooms/9206CR/status`.
- The backend queries the ESP32 `/status` endpoint (or returns the cached states from the last heartbeat), ensuring the UI reflects the real physical state of the room.
- If the ESP32 reboots unexpectedly, it boots to safe state (`OFF`) and immediately sends a registration packet with its fresh state to synchronize the backend.

### G. Multi-Classroom Scaling Architecture
- Scalability to 10+, 50+, or 100+ classrooms is built into the architecture:
  - Each classroom has an ESP32 named according to its room number (e.g. `ESP32-9205CR`, `ESP32-9206CR`, `ESP32-M201`).
  - All ESP32s register with the same laptop backend endpoint `/api/devices/register`.
  - The `deviceRegistry.js` maintains a dictionary of `[classroom] -> { ip, status, loads }`.
  - The UI uses parameterized endpoints: `/api/classrooms/:classroomId/loads/:loadId/:action`.
  - The second-floor blueprint dynamically updates load counts across all rooms simultaneously.

### H. Long-Term Architecture Upgrade (MQTT Broker vs HTTP REST)
| Metric | Current HTTP REST Gateway | Future MQTT Enterprise Architecture |
| :--- | :--- | :--- |
| **Transport** | Direct HTTP over TCP (Port 80/8080) | Lightweight Publish/Subscribe (TCP Port 1883) |
| **Network Topology** | Laptop connects to ESP32 IP directly | Both Laptop and ESP32s connect to MQTT Broker (Mosquitto / HiveMQ) |
| **Firewall / NAT** | Requires direct IP reachability to ESP32 | Devices push outbound connection; works through NAT/firewalls |
| **Connection Overhead** | New TCP handshake on each command | Persistent single TCP socket with low-latency binary packets |
| **Liveness Detection** | HTTP Heartbeat polling every 10s | Native **MQTT Last Will and Testament (LWT)** detects disconnection instantly |
| **Scaling Capability** | Excellent for small-to-medium campus demo | Enterprise-grade for thousands of classrooms across multiple campus buildings |

---

## 6. Verification Checklist
- [x] Laptop Hotspot configured (`SmartClass` / `SmartClass123`).
- [x] Backend running on port `8080` (`node backend/server.js`).
- [x] Blueprint Second Floor displays Room 9206CR as active prototype.
- [x] Corner counters visible on all rooms (`Fans: 0 ON | Lights: 0 ON`).
- [x] Clicking 9206CR opens dedicated spatial classroom layout.
- [x] Rotating 3-blade ceiling fan symbol spins when Fan 1 is active.
- [x] Master "TURN ALL OFF" de-energizes all loads safely.
