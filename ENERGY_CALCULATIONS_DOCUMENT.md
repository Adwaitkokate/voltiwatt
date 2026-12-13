# VoltiWatt: Energy Consumption, Tariff Economics & Mathematical Modeling

**Project:** VoltiWatt – Smart Campus Digital Twin & IoT Energy Management System  
**Case Study:** Classroom 9206CR (Civil Engineering Wing-B, Floor 2)  
**Tariff Schedule:** Maharashtra State Electricity Distribution Co. Ltd. (MSEDCL) – Commercial LT-II (C) ($>50\text{ kW}$ Sanctioned Load)  
**Date:** October 2026  

---

## 1. Executive Summary

This document details the engineering specifications, mathematical load formulations, regulatory tariff derivations, and financial feasibility assessments for the **VoltiWatt** automated energy management system. Focusing on **Classroom 9206CR**, which is physically equipped with **9 ceiling fans** and **12 LED tubelights**, this report demonstrates how scheduled automation, break enforcement, and manual curfew overrides eliminate unmetered classroom energy waste.

Under active MSEDCL LT-II (C) commercial tariffs (**₹18.45 / kWh** inclusive of wheeling charges and 21% state electricity duty):
* **Classroom Peak Connected Load:** **915 W (0.915 kW)**
* **Daily Energy Waste Prevented:** **2.44 kWh / day**
* **Monthly Financial Savings:** **₹1,080.43 / month** per classroom
* **Annual Financial Savings (10-Month Academic Year):** **₹10,804.32 / year** per classroom
* **Campus Scale (20-Classroom Departmental Block):** **₹2,16,086.40 / year (> ₹2.16 Lakhs)**
* **Hardware Retrofit CapEx Payback Period:** **2.31 Months** (First-Year ROI: **332.2%**)
* **Environmental Impact:** **9.60 Tonnes of $\text{CO}_2$ emissions mitigated annually** across 20 rooms.

---

## 2. Classroom Load Inventory & Electrical Specifications

Classroom 9206CR is wired across two dedicated relay control channels interfaced to an ESP32 microcontroller node and monitored by a Peacefair PZEM-004T v3.0 AC sub-metering module:
* **Channel 1 (GPIO 25):** Classroom Fan Bus (controls all 9 ceiling fans).
* **Channel 2 (GPIO 26):** Classroom Lighting Bus (controls all 12 LED tubelights).

### 2.1 Appliance Ratings
* **Ceiling Fans ($N_f = 9$):** $75\text{ W}$ each (Standard $1200\text{ mm}$ sweep conventional induction motor).
* **LED Tubelights ($N_l = 12$):** $20\text{ W}$ each (Standard $4\text{ ft}$ T8 energy-efficient LED batten fixtures).

### 2.2 Connected Load Mathematical Formulation
The peak connected load of the classroom ($P_{\text{conn}}$) is the linear superposition of the load groups:

$$P_{\text{conn}} = \sum_{i=1}^{N_f} P_f + \sum_{j=1}^{N_l} P_l = (N_f \times P_f) + (N_l \times P_l)$$

Substituting the hardware parameters:
$$P_{\text{fans}} = 9 \times 75\text{ W} = 675\text{ W} = 0.675\text{ kW}$$
$$P_{\text{lights}} = 12 \times 20\text{ W} = 240\text{ W} = 0.240\text{ kW}$$
$$P_{\text{conn}} = 675\text{ W} + 240\text{ W} = \mathbf{915\text{ W}} = \mathbf{0.915\text{ kW}}$$

| Appliance Type | Quantity ($N$) | Unit Wattage ($P$) | Relay Channel | Microcontroller Pin | Total Sub-Load ($P_{\text{total}}$) |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Ceiling Fans** | 9 | $75\text{ W}$ | Relay CH1 | GPIO 25 | $675\text{ W}$ ($0.675\text{ kW}$) |
| **LED Tubelights** | 12 | $20\text{ W}$ | Relay CH2 | GPIO 26 | $240\text{ W}$ ($0.240\text{ kW}$) |
| **Total Connected Load** | **21 Units** | — | — | — | **915 W (0.915 kW)** |

---

