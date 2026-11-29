import { GoogleGenerativeAI } from '@google/generative-ai';
import { AirQualityData, HouseholdMember } from '../types';

/** A single entry in the chat conversation history used for multi-turn context. */
export interface ChatHistoryEntry {
  role: 'user' | 'assistant';
  content: string;
}

/**
 * Structured metrics extracted from grounded air quality telemetry,
 * attached to every AI assistant response for transparency and auditability.
 */
export interface GroundedMetrics {
  location: string;
  station: string;
  aqi: number;
  category: string;
  pm25: number;
  pm10: number;
  vulnerableGroupsConsidered: string[];
  inversionRisk: string;
  dataFreshness: string;
  missingPollutantsDisclosed: string[];
}

interface AssistantQueryContext {
  airQuality: AirQualityData;
  householdMembers: HouseholdMember[];
  plannedActivity?: string;
  timeOfDay?: string;
  conversationHistory?: ChatHistoryEntry[];
}

export async function askFamilySafetyAssistant(
  userPrompt: string,
  context: AssistantQueryContext
): Promise<{ text: string; groundedMetrics: GroundedMetrics; followUpSuggestions: string[] }> {
  const { airQuality, householdMembers, conversationHistory = [] } = context;
  const selectedMembers = householdMembers.filter((m) => m.selected);
  const memberLabels = selectedMembers.length > 0 
    ? selectedMembers.map((m) => `${m.title} (${m.sensitivityLevel} sensitivity)`).join(', ')
    : 'General healthy family members';

  // Check data freshness
  const updateTimestamp = new Date(airQuality.lastUpdated).getTime();
  const minutesSinceUpdate = Math.round((Date.now() - updateTimestamp) / (60 * 1000));
  const isDataStale = minutesSinceUpdate > 90;

  // Check missing pollutants
  const missingPollutants: string[] = [];
  if (!airQuality.pollutants.so2 || airQuality.pollutants.so2.value <= 0) missingPollutants.push('SO2');
  if (!airQuality.pollutants.co || airQuality.pollutants.co.value <= 0) missingPollutants.push('CO');
  if (!airQuality.pollutants.o3 || airQuality.pollutants.o3.value <= 0) missingPollutants.push('O3');

  const groundedMetrics = {
    location: `${airQuality.station.locality}, ${airQuality.station.city}`,
    station: `${airQuality.station.name} (${airQuality.station.distanceKm ? airQuality.station.distanceKm + ' km away' : 'nearby'})`,
    aqi: airQuality.aqi,
    category: airQuality.category,
    pm25: airQuality.pollutants.pm25.value,
    pm10: airQuality.pollutants.pm10.value,
    vulnerableGroupsConsidered: selectedMembers.map((m) => m.title),
    inversionRisk: airQuality.weather.inversionRisk,
    dataFreshness: isDataStale ? `Stale (updated ${minutesSinceUpdate}m ago)` : `Fresh (updated ${minutesSinceUpdate}m ago)`,
    missingPollutantsDisclosed: missingPollutants,
  };

  const apiKey = process.env.GEMINI_API_KEY || '';

  if (apiKey && apiKey !== 'YOUR_GEMINI_API_KEY_HERE') {
    try {
      const genAI = new GoogleGenerativeAI(apiKey);
      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

      // Format previous history into multi-turn dialogue context
      const historyContextText = conversationHistory.length > 0
        ? `\nPREVIOUS CONVERSATION CONTEXT:\n` +
          conversationHistory
            .slice(-4)
            .map((h) => `${h.role.toUpperCase()}: ${h.content}`)
            .join('\n\n') +
          `\n`
        : '';

      const systemPrompt = `
You are the AI Family Safety Assistant in AIRWISE, an environmental health intelligence application.
You help families and communities navigate severe urban air pollution and winter smog.

CRITICAL OPERATIONAL RULES:
1. STRICT DATA GROUNDING: You are provided with real-time monitored data from ${groundedMetrics.station}.
   - Monitored AQI: ${groundedMetrics.aqi} (${airQuality.category})
   - PM2.5: ${groundedMetrics.pm25} µg/m³ (${Math.round((groundedMetrics.pm25 / 60) * 100)}% of CPCB 24h safe limit)
   - PM10: ${groundedMetrics.pm10} µg/m³
   - Temperature: ${airQuality.weather.temperature}°C, Humidity: ${airQuality.weather.humidity}%, Wind: ${airQuality.weather.windSpeed} km/h
   - Thermal Inversion Risk: ${groundedMetrics.inversionRisk}
   - Active Household Profile: ${memberLabels}
   - Data Freshness: ${groundedMetrics.dataFreshness}
   ${missingPollutants.length > 0 ? `- Missing Criteria Feeds: ${missingPollutants.join(', ')} (explicitly acknowledge if relevant)` : ''}

2. NO MEDICAL DIAGNOSIS: Do NOT present advice as a clinical diagnosis. Always include caution that respiratory distress, chest tightness, or wheezing requires prompt clinical evaluation.
3. CONVERSATION CONTINUITY: If this is a follow-up query, maintain context from the previous exchanges.
4. ABSOLUTELY NO HALLUCINATIONS: Do NOT invent pollutant numbers, fictitious monitoring stations, or fake medical papers. Only quote the telemetry values provided.
5. EXPLAIN THE "WHY": Ground actions in environmental physics (e.g. thermal boundary layer height dipping at dawn, sub-micron aerodynamic diameter of PM2.5 entering capillaries, electrostatic charge of N95 melt-blown filters vs cloth porosity).
6. ACTIONABLE & PRECISE: Give direct, step-by-step guidance rather than generic platitudes.
7. BE CAUTIOUS: When AQI > 200, strongly discourage outdoor cardio/play for children, elderly, and asthmatics. When AQI > 300, restrict outdoor exposure for everyone.
${historyContextText}
User Current Question: "${userPrompt}"

Provide a structured, helpful, warm yet scientifically rigorous response formatted with clear markdown headings and bullet points. End with a brief disclaimer.
`;

      const result = await model.generateContent(systemPrompt);
      const responseText = result.response.text();

      return {
        text: responseText,
        groundedMetrics,
        followUpSuggestions: generateSmartFollowUps(airQuality.aqi, selectedMembers),
      };
    } catch (err: any) {
      console.warn('Gemini API call failed or encountered error, engaging expert rule-based engine:', err?.message || err);
    }
  }

  // Graceful Expert Fallback Engine
  const fallbackResponse = generateExpertAirGuidance(userPrompt, context, isDataStale, missingPollutants);
  return {
    text: fallbackResponse,
    groundedMetrics,
    followUpSuggestions: generateSmartFollowUps(airQuality.aqi, selectedMembers),
  };
}

