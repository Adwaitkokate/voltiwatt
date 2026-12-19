import matplotlib.pyplot as plt
import matplotlib.patches as patches
import os

def create_circuit_schematic():
    # Ultra-clean engineering circuit schematic
    fig, ax = plt.subplots(figsize=(15, 9.5), dpi=300)
    ax.set_xlim(0, 150)
    ax.set_ylim(0, 100)
    ax.axis('off')

    BG_COLOR = "#F8FAFC"
    WIRE_SIG = "#1D4ED8"   # Bold Blue
    WIRE_PWR = "#DC2626"   # Red
    WIRE_3V3 = "#EA580C"   # Orange
    WIRE_GND = "#1E293B"   # Charcoal
    WIRE_UART_TX = "#7C3AED" # Violet
    WIRE_UART_RX = "#9333EA" # Purple
    WIRE_AC_L = "#B91C1C"  # Dark Red
    WIRE_AC_N = "#0284C7"  # Cyan Blue

    fig.patch.set_facecolor(BG_COLOR)
    ax.set_facecolor(BG_COLOR)

    # Title & Subtitle Banner
    ax.text(75, 96.5, "VOLTIWATT HARDWARE TESTBED: COMPLETE CIRCUIT & WIRING SCHEMATIC", 
            ha='center', va='center', fontsize=14.5, fontweight='bold', color="#0F2240")
    ax.text(75, 93.8, "ESP-32 Edge Controller, Songle 5V Relays, PZEM-004T v3.0 AC Sub-Meter, TTP223 Touch & Retrofit SPST Switches",
            ha='center', va='center', fontsize=9.5, fontstyle='italic', color="#475569")

    def draw_box(x, y, w, h, bg_color, title, subtitle="", border_color="#334155", title_color="#0F172A"):
        rect = patches.FancyBboxPatch((x, y), w, h, boxstyle="round,pad=0.8,rounding_size=1.5",
                                     linewidth=1.8, edgecolor=border_color, facecolor=bg_color)
        ax.add_patch(rect)
        if title:
            ax.text(x + w/2, y + h - 2.8, title, ha='center', va='center', fontsize=10.5, fontweight='bold', color=title_color)
        if subtitle:
            ax.text(x + w/2, y + h - 5.5, subtitle, ha='center', va='center', fontsize=8, color="#475569")

    # 1. LEGEND BOX (Top Left)
    draw_box(6, 68, 38, 22, "#FFFFFF", "WIRING CONVENTION & PIN MAP", "", "#94A3B8", "#1E293B")
    legend_items = [
        (WIRE_SIG, "Digital Relay Triggers (GPIO 25, 26)", "-"),
        (WIRE_UART_TX, "Modbus-RTU UART2 Lines (GPIO 16, 17)", "--"),
        (WIRE_3V3, "Manual Touch Trigger (GPIO 27)", "-"),
        (WIRE_AC_L, "230V AC Mains Phase (Live L)", "-"),
        (WIRE_PWR, "DC Power Rails (+5V / +12V / +3.3V)", "-"),
        (WIRE_GND, "Common System Ground (GND)", "-")
    ]
    for idx, (color, text, ls) in enumerate(legend_items):
        ly = 84 - idx * 2.8
        ax.plot([8, 14], [ly, ly], color=color, linewidth=2.4, linestyle=ls)
        ax.text(16, ly, text, fontsize=7.5, va='center', color="#1E293B")

    # 2. TTP223 CAPACITIVE TOUCH SENSOR (Middle Left)
    draw_box(6, 36, 36, 26, "#FFEDD5", "TTP223 CAPACITIVE TOUCH", "Manual Override Sensor (Red)", "#EA580C", "#9A3412")
    touch_pad = patches.Circle((18, 47), 4.5, facecolor="#EF4444", edgecolor="#B91C1C", linewidth=1.5)
    ax.add_patch(touch_pad)
    ax.text(18, 47, "TOUCH\n(Override)", color="white", fontsize=7.5, fontweight='bold', ha='center', va='center')
    
    ax.text(39, 52, "● VCC (3.3V)", fontsize=8, color=WIRE_3V3, ha='right', va='center', fontweight='bold')
    ax.text(39, 47, "● GND", fontsize=8, color=WIRE_GND, ha='right', va='center', fontweight='bold')
    ax.text(39, 42, "● SIG (IO)", fontsize=8, color="#B45309", ha='right', va='center', fontweight='bold')

    # 3. ESP32 DEVELOPMENT BOARD & SHIELD (Center)
    draw_box(48, 32, 44, 58, "#E2E8F0", "ESP-32 WROOM-32 MCU", "30-Pin NodeMCU & Expansion Shield (WR-01D)", "#334155", "#0F2240")
    
    # Internal Chip Graphic
    esp_chip = patches.Rectangle((56, 60), 28, 22, facecolor="#CBD5E1", edgecolor="#64748B", linewidth=1.5)
    ax.add_patch(esp_chip)
    ax.text(70, 73, "ESP32-D0WDQ6\nDual-Core Xtensa LX6\n2.4 GHz Wi-Fi / FreeRTOS", ha='center', va='center', fontsize=8, fontweight='bold', color="#0F172A")
    ax.text(70, 64, "[Classroom 9206CR IoT Node]", ha='center', va='center', fontsize=7.5, color="#0284C7", fontweight='bold')

    # ESP32 Left Pin Labels
    ax.text(50, 52, "● VIN (5V In)", fontsize=8.5, fontweight='bold', color=WIRE_PWR, va='center')
    ax.text(50, 47, "● GND", fontsize=8.5, fontweight='bold', color=WIRE_GND, va='center')
    ax.text(50, 42, "● 3V3 Out", fontsize=8.5, fontweight='bold', color=WIRE_3V3, va='center')
    ax.text(50, 37, "● GPIO 27 (Touch)", fontsize=8.5, fontweight='bold', color="#B45309", va='center')

    # ESP32 Right Pin Labels
    ax.text(90, 54, "GPIO 25 (Relay 1) ●", fontsize=8.5, fontweight='bold', color=WIRE_SIG, ha='right', va='center')
    ax.text(90, 49, "GPIO 26 (Relay 2) ●", fontsize=8.5, fontweight='bold', color=WIRE_SIG, ha='right', va='center')
    ax.text(90, 43, "GPIO 16 (RX2) ●", fontsize=8.5, fontweight='bold', color=WIRE_UART_TX, ha='right', va='center')
    ax.text(90, 37, "GPIO 17 (TX2) ●", fontsize=8.5, fontweight='bold', color=WIRE_UART_RX, ha='right', va='center')

    # Connections: TTP223 -> ESP32
    ax.plot([39, 45, 45, 50], [52, 52, 42, 42], color=WIRE_3V3, linewidth=1.8, linestyle='--')
    ax.plot([39, 46, 46, 50], [47, 47, 47, 47], color=WIRE_GND, linewidth=1.8)
    ax.plot([39, 47, 47, 50], [42, 42, 37, 37], color="#B45309", linewidth=2.2)
    ax.text(44, 35, "IO 27", fontsize=7.5, fontweight='bold', color="#B45309")

    # 4. 2-CHANNEL 5V RELAY MODULE (Top Right)
    draw_box(102, 58, 42, 32, "#FEE2E2", "2-CHANNEL 5V RELAY MODULE", "Songle SRD-05VDC-SL-C (Opto-Isolated)", "#DC2626", "#991B1B")
    
    # Relay Coils graphics
    r1_box = patches.Rectangle((105, 71), 16, 12, facecolor="#2563EB", edgecolor="#1E40AF", linewidth=1.2)
    ax.add_patch(r1_box)
    ax.text(113, 77, "RELAY 1\n(Fan Circuit)", ha='center', va='center', color="white", fontsize=7.5, fontweight='bold')

    r2_box = patches.Rectangle((124, 71), 16, 12, facecolor="#2563EB", edgecolor="#1E40AF", linewidth=1.2)
    ax.add_patch(r2_box)
    ax.text(132, 77, "RELAY 2\n(Light Circuit)", ha='center', va='center', color="white", fontsize=7.5, fontweight='bold')

    ax.text(104, 65, "● IN1", fontsize=8, color=WIRE_SIG, va='center', fontweight='bold')
    ax.text(104, 61, "● IN2", fontsize=8, color=WIRE_SIG, va='center', fontweight='bold')
    ax.text(142, 65, "NO1 / COM1 ●", fontsize=8, color="#1E293B", ha='right', va='center', fontweight='bold')
    ax.text(142, 61, "NO2 / COM2 ●", fontsize=8, color="#1E293B", ha='right', va='center', fontweight='bold')

    # Connections: ESP32 -> Relays
    ax.plot([90, 97, 97, 104], [54, 54, 65, 65], color=WIRE_SIG, linewidth=2.0)
    ax.text(94, 61.5, "GPIO 25", fontsize=7.5, fontweight='bold', color=WIRE_SIG)
    ax.plot([90, 99, 99, 104], [49, 49, 61, 61], color=WIRE_SIG, linewidth=2.0)
    ax.text(95, 52, "GPIO 26", fontsize=7.5, fontweight='bold', color=WIRE_SIG)

    # 5. RETROFIT SPST SWITCHES & 12V LED STRIPS (Middle Right)
    draw_box(102, 28, 42, 24, "#FEF08A", "RETROFIT SWITCHES & LOADS", "In-Series SPST Rockers & 12V Demonstration LEDs", "#CA8A04", "#854D0E")
    
    # SPST Switches representation
    spst1 = patches.Rectangle((106, 40), 14, 6, facecolor="#334155", edgecolor="#0F172A", linewidth=1.2)
    ax.add_patch(spst1)
    ax.text(113, 43, "SPST 1 (Fan)", color="white", fontsize=7, fontweight='bold', ha='center', va='center')

    spst2 = patches.Rectangle((126, 40), 14, 6, facecolor="#334155", edgecolor="#0F172A", linewidth=1.2)
    ax.add_patch(spst2)
    ax.text(133, 43, "SPST 2 (Light)", color="white", fontsize=7, fontweight='bold', ha='center', va='center')

    # LED Strips representation
    led1 = patches.Rectangle((106, 31), 14, 5, facecolor="#FEF9C3", edgecolor="#EAB308", linewidth=1.5)
    ax.add_patch(led1)
    ax.text(113, 33.5, "LED Strip 1 (Fan)", color="#854D0E", fontsize=7, fontweight='bold', ha='center', va='center')

    led2 = patches.Rectangle((126, 31), 14, 5, facecolor="#FEF9C3", edgecolor="#EAB308", linewidth=1.5)
    ax.add_patch(led2)
    ax.text(133, 33.5, "LED Strip 2 (Light)", color="#854D0E", fontsize=7, fontweight='bold', ha='center', va='center')

    # Relays -> SPST -> LEDs lines
    ax.plot([120, 120, 113], [71, 52, 46], color="#D97706", linewidth=2.0)
    ax.plot([135, 135, 133], [71, 52, 46], color="#D97706", linewidth=2.0)
    ax.plot([113, 113], [40, 36], color="#16A34A", linewidth=2.0)
    ax.plot([133, 133], [40, 36], color="#16A34A", linewidth=2.0)
    ax.text(145, 52, "Switched 12V Line", fontsize=7.5, color="#D97706", rotation=-90)

    # 6. PZEM-004T v3.0 AC METER (Bottom Left / Center)
    draw_box(48, 4, 44, 22, "#DCFCE7", "PEACEFAIR PZEM-004T v3.0", "True-RMS AC Sub-Metering Module (Modbus-RTU)", "#16A34A", "#166534")
    
    # PZEM Low-voltage digital pins (top of PZEM box)
    ax.text(52, 19, "● 5V VCC", fontsize=8, color=WIRE_PWR, va='center', fontweight='bold')
    ax.text(62, 19, "● GND", fontsize=8, color=WIRE_GND, va='center', fontweight='bold')
    ax.text(72, 19, "● TX Pin", fontsize=8, color=WIRE_UART_TX, va='center', fontweight='bold')
    ax.text(82, 19, "● RX Pin", fontsize=8, color=WIRE_UART_RX, va='center', fontweight='bold')

    # PZEM High-voltage AC terminals (right of PZEM box)
    ax.text(90, 14, "● AC Live (L)", fontsize=8, color=WIRE_AC_L, ha='right', va='center', fontweight='bold')
    ax.text(90, 10, "● AC Neutral (N)", fontsize=8, color=WIRE_AC_N, ha='right', va='center', fontweight='bold')
    ax.text(90, 6, "● CT Coil (100A)", fontsize=8, color="#059669", ha='right', va='center', fontweight='bold')

    # PZEM UART -> ESP32 Connections (routed cleanly on the right side)
    # PZEM TX -> ESP32 RX2 (GPIO 16)
    ax.plot([75, 75, 93, 93, 90], [21, 25, 25, 43, 43], color=WIRE_UART_TX, linewidth=2.0)
    ax.text(76, 27, "TX -> RX2 (16)", fontsize=7.5, color=WIRE_UART_TX, fontweight='bold')

    # PZEM RX <- ESP32 TX2 (GPIO 17)
    ax.plot([85, 85, 95, 95, 90], [21, 23, 23, 37, 37], color=WIRE_UART_RX, linewidth=2.0, linestyle='--')
    ax.text(86, 24, "RX <- TX2 (17)", fontsize=7.5, color=WIRE_UART_RX, fontweight='bold')

    # 7. AC MAINS EXTENSION BOARD & LOAD TEST (Bottom Right)
    draw_box(102, 4, 42, 20, "#F1F5F9", "AC MAINS & EXTENSION BOARD", "230V AC / 50Hz Grid Supply & Testing Load", "#0284C7", "#0369A1")
    ax.text(106, 17, "Live Phase (L)", fontsize=8, color=WIRE_AC_L, fontweight='bold')
    ax.text(106, 13, "Neutral (N)", fontsize=8, color=WIRE_AC_N, fontweight='bold')
    ax.text(106, 8, "AC Load Socket (Test Appliance)", fontsize=7.5, color="#334155")

    # Current Transformer Ring Graphic
    ct_ring = patches.Circle((134, 11), 4.2, facecolor="#DCFCE7", edgecolor="#059669", linewidth=2.5)
    ax.add_patch(ct_ring)
    ax.text(134, 11, "CT", color="#059669", fontsize=8, fontweight='bold', ha='center', va='center')

    # Connect AC lines from Extension Board to PZEM
    ax.plot([90, 104], [14, 17], color=WIRE_AC_L, linewidth=2.2)
    ax.plot([90, 104], [10, 13], color=WIRE_AC_N, linewidth=2.2)
    ax.plot([90, 130], [6, 11], color="#059669", linewidth=2.0, linestyle=':')

    plt.tight_layout()
    schematic_path = r"c:\Users\Acer\.gemini\antigravity-ide\SCRATCH\ENERGY\circuit_schematic.png"
    plt.savefig(schematic_path, bbox_inches='tight', dpi=300)
    plt.close()
    print(f"Schematic generated cleanly: {schematic_path}")

if __name__ == "__main__":
    create_circuit_schematic()
