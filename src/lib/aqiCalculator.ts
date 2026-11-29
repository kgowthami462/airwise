import { AQICategory, PollutantDetail } from '../types';

/** Concentration-to-index breakpoint pair used in the CPCB linear interpolation formula. */
export interface AQIBreakpoint {
  cLow: number;
  cHigh: number;
  iLow: number;
  iHigh: number;
}

/**
 * Official CPCB (Central Pollution Control Board) National Air Quality Index breakpoints
 * for India, based on 24-hour average concentration standards for six criteria pollutants.
 *
 * Each pollutant maps to an ordered array of breakpoint brackets from 'Good' (index 0–50)
 * through 'Severe' (index 401–500). Concentrations are in µg/m³ except CO which is in mg/m³.
 *
 * @see https://cpcb.nic.in/National-Air-Quality-Index/
 */
export const CPCB_BREAKPOINTS: Record<'pm25' | 'pm10' | 'no2' | 'so2' | 'co' | 'o3', AQIBreakpoint[]> = {
  pm25: [
    { cLow: 0, cHigh: 30, iLow: 0, iHigh: 50 },         // Good
    { cLow: 31, cHigh: 60, iLow: 51, iHigh: 100 },      // Satisfactory
    { cLow: 61, cHigh: 90, iLow: 101, iHigh: 200 },     // Moderate
    { cLow: 91, cHigh: 120, iLow: 201, iHigh: 300 },    // Poor
    { cLow: 121, cHigh: 250, iLow: 301, iHigh: 400 },   // Very Poor
    { cLow: 251, cHigh: 500, iLow: 401, iHigh: 500 },   // Severe
  ],
  pm10: [
    { cLow: 0, cHigh: 50, iLow: 0, iHigh: 50 },
    { cLow: 51, cHigh: 100, iLow: 51, iHigh: 100 },
    { cLow: 101, cHigh: 250, iLow: 101, iHigh: 200 },
    { cLow: 251, cHigh: 350, iLow: 201, iHigh: 300 },
    { cLow: 351, cHigh: 430, iLow: 301, iHigh: 400 },
    { cLow: 431, cHigh: 600, iLow: 401, iHigh: 500 },
  ],
  no2: [
    { cLow: 0, cHigh: 40, iLow: 0, iHigh: 50 },
    { cLow: 41, cHigh: 80, iLow: 51, iHigh: 100 },
    { cLow: 81, cHigh: 180, iLow: 101, iHigh: 200 },
    { cLow: 181, cHigh: 280, iLow: 201, iHigh: 300 },
    { cLow: 281, cHigh: 400, iLow: 301, iHigh: 400 },
    { cLow: 401, cHigh: 600, iLow: 401, iHigh: 500 },
  ],
  so2: [
    { cLow: 0, cHigh: 40, iLow: 0, iHigh: 50 },
    { cLow: 41, cHigh: 80, iLow: 51, iHigh: 100 },
    { cLow: 81, cHigh: 380, iLow: 101, iHigh: 200 },
    { cLow: 381, cHigh: 800, iLow: 201, iHigh: 300 },
    { cLow: 801, cHigh: 1600, iLow: 301, iHigh: 400 },
    { cLow: 1601, cHigh: 2000, iLow: 401, iHigh: 500 },
  ],
  co: [
    { cLow: 0, cHigh: 1.0, iLow: 0, iHigh: 50 },
    { cLow: 1.1, cHigh: 2.0, iLow: 51, iHigh: 100 },
    { cLow: 2.1, cHigh: 10.0, iLow: 101, iHigh: 200 },
    { cLow: 10.1, cHigh: 17.0, iLow: 201, iHigh: 300 },
    { cLow: 17.1, cHigh: 34.0, iLow: 301, iHigh: 400 },
    { cLow: 34.1, cHigh: 50.0, iLow: 401, iHigh: 500 },
  ],
  o3: [
    { cLow: 0, cHigh: 50, iLow: 0, iHigh: 50 },
    { cLow: 51, cHigh: 100, iLow: 51, iHigh: 100 },
    { cLow: 101, cHigh: 168, iLow: 101, iHigh: 200 },
    { cLow: 169, cHigh: 208, iLow: 201, iHigh: 300 },
    { cLow: 209, cHigh: 748, iLow: 301, iHigh: 400 },
    { cLow: 749, cHigh: 1000, iLow: 401, iHigh: 500 },
  ],
};

