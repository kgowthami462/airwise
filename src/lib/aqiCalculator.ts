import { AQICategory, PollutantDetail } from '../types';

export interface AQIBreakpoint {
  cLow: number;
  cHigh: number;
  iLow: number;
  iHigh: number;
}

// Official CPCB Breakpoints for India (24-hour average standards)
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

export const CPCB_SAFE_LIMITS: Record<string, number> = {
  pm25: 60,   // µg/m³ 24h standard
  pm10: 100,  // µg/m³ 24h standard
  no2: 80,    // µg/m³ 24h standard
  so2: 80,    // µg/m³ 24h standard
  co: 2.0,    // mg/m³ 8h standard
  o3: 100,    // µg/m³ 8h standard
};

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
    const extra = (concentration - maxBp.cHigh) * 0.4;
    return Math.min(Math.round(maxBp.iHigh + extra), 800);
  }

  return 0;
}

export function getAQICategory(aqi: number): AQICategory {
  if (aqi <= 50) return 'Good';
  if (aqi <= 100) return 'Satisfactory';
  if (aqi <= 200) return 'Moderate';
  if (aqi <= 300) return 'Poor';
  if (aqi <= 400) return 'Very Poor';
  if (aqi <= 500) return 'Severe';
  return 'Hazardous';
}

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
