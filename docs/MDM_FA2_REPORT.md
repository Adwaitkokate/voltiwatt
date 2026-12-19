# MDM FA-2 PROJECT REPORT
## VoltiWatt: IoT-Enabled Smart Campus Energy Management and Monitoring System

---

### **Course / Evaluation:** Multidisciplinary Minor (MDM) – Formative Assessment 2 (FA-2)  
**Project Domain:** Internet of Things (IoT), Embedded Systems, Smart Energy Management  
**Target Deployment:** Classroom 9206CR, Department of Civil Engineering (Wing-B, Floor 2)  
**Hardware Platform:** Espressif ESP-32 (MicroPython / C++ FreeRTOS) & PZEM-004T v3.0  

---

## 1. Project Title & Abstract

### **Project Title**
**VoltiWatt: Design and Implementation of an IoT-Driven Classroom Energy Management, Automated Curfew Shutoff, and Sub-Metering Testbed with Manual Override**

### **Abstract**
In institutional environments such as university campuses, substantial electrical energy is wasted due to human negligence—specifically ceiling fans, tube lights, and projection systems left running in unoccupied classrooms. Traditional building switchboards rely completely on manual user compliance, lacking remote oversight, scheduling automation, or sub-metered accountability. 

This project presents **VoltiWatt**, a modular, cyber-physical IoT energy management testbed developed for classroom deployment. The system features an **ESP32 microcontroller** integrated with a **Peacefair PZEM-004T v3.0** AC multi-function power monitor, a **2-channel optocoupled relay system**, **retrofit-compatible SPST wall switches**, and a **TTP223 capacitive touch-based manual override interface**. The testbed performs real-time measurement of electrical parameters (voltage, current, active power, total energy consumption, power factor, and line frequency) via Modbus-RTU over UART. Loads are managed through scheduled curfew logic and remote telemetry synchronization over Wi-Fi. To preserve user autonomy and avoid lockout scenarios, a local single-touch override restores operational power for a deterministic duration (1 hour) when curfew shutoff is enforced. This report provides a detailed breakdown of the FA-2 hardware implementation, component ratings, pin assignments, circuit schematics, control algorithms, and bench testing observations.

---

## 2. Introduction & Problem Statement

### 2.1 Background & Context
Educational institutions and commercial buildings account for a substantial percentage of urban electrical power demand. Within academic campuses, lecture halls, laboratories, and seminar rooms operate under fluctuating schedules. During breaks between classes, after evening lectures, or during exam preparation periods, electrical appliances routinely remain energized in vacant rooms for hours.

### 2.2 Problem Statement
1. **Human Dependency & Negligence:** Conventional electrical systems rely entirely on occupants or manual facility staff rounds to toggle mechanical switches. This results in prolonged idle running hours of lighting and ventilation fixtures.
2. **Lack of Granular Visibility (Sub-Metering Gap):** Typical campuses measure energy only at the bulk transformer or main feeder level. Sub-metering per classroom or wing is absent, obscuring phantom load trends and preventing accountability.
3. **Inflexibility of Rigid Automation:** Fully automated systems that enforce strict cutoffs without localized override mechanisms create severe disruption if students or faculty require access outside scheduled hours.
4. **Retrofit Feasibility:** Ripping out existing switchboards and conduits in operational buildings is financially and logistically prohibitive. An ideal smart system must interface non-intrusively with existing wiring and switchboard topologies.

---

## 3. Objectives of FA-2 Milestone

The Formative Assessment 2 (FA-2) phase focuses on hardware fabrication, embedded interfacing, real-time telemetry extraction, and control fail-safe validation:

1. **Hardware Testbed Assembly & Physical Prototyping:**
   - Assemble a bench-test demonstration board consolidating the master compute unit, power distribution shield, isolation relays, AC sensor module, user inputs, and visual indicator loads.
2. **Industrial-Grade AC Sensor Integration:**
   - Interface the PZEM-004T v3.0 AC power monitor with the ESP32 using hardware UART (Modbus-RTU protocol) to measure true RMS voltage, current, active power, cumulative energy (kWh), frequency, and power factor.
3. **Hybrid Retrofit & Actuation Design:**
   - Implement a relay-switched architecture driven by ESP32 GPIOs that operates in tandem with physical SPST toggle switches, simulating real-world wall switchboard integration without rewiring loads.
