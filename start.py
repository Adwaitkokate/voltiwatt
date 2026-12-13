import os
import sys
import time
import socket
import shutil
import argparse
import subprocess
import webbrowser
from pathlib import Path

PROJECT_DIR = Path(__file__).resolve().parent
BACKEND_DIR = PROJECT_DIR / "backend"
SERVER_JS = BACKEND_DIR / "server.js"

def get_local_ips():

    ips = []
    try:
        hostname = socket.gethostname()
        for info in socket.getaddrinfo(hostname, None):
            ip = info[4][0]
            if ":" not in ip and ip != "127.0.0.1" and ip not in ips:
                ips.append(ip)
    except Exception:
        pass
    return ips

def is_port_in_use(port, host="127.0.0.1"):

    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.settimeout(0.5)
        return s.connect_ex((host, port)) == 0

def wait_for_server(port, timeout=8):

    start_time = time.time()
    while time.time() - start_time < timeout:
        if is_port_in_use(port):
            return True
        time.sleep(0.3)
    return False

def main():
    parser = argparse.ArgumentParser(description="Start the VoltiWatt Energy Website")
    parser.add_argument("--port", type=int, default=8080, help="Port to run the server on (default: 8080)")
    parser.add_argument("--no-browser", action="store_true", help="Do not open the browser automatically")
    args = parser.parse_args()

    port = args.port

    print("=" * 66)
    print("      VOLTIWATT - SMART CAMPUS & IOT ENERGY MANAGEMENT")
    print("                     MANUAL SERVER LAUNCHER")
    print("=" * 66)

    node_cmd = shutil.which("node")
    if not node_cmd:
        print("\n[ERROR] Node.js is not found in your system PATH!")
        print("Please install Node.js from https://nodejs.org/ to run the backend server.")
        sys.exit(1)

    if not SERVER_JS.exists():
        print(f"\n[ERROR] Backend entry point not found at: {SERVER_JS}")
        sys.exit(1)

    if is_port_in_use(port):
        print(f"\n[WARNING] Port {port} is already in use!")
        print(f"The server might already be running, or another program is using port {port}.")
        print(f"You can view it directly in your browser at: http://localhost:{port}/")

        choice = input("\nDo you still want to open the browser? [Y/n]: ").strip().lower()
        if choice in ("", "y", "yes"):
            webbrowser.open(f"http://localhost:{port}/")
        sys.exit(0)

    local_url = f"http://localhost:{port}/"
    hotspot_ip = "192.168.137.1"
    local_ips = get_local_ips()

    print(f"\n[INFO] Starting Unified Web Server & Gateway on Port {port}...")
    print(f"  -> Local URL:       {local_url}")
    if hotspot_ip in local_ips:
        print(f"  -> Hotspot Gateway: http://{hotspot_ip}:{port}/  (Active)")
    else:
        print(f"  -> Hotspot Gateway: http://{hotspot_ip}:{port}/  (Turn on Mobile Hotspot)")
    for ip in local_ips:
        if ip != hotspot_ip:
            print(f"  -> Network IP:      http://{ip}:{port}/")

    print("\n[INFO] Press Ctrl+C at any time in this window to stop the server.\n" + "-" * 66)

    env = os.environ.copy()
    env["PORT"] = str(port)

    server_process = subprocess.Popen(
        [node_cmd, str(SERVER_JS)],
        cwd=str(PROJECT_DIR),
        env=env
    )

    if not args.no_browser:
        if wait_for_server(port, timeout=6):
            print(f"\n[SUCCESS] Server is live! Opening browser at {local_url} ...")
            webbrowser.open(local_url)
        else:
            print("\n[NOTE] Server process started. Opening browser...")
            webbrowser.open(local_url)

    try:
        server_process.wait()
    except KeyboardInterrupt:
        print("\n\n[INFO] Shutting down the website server...")
        server_process.terminate()
        try:
            server_process.wait(timeout=3)
        except subprocess.TimeoutExpired:
            server_process.kill()
        print("[INFO] Server stopped successfully. Goodbye!")

if __name__ == "__main__":
    main()