/**
 * CPCB 24-hour (or 8-hour for CO and O3) ambient air quality safe-limit standards
 * for each criteria pollutant. Units: µg/m³ for all except CO which is mg/m³.
 */
export const CPCB_SAFE_LIMITS: Record<string, number> = {
  pm25: 60,   // µg/m³ 24h standard
  pm10: 100,  // µg/m³ 24h standard
  no2: 80,    // µg/m³ 24h standard
  so2: 80,    // µg/m³ 24h standard
  co: 2.0,    // mg/m³ 8h standard
  o3: 100,    // µg/m³ 8h standard
};

/** Scaling factor for pollutant concentrations exceeding the highest CPCB breakpoint */
const BEYOND_BREAKPOINT_SCALE_FACTOR = 0.4;
/** Maximum capped sub-index value for extreme concentrations */
const MAX_CAPPED_SUB_INDEX = 800;

/**
 * Calculates the AQI sub-index for a given pollutant concentration using
 * CPCB linear interpolation.
 *
 * Uses the standard formula:
 * `Ip = ((IHi - ILo) / (BPHi - BPLo)) * (Cp - BPLo) + ILo`
 *
 * where:
 * - `Ip` is the sub-index for pollutant `p`
 * - `Cp` is the truncated concentration of pollutant `p`
 * - `BPHi` / `BPLo` are the concentration breakpoints bracketing `Cp`
 * - `IHi` / `ILo` are the corresponding AQI index breakpoints
 *
 * For concentrations exceeding the highest breakpoint, a linear extrapolation
 * scaled by {@link BEYOND_BREAKPOINT_SCALE_FACTOR} is applied, capped at
 * {@link MAX_CAPPED_SUB_INDEX}.
 *
 * @param pollutant - The pollutant code to calculate the sub-index for.
 * @param concentration - The measured concentration value (units match CPCB_BREAKPOINTS).
 * @returns The computed AQI sub-index (rounded integer), or 0 if concentration is negative.
 */
export function calculateSubIndex(pollutant: 'pm25' | 'pm10' | 'no2' | 'so2' | 'co' | 'o3', concentration: number): number {
  if (concentration < 0) return 0;
  const breakpoints = CPCB_BREAKPOINTS[pollutant];

  for (const bp of breakpoints) {
    if (concentration >= bp.cLow && concentration <= bp.cHigh) {
      const sub = ((bp.iHigh - bp.iLow) / (bp.cHigh - bp.cLow)) * (concentration - bp.cLow) + bp.iLow;
      return Math.round(sub);
    }
  }

  // Beyond upper bracket
  const maxBp = breakpoints[breakpoints.length - 1];
  if (concentration > maxBp.cHigh) {
    const extra = (concentration - maxBp.cHigh) * BEYOND_BREAKPOINT_SCALE_FACTOR;
    return Math.min(Math.round(maxBp.iHigh + extra), MAX_CAPPED_SUB_INDEX);
  }

  return 0;
}

/**
 * Maps a numeric AQI value to its CPCB National AQI category label.
 *
 * Category thresholds:
 * - 0–50: Good
 * - 51–100: Satisfactory
 * - 101–200: Moderate
 * - 201–300: Poor
 * - 301–400: Very Poor
 * - 401–500: Severe
 * - >500: Hazardous (beyond CPCB scale)
 *
 * @param aqi - The numeric AQI value.
 * @returns The corresponding {@link AQICategory} label.
 */
export function getAQICategory(aqi: number): AQICategory {
  if (aqi <= 50) return 'Good';
  if (aqi <= 100) return 'Satisfactory';
  if (aqi <= 200) return 'Moderate';
  if (aqi <= 300) return 'Poor';
  if (aqi <= 400) return 'Very Poor';
  if (aqi <= 500) return 'Severe';
  return 'Hazardous';
}

