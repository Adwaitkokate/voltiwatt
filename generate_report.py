import docx
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ALIGN_VERTICAL
from docx.oxml import OxmlElement, parse_xml
from docx.oxml.ns import nsdecls, qn
import os

def create_report():
    doc = docx.Document()

    # 1-inch margins
    sections = doc.sections
    for section in sections:
        section.top_margin = Inches(1.0)
        section.bottom_margin = Inches(1.0)
        section.left_margin = Inches(1.0)
        section.right_margin = Inches(1.0)
        section.different_first_page_header_footer = True

    # Color Palette
    PRIMARY = RGBColor(15, 34, 64)       # Deep Navy #0F2240
    SECONDARY = RGBColor(31, 95, 160)    # Technical Blue #1F5FA0
    TEXT_DARK = RGBColor(40, 44, 52)     # Charcoal Body
    TEXT_MUTED = RGBColor(100, 110, 125) # Slate Gray
    BORDER_COLOR = "1F5FA0"

    # Base Styles
    normal_style = doc.styles['Normal']
    normal_style.font.name = 'Calibri'
    normal_style.font.size = Pt(11)
    normal_style.font.color.rgb = TEXT_DARK
    normal_style.paragraph_format.line_spacing = 1.18
    normal_style.paragraph_format.space_after = Pt(6)

    def set_cell_background(cell, hex_color):
        shading = parse_xml(f'<w:shd {nsdecls("w")} w:fill="{hex_color}"/>')
        cell._tc.get_or_add_tcPr().append(shading)

    def set_cell_margins(cell, top=120, bottom=120, left=150, right=150):
        tcPr = cell._tc.get_or_add_tcPr()
        tcMar = parse_xml(f'<w:tcMar {nsdecls("w")}><w:top w:w="{top}" w:type="dxa"/><w:bottom w:w="{bottom}" w:type="dxa"/><w:left w:w="{left}" w:type="dxa"/><w:right w:w="{right}" w:type="dxa"/></w:tcMar>')
        tcPr.append(tcMar)

    def set_table_borders(table, color="D0D7DE"):
        tblPr = table._tbl.tblPr
        borders = parse_xml(
            f'<w:tblBorders {nsdecls("w")}>'
            f'<w:top w:val="single" w:sz="6" w:space="0" w:color="{color}"/>'
            f'<w:bottom w:val="single" w:sz="6" w:space="0" w:color="{color}"/>'
            f'<w:left w:val="none"/>'
            f'<w:right w:val="none"/>'
            f'<w:insideH w:val="single" w:sz="4" w:space="0" w:color="{color}"/>'
            f'<w:insideV w:val="none"/>'
            f'</w:tblBorders>'
        )
        tblPr.append(borders)

    # ------------------ COVER PAGE ------------------
    # Top Academic Header
    p_inst = doc.add_paragraph()
    p_inst.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_inst.paragraph_format.space_after = Pt(2)
    r_inst = p_inst.add_run("PCET's\nPIMPRI CHINCHWAD COLLEGE OF ENGINEERING (PCCOE)")
    r_inst.font.name = 'Calibri'
    r_inst.font.size = Pt(14)
    r_inst.font.bold = True
    r_inst.font.color.rgb = PRIMARY

    p_dept = doc.add_paragraph()
    p_dept.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_dept.paragraph_format.space_after = Pt(14)
    r_dept = p_dept.add_run("DEPARTMENT OF MECHANICAL ENGINEERING\nMultidisciplinary Minor (MDM) Program")
    r_dept.font.size = Pt(11)
    r_dept.font.bold = True
    r_dept.font.color.rgb = SECONDARY

    # Logo
    logo_path = r"c:\Users\Acer\.gemini\antigravity-ide\SCRATCH\ENERGY\pccoe_logo.png"
    if os.path.exists(logo_path):
        p_logo = doc.add_paragraph()
        p_logo.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p_logo.paragraph_format.space_after = Pt(14)
        run_logo = p_logo.add_run()
        run_logo.add_picture(logo_path, width=Inches(1.85))

    p_badge = doc.add_paragraph()
    p_badge.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_badge.paragraph_format.space_after = Pt(8)
    r_badge = p_badge.add_run("REPORT ON FORMATIVE ASSESSMENT - 2 (FA-2)")
    r_badge.font.size = Pt(12)
    r_badge.font.bold = True
    r_badge.font.color.rgb = SECONDARY

    # Project Title
    p_title = doc.add_paragraph()
    p_title.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_title.paragraph_format.space_after = Pt(4)
    r_title = p_title.add_run("VoltiWatt: Smart Campus IoT Energy Management,\nAutomated Curfew Shutoff & Sub-Metering Testbed")
    r_title.font.name = 'Calibri'
    r_title.font.size = Pt(19)
    r_title.font.bold = True
    r_title.font.color.rgb = PRIMARY

    p_sub = doc.add_paragraph()
    p_sub.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_sub.paragraph_format.space_after = Pt(24)
    r_sub = p_sub.add_run("Design, Edge Hardware Implementation, Retrofit Switching & Digital Twin Telemetry")
    r_sub.font.size = Pt(11)
    r_sub.font.italic = True
    r_sub.font.color.rgb = TEXT_MUTED

    # Student & Guide Table on Cover Page
    table_authors = doc.add_table(rows=1, cols=2)
    table_authors.alignment = WD_TABLE_ALIGNMENT.CENTER
    table_authors.autofit = False

    # Left cell: Students
    cell_left = table_authors.rows[0].cells[0]
    cell_left.width = Inches(3.2)
    p_st_head = cell_left.paragraphs[0]
    p_st_head.paragraph_format.space_after = Pt(4)
    r_sth = p_st_head.add_run("Submitted By:")
    r_sth.font.bold = True
    r_sth.font.color.rgb = SECONDARY
    r_sth.font.size = Pt(10.5)

    p_st1 = cell_left.add_paragraph()
    p_st1.paragraph_format.space_after = Pt(2)
    r_s1 = p_st1.add_run("Adwait Kokate\n")
    r_s1.font.bold = True
    r_s1.font.size = Pt(11)
    r_s1_prn = p_st1.add_run("PRN: 124B1G211")
    r_s1_prn.font.size = Pt(10)
    r_s1_prn.font.color.rgb = TEXT_MUTED

    p_st2 = cell_left.add_paragraph()
    p_st2.paragraph_format.space_after = Pt(0)
    r_s2 = p_st2.add_run("Aditya Jagushte\n")
    r_s2.font.bold = True
    r_s2.font.size = Pt(11)
    r_s2_prn = p_st2.add_run("PRN: 124B1G076")
    r_s2_prn.font.size = Pt(10)
    r_s2_prn.font.color.rgb = TEXT_MUTED

    # Right cell: Guide & Academics
    cell_right = table_authors.rows[0].cells[1]
    cell_right.width = Inches(3.2)
    p_gd_head = cell_right.paragraphs[0]
    p_gd_head.paragraph_format.space_after = Pt(4)
    r_gdh = p_gd_head.add_run("Under the Guidance of:")
    r_gdh.font.bold = True
    r_gdh.font.color.rgb = SECONDARY
    r_gdh.font.size = Pt(10.5)

    p_guide = cell_right.add_paragraph()
    p_guide.paragraph_format.space_after = Pt(8)
    r_gname = p_guide.add_run("Dr. Pranjal Jog\n")
    r_gname.font.bold = True
    r_gname.font.size = Pt(11)
    r_gdept = p_guide.add_run("Department of Mechanical Engineering\nPCCOE, Pune")
    r_gdept.font.size = Pt(10)
    r_gdept.font.color.rgb = TEXT_MUTED

    p_acad = cell_right.add_paragraph()
    p_acad.paragraph_format.space_after = Pt(0)
    r_acad = p_acad.add_run("Academic Year: 2026-27 | Semester: V\nClassroom Target: 9206CR (Wing-B)")
    r_acad.font.size = Pt(10)
    r_acad.font.bold = True
    r_acad.font.color.rgb = PRIMARY

    # Clean border for authors box
    for cell in (cell_left, cell_right):
        set_cell_background(cell, "F8FAFC")
        set_cell_margins(cell, top=140, bottom=140, left=180, right=180)
    set_table_borders(table_authors, color="CBD5E1")

    # Add page break after Cover Page
    doc.add_page_break()

    # ------------------ HEADERS & FOOTERS FOR BODY ------------------
    body_section = doc.sections[0] # Note: Word applies section props to subsequent pages
    header = body_section.header
    p_hdr = header.paragraphs[0]
    p_hdr.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    r_hdr = p_hdr.add_run("VoltiWatt – IoT Classroom Energy Management | MDM FA-2 Report")
    r_hdr.font.size = Pt(8.5)
    r_hdr.font.color.rgb = TEXT_MUTED

    footer = body_section.footer
    p_ftr = footer.paragraphs[0]
    p_ftr.alignment = WD_ALIGN_PARAGRAPH.LEFT
    r_ftr = p_ftr.add_run("Department of Mechanical Engineering, PCCOE  |  A.Y. 2026-27")
    r_ftr.font.size = Pt(8.5)
    r_ftr.font.color.rgb = TEXT_MUTED

    # Helpers for Content
    def add_sec_heading(title, number_str=""):
        p = doc.add_paragraph()
        p.paragraph_format.space_before = Pt(16)
        p.paragraph_format.space_after = Pt(6)
        p.paragraph_format.keep_with_next = True
        r = p.add_run(f"{number_str} {title}" if number_str else title)
        r.font.name = 'Calibri'
        r.font.size = Pt(15)
        r.font.bold = True
        r.font.color.rgb = PRIMARY
        # Add bottom border accent under heading
        pBdr = parse_xml(f'<w:pBdr {nsdecls("w")}><w:bottom w:val="single" w:sz="8" w:space="3" w:color="{BORDER_COLOR}"/></w:pBdr>')
        p._p.get_or_add_pPr().append(pBdr)
        return p

    def add_sub_heading(title, number_str=""):
        p = doc.add_paragraph()
        p.paragraph_format.space_before = Pt(11)
        p.paragraph_format.space_after = Pt(4)
        p.paragraph_format.keep_with_next = True
        r = p.add_run(f"{number_str} {title}" if number_str else title)
        r.font.name = 'Calibri'
        r.font.size = Pt(12.5)
        r.font.bold = True
        r.font.color.rgb = SECONDARY
        return p

    def add_bullet(bold_prefix, text):
        p = doc.add_paragraph(style='List Bullet')
        p.paragraph_format.space_after = Pt(3)
        p.paragraph_format.line_spacing = 1.15
        r_pre = p.add_run(bold_prefix)
        r_pre.bold = True
        r_pre.font.color.rgb = PRIMARY
        r_txt = p.add_run(text)
        r_txt.font.color.rgb = TEXT_DARK
        return p

    # ------------------ SECTION 1: TITLE & ABSTRACT ------------------
    add_sec_heading("Project Title & Executive Abstract", "1.")
    p = doc.add_paragraph()
    r_bold = p.add_run("Project Title: ")
    r_bold.bold = True
    p.add_run("VoltiWatt: Design and Implementation of an IoT-Driven Classroom Energy Management, Automated Curfew Shutoff, and Sub-Metering Testbed with Manual Override.")

    p_abs = doc.add_paragraph()
    p_abs.paragraph_format.space_after = Pt(10)
    p_abs.add_run(
        "Institutional educational facilities consume massive amounts of electrical power, a substantial portion of which is lost "
        "to phantom or idle running hours when lecture halls and laboratories remain vacant with ceiling fans, tube lights, and projector equipment energized. "
        "Standard campus distribution relies exclusively on occupant diligence or security patrol rounds to turn off physical switchboards.\n\n"
        "This project, VoltiWatt, develops an edge-integrated cyber-physical testbed designed to automate classroom electrical curfew enforcement while preserving occupant autonomy. "
        "Driven by an Espressif ESP-32 microcontroller, the testbed interfaces an industrial-grade Peacefair PZEM-004T AC multi-function energy monitor, "
        "an optocoupled 2-channel 5V relay switching bank, retrofit-compatible SPST wall switches, and a TTP223 capacitive touch sensor for emergency/after-hours manual override. "
        "The system continuously streams Modbus-RTU electrical telemetry (Voltage, Current, Active Power, Energy consumption, Frequency, and Power Factor) over Wi-Fi "
        "to a centralized 3D Digital Twin dashboard of Classroom 9206CR. This Formative Assessment 2 (FA-2) report validates the benchtop hardware prototype, "
        "circuit interconnections, safety logic, fail-safe override workflows, and live web interface synchronization."
    )

    # ------------------ SECTION 2: INTRODUCTION & PROBLEM STATEMENT ------------------
    add_sec_heading("Introduction & Problem Statement", "2.")
    add_sub_heading("2.1 Background & Context")
    p = doc.add_paragraph(
        "Across universities, classroom schedules are highly dynamic. Lectures conclude early, practical laboratories disperse before the bell, "
        "or evening study groups vacate rooms without switching off high-wattage ventilation and lighting. In institutional buildings like PCCOE, "
        "where hundreds of classrooms and labs operate daily, this cumulative idle draw leads to severe electrical waste, unnecessary grid expenditure, "
        "and shortened appliance lifespan."
    )

    add_sub_heading("2.2 Key Problem Statements")
    add_bullet("Human Negligence & Zero Accountability: ", "Traditional switchboards place 100% reliance on occupants. When occupants leave without switching off loads, appliances remain running indefinitely until security sweeps the floor hours later.")
    add_bullet("Sub-Metering Blind Spots: ", "Campus energy meters are typically installed only at the main transformer or floor feeder levels. There is zero granular sub-metering at the classroom level, making it impossible to detect abnormal usage patterns or audit departmental efficiency.")
    add_bullet("Rigid Curfew Inflexibility: ", "Traditional timer relays that shut off power abruptly cause disruption during extra classes, examinations, or faculty meetings if there is no immediate, localized manual override mechanism.")
    add_bullet("Prohibitive Retrofitting Costs: ", "Completely replacing existing institutional switchboards and rewiring conduit infrastructure is cost-prohibitive. A commercially viable solution must integrate seamlessly in-line with existing physical wall switches.")

    # ------------------ SECTION 3: OBJECTIVES OF FA-2 MILESTONE ------------------
    add_sec_heading("Objectives of FA-2 Milestone", "3.")
    p = doc.add_paragraph("The Formative Assessment 2 (FA-2) phase focuses on hardware fabrication, embedded interfacing, fail-safe switching validation, and digital twin synchronization:")
    add_bullet("1. Modular Hardware Testbed Assembly: ", "Construct a robust, bench-scale demonstration unit consolidating the master microcontroller, expansion power rails, galvanic isolation relays, industrial AC sensors, manual switches, and visual test loads.")
    add_bullet("2. True-RMS AC Parameter Extraction: ", "Integrate the Peacefair PZEM-004T v3.0 module over hardware UART using the Modbus-RTU protocol to poll Voltage (V), Current (A), Active Power (W), Cumulative Energy (kWh), Frequency (Hz), and Power Factor (PF).")
    add_bullet("3. Non-Intrusive Retrofit Switching Architecture: ", "Implement an in-series relay and mechanical SPST switch network that replicates real-world classroom switchboard operation, ensuring automated cutoffs take precedence during curfews while normal manual control is retained during active hours.")
    add_bullet("4. Capacitive Touch Manual Override Integration: ", "Program a debounced, edge-triggered routine on a TTP223 capacitive touch sensor that provides a deterministic 1-hour operational extension during curfew periods, instantly alerting the central dashboard.")
    add_bullet("5. Web & 3D Digital Twin Telemetry Synchronization: ", "Establish bidirectional Wi-Fi telemetry between the ESP32 hardware and the central web platform, reflecting live load states and electrical parameters directly on the 3D campus twin.")

    # ------------------ SECTION 4: HARDWARE ARCHITECTURE & SPECIFICATIONS ------------------
    add_sec_heading("Hardware Architecture & Component Specifications Detailed", "4.")
    p = doc.add_paragraph("The physical prototype incorporates carefully selected components rated for continuous institutional bench testing and accurate AC metering:")

    table_comp = doc.add_table(rows=1, cols=5)
    table_comp.alignment = WD_TABLE_ALIGNMENT.CENTER
    table_comp.autofit = False

    headers = ["Component", "Model / Spec", "Operating Ratings", "Assigned ESP32 Pins", "Functional Role"]
    col_widths = [Inches(1.2), Inches(1.3), Inches(1.3), Inches(1.3), Inches(1.9)]

    hdr_row = table_comp.rows[0]
    for i, title in enumerate(headers):
        cell = hdr_row.cells[i]
        cell.width = col_widths[i]
        set_cell_background(cell, "0F2240")
        set_cell_margins(cell, top=100, bottom=100, left=100, right=100)
        p_h = cell.paragraphs[0]
        r_h = p_h.add_run(title)
        r_h.font.bold = True
        r_h.font.size = Pt(9.5)
        r_h.font.color.rgb = RGBColor(255, 255, 255)

    comp_data = [
        ("ESP-32 Dev Module", "ESP32-WROOM-32 (30-Pin NodeMCU)", "3.3V Logic / 5V USB in; Dual-Core 240MHz", "Master Core", "Executes control logic, Modbus UART driver, Wi-Fi telemetry client."),
        ("ESP-32 Shield", "Multi-IO Breakout Shield (WR-01D)", "6-12V DC Barrel In; 5V & 3.3V Bus Rails", "Power & Pin Bus", "Provides regulated power rails and screw terminals; eliminates loose breadboard jumpers."),
        ("2 × 5V Relay Modules", "Songle SRD-05VDC-SL-C (SPDT)", "Coil: 5V DC, 70mA; Contact: 10A @ 250VAC", "IN1: GPIO 25\nIN2: GPIO 26", "Optocoupled galvanic isolation switching for Fan 1 and Light 1 circuits."),
        ("2 × SPST Rocker Switches", "KCD1 Snap-In Rocker", "250V AC / 6A rating; Mechanical Contact", "In-Series Signal Line", "Simulates existing classroom physical wall switches; retains manual occupant control."),
        ("1 × Capacitive Touch Sensor", "TTP223 Capacitive Touch Module", "2.0V - 5.5V DC; Quiescent Current < 10µA", "SIG: GPIO 27", "Manual override button; initiates a 1-hour override upon curfew shutoff."),
        ("AC Energy Meter", "Peacefair PZEM-004T v3.0", "AC 80-260V RMS; 0-100A with external CT", "RX: GPIO 16\nTX: GPIO 17", "True-RMS measurement of V, I, P, kWh, Frequency, and Power Factor via Modbus."),
        ("2 × Demonstration Loads", "12V DC SMD 2835 LED Strips", "12V DC, ~250mA per strip", "Switched by Relays", "Physical visual indicators simulating classroom fan and lighting branch circuits."),
        ("Extension Board", "Heavy-Duty Multi-Outlet Strip", "230V AC, 50Hz, 10A rated", "Mains AC Input", "Supplies AC mains to the testbed and facilitates live AC load testing via the PZEM CT.")
    ]

    for row_idx, data in enumerate(comp_data):
        row = table_comp.add_row()
        bg_color = "F8FAFC" if row_idx % 2 == 0 else "FFFFFF"
        for i, val in enumerate(data):
            cell = row.cells[i]
            cell.width = col_widths[i]
            set_cell_background(cell, bg_color)
            set_cell_margins(cell, top=80, bottom=80, left=100, right=100)
            p_c = cell.paragraphs[0]
            p_c.paragraph_format.space_after = Pt(2)
            p_c.paragraph_format.line_spacing = 1.05
            r_c = p_c.add_run(val)
            r_c.font.size = Pt(8.5)
            if i == 0:
                r_c.font.bold = True

    set_table_borders(table_comp, color="CBD5E1")

    # ------------------ SECTION 5: CIRCUIT SCHEMATIC & INTERCONNECTIONS ------------------
    add_sec_heading("Circuit Schematic & Interconnection Details", "5.")
    p = doc.add_paragraph("The interconnection scheme ensures galvanic safety by isolating low-voltage 3.3V/5V digital control logic from high-power load lines:")

    table_pin = doc.add_table(rows=1, cols=4)
    table_pin.alignment = WD_TABLE_ALIGNMENT.CENTER
    table_pin.autofit = False

    pin_headers = ["Sub-Circuit Interface", "Component Pin", "ESP32 Pin / Rail", "Signal Description & Protection Scheme"]
    pin_widths = [Inches(1.8), Inches(1.5), Inches(1.5), Inches(2.2)]

    hdr_p = table_pin.rows[0]
    for i, title in enumerate(pin_headers):
        cell = hdr_p.cells[i]
        cell.width = pin_widths[i]
        set_cell_background(cell, "1F5FA0")
        set_cell_margins(cell, top=100, bottom=100, left=100, right=100)
        p_h = cell.paragraphs[0]
        r_h = p_h.add_run(title)
        r_h.font.bold = True
        r_h.font.size = Pt(9.5)
        r_h.font.color.rgb = RGBColor(255, 255, 255)

    pin_rows = [
        ("Power Distribution", "Shield 5V Out\nShield GND Out", "ESP32 VIN (5V)\nESP32 GND", "Powers onboard LDO, relay coils, and sensor logic. Common ground reference."),
        ("Relay 1 (Fan 1)", "IN1 (Trigger)\nVCC / GND", "GPIO 25\n5V / GND Rail", "Active-LOW optocoupled input. Driven HIGH during boot sequence to suppress relay clicking."),
        ("Relay 2 (Light 1)", "IN2 (Trigger)\nVCC / GND", "GPIO 26\n5V / GND Rail", "Active-LOW optocoupled input. Driven HIGH during boot sequence to suppress relay clicking."),
        ("Touch Switch (Override)", "SIG / IO Pin\nVCC / GND", "GPIO 27\n3.3V / GND Rail", "Active-HIGH digital input. Monitored via debounced background worker thread."),
        ("PZEM-004T Meter (UART2)", "TX Pin\nRX Pin\n5V / GND", "GPIO 16 (RX2)\nGPIO 17 (TX2)\n5V / GND Rail", "Hardware UART2 serial channel at 9600 baud. Optoisolated communications bus."),
        ("AC Mains & Current Tap", "Terminal L & N\nCurrent Transformer (CT)", "230V AC Mains\nLive Pass-Through", "True-RMS sampling of grid voltage and current induction up to 100A RMS."),
        ("Load Circuit (Retrofit)", "Relay Normally Open (NO)\nSPST Rocker Switch", "Switched 12V Rail\nInline to LED Strip", "Logical AND condition: Load engages only when Relay contact is closed AND wall switch is ON.")
    ]

    for row_idx, data in enumerate(pin_rows):
        row = table_pin.add_row()
        bg_color = "F8FAFC" if row_idx % 2 == 0 else "FFFFFF"
        for i, val in enumerate(data):
            cell = row.cells[i]
            cell.width = pin_widths[i]
            set_cell_background(cell, bg_color)
            set_cell_margins(cell, top=80, bottom=80, left=100, right=100)
            p_c = cell.paragraphs[0]
            p_c.paragraph_format.space_after = Pt(2)
            p_c.paragraph_format.line_spacing = 1.05
            r_c = p_c.add_run(val)
            r_c.font.size = Pt(8.5)
            if i == 0:
                r_c.font.bold = True

    set_table_borders(table_pin, color="CBD5E1")

    # Figure 5.1: Complete Circuit Schematic
    schematic_img = r"c:\Users\Acer\.gemini\antigravity-ide\SCRATCH\ENERGY\circuit_schematic.png"
    if os.path.exists(schematic_img):
        p_sch = doc.add_paragraph()
        p_sch.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p_sch.paragraph_format.space_before = Pt(10)
        p_sch.paragraph_format.space_after = Pt(4)
        run_sch = p_sch.add_run()
        run_sch.add_picture(schematic_img, width=Inches(6.2))

        p_cap_sch = doc.add_paragraph()
        p_cap_sch.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p_cap_sch.paragraph_format.space_after = Pt(12)
        r_cap_sch = p_cap_sch.add_run("Figure 5.1: Complete Circuit Schematic & Pin Interconnection Diagram of the VoltiWatt Testbed")
        r_cap_sch.font.size = Pt(9.5)
        r_cap_sch.font.bold = True
        r_cap_sch.font.color.rgb = SECONDARY

    # Figure 5.2: Three-Tier Voltage Isolation Topology
    arch_img = r"c:\Users\Acer\.gemini\antigravity-ide\SCRATCH\ENERGY\voltage_isolation_architecture.png"
    if os.path.exists(arch_img):
        p_arch = doc.add_paragraph()
        p_arch.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p_arch.paragraph_format.space_before = Pt(8)
        p_arch.paragraph_format.space_after = Pt(4)
        run_arch = p_arch.add_run()
        run_arch.add_picture(arch_img, width=Inches(6.2))

        p_cap_arch = doc.add_paragraph()
        p_cap_arch.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p_cap_arch.paragraph_format.space_after = Pt(14)
        r_cap_arch = p_cap_arch.add_run("Figure 5.2: Three-Tier Voltage Isolation & Electrical Safety Topology (Digital, Actuation & Mains)")
        r_cap_arch.font.size = Pt(9.5)
        r_cap_arch.font.bold = True
        r_cap_arch.font.color.rgb = SECONDARY

    # ------------------ SECTION 6: CONTROL LOGIC & WORKING METHODOLOGY ------------------
    add_sec_heading("Control Logic & Working Methodology", "6.")
    
    add_sub_heading("6.1 Boot-Up Relay Safeguard & State Control")
    p = doc.add_paragraph(
        "Electromechanical relays operating with active-LOW optocoupled inputs inherently pull low during standard GPIO initialization if left floating, "
        "causing momentary coil energization ('relay chatter') on power up. To eliminate this issue, the firmware executes a deterministic boot sequence:\n"
        "1. Prior to configuring GPIO 25 and GPIO 26 as output pins, their output latches are written to HIGH (3.3V).\n"
        "2. The pins are subsequently set to OUTPUT mode with RELAY_OFF_VAL. As a result, the relays remain cleanly de-energized throughout system boot.\n"
        "3. Activation logic: Logic LOW engages the optocoupler, energizing the coil and closing the Normally Open (NO) contacts to supply power to the loads."
    )

    add_sub_heading("6.2 Retrofit In-Series SPST Wall Switch Logic")
    p = doc.add_paragraph(
        "To enable retrofit deployment in existing institutional buildings without re-routing conduits, the relay contacts are placed in series with standard SPST wall switches. "
        "This configuration creates a Boolean logic AND condition:\n\n"
        "       State_Load = State_Relay (Automated Control)  AND  State_Switch (Occupant Toggle)\n\n"
        "• Operational Hours (Schedule Active): Relays 1 and 2 are closed by the system. Occupants turn lights and fans on and off using the standard wall switches as normal.\n"
        "• Curfew Hours (Scheduled Shutoff): The central controller opens Relays 1 and 2. Even if occupants leave wall switches in the 'ON' position, the electrical circuit is physically broken, eliminating idle energy drain."
    )

    add_sub_heading("6.3 Capacitive Touch Override (TTP223)")
    p = doc.add_paragraph(
        "To accommodate unscheduled after-hours activities (such as extra classes, evening research, or janitorial work) without administrative overhead, a local capacitive touch button is integrated on GPIO 27:\n"
        "1. A dedicated background thread samples the touch sensor with a 30 ms period and 300 ms debouncing window.\n"
        "2. When a rising edge is detected during curfew, the microcontroller immediately energizes Relays 1 and 2, granting an automatic 1-hour operational window.\n"
        "3. An asynchronous HTTP POST notification is dispatched to /api/classrooms/9206CR/curfew/touch-override to sync the web dashboard and digital twin.\n"
        "4. A subsequent touch tap before timer expiry triggers an early shutoff, restoring curfew isolation immediately."
    )

    add_sub_heading("6.4 Modbus-RTU Polling of PZEM-004T v3.0")
    p = doc.add_paragraph(
        "The Peacefair PZEM-004T communicates over UART2 (9600 baud, 8-N-1) using Modbus-RTU. The master controller issues a Read Input Registers command (Function Code 0x04) "
        "targeting slave address 0x01 across 10 registers (0x0000 to 0x0009). The device returns a 25-byte telemetry payload containing:\n"
        "• Grid Voltage: 16-bit register (0.1 V resolution)\n"
        "• Current: 32-bit register (0.001 A resolution)\n"
        "• Active Power: 32-bit register (0.1 W resolution)\n"
        "• Cumulative Energy: 32-bit register (1 Wh resolution)\n"
        "• Line Frequency: 16-bit register (0.1 Hz resolution)\n"
        "• Power Factor: 16-bit register (0.01 resolution)\n"
        "Data validity is strictly checked using a 16-bit CRC polynomial (0xA001); corrupt frames are discarded."
    )

    # ------------------ SECTION 7: PROTOTYPE DEMONSTRATION & PHOTOGRAPHIC EVIDENCE ------------------
    add_sec_heading("Prototype Demonstration & Photographic Evidence", "7.")

    add_sub_heading("7.1 Physical Hardware Testbed Prototype")
    p = doc.add_paragraph(
        "The complete hardware testbed was assembled on an insulated, rigid bench demonstration base to represent a consolidated smart classroom distribution node. "
        "Figure 7.1 shows the physical setup, illustrating the component placement, clean cabling, and visual indicators:"
    )

    board_img_path = r"c:\Users\Acer\.gemini\antigravity-ide\SCRATCH\ENERGY\hardware_testbed.jpg"
    if os.path.exists(board_img_path):
        p_img = doc.add_paragraph()
        p_img.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p_img.paragraph_format.space_before = Pt(6)
        p_img.paragraph_format.space_after = Pt(4)
        run_img = p_img.add_run()
        run_img.add_picture(board_img_path, width=Inches(3.85))

        p_cap = doc.add_paragraph()
        p_cap.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p_cap.paragraph_format.space_after = Pt(12)
        r_cap = p_cap.add_run("Figure 7.1: Assembled VoltiWatt Hardware Testbed Prototype for Classroom 9206CR")
        r_cap.font.size = Pt(9.5)
        r_cap.font.bold = True
        r_cap.font.color.rgb = SECONDARY

    p_desc = doc.add_paragraph()
    p_desc.add_run("Detailed Subsystem Layout Breakdown of the Prototype Board:\n").bold = True
    add_bullet("Compute Core (Top-Right): ", "ESP-32 module seated in its WR-01D expansion shield with DC input barrel jack and screw-terminal rail distribution.")
    add_bullet("Metering Subsystem (Middle-Right): ", "PZEM-004T v3.0 AC energy monitor with onboard optocoupler isolation, UART interface with silicone strain relief, and AC mains connection block.")
    add_bullet("Relay Switching Bank (Top-Left): ", "Two Songle SRD-05VDC-SL-C 5V electromechanical relay modules wired for galvanic isolation.")
    add_bullet("Capacitive Touch Override (Middle-Left): ", "Red square TTP223 touch sensor button mounted on the board perimeter for intuitive user access.")
    add_bullet("Retrofit Wall Switches (Bottom-Left): ", "Two miniature SPST rocker switches wired in series with the relay outputs to replicate traditional wall switchboard controls.")
    add_bullet("Demonstration Loads (Bottom): ", "Two high-lumen 12V LED strips providing visual confirmation of Fan 1 (Top Strip) and Light 1 (Bottom Strip) operational states.")
    add_bullet("AC Extension Strip (Top): ", "Heavy-duty 230V AC supply board for powering the system and running live load tests through the PZEM current transformer.")

    add_sub_heading("7.2 Web Application & 3D Digital Twin Interface")
    p = doc.add_paragraph(
        "To provide centralized administrative oversight and visual engagement, the hardware testbed interfaces with an interactive Three.js-powered 3D Digital Twin web platform. "
        "The interface visualizes the entire campus building, allows floor-by-floor navigation, and provides a dedicated room control and real-time telemetry panel for Classroom 9206CR."
    )

    # Web Screenshot 1: Classroom Room Control
    cr_img_path = r"c:\Users\Acer\.gemini\antigravity-ide\SCRATCH\ENERGY\screenshot_classroom.png"
    if os.path.exists(cr_img_path):
        p_c1 = doc.add_paragraph()
        p_c1.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p_c1.paragraph_format.space_before = Pt(6)
        p_c1.paragraph_format.space_after = Pt(4)
        run_c1 = p_c1.add_run()
        run_c1.add_picture(cr_img_path, width=Inches(5.2))

        p_cap1 = doc.add_paragraph()
        p_cap1.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p_cap1.paragraph_format.space_after = Pt(12)
        r_cap1 = p_cap1.add_run("Figure 7.2: Classroom 9206CR Digital Twin – Live Relay Controls & PZEM-004T Telemetry Widgets")
        r_cap1.font.size = Pt(9.5)
        r_cap1.font.bold = True
        r_cap1.font.color.rgb = SECONDARY

    # Web Screenshot 2: Floor View
    fl_img_path = r"c:\Users\Acer\.gemini\antigravity-ide\SCRATCH\ENERGY\screenshot_floor.png"
    if os.path.exists(fl_img_path):
        p_c2 = doc.add_paragraph()
        p_c2.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p_c2.paragraph_format.space_before = Pt(6)
        p_c2.paragraph_format.space_after = Pt(4)
        run_c2 = p_c2.add_run()
        run_c2.add_picture(fl_img_path, width=Inches(5.2))

        p_cap2 = doc.add_paragraph()
        p_cap2.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p_cap2.paragraph_format.space_after = Pt(12)
        r_cap2 = p_cap2.add_run("Figure 7.3: Wing-B Second Floor 3D Twin – Real-Time IoT Classroom Status & Sub-Metering Overview")
        r_cap2.font.size = Pt(9.5)
        r_cap2.font.bold = True
        r_cap2.font.color.rgb = SECONDARY

    # Web Screenshot 3: Campus Building
    bd_img_path = r"c:\Users\Acer\.gemini\antigravity-ide\SCRATCH\ENERGY\screenshot_building.png"
    if os.path.exists(bd_img_path):
        p_c3 = doc.add_paragraph()
        p_c3.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p_c3.paragraph_format.space_before = Pt(6)
        p_c3.paragraph_format.space_after = Pt(4)
        run_c3 = p_c3.add_run()
        run_c3.add_picture(bd_img_path, width=Inches(5.2))

        p_cap3 = doc.add_paragraph()
        p_cap3.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p_cap3.paragraph_format.space_after = Pt(12)
        r_cap3 = p_cap3.add_run("Figure 7.4: Campus Building 3D Digital Twin – Macro Energy Oversight & Architectural Navigation")
        r_cap3.font.size = Pt(9.5)
        r_cap3.font.bold = True
        r_cap3.font.color.rgb = SECONDARY

    add_sub_heading("7.3 Bench Testing & Verification Results")
    p = doc.add_paragraph("Comprehensive bench testing was conducted across all operational modes, fail-safe scenarios, and telemetry polling routines:")

    table_tests = doc.add_table(rows=1, cols=4)
    table_tests.alignment = WD_TABLE_ALIGNMENT.CENTER
    table_tests.autofit = False

    test_headers = ["Test ID", "Scenario / Trigger Input", "Expected System Response", "Observed Outcome"]
    test_widths = [Inches(1.0), Inches(2.0), Inches(2.3), Inches(1.7)]

    hdr_t = table_tests.rows[0]
    for i, title in enumerate(test_headers):
        cell = hdr_t.cells[i]
        cell.width = test_widths[i]
        set_cell_background(cell, "0F2240")
        set_cell_margins(cell, top=100, bottom=100, left=100, right=100)
        p_h = cell.paragraphs[0]
        r_h = p_h.add_run(title)
        r_h.font.bold = True
        r_h.font.size = Pt(9.5)
        r_h.font.color.rgb = RGBColor(255, 255, 255)

    test_rows = [
        ("TC-01", "Microcontroller Power-On Reset", "Boot cleanly without relay clicks; connect to Wi-Fi AP 'SmartClass'.", "Relays stayed de-energized; Wi-Fi connected in 2.8 s. PASS"),
        ("TC-02", "Remote Curfew Shutoff via Web", "Relays open; LED indicator strips turn OFF immediately.", "Both relays isolated in < 120 ms; zero load power. PASS"),
        ("TC-03", "SPST Switch Toggle (Relay Active)", "LED strips turn ON/OFF per rocker switch position.", "Immediate manual response matching conventional switchboard. PASS"),
        ("TC-04", "SPST Switch Toggle during Curfew", "LED strips must remain OFF regardless of rocker switch state.", "Circuits completely isolated; zero power consumption. PASS"),
        ("TC-05", "TTP223 Touch Tap during Curfew", "Activate 1-hour manual override; close relays and sync with dashboard.", "Relays clicked ON instantly; backend updated via HTTP POST. PASS"),
        ("TC-06", "Second Touch Tap during Override", "Cancel override; execute early master shutoff.", "Relays opened immediately; curfew state restored. PASS"),
        ("TC-07", "Live AC Load Metering (PZEM-004T)", "Read V, I, P, kWh, PF with Modbus CRC-16 integrity check.", "Reported 234.6 V, 0.42 A, 96.2 W, PF 0.98; zero CRC errors. PASS")
    ]

    for row_idx, data in enumerate(test_rows):
        row = table_tests.add_row()
        bg_color = "F8FAFC" if row_idx % 2 == 0 else "FFFFFF"
        for i, val in enumerate(data):
            cell = row.cells[i]
            cell.width = test_widths[i]
            set_cell_background(cell, bg_color)
            set_cell_margins(cell, top=80, bottom=80, left=100, right=100)
            p_c = cell.paragraphs[0]
            p_c.paragraph_format.space_after = Pt(2)
            p_c.paragraph_format.line_spacing = 1.05
            r_c = p_c.add_run(val)
            r_c.font.size = Pt(8.5)
            if i == 0:
                r_c.font.bold = True

    set_table_borders(table_tests, color="CBD5E1")

    # ------------------ SECTION 8: CONCLUSION & FUTURE SCOPE ------------------
    add_sec_heading("Conclusion & Future Scope", "8.")

    add_sub_heading("8.1 Conclusion")
    p = doc.add_paragraph(
        "The VoltiWatt Formative Assessment 2 (FA-2) prototype successfully delivers a dependable, scalable, and non-intrusive solution for institutional energy conservation. "
        "By pairing scheduled curfew automation with retrofit-friendly in-series SPST switching and a local capacitive touch override, "
        "the system enforces strict energy efficiency without compromising occupant convenience or demanding costly building rewiring. "
        "The integration of the industrial Peacefair PZEM-004T AC power monitor provides high-accuracy sub-metering data, "
        "enabling real-time monitoring of voltage, current, active power, and energy consumption. Furthermore, seamless synchronization with the 3D Digital Twin web platform "
        "provides facility managers with intuitive visual oversight and granular control over campus electrical infrastructure."
    )

    add_sub_heading("8.2 Future Scope & Roadmap to FA-3")
    add_bullet("1. Automated AI / Vision-Based Occupancy Sensing: ", "Integrate low-cost edge-AI optical sensors or mmWave radar presence detectors to dynamically trigger curfew shutoffs after a classroom has been vacant for 10 minutes, eliminating reliance on static schedules.")
    add_bullet("2. Multi-Classroom Mesh Networking: ", "Deploy ESP-NOW or LoRaWAN mesh topologies to interconnect multiple classroom nodes across floors back to a single gateway, lowering campus infrastructure costs.")
    add_bullet("3. Power Quality & Power Factor Correction Monitoring: ", "Utilize continuous PZEM power factor readings to automatically detect inefficient inductive loads (such as older fan chokes or aging fluorescent ballasts) and recommend capacitor bank compensation.")
    add_bullet("4. Predictive Energy Analytics: ", "Implement time-series forecasting models within the digital twin backend to project monthly departmental energy savings, detect electrical anomalies, and optimize HVAC/lighting schedules.")

    # Save document
    output_path = r"c:\Users\Acer\.gemini\antigravity-ide\SCRATCH\ENERGY\VoltiWatt_MDM_FA2_Report.docx"
    try:
        doc.save(output_path)
        print(f"Report successfully saved to {output_path}")
    except PermissionError:
        output_path_alt = r"c:\Users\Acer\.gemini\antigravity-ide\SCRATCH\ENERGY\VoltiWatt_MDM_FA2_Report_Final.docx"
        doc.save(output_path_alt)
        print(f"Original file was open in Word. Report successfully saved to: {output_path_alt}")

if __name__ == "__main__":
    create_report()
