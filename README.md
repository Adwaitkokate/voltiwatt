# VoltiWatt - Classroom Energy Monitoring & Control

A college project built to explore practical ways of reducing electricity wasted by lights and fans left running in empty classrooms (modeled around Classroom 9206CR at PCCOE).

## Overview

VoltiWatt combines a simple 3D classroom layout in the browser, a local Node server for weekly timetables and logging, and an ESP32 node wired to relays and a power meter with a manual override button so someone in the room is never locked out.

## Repo Layout

- `index.html`, `css/`, `js/`: 3D campus/classroom viewer, weekly schedule screen, and live status UI
- `backend/`: Express/Node server (`server.js`), device registry, and sample schedule files
- `hardware/esp32/`: ESP32 Arduino (`esp32_smart_classroom_9206cr.ino`, C++) and alternative MicroPython (`main.py`, Python) firmware options
- `docs/`: Setup guide ([SETUP_GUIDE.md](docs/SETUP_GUIDE.md)), project report ([MDM_FA2_REPORT.md](docs/MDM_FA2_REPORT.md)), energy calculations, and report/diagram scripts
- `circuit_schematic.png`, `hardware_testbed.jpg`, `screenshot*.png`: Hardware and UI captures

## Screenshots

![VoltiWatt 3D dashboard](screenshot_classroom.png)

![Circuit schematic](circuit_schematic.png)

## Quick Start

1. From `backend/`, install dependencies (`npm install`) and start the server (`node server.js` or use `start.py`).
2. Update the demo Wi-Fi SSID/password and server IP in `hardware/esp32/` before flashing your ESP32.
3. Full hardware wiring steps are in [docs/SETUP_GUIDE.md](docs/SETUP_GUIDE.md).

## Related

- Portfolio section: https://adwaitkokate.github.io/#voltiwatt