4. **Local Touch-Based Manual Override Implementation:**
   - Program a low-latency, interrupt-driven or debounced polling routine on a capacitive touch sensor (TTP223) that allows localized, temporary re-energization (curfew override) if automated shutoff occurs.
5. **Telemetry Synchronization & Verification:**
   - Validate Wi-Fi connectivity and structured JSON/Modbus telemetry transmission from the edge hardware to the local backend gateway.

---

## 4. Hardware Architecture & Component Specifications Detailed

```
+---------------------------------------------------------------------------------------------+
|                                    VOLTIWATT HARDWARE TESTBED                               |
|                                                                                             |
|      +---------------------------------+              +------------------------------+      |
|      |        ESP32 Dev Module         |              |     ESP32 Expansion Shield   |      |
|      |    (Dual Core 240MHz, Wi-Fi)    | <=========>  | (5V / 3.3V Rails, Screw Term)|      |
|      +---------------------------------+              +------------------------------+      |
|         |           |               |                                                       |
|   GPIO 25|     GPIO 26|         GPIO 27|               GPIO 16(RX2) / GPIO 17(TX2)           |
|         |           |               |                              |                        |
|         v           v               v                              v                        |
|    +--------------------+    +--------------+            +--------------------+             |
|    |  5V Relay Module 1 |    |    TTP223    |            |   PZEM-004T v3.0   |             |
|    |     (Fan Circuit)  |    | Capacitive   |            |  AC Power Monitor  |             |
|    +--------------------+    | Touch Sensor |            +--------------------+             |
|         |                    +--------------+                      ^                        |
|   SPST 1| (In-series signal)        | (Manual Override)            | (Current Transformer   |
|         v                           v                              |  & AC Voltage Tap)     |
|    +--------------------+    +--------------+                      |                        |
|    |  12V LED Strip 1   |    | ESP32 State  |                      v                        |
|    |  (Load 1: Fan Ind) |    | Machine Sync |            +--------------------+             |
|    +--------------------+    +--------------+            |  Extension Board   |             |
|         ^                                                | (230V AC Mains /   |             |
|         |                                                |  Load Test Outlet) |             |
|    +--------------------+                                +--------------------+             |
|    |  5V Relay Module 2 |                                                                   |
|    |   (Light Circuit)  |                                                                   |
|    +--------------------+                                                                   |
|         |                                                                                   |
|   SPST 2| (In-series signal)                                                                |
|         v                                                                                   |
|    +--------------------+                                                                   |
|    |  12V LED Strip 2   |                                                                   |
|    | (Load 2: Light Ind)|                                                                   |
|    +--------------------+                                                                   |
+---------------------------------------------------------------------------------------------+
```

### Detailed Component Specifications Table

| S.No. | Component Name | Model / Specification | Operating Voltage & Current | Assigned ESP32 Pin(s) | Primary Project Function |
| :---: | :--- | :--- | :--- | :--- | :--- |
| **1** | **ESP-32 Microcontroller** | ESP32-WROOM-32 (30-Pin NodeMCU) | 3.3V DC logic (5V via USB/Shield input); ~80–240 mA | Master CPU | Runs control firmware, Modbus driver, Wi-Fi client, and local state machine. |
| **2** | **ESP-32 Expansion Shield** | Multi-IO Breakout Shield (WR-01D) | Input: 6–12V DC barrel jack; Output: 5V & 3.3V buses | Interconnect bus | Provides power decoupling, solid screw terminals, and header pin access. |
| **3** | **2 × 5V Electromechanical Relays** | Songle SRD-05VDC-SL-C (Single-pole double-throw) | Coil: 5V DC, 70 mA; Contact: 10A @ 250V AC / 10A @ 30V DC | **IN1: GPIO 25**<br>**IN2: GPIO 26** | Galvanically isolated switching of individual classroom circuits (Fan 1 & Light 1). |
| **4** | **2 × SPST Rocker Switches** | KCD1 Miniature Snap-in Rocker (250V AC / 6A) | Passive mechanical contact | Interrupted line between Relay Output and Load | Replicates standard in-wall toggle switches for local occupant on/off control. |
| **5** | **1 × Capacitive Touch Sensor** | TTP223 Touch Detector IC Module | 2.0V – 5.5V DC; Quiescent current < 10 µA | **SIG: GPIO 27** | Serves as local Manual Override button to cancel or postpone curfew shutoff. |
| **6** | **AC Energy Meter Module** | Peacefair PZEM-004T (Version 3.0) | AC 80–260V RMS; 0–100A with external CT; Logic: 5V DC | **RX: GPIO 16 (UART2 RX)**<br>**TX: GPIO 17 (UART2 TX)** | True-RMS sub-metering of Voltage, Current, Power, Energy (kWh), Frequency, and PF. |
| **7** | **2 × Demonstration Loads** | 12V DC High-Lumen SMD 2835 LED Strips | 12V DC, ~250 mA per segment | Switched via Relay Normally Open (NO) contacts | Direct visual indicators representing classroom fan and lighting branch circuits. |
| **8** | **Extension Board** | Heavy-duty 3-Pin Socket Strip with Master Switch | 230V AC, 50 Hz, 6A/10A rated | Mains AC input to PZEM-004T | Safe tap-in for mains testing and plugging load fixtures through the current transformer coil. |