function generateSmartFollowUps(aqi: number, selectedMembers: HouseholdMember[]): string[] {
  const followUps: string[] = [];
  const hasKids = selectedMembers.some((m) => m.category === 'infants' || m.category === 'children');
  const hasAsthma = selectedMembers.some((m) => m.category === 'asthma');
  const hasElderly = selectedMembers.some((m) => m.category === 'elderly');

  if (hasKids) {
    followUps.push('What indoor activities are safe for children during severe smog?');
    followUps.push('Do pediatric air pollution masks fit toddlers properly?');
  }
  if (hasAsthma) {
    followUps.push('How should an asthma action plan be adjusted for this AQI?');
    followUps.push('Which air purifier filter type is best for asthma triggers?');
  }
  if (hasElderly) {
    followUps.push('What are the cardiovascular warning signs to watch for in seniors?');
  }

  if (aqi > 300) {
    followUps.push('When is the lowest pollution window today to open windows?');
    followUps.push('Can surgical or cloth masks filter winter PM2.5 smog?');
  } else {
    followUps.push('How can I calculate the right CADR air purifier for my bedroom?');
    followUps.push('How does our commute routine impact personal particulate exposure?');
  }

  return followUps.slice(0, 3);
}

function generateExpertAirGuidance(
  query: string, 
  context: AssistantQueryContext,
  isDataStale: boolean,
  missingPollutants: string[]
): string {
  const q = query.toLowerCase();
  const { airQuality, householdMembers } = context;
  const aqi = airQuality.aqi;
  const pm25 = airQuality.pollutants.pm25.value;
  const stationName = airQuality.station.name;
  const locality = airQuality.station.locality;

  let advice = '';

  // Stale data disclaimer if applicable
  let staleNotice = '';
  if (isDataStale) {
    staleNotice = `> ⚠️ **Data Staleness Notice**: Sensor observation from ${stationName} is over 90 minutes old. Atmospheric inversion boundary conditions may have changed.\n\n`;
  }

  // 1. Children / outdoor play queries
  if (q.includes('child') || q.includes('kid') || q.includes('toddler') || q.includes('school') || q.includes('play')) {
    if (aqi >= 300) {
      advice = `${staleNotice}### ⚠️ High Risk Advisory: Outdoor Play Strictly Discouraged

Based on current monitoring at **${stationName}** in **${locality}**, ambient AQI is **${aqi}** (Severe) with PM2.5 levels at **${pm25} µg/m³** (over ${Math.round((pm25 / 60) * 100)}% of safe limits).

**Why Children are Disproportionately Vulnerable:**
- Children breathe **50% more air per kilogram of body weight** than adults, increasing toxic chemical deposition per unit of lung tissue.
- Their narrower bronchial airways mean that even minor inflammation triggers acute bronchospasms, night coughs, and throat irritation.
- Physical exertion increases mouth breathing, bypassing the natural nasal cilia filter.

**Recommended Actions:**
1. **Cancel outdoor sports and playground activities** for today. Replace with indoor games, puzzles, or creative crafts.
2. **School Commute Protection:** If travel to school is unavoidable, fit a certified pediatric N95 / FFP2 mask with adjustable ear loops.
3. **Seal Bedroom Before Sleep:** Keep bedroom doors and windows tightly closed with an air purifier running continuously on medium/high speed.`;
    } else {
      advice = `${staleNotice}### 🌤️ Moderate Risk: Controlled Outdoor Activity

Current ambient AQI at **${stationName}** is **${aqi}** (${airQuality.category}).

**Guidance for Children:**
- Short, low-exertion outdoor walks are acceptable during the **early afternoon (13:00 - 15:30)** when solar heating has lifted the surface thermal inversion layer.
- **Avoid early morning (06:00 - 09:30 AM)** outdoor play when ground-level cold air traps vehicular and biomass combustion particles.
- Ensure children stay hydrated, which keeps airway mucus membranes resilient against particulate irritation.`;
    }
  } 
  // 2. Masks / Respirators queries
  else if (q.includes('mask') || q.includes('n95') || q.includes('respirator') || q.includes('cloth')) {
    advice = `${staleNotice}### 🛡️ Mask & Respiratory Protection Guide

At the current AQI of **${aqi}** (${airQuality.category}), selecting the correct facial barrier is essential for avoiding PM2.5 inhalation:

**1. Standard Cloth / Surgical Masks: Ineffective Against PM2.5**
- Standard cloth or surgical masks provide only **10% to 25% filtration efficiency** against sub-2.5-micron particles.
- PM2.5 particles are 30 times thinner than human hair and pass directly through woven fabric fibers and side-gap leaks.

**2. Certified N95 / FFP2 / KN95 Respirators: Highly Effective (95%+ Filter)**
- Made with electrostatically charged melt-blown polypropylene fibers that physically and electrostatically trap sub-micron particles down to 0.3 microns.
- **Fit is critical:** A mask with a gap around the nose or chin loses over 50% of its protective rating. Pinch the metal nose wire snugly.

**3. When to Wear:**
- Essential whenever walking outdoors, waiting at bus stops, riding two-wheelers or auto-rickshaws, or commuting on above-ground platforms.`;
  }
  // 3. Ventilation / Windows queries
  else if (q.includes('window') || q.includes('ventilate') || q.includes('air out') || q.includes('fresh air')) {
    advice = `${staleNotice}### 🪟 Winter Diurnal Window Management Schedule

Current monitoring at **${stationName}** indicates thermal inversion risk is **${airQuality.weather.inversionRisk}**.

**Optimal Ventilation Timing:**
- ❌ **05:00 AM – 11:00 AM (STRICTLY SEAL):** Surface cooling overnight creates an atmospheric thermal inversion, trapping heavy vehicular and biomass smoke close to the ground. Opening windows during this window directly floods your home with toxic PM2.5.
- ⚠️ **11:00 AM – 01:00 PM (Transition):** Solar radiation begins breaking the inversion ceiling.
- ✅ **01:00 PM – 03:30 PM (Safest Window):** The atmospheric boundary layer reaches its maximum mixing height (1,200+ meters), diluting ground-level pollution to its daily minimum. If you must ventilate, open opposite windows for a brisk 15-minute cross-ventilation, then immediately re-seal and restart indoor HEPA purifiers.
- ❌ **06:00 PM – 10:00 PM (SEAL):** Evening commute rush and dropping temperatures re-establish the inversion layer.`;
  }
  // 4. Exercise / Walking / Jogging queries
  else if (q.includes('walk') || q.includes('jog') || q.includes('run') || q.includes('gym') || q.includes('exercise')) {
    advice = `${staleNotice}### 🏃 Outdoor Exercise & Workout Advisory

Ambient AQI at **${stationName}** is **${aqi}** (${airQuality.category}).

**Physiological Impact of Outdoor Exercise in Smog:**
During vigorous running or cycling, minute ventilation (volume of air breathed per minute) surges from **6–8 L/min at rest up to 60–100 L/min**. Furthermore, mouth breathing bypasses upper nasal filtration, sending thousands of toxic heavy-metal particulates directly into deep alveolar capillary beds.

**Recommendations:**
1. **Postpone Outdoor Cardio:** Avoid outdoor running, brisk walking, or cycling whenever AQI exceeds 200.
2. **Indoor Alternatives:** Shift your workout routine indoors with yoga, bodyweight strength training, or treadmill sessions in a room with a running HEPA purifier.
3. **If You Must Walk:** Schedule necessary walking for **13:30 - 15:30**, walk at a relaxed pace without heavy breathing, and wear a fitted N95 respirator.`;
  }
  // 5. Default General Air Safety Advice
  else {
    advice = `${staleNotice}### 🌿 Environmental Safety Guidance for ${locality}

Current Air Quality Index at **${stationName}** is **${aqi}** (${airQuality.category}) with PM2.5 at **${pm25} µg/m³**.

**Key Household Protection Measures:**
1. **Indoor Air Haven:** Designate the bedroom as a clean-air haven. Keep windows and balcony doors shut with draft excluders at the bottom of doors.
2. **Air Purifier Operation:** Ensure your HEPA purifier is running continuously. In winter smog, run it on Medium speed 24/7 rather than auto-mode, which often responds too slowly to micro-leaks.
3. **Wet Cleaning Over Dry Sweeping:** Dry broom sweeping resuspends deposited coarse particulate matter (PM10) back into the breathing zone. Use damp microfiber mopping.
4. **Kitchen Smoke Control:** Always run kitchen exhaust for at least 10 minutes following cooking to prevent indoor particulate accumulation.`;
  }

  // Mandatory non-medical disclaimer
  advice += `\n\n---\n*Disclaimer: AIRWISE provides environmental exposure guidance based on atmospheric sensor data and public health standards. This is not a medical diagnosis or treatment plan. If you or a family member experience persistent coughing, breathlessness, or chest discomfort, please consult a licensed medical professional promptly.*`;

  return advice;
}