## 3. Regulatory Tariff Modeling (MSEDCL LT-II C)

Technical colleges, engineering campuses, and institutional blocks with contracted loads $>50\text{ kW}$ are classified under the **MSEDCL LT-II (C) Commercial** tariff category governed by the Maharashtra Electricity Regulatory Commission (MERC) Tariff Order.

### 3.1 Tariff Components
* **Base Energy Charge ($E_b$):** ₹13.65 / kWh
* **Wheeling Charge ($W$):** ₹1.60 / kWh
* **State Electricity Duty ($D$):** 21.0% on total energy and wheeling charges
* **Fixed / Demand Charge ($F_d$):** ₹520.00 / kVA / month

### 3.2 Effective Unit Energy Tariff Derivation ($T_{\text{eff}}$)
The total effective variable cost per kilowatt-hour ($T_{\text{eff}}$) is derived as:

$$T_{\text{eff}} = (E_b + W) \times (1 + D)$$

$$T_{\text{eff}} = (₹13.65 + ₹1.60) \times (1 + 0.21) = ₹15.25 \times 1.21 = \mathbf{₹18.4525 \approx ₹18.45\text{ / kWh}}$$

> **Effective Energy Cost:** For every $1\text{ kWh (unit)}$ of electricity consumed or saved, the financial cost impact is **₹18.45**.

---

## 4. Timetable Energy Waste Reduction Formulation

### 4.1 Problem Definition: Unmetered Waste
In conventional unautomated classrooms, fans and lights run continuously throughout the academic day ($08:00\text{ AM} - 06:10\text{ PM}$) regardless of whether instruction is actively taking place.

$$\text{Energy Consumed without Automation: } E_{\text{unautomated}} = P_{\text{conn}} \times (t_{\text{active}} + t_{\text{waste}})$$
$$\text{Energy Consumed with VoltiWatt Automation: } E_{\text{voltiwatt}} = P_{\text{conn}} \times t_{\text{active}}$$
$$\text{Net Daily Conserved Energy: } \Delta E_{\text{saved}} = P_{\text{conn}} \times t_{\text{waste}}$$

### 4.2 Breakdown of Prevented Idle Intervals (Classroom 9206CR)

1. **Morning Lecture Recess (11:00 AM – 11:10 AM):**
   $$\Delta t_{\text{break}} = 10\text{ minutes} = \frac{10}{60}\text{ h} \approx 0.1667\text{ h}$$
   $$\Delta E_{\text{break}} = 0.915\text{ kW} \times 0.1667\text{ h} = \mathbf{0.1525\text{ kWh}}$$

2. **Lunch Recess (01:10 PM – 02:10 PM):**
   $$\Delta t_{\text{lunch}} = 60\text{ minutes} = 1.0000\text{ h}$$
   $$\Delta E_{\text{lunch}} = 0.915\text{ kW} \times 1.0000\text{ h} = \mathbf{0.9150\text{ kWh}}$$

3. **Vacant Lecture & Transition Waste:**
   Unscheduled free slots, faculty transition delays, and end-of-day delayed shutoffs average $90\text{ minutes}$ daily:
   $$\Delta t_{\text{vacant}} = 90\text{ minutes} = 1.5000\text{ h}$$
   $$\Delta E_{\text{vacant}} = 0.915\text{ kW} \times 1.5000\text{ h} = \mathbf{1.3725\text{ kWh}}$$

### 4.3 Total Daily Energy Conserved
$$\Delta E_{\text{daily}} = \Delta E_{\text{break}} + \Delta E_{\text{lunch}} + \Delta E_{\text{vacant}}$$
$$\Delta E_{\text{daily}} = 0.1525\text{ kWh} + 0.9150\text{ kWh} + 1.3725\text{ kWh} = \mathbf{2.4400\text{ kWh / day}}$$

### 4.4 Full "Day Off" / Institutional Holiday Conservation
When a day is declared as an official holiday or weekend through the Timetable Matrix:
$$\Delta E_{\text{holiday}} = P_{\text{conn}} \times t_{\text{day}} = 0.915\text{ kW} \times 8.0\text{ h} = \mathbf{7.3200\text{ kWh / holiday}}$$