---

## 5. Circuit Schematic & Interconnection Details

### 5.1 ESP32 Pin Mapping & Wire Interconnections

| Sub-Circuit | Originating Component Pin | ESP32 Board Pin / Rail | Wire Type / Signal | Notes / Protection Scheme |
| :--- | :--- | :--- | :--- | :--- |
| **Power Distribution** | Shield 5V Out | ESP32 `VIN` / `5V` | Jumper (Red) | Powers ESP32 internal LDO & Relay coils |
| | Shield GND Out | ESP32 `GND` | Jumper (Black) | Common ground reference across digital system |
| **Relay Control** | Relay 1 (Fan) IN1 | ESP32 `GPIO 25` | Jumper (Blue) | Active-LOW optocoupler trigger (Boot HIGH protection) |
| | Relay 2 (Light) IN2 | ESP32 `GPIO 26` | Jumper (Yellow) | Active-LOW optocoupler trigger (Boot HIGH protection) |
| **Touch Sensor** | TTP223 `VCC` | Shield `3.3V` / `5V` | Jumper (Red) | Power supply |
| | TTP223 `GND` | Shield `GND` | Jumper (Black) | Ground return |
| | TTP223 `SIG` / `IO` | ESP32 `GPIO 27` | Jumper (Orange) | Active-HIGH digital input; software debounced |
| **PZEM-004T UART** | PZEM `TX` | ESP32 `GPIO 16 (RX2)` | Jumper (White/Purple) | Serial telemetry line (PZEM to ESP32) |
| | PZEM `RX` | ESP32 `GPIO 17 (TX2)` | Jumper (Blue) | Serial command line (ESP32 to PZEM) |
| | PZEM `5V` | Shield `5V` | Jumper (Red) | Powers optoisolator transceiver side of PZEM |
| | PZEM `GND` | Shield `GND` | Jumper (Black) | Digital side ground |
| **AC Mains & Load** | AC Phase (Live) | PZEM Terminal 1 (`L`) | Mains Wire | Voltage sampling |
| | AC Neutral | PZEM Terminal 2 (`N`) | Mains Wire | Neutral reference |
| | Load Live Wire | CT (Current Transformer) | Pass-through Wire | Inductive current sensing (up to 100A RMS) |
| | 12V (+) Supply | Relay COM (Common) | DC Bus Wire | Switched DC power rail for indicator LEDs |
| | Relay NO (Normally Open) | SPST Switch Terminal 1 | Signal Wire | Contact closed when relay energized |
| | SPST Switch Terminal 2 | LED Strip (+) Terminal | Direct Solder/Wire | Manual toggle point |
| | LED Strip (-) Terminal | 12V (-) Ground | Return Wire | Closes 12V circuit |

### 5.2 Circuit Schematic Diagrams

![Figure 5.1: Complete Circuit Schematic & Pin Interconnection Diagram](circuit_schematic.png)
*Figure 5.1: Complete Circuit Schematic & Pin Interconnection Diagram of the VoltiWatt Testbed*

![Figure 5.2: Three-Tier Voltage Isolation & Electrical Safety Topology](voltage_isolation_architecture.png)
*Figure 5.2: Three-Tier Voltage Isolation & Electrical Safety Topology (Digital Logic, Actuation & AC Mains)*

### 5.3 Signal Flow Architecture
```
[AC Mains 230V] ----> [PZEM-004T Metering IC]
                               |
                        Modbus-RTU (UART2)
                               |
                               v
[Touch TTP223] -----> [ESP32 Master Controller] <==== Wi-Fi ====> [Central Backend / Dashboard]
                               |
                    GPIO 25 & 26 (Optocoupled)
                               |
                               v
                     [5V Relays (Coil Energize)]
                               |
                     [SPST Wall Switches (Inline)]
                               |
                               v
                 [12V LED Loads: Fan 1 & Light 1]
```

