import network
import socket
import time
import urequests
import ujson
from machine import Pin, UART, Timer
import _thread

PIN_LED = 2
led = Pin(PIN_LED, Pin.OUT, value=0)
is_connected_to_backend = False

def led_timer_callback(timer):

    global is_connected_to_backend
    if is_connected_to_backend:
        led.value(1)
    else:
        led.value(not led.value())

led_timer = Timer(-1)
led_timer.init(period=400, mode=Timer.PERIODIC, callback=led_timer_callback)

PIN_RELAY_1 = 25
PIN_RELAY_2 = 26

INVERT_RELAYS = True
RELAY_ON_VAL = 1 if INVERT_RELAYS else 0
RELAY_OFF_VAL = 0 if INVERT_RELAYS else 1

relay1 = Pin(PIN_RELAY_1, Pin.OUT, value=RELAY_OFF_VAL)
relay2 = Pin(PIN_RELAY_2, Pin.OUT, value=RELAY_OFF_VAL)

state_relay1 = False
state_relay2 = False

PIN_TOUCH = 27
touch_pin = Pin(PIN_TOUCH, Pin.IN)

PIN_PZEM_RX = 16
PIN_PZEM_TX = 17
PZEM_BAUDRATE = 9600

pzem_uart = None
try:
    pzem_uart = UART(2, baudrate=PZEM_BAUD if 'PZEM_BAUD' in dir() else PZEM_BAUDRATE, tx=PIN_PZEM_TX, rx=PIN_PZEM_RX, timeout=250)
    print(f"[PZEM] Initialized UART(2) on RX={PIN_PZEM_RX}, TX={PIN_PZEM_TX} @ {PZEM_BAUDRATE} baud")
except Exception as e:
    print(f"[PZEM] Error initializing UART: {e}")

energy_telemetry = {
    "voltage": 0.0,
    "current": 0.0,
    "power": 0.0,
    "energy": 0.0,
    "frequency": 0.0,
    "pf": 0.0,
    "alarm": 0,
    "connected": False,
    "last_read": 0
}

WIFI_SSID = "SmartClass"
WIFI_PASS = "SmartClass123"
BACKEND_HOST = "192.168.137.1"
BACKEND_PORT = 8080

DEVICE_ID = "ESP32-9206CR"
CLASSROOM = "9206CR"
FLOOR = 2

def calculate_modbus_crc(data):

    crc = 0xFFFF
    for byte in data:
        crc ^= byte
        for _ in range(8):
            if crc & 0x0001:
                crc = (crc >> 1) ^ 0xA001
            else:
                crc >>= 1
    return crc

pzem_known_addr = 0x01

def read_pzem():

    global energy_telemetry, pzem_uart, pzem_known_addr
    if not pzem_uart:
        return energy_telemetry

    addrs_to_try = (pzem_known_addr,) if pzem_known_addr else (0x01, 0xF8)
    for slave_addr in addrs_to_try:
        try:
            while pzem_uart.any():
                pzem_uart.read()

            cmd = bytearray([slave_addr, 0x04, 0x00, 0x00, 0x00, 0x0A])
            crc = calculate_modbus_crc(cmd)
            cmd.append(crc & 0xFF)
            cmd.append((crc >> 8) & 0xFF)

            pzem_uart.write(cmd)
            time.sleep_ms(100)

            if pzem_uart.any() >= 25:
                resp = pzem_uart.read(25)
                if len(resp) == 25 and resp[1] == 0x04 and resp[2] == 0x14:
                    calc_crc = calculate_modbus_crc(resp[:23])
                    resp_crc = resp[23] | (resp[24] << 8)
                    if calc_crc == resp_crc:
                        pzem_known_addr = slave_addr
                        v = ((resp[3] << 8) | resp[4]) / 10.0
                        i = (((resp[7] << 8 | resp[8]) << 16) | (resp[5] << 8 | resp[6])) / 1000.0
                        p = (((resp[11] << 8 | resp[12]) << 16) | (resp[9] << 8 | resp[10])) / 10.0
                        e_wh = (((resp[15] << 8 | resp[16]) << 16) | (resp[13] << 8 | resp[14]))
                        freq = ((resp[17] << 8) | resp[18]) / 10.0
                        pf = ((resp[19] << 8) | resp[20]) / 100.0
                        alarm = (resp[21] << 8) | resp[22]

                        energy_telemetry["voltage"] = round(v, 1)
                        energy_telemetry["current"] = round(i, 3)
                        energy_telemetry["power"] = round(p, 1)
                        energy_telemetry["energy"] = round(e_wh / 1000.0, 3)
                        energy_telemetry["frequency"] = round(freq, 1)
                        energy_telemetry["pf"] = round(pf, 2)
                        energy_telemetry["alarm"] = alarm
                        energy_telemetry["connected"] = True
                        energy_telemetry["last_read"] = time.time()
                        return energy_telemetry
        except Exception:
            pass

    energy_telemetry["connected"] = False
    return energy_telemetry