| Operational Event | Time Span | Inactive Duration | Mathematical Formula | Daily Energy Saved |
| :--- | :---: | :---: | :---: | :---: |
| **Morning Recess Shutoff** | 11:00 AM – 11:10 AM | $0.167\text{ h}$ | $0.915\text{ kW} \times 0.167\text{ h}$ | $0.153\text{ kWh}$ |
| **Lunch Recess Shutoff** | 01:10 PM – 02:10 PM | $1.000\text{ h}$ | $0.915\text{ kW} \times 1.000\text{ h}$ | $0.915\text{ kWh}$ |
| **Vacant / Free Period Waste** | Intermittent | $1.500\text{ h}$ | $0.915\text{ kW} \times 1.500\text{ h}$ | $1.373\text{ kWh}$ |
| **Total Daily Conserved** | — | **2.667 hrs** | $\sum \Delta E$ | **2.440 kWh / day** |
| **Full Day Off (Holiday)** | 08:00 AM – 04:00 PM | $8.000\text{ h}$ | $0.915\text{ kW} \times 8.000\text{ h}$ | $7.320\text{ kWh / day}$ |

---

## 5. Financial Feasibility & Economic Savings

Using the verified effective tariff rate $T_{\text{eff}} = \text{₹}18.4525\text{ / kWh}$:

### 5.1 Single Classroom (9206CR) Savings
* **Daily Savings:**
  $$S_{\text{daily}} = \Delta E_{\text{daily}} \times T_{\text{eff}} = 2.44\text{ kWh} \times ₹18.4525 = \mathbf{₹45.02\text{ / day}}$$
* **Monthly Savings ($N = 24\text{ working days}$):**
  $$\Delta E_{\text{monthly}} = 2.44\text{ kWh/day} \times 24\text{ days} = \mathbf{58.56\text{ kWh / month}}$$
  $$S_{\text{monthly}} = 58.56\text{ kWh} \times ₹18.4525 = \mathbf{₹1,080.43\text{ / month}}$$
* **Annual Savings ($N = 10\text{ operational academic months}$):**
  $$\Delta E_{\text{annual}} = 58.56\text{ kWh/month} \times 10\text{ months} = \mathbf{585.60\text{ kWh / year}}$$
  $$S_{\text{annual}} = 585.60\text{ kWh} \times ₹18.4525 = \mathbf{₹10,804.32\text{ / year}}$$
* **Single Holiday / Day Off Saved:**
  $$S_{\text{holiday}} = 7.32\text{ kWh} \times ₹18.4525 = \mathbf{₹135.05\text{ / holiday}}$$

---

## 6. Campus-Scale Projections (20-Classroom Departmental Block)

When scaled across an academic wing comprising $M = 20$ identical classrooms:

* **Daily Block Energy Conserved:**
  $$\Delta E_{\text{block, daily}} = 20 \times 2.44\text{ kWh} = \mathbf{48.80\text{ kWh / day}}$$
* **Monthly Block Energy Conserved:**
  $$\Delta E_{\text{block, monthly}} = 20 \times 58.56\text{ kWh} = \mathbf{1,171.20\text{ kWh / month}}$$
* **Monthly Financial Bill Reduction:**
  $$S_{\text{block, monthly}} = 20 \times ₹1,080.43 = \mathbf{₹21,608.64\text{ / month}}$$
* **Annual Financial Bill Reduction (10 Academic Months):**
  $$S_{\text{block, annual}} = 20 \times ₹10,804.32 = \mathbf{₹2,16,086.40\text{ / year}}\ (\mathbf{> ₹2.16\text{ Lakhs/year}})$$

| Scale Horizon | Classroom Count ($M$) | Energy Conserved ($\text{kWh}$) | MSEDCL Effective Tariff | Net Financial Savings |
| :--- | :---: | :---: | :---: | :---: |
| **Daily** | 1 Classroom | $2.44\text{ kWh}$ | ₹18.45 / unit | **₹45.02** |
| **Monthly (24 Days)** | 1 Classroom | $58.56\text{ kWh}$ | ₹18.45 / unit | **₹1,080.43** |
| **Annual (10 Months)** | 1 Classroom | $585.60\text{ kWh}$ | ₹18.45 / unit | **₹10,804.32** |
| **Monthly (24 Days)** | 20 Classrooms | $1,171.20\text{ kWh}$ | ₹18.45 / unit | **₹21,608.64** |
| **Annual (10 Months)** | 20 Classrooms | $11,712.00\text{ kWh}$ | ₹18.45 / unit | **₹2,16,086.40 (> ₹2.16 Lakhs)** |