---

## 6. Control Logic & Working Methodology

### 6.1 Relay Switching Logic & Boot-Up Safety
The Songle relays utilize active-LOW optocoupled inputs. To prevent undesirable transient clicks or flicker during microcontroller power-up/reset:
1. GPIO pins `25` and `26` are driven `HIGH` immediately upon firmware initialization prior to configuring `pinMode` as `OUTPUT`.
2. **State Logic:**
   - Logic `LOW` (0V) $\rightarrow$ Optocoupler LED on $\rightarrow$ Relay Coil Energized $\rightarrow$ NO closed $\rightarrow$ **Circuit Enabled**.
   - Logic `HIGH` (3.3V) $\rightarrow$ Optocoupler off $\rightarrow$ Relay Coil De-energized $\rightarrow$ NO open $\rightarrow$ **Circuit Isolated**.

### 6.2 Retrofit SPST In-Series Behavior
The SPST switches are placed in series with the switched relay outputs. This creates a logical **AND** condition:
$$\text{Load State} = \text{Relay Output (Smart/Curfew)} \land \text{SPST Switch State (Occupant)}$$
- If the classroom is scheduled as **Active** (Relay ON), occupants retain complete autonomy to turn lights or fans on/off using the physical wall switch.
- When the **Curfew / Vacancy Command** is issued (Relay OFF), power to the entire circuit is cut, rendering inadvertent left-on switches harmless and zeroing energy draw.

### 6.3 TTP223 Capacitive Touch Manual Override
When an automated curfew cutoff occurs while students or cleaning staff remain in the classroom, a single-touch override workflow is executed:
1. The user taps the red capacitive touch sensor (GPIO 27).
2. The firmware's debouncing routine detects the rising edge, immediately energizing both Relay 1 and Relay 2.
3. An internal software countdown timer (default: **3600 seconds / 1 hour**) is initiated.
4. An HTTP POST request is dispatched to `/api/classrooms/9206CR/curfew/touch-override` informing the central building system that a manual extension is underway.
5. If tapped again during the active override, it executes an early manual shutoff.

### 6.4 PZEM-004T Modbus-RTU Polling Protocol
Communication between the ESP32 and PZEM-004T v3.0 operates at **9600 baud (8-N-1)** over UART2:
1. **Query Frame (Read Input Registers - Function Code 0x04):**
   ```
   [0x01, 0x04, 0x00, 0x00, 0x00, 0x0A, CRC_LOW, CRC_HIGH]
   ```
   *(Slave Address: 0x01, Function: 0x04, Start Register: 0x0000, Register Count: 10, CRC16)*
2. **Data Parsing:**
   The PZEM responds with a 25-byte frame containing:
   - Voltage ($0.1\text{ V}$ resolution)
   - Current ($0.001\text{ A}$ resolution)
   - Active Power ($0.1\text{ W}$ resolution)
   - Energy ($1\text{ Wh}$ resolution)
   - Frequency ($0.1\text{ Hz}$ resolution)
   - Power Factor ($0.01$ resolution)
3. **Integrity Check:** The ESP32 calculates the Modbus CRC-16 polynomial ($0xA001$) across the received bytes; only verified packets update the telemetry register.

---

## 7. Prototype Demonstration & Photographic Evidence

### 7.1 Physical Layout Analysis of the Demonstration Board
![Figure 7.1: Assembled Hardware Testbed Prototype](hardware_testbed.jpg)
*Figure 7.1: Assembled VoltiWatt Hardware Testbed Prototype for Classroom 9206CR*

The prototype is mounted on a rigid demonstration substrate to simulate an all-in-one distribution and switchboard box:
1. **Top-Right Sector (Compute Core):**
   - Contains the ESP32 seated securely on its expansion breakout shield. The barrel jack accepts DC input while 5V/3.3V and GND buses are cleanly tapped via male-to-female and female-to-female jumpers.
2. **Middle-Right Sector (AC Metering Section):**
   - The green PZEM-004T v3.0 PCB is affixed with optocoupler isolation facing the ESP32. Silicone insulation/glue reinforces the UART terminal. The AC terminal block links to the AC mains extension strip.
3. **Top-Left Sector (Switching Actuators):**
   - Two red Songle 5V single-channel relay boards are mounted in parallel. High-voltage terminals are separated from the low-voltage ESP32 trigger lines.