/**
 * Returns the visual theme (hex color, Tailwind CSS classes, and health description)
 * associated with a given AQI category, used for rendering dashboard cards and charts.
 *
 * @param category - The AQI category to look up.
 * @returns An object containing `color`, `textColor`, `bgColor`, `borderColor`, and `description`.
 */
export function getCategoryTheme(category: AQICategory): {
  color: string;
  textColor: string;
  bgColor: string;
  borderColor: string;
  description: string;
} {
  switch (category) {
    case 'Good':
      return {
        color: '#10B981', // Emerald green
        textColor: 'text-emerald-800',
        bgColor: 'bg-emerald-50',
        borderColor: 'border-emerald-300',
        description: 'Air quality is considered satisfactory, and air pollution poses little or no risk.',
      };
    case 'Satisfactory':
      return {
        color: '#84CC16', // Lime green
        textColor: 'text-lime-800',
        bgColor: 'bg-lime-50',
        borderColor: 'border-lime-300',
        description: 'Air quality is acceptable; however, sensitive people may experience minor discomfort.',
      };
    case 'Moderate':
      return {
        color: '#F59E0B', // Amber
        textColor: 'text-amber-800',
        bgColor: 'bg-amber-50',
        borderColor: 'border-amber-300',
        description: 'Breathing discomfort to sensitive individuals, children, and people with respiratory or heart disease.',
      };
    case 'Poor':
      return {
        color: '#F97316', // Orange
        textColor: 'text-orange-900',
        bgColor: 'bg-orange-50',
        borderColor: 'border-orange-300',
        description: 'Breathing discomfort to most people on prolonged exposure; avoid morning jogs.',
      };
    case 'Very Poor':
      return {
        color: '#EF4444', // Coral / Red
        textColor: 'text-red-900',
        bgColor: 'bg-red-50',
        borderColor: 'border-red-300',
        description: 'Respiratory illness on prolonged exposure. Significant risk for elders, toddlers, and asthmatics.',
      };
    case 'Severe':
      return {
        color: '#991B1B', // Deep Crimson
        textColor: 'text-rose-950',
        bgColor: 'bg-rose-50',
        borderColor: 'border-rose-400',
        description: 'Severe health warning! Affects healthy people and seriously impacts vulnerable individuals. Stay indoors.',
      };
    case 'Hazardous':
    default:
      return {
        color: '#581C87', // Deep Maroon/Purple
        textColor: 'text-purple-950',
        bgColor: 'bg-purple-50',
        borderColor: 'border-purple-400',
        description: 'Emergency toxic smog condition. Everyone must avoid all physical outdoor activity. Run continuous HEPA filters.',
      };
  }
}

/**
 * Constructs a complete {@link PollutantDetail} object for a given pollutant,
 * computing its sub-index, AQI category, percentage of CPCB safe limit,
 * and attaching human-readable metadata (full name, unit, health impact, sources).
 *
 * @param code - The pollutant identifier code.
 * @param value - The measured concentration value.
 * @returns A fully populated {@link PollutantDetail} object.
 */