def set_relay_1(turn_on):
    global state_relay1
    state_relay1 = bool(turn_on)
    relay1.value(RELAY_ON_VAL if turn_on else RELAY_OFF_VAL)
    print("[HARDWARE] Relay 1 (Fan 1) ->", "ON" if turn_on else "OFF")

def set_relay_2(turn_on):
    global state_relay2
    state_relay2 = bool(turn_on)
    relay2.value(RELAY_ON_VAL if turn_on else RELAY_OFF_VAL)
    print("[HARDWARE] Relay 2 (Light 1) ->", "ON" if turn_on else "OFF")

def set_all_off():
    set_relay_1(False)
    set_relay_2(False)
    print("[HARDWARE] Master Shutoff: All Relays OFF")

def on_touch_pressed():
    global state_relay1, state_relay2
    print("\n" + "="*50)
    print("[TOUCH SENSOR] 🔴 Red Touch Button Tapped (GPIO 27)!")

    if not state_relay1 and not state_relay2:
        set_relay_1(True)
        set_relay_2(True)
        print("[TOUCH SENSOR] Relays Energized (ON) -> 1-Hour Override Active")
    else:

        set_all_off()
        print("[TOUCH SENSOR] Toggled OFF -> Manual Early Shutoff Executed")
    print("="*50 + "\n")

    try:
        url = f"http://{BACKEND_HOST}:{BACKEND_PORT}/api/classrooms/9206CR/curfew/touch-override"
        payload = {
            "deviceId": DEVICE_ID,
            "classroom": CLASSROOM,
            "relays": {
                "1": "ON" if state_relay1 else "OFF",
                "2": "ON" if state_relay2 else "OFF"
            }
        }
        res = urequests.post(url, json=payload, timeout=2)
        res.close()
        print("[TOUCH SENSOR] Laptop backend synced with 1-Hour Override.")
    except Exception as e:
        print(f"[TOUCH SENSOR] Backend sync notice: {e}")

def touch_worker():

    last_val = 0
    print("[THREAD] Touch button polling worker started on GPIO 27.")
    while True:
        try:
            val = touch_pin.value()
            if val == 1 and last_val == 0:
                on_touch_pressed()
                time.sleep_ms(300)
            last_val = val
        except Exception:
            pass
        time.sleep_ms(30)

def connect_wifi():
    global is_connected_to_backend
    is_connected_to_backend = False
    wlan = network.WLAN(network.STA_IF)
    wlan.active(True)
    while not wlan.isconnected():
        print(f"[WIFI] Connecting to SSID: {WIFI_SSID} ... (Blue LED Blinking)")
        wlan.connect(WIFI_SSID, WIFI_PASS)
        for _ in range(20):
            if wlan.isconnected():
                break
            time.sleep(0.5)
        if not wlan.isconnected():
            print("[WIFI] Waiting for Mobile Hotspot 'SmartClass' ... retrying in 3s")
            time.sleep(3)

    ip = wlan.ifconfig()[0]
    print(f"[WIFI] Connected! Assigned IP: {ip}")
    return ip

def register_device(ip):
    global is_connected_to_backend
    url = f"http://{BACKEND_HOST}:{BACKEND_PORT}/api/devices/register"
    payload = {
        "deviceId": DEVICE_ID,
        "classroom": CLASSROOM,
        "floor": FLOOR,
        "ip": ip,
        "deviceType": "ESP32",
        "energyMeter": "PZEM-004T-v3.0"
    }
    try:
        print(f"[GATEWAY] Registering with backend: {url}")
        res = urequests.post(url, json=payload, timeout=5)
        if res.status_code in (200, 201):
            is_connected_to_backend = True
            print(f"[GATEWAY] Registration successful: {res.status_code} (Blue LED -> STEADY ON)")
        else:
            is_connected_to_backend = False
        res.close()
    except Exception as e:
        is_connected_to_backend = False
        print(f"[GATEWAY] Registration notice: {e} (Blue LED -> BLINKING)")