4. **Middle-Left Sector (Manual Override Sensor):**
   - The red square capacitive touch sensor (TTP223) is mounted on the edge for easy fingertip access, connected to GPIO 27.
5. **Bottom-Left Sector (Simulated Wall Switches):**
   - Two black SPST rocker switches represent standard wall toggles, wired directly in line with the relay contacts.
6. **Bottom Sector (Load Simulation Strip):**
   - Two horizontal 12V LED strips provide high-visibility feedback:
     - **Strip 1 (Top):** Simulates Classroom Fan Circuit (Relay 1).
     - **Strip 2 (Bottom):** Simulates Classroom Lighting Circuit (Relay 2).

### 7.2 Web Application & 3D Digital Twin Interface

![Figure 7.2: Classroom 9206CR Digital Twin](screenshot_classroom.png)
*Figure 7.2: Classroom 9206CR Digital Twin – Live Relay Controls & PZEM-004T Telemetry Widgets*

![Figure 7.3: Wing-B Second Floor 3D Twin](screenshot_floor.png)
*Figure 7.3: Wing-B Second Floor 3D Twin – Real-Time IoT Classroom Status & Sub-Metering Overview*

![Figure 7.4: Campus Building 3D Digital Twin](screenshot_building.png)
*Figure 7.4: Campus Building 3D Digital Twin – Macro Energy Oversight & Architectural Navigation*

### 7.3 Functional Test Results Table

| Test Case | Scenario / Input | Expected Result | Observed Result | Status |
| :---: | :--- | :--- | :--- | :---: |
| **TC-01** | Power-on boot with Wi-Fi network active | Boot safely without relay chatter; connect to AP `SmartClass` | Relays remained OFF; IP `192.168.137.xxx` acquired | **PASS** |
| **TC-02** | Remote Curfew Shutoff command | Relays open; both LED strips extinguish | Both Relays deactivated within 120 ms | **PASS** |
| **TC-03** | SPST switch toggle while Relay is ON | LED turns ON/OFF according to mechanical switch position | Immediate responsive toggle matching standard switchboard | **PASS** |
| **TC-04** | SPST switch toggle while Relay is OFF (Curfew) | LED must remain OFF regardless of mechanical switch position | No light output; circuit completely isolated | **PASS** |
| **TC-05** | TTP223 Touch tap during Curfew | Trigger 1-hour manual override; both relays energize | Relays clicked ON immediately; backend notified via HTTP | **PASS** |
| **TC-06** | Second touch tap during Active Override | Early override cancellation; loads shut off | Master shutoff executed; all relays de-energized | **PASS** |
| **TC-07** | AC Load testing via Extension Board | PZEM-004T reports accurate V, I, P, PF, and kWh | Voltage: ~234.2V, accurate Current and Power telemetry verified | **PASS** |

---

## 8. Conclusion & Future Scope

### 8.1 Conclusion
The VoltiWatt FA-2 testbed successfully establishes an effective, low-cost, and non-intrusive solution for classroom energy automation. By combining **scheduled relay shutoffs** with **retrofit-friendly SPST switches** and a **capacitive touch override**, the system achieves automated energy conservation without compromising occupant comfort or requiring complete infrastructure overhaul. The integration of the **PZEM-004T AC meter** provides sub-metering data capable of identifying peak consumption trends and verifying energy savings.

### 8.2 Future Scope (Path to FA-3 & Final Deployment)
1. **Integration with 3D Digital Twin Interface:**
   - Map live ESP32 telemetry (power, room state, override countdown) onto an interactive **Three.js-based 3D digital twin** of Classroom 9206CR and the campus building.
2. **AI / Computer Vision-Based Occupancy Detection:**
   - Integrate lightweight optical sensors or PIR/mmWave radar nodes to dynamically trigger curfew shutoffs when a classroom has been vacant for $>10$ minutes, eliminating dependence on static timetables.
3. **Phase-Level Power Factor Correction Monitoring:**
   - Leverage the PZEM-004T power factor readings to flag heavily inductive classroom loads (chokes/older induction fans) for capacitor bank compensation.
4. **Over-The-Air (OTA) Firmware Updates:**
   - Implement remote firmware flashing to enable seamless deployment of new scheduling profiles across dozens of classroom nodes across the campus.

---

### End of MDM FA-2 Report
*Document generated and validated for academic submission.*