export function buildPollutantDetail(
  code: 'pm25' | 'pm10' | 'no2' | 'so2' | 'co' | 'o3',
  value: number
): PollutantDetail {
  const subIndex = calculateSubIndex(code, value);
  const category = getAQICategory(subIndex);
  const safeLimit = CPCB_SAFE_LIMITS[code];
  const percentOfLimit = Math.round((value / safeLimit) * 100);

  const meta: Record<'pm25' | 'pm10' | 'no2' | 'so2' | 'co' | 'o3', { fullName: string; unit: string; sources: string[]; impact: string }> = {
    pm25: {
      fullName: 'Fine Particulate Matter (PM2.5)',
      unit: 'µg/m³',
      sources: ['Vehicular exhaust', 'Biomass / Stubble burning', 'Coal-fired power plants', 'Secondary nitrates & sulfates'],
      impact: 'Deeply penetrates alveoli into the bloodstream; exacerbates asthma, heart strain, and systemic inflammation.',
    },
    pm10: {
      fullName: 'Coarse Particulate Matter (PM10)',
      unit: 'µg/m³',
      sources: ['Road dust resuspension', 'Construction debris', 'Windblown soil', 'Unpaved surfaces'],
      impact: 'Irritates nasal passages, upper respiratory airways, and causes chronic cough.',
    },
    no2: {
      fullName: 'Nitrogen Dioxide (NO2)',
      unit: 'µg/m³',
      sources: ['Diesel truck exhaust', 'Thermal power generation', 'Industrial boilers'],
      impact: 'Triggers acute airway constriction, bronchial spasms, and increases vulnerability to lung infections.',
    },
    so2: {
      fullName: 'Sulfur Dioxide (SO2)',
      unit: 'µg/m³',
      sources: ['Industrial coal burning', 'Brick kilns', 'Heavy fuel oil boilers'],
      impact: 'Causes throat burning, eye irritation, and reflex bronchoconstriction even at short exposure.',
    },
    co: {
      fullName: 'Carbon Monoxide (CO)',
      unit: 'mg/m³',
      sources: ['Incomplete combustion in congested traffic', 'Chulhas', 'Waste smoldering'],
      impact: 'Binds with hemoglobin to form carboxyhemoglobin, impairing oxygen delivery to tissues.',
    },
    o3: {
      fullName: 'Ground-level Ozone (O3)',
      unit: 'µg/m³',
      sources: ['Photochemical reaction of VOCs + NOx in bright sunlight'],
      impact: 'Powerful oxidant damaging lung epithelial tissue, chest pain during deep inhalation.',
    },
  };

  return {
    code,
    name: code.toUpperCase(),
    fullName: meta[code].fullName,
    value: Math.round(value * 10) / 10,
    unit: meta[code].unit,
    subIndex,
    category,
    safeLimit24h: safeLimit,
    percentOfLimit,
    healthImpact: meta[code].impact,
    primarySources: meta[code].sources,
  };
}

/**
 * Estimates the thermal inversion risk level based on meteorological conditions
 * and time of day.
 *
 * Scoring methodology (additive point system):
 * - **Time of day**: Early morning (04:00–09:00) = +3; evening/night (19:00–04:00) = +2; midday = +0.
 * - **Temperature**: <15°C = +3; <20°C = +2; <25°C = +1.
 * - **Humidity**: >75% = +2; >60% = +1.
 * - **Wind speed**: <5 km/h = +3; <10 km/h = +1.
 *
 * Risk thresholds: ≥9 = Severe, ≥7 = High, ≥4 = Moderate, <4 = Low.
 *
 * @param temperature - Ambient temperature in Celsius.
 * @param humidity - Relative humidity as a percentage.
 * @param windSpeed - Wind speed in km/h.
 * @param hourOfDay - Current hour (0–23).
 * @returns The estimated inversion risk level.
 */
export function calculateInversionRisk(
  temperature: number,
  humidity: number,
  windSpeed: number,
  hourOfDay: number
): 'Low' | 'Moderate' | 'High' | 'Severe' {
  // Thermal inversion is worst in early mornings (04:00 - 09:30) with low temps (< 18°C), high humidity (> 70%), and calm wind (< 6 km/h)
  let score = 0;
  if (hourOfDay >= 4 && hourOfDay <= 9) score += 3;
  else if (hourOfDay >= 19 || hourOfDay < 4) score += 2;
  else score += 0; // midday heating breaks inversion

  if (temperature < 15) score += 3;
  else if (temperature < 20) score += 2;
  else if (temperature < 25) score += 1;

  if (humidity > 75) score += 2;
  else if (humidity > 60) score += 1;

  if (windSpeed < 5) score += 3;
  else if (windSpeed < 10) score += 1;

  if (score >= 9) return 'Severe';
  if (score >= 7) return 'High';
  if (score >= 4) return 'Moderate';
  return 'Low';
}
