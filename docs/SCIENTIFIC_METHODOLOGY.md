# AIRWISE — Scientific Validation & Methodology Document

> **Applicable Standards**: CPCB NAQI (2014), CPCB NAAQS (2009), ANSI/AHAM AC-1 (2020), IPCC Guidelines (2006/2019), ARAI/TERI Transport Database (2020), IIT Kanpur Air Quality Study (2016).

---

## 1. National Air Quality Index (NAQI) Mathematical Engine

The Central Pollution Control Board (CPCB) prescribes a piecewise linear sub-index interpolation for calculating the National Air Quality Index:

$$I_p = \left[ \frac{I_{Hi} - I_{Lo}}{B_{Hi} - B_{Lo}} \times (C_p - B_{Lo}) \right] + I_{Lo}$$

Where:
- $I_p$: Sub-index for pollutant $p$
- $C_p$: Monitored concentration of pollutant $p$ (24-hour average for PM2.5, PM10, NO2, SO2; 8-hour average for CO, O3)
- $B_{Hi}, B_{Lo}$: Breakpoint concentrations enclosing $C_p$
- $I_{Hi}, I_{Lo}$: Sub-index values corresponding to $B_{Hi}, B_{Lo}$

### Official CPCB Breakpoints Matrix

| AQI Category | Sub-Index Range | PM2.5 (24h) $\mu g/m^3$ | PM10 (24h) $\mu g/m^3$ | NO2 (24h) $\mu g/m^3$ | SO2 (24h) $\mu g/m^3$ | CO (8h) $mg/m^3$ | O3 (8h) $\mu g/m^3$ |
|---|---|---|---|---|---|---|---|
| **Good** | 0 – 50 | 0 – 30 | 0 – 50 | 0 – 40 | 0 – 40 | 0.0 – 1.0 | 0 – 50 |
| **Satisfactory** | 51 – 100 | 31 – 60 | 51 – 100 | 41 – 80 | 41 – 80 | 1.1 – 2.0 | 51 – 100 |
| **Moderate** | 101 – 200 | 61 – 90 | 101 – 250 | 81 – 180 | 81 – 380 | 2.1 – 10.0 | 101 – 168 |
| **Poor** | 201 – 300 | 91 – 120 | 251 – 350 | 181 – 280 | 381 – 800 | 10.1 – 17.0 | 169 – 208 |
| **Very Poor** | 301 – 400 | 121 – 250 | 351 – 430 | 281 – 400 | 801 – 1600 | 17.1 – 34.0 | 209 – 748 |
| **Severe** | 401 – 500 | 251 – 500 | 431 – 600 | 401 – 600 | 1601 – 2000 | 34.1 – 50.0 | 749 – 1000 |

*Composite AQI Rule*:
$$\text{Overall AQI} = \max(I_{\text{PM2.5}}, I_{\text{PM10}}, I_{\text{NO2}}, I_{\text{SO2}}, I_{\text{CO}}, I_{\text{O3}})$$

---

## 2. Vehicular Emissions & Commute Models

### Emission Factors per Vehicle Kilometer Traveled (VKT)
Data compiled from Automotive Research Association of India (ARAI), The Energy and Resources Institute (TERI 2020), and DMRC UNFCCC CDM verifications:

| Transport Mode | Vehicle Category | Tailpipe + Non-Exhaust $g\text{ PM2.5/km}$ | Direct $g\text{ CO2/km}$ | Typical Occupancy (Pax) | Specific Emission ($g\text{ CO2/pax-km}$) |
|---|---|---|---|---|---|
| **Petrol Car (Solo ICE)** | BS-VI Compact Sedans / Hatch | 0.045 | 142 | 1.0 | 142 |
| **Diesel SUV** | BS-VI 1.5–2.0L Diesel Crossover | 0.082 | 178 | 1.0 | 178 |
| **ICE Two-Wheeler** | 110–125cc 4-Stroke Motorcycle | 0.035 | 42 | 1.0 | 42 |
| **Electric Car (EV)** | Grid-based lifecycle (CEA v19) | 0.012 | 38 | 1.0 | 38 |
| **Electric 2-Wheeler** | Battery electric scooter | 0.006 | 14 | 1.0 | 14 |
| **CNG Auto-Rickshaw** | 3-Wheeler Dedicated CNG | 0.015 | 62 | 2.0 | 31 |
| **CNG City Bus** | Low-floor 12m urban bus | 0.009 | 1520 | 40.0 | 38 |
| **Electric City Bus** | 12m Battery electric bus | 0.004 | 880 | 40.0 | 22 |
| **Rapid Metro Rail** | 8-coach DMRC / Namma Metro | 0.002 | 12,800 | 800.0 | 16 |
| **Bicycle / Walk** | Active Human Powered | 0.000 | 0 | 1.0 | 0 |

### Per-Commuter Footprint Calculation
$$\text{Trip CO2 (kg)} = \frac{\text{Distance (km)} \times \text{Emission Factor } (g\text{ CO2/km})}{1000 \times \text{Occupancy}}$$

$$\text{Trip PM2.5 (g)} = \frac{\text{Distance (km)} \times \text{Emission Factor } (g\text{ PM2.5/km})}{\text{Occupancy}}$$

---

## 3. Human Inhalation Exposure Dose & In-Cabin Microenvironments

$$\text{Inhaled PM2.5 Dose } (\mu g) = C_{\text{ambient}} \times I_{\text{micro}} \times \dot{V}_E \times t_{\text{commute}}$$

Where:
- $C_{\text{ambient}}$: Ambient roadside particulate concentration ($\mu g/m^3$)
- $I_{\text{micro}}$: In-cabin penetration ratio (0.95 open 2-wheeler, 0.65 closed car, 0.25 filtered Metro)
- $\dot{V}_E$: Minute ventilation volume ($m^3/\text{hour}$)
- $t_{\text{commute}}$: Travel time (hours)

---

## 4. Indoor Air Quality: CADR & Air Changes per Hour (ACH)

Standard: **ANSI/AHAM AC-1 (2020)** and **ASHRAE 62.2**

$$V_{\text{room}} = \text{Area } (ft^2) \times \text{Ceiling Height } (ft)$$
$$V_{\text{room}} (m^3) = V_{\text{room}} (ft^3) \times 0.0283168$$

$$\text{Required CADR } (m^3/\text{h}) = V_{\text{room}} (m^3) \times \text{Target ACH}$$
$$\text{Required CADR } (CFM) = \frac{\text{Required CADR } (m^3/\text{h})}{1.699}$$
