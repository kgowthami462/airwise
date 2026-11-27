# AIRWISE — Urban Air Quality Assistant

> **Breathe smarter. Live healthier.**  
> A production-quality, GenAI-powered Urban Air Quality Assistant engineered to empower families and communities navigating severe winter smog episodes across Indian urban corridors.

---

## 🌟 Product Vision & Capabilities

AIRWISE transforms raw atmospheric telemetry into understandable, personalized insights, practical household safety routines, low-emission commute alternatives, and grassroots community environmental defense.

### 1. 📊 Air Quality Dashboard
- **National AQI Standards**: Grounded in India's Central Pollution Control Board (CPCB) 6-category NAQI framework (Good, Satisfactory, Moderate, Poor, Very Poor, Severe, Hazardous).
- **Comprehensive Pollutant Matrix**: Real-time concentrations and statutory limit percentages for PM2.5, PM10, NO2, SO2, CO, and O3.
- **Meteorology & Inversion Trap Radar**: Surface temperature, humidity, wind vectors, dew point, and boundary layer thermal inversion risk rating.
- **Diurnal 24-Hour & 7-Day Trend Visualizations**: Visualizing the early morning (06:00 - 09:30 AM) inversion peak versus the afternoon (13:00 - 15:30 PM) boundary layer lift.
- **Data Attribution & Modes**: Real-time CPCB CAAQMS attribution with transparent mode toggles (`Live CPCB`, `Cached Observation`, `Demonstration`).

### 2. 🤖 AI Family Safety Assistant (Gemini)
- **Context-Grounded Advisory**: Grounded in active station telemetry and CPCB health brackets.
- **Household Sensitivity Profiles**: Selectable profiles for infants & toddlers (< 5 yrs), school children, seniors (65+ yrs), asthma & COPD patients, cardiovascular patients, pregnant mothers, and athletes.
- **Contextual Adaptation**: Factors in planned activities (commute, sports, morning jog) and time of day.
- **Medical Transparency**: Discloses that recommendations provide environmental exposure risk reduction and do not constitute clinical diagnoses.

### 3. 🏠 Indoor Air Quality Lab
- **Room-by-Room Optimization**: Customized presets for Living Room, Master Bedroom, Children's Nursery, Kitchen, and Home Office.
- **Interactive CADR Calculator**: Computes required Clean Air Delivery Rate (m³/h and CFM) to achieve 4.5–5.0 Air Changes Per Hour (ACH) based on room floor area and ceiling height.
- **Diurnal Window Management**: Actionable schedule alerting when to seal against inversion traps and when to safely air out.
- **Cooking Smoke & Dust Mitigation**: Guidance on exhaust pre-activation, cross-ventilation isolation, and damp microfiber mopping over dry sweeping.
- **Daily Interactive Checklist**: Checkable habits tracking daily PM2.5 reduction score.

### 4. 🚲 Low-Emission Daily Routine Planner
- **Transport Mode Alternatives**: Compares Solo ICE cars, Diesel SUVs, Two-wheelers, EVs, CNG autos, Metro rail, Electric buses, and walking/cycling.
- **Quantitative Delta Calculations**: Computes daily CO2 (kg) averted, PM2.5 (g) prevented from tailpipe and brake wear, and fuel cost savings (₹).
- **Personal Inhalation Exposure Modeling**: Highlights how shifting from open-air two-wheelers to air-conditioned Metro reduces toxic particulate inhalation by ~78%.
- **Transparent Assumptions**: Transparent drawer citing peer-reviewed IPCC, TERI, and ARAI emission factors.

### 5. 🔬 Pollution Impact Explorer
- **Winter Smog Source Apportionment**: Interactive donut chart breaking down real urban smog drivers (Vehicles 34%, Biomass & Stubble 24%, Road Dust 18%, Construction 14%, Industry 10%).
- **Transit Mode Carbon Intensity**: Bar chart comparing grams of CO2 and PM2.5 per passenger-km.
- **Macro Community Reduction Simulator**: Interactive slider showing city-wide environmental dividends (e.g. 25% modal shift saves 162,500 tonnes of CO2 monthly).

### 6. 🤝 Community Action Hub
- **7-Day Clean-Air Challenge**: Interactive habit tracker with completion status, streak tracking, and unlockable badges.
- **Community Awareness Deep-Dives**: Cards explaining thermal inversion physics, 15-second anti-idling at traffic lights, and PM2.5 microscopic scale.
- **Citizen Pollution Incident Reporting**: File local violations (trash burning, construction dust, idling trucks) with simulated photo evidence, ticket generation (`#CPCB-2026-XXXX`), and municipal ward dispatch tracking.

### 7. 📍 Location-Based Air Quality Search & Station Resolver
- **Multi-City & Locality Autocomplete**: Instant lookup across Delhi NCR (Anand Vihar, RK Puram, Punjabi Bagh, Lodhi Road, IGI Airport, Noida, Gurugram), Mumbai (BKC, Colaba, Worli), Bengaluru (BTM Layout, Silk Board, Whitefield), Kolkata, Chennai, Hyderabad, Lucknow, Patna, and Jaipur.
- **Indian PIN Code Lookup**: Direct matching for 6-digit PIN codes.
- **Browser Geolocation**: Instant nearest station resolution via the Haversine great-circle distance algorithm with distance displayed in kilometers.
- **Seamless State Transition**: Location switcher instantly updates all dashboard metrics and AI assistant prompts without full page reloads.

---

## 🛠️ Technology Stack & Architecture

- **Framework**: Next.js 14+ (App Router, Server Components & Client Components)
- **Language**: TypeScript 5.6 (Strict Typing)
- **Styling**: Tailwind CSS with custom environmental health palette (Forest Green, Sage, Warm Ivory, Amber, Coral)
- **Icons**: Lucide React
- **Data Visualization**: Recharts (Area, Bar, Pie/Donut)
- **AI Intelligence**: Google Gemini 1.5/2.0 API (`@google/generative-ai`) with expert fallback engine
- **Testing**: Vitest + React Testing Library (10/10 automated tests passing)

---

## 🚀 Running & Verification Instructions

### 1. Start the Production Server
```bash
npm run build
npm start -- -p 3000
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 2. Run Automated Test Suite
```bash
npm test
```
Executes unit tests verifying CPCB NAQI breakpoints, Haversine distance calculations, thermal inversion risk scoring, and emission reduction models.