---

## 7. Environmental Carbon Offset Modeling

According to the Central Electricity Authority (CEA) of India, the carbon emission factor for the regional electric grid is approximately $\eta_{\text{CO}_2} = 0.82\text{ kg CO}_2\text{ per kWh}$.

The mass of carbon dioxide emissions avoided ($\Delta M_{\text{CO}_2}$) is modeled by:
$$\Delta M_{\text{CO}_2} = \Delta E \times \eta_{\text{CO}_2}$$

* **Single Classroom (9206CR) Annual Carbon Offset:**
  $$\Delta M_{\text{CO}_2, 1} = 585.60\text{ kWh} \times 0.82\text{ kg/kWh} = \mathbf{480.19\text{ kg CO}_2\text{ / year}}$$
* **Campus Block (20 Classrooms) Annual Carbon Offset:**
  $$\Delta M_{\text{CO}_2, 20} = 11,712.00\text{ kWh} \times 0.82\text{ kg/kWh} = \mathbf{9,603.84\text{ kg CO}_2\text{ / year}}\ (\approx \mathbf{9.60\text{ Tonnes / year}})$$

---

## 8. Capital Expenditure (CapEx), Amortization & ROI

### 8.1 Bill of Materials (BoM) per Classroom Node

| Subsystem Component | Specification / Model | Cost (INR) |
| :--- | :--- | :---: |
| **Compute Core** | ESP32 NodeMCU-32S Dual-Core WiFi/BLE | ₹450.00 |
| **AC Energy Metering** | Peacefair PZEM-004T v3.0 AC Sub-Meter + CT Sensor | ₹850.00 |
| **Switching Actuator** | 2-Channel 5V Optocoupled Relay Module ($10\text{A}/250\text{V}$) | ₹180.00 |
| **Manual Override** | TTP223 Capacitive Touch Sensor Module | ₹40.00 |
| **Auxiliary Power** | Hi-Link HLK-PM01 5V/3W Isolated AC-DC Step-Down | ₹280.00 |
| **Enclosure & Wiring** | Flame-retardant ABS Enclosure Box, Terminal Blocks, Wires | ₹350.00 |
| **Installation Allowance** | Campus electrician installation labor | ₹350.00 |
| **Total CapEx per Classroom** | — | **₹2,500.00** |

### 8.2 Capital Payback Period ($T_{\text{payback}}$)
$$T_{\text{payback}} = \frac{\text{CapEx}}{S_{\text{monthly}}} = \frac{₹2,500.00}{₹1,080.43} = \mathbf{2.31\text{ Months}}$$

### 8.3 First-Year Return on Investment ($\text{ROI}$)
$$\text{ROI}_{\text{Year 1}} = \frac{S_{\text{annual}} - \text{CapEx}}{\text{CapEx}} \times 100\% = \frac{₹10,804.32 - ₹2,500.00}{₹2,500.00} \times 100\% = \mathbf{332.17\%}$$

---

## 9. Conclusion

The rigorous electrical and mathematical modeling demonstrates that retrofitting Classroom 9206CR with the VoltiWatt system:
1. Prevents **$2.44\text{ kWh}$** of idle wasted electricity daily.
2. Delivers **$₹1,080.43$** in monthly bill reductions per classroom under official MSEDCL LT-II (C) commercial tariffs (**₹18.45 / kWh**).
3. Achieves complete capital hardware amortization in **$2.31\text{ months}$**, yielding a **$332.2\%$** first-year ROI.
4. Generates over **$₹2.16\text{ Lakhs}$** in annual savings when scaled across a standard 20-classroom campus block while mitigating **$9.6\text{ tonnes of }\text{CO}_2$** emissions annually.