def heartbeat_worker():

    global is_connected_to_backend
    consecutive_failures = 0
    while True:
        try:

            read_pzem()

            url = f"http://{BACKEND_HOST}:{BACKEND_PORT}/api/devices/heartbeat"
            payload = {
                "deviceId": DEVICE_ID,
                "uptime": time.ticks_ms() // 1000,
                "relay1": state_relay1,
                "relay2": state_relay2,
                "energy": energy_telemetry
            }
            res = urequests.post(url, json=payload, timeout=2)
            if res.status_code in (200, 201):
                consecutive_failures = 0
                is_connected_to_backend = True
            else:
                consecutive_failures += 1
            res.close()
        except Exception:
            consecutive_failures += 1

        if consecutive_failures >= 3:

            is_connected_to_backend = False

        time.sleep(0.8)

def start_http_server(ip):
    global is_connected_to_backend
    addr = socket.getaddrinfo('0.0.0.0', 80)[0][-1]
    s = socket.socket()
    s.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
    s.bind(addr)
    s.listen(5)
    print(f"[HTTP] REST Server listening on http://{ip}:80")

    while True:
        try:
            cl, client_addr = s.accept()

            is_connected_to_backend = True
            req = cl.recv(1024).decode('utf-8')
            if not req:
                cl.close()
                continue

            lines = req.split('\r\n')
            first_line = lines[0].split(' ')
            method = first_line[0]
            path = first_line[1] if len(first_line) > 1 else '/'

            response_body = ""
            status_code = "200 OK"

            if path == "/status":
                data = {
                    "classroom": CLASSROOM,
                    "deviceId": DEVICE_ID,
                    "status": "ONLINE",
                    "relay1": {"load": "fan1", "gpio": PIN_RELAY_1, "state": "ON" if state_relay1 else "OFF"},
                    "relay2": {"load": "light1", "gpio": PIN_RELAY_2, "state": "ON" if state_relay2 else "OFF"},
                    "energy": energy_telemetry
                }
                response_body = ujson.dumps(data)

            elif path == "/energy":
                read_pzem()
                response_body = ujson.dumps(energy_telemetry)

            elif "/relay/1/on" in path:
                set_relay_1(True)
                response_body = ujson.dumps({"relay": 1, "load": "fan1", "state": "ON", "gpio": PIN_RELAY_1})

            elif "/relay/1/off" in path:
                set_relay_1(False)
                response_body = ujson.dumps({"relay": 1, "load": "fan1", "state": "OFF", "gpio": PIN_RELAY_1})

            elif "/relay/2/on" in path:
                set_relay_2(True)
                response_body = ujson.dumps({"relay": 2, "load": "light1", "state": "ON", "gpio": PIN_RELAY_2})

            elif "/relay/2/off" in path:
                set_relay_2(False)
                response_body = ujson.dumps({"relay": 2, "load": "light1", "state": "OFF", "gpio": PIN_RELAY_2})

            elif "/all-off" in path:
                set_all_off()
                response_body = ujson.dumps({"action": "all-off", "success": True})

            else:
                status_code = "404 Not Found"
                response_body = ujson.dumps({"error": "NOT_FOUND"})

            resp = f"HTTP/1.1 {status_code}\r\nContent-Type: application/json\r\nAccess-Control-Allow-Origin: *\r\nContent-Length: {len(response_body)}\r\nConnection: close\r\n\r\n{response_body}"
            cl.send(resp.encode('utf-8'))
            cl.close()

        except Exception as err:
            try:
                cl.close()
            except:
                pass

def main():
    print("="*50)
    print(" VoltiWatt Controller - Room 9206CR")
    print(" Fan 1: GPIO 25 | Light 1: GPIO 26")
    print(" PZEM-004T v3.0: RX2=GPIO 16, TX2=GPIO 17")
    print(" Touch Override: GPIO 27 (Red Sensor)")
    print("="*50)
    set_all_off()

    try:
        _thread.start_new_thread(touch_worker, ())
    except Exception as e:
        print(f"[THREAD] Error starting touch thread: {e}")

    ip = connect_wifi()
    if ip:
        register_device(ip)

        try:
            _thread.start_new_thread(heartbeat_worker, ())
            print("[THREAD] PZEM telemetry & heartbeat worker started.")
        except Exception as e:
            print(f"[THREAD] Notice: {e}")

        start_http_server(ip)
    else:
        print("[HALT] Cannot proceed without Wi-Fi connection.")

if __name__ == "__main__":
    main()
