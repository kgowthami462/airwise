import { describe, it, expect } from 'vitest';
import { 
  calculateSubIndex, 
  getAQICategory, 
  calculateInversionRisk, 
  buildPollutantDetail 
} from '../lib/aqiCalculator';

describe('AQI & CPCB NAQI Calculation Engine', () => {
  it('correctly calculates sub-indices for PM2.5 based on official CPCB breakpoints', () => {
    // 0 - 30 -> 0 - 50 (Good)
    expect(calculateSubIndex('pm25', 15)).toBe(25);
    expect(calculateSubIndex('pm25', 30)).toBe(50);

    // 31 - 60 -> 51 - 100 (Satisfactory)
    expect(calculateSubIndex('pm25', 45)).toBe(75);
    expect(calculateSubIndex('pm25', 60)).toBe(100);

    // 61 - 90 -> 101 - 200 (Moderate)
    expect(calculateSubIndex('pm25', 75)).toBe(149);

    // 91 - 120 -> 201 - 300 (Poor)
    expect(calculateSubIndex('pm25', 105)).toBe(249);

    // 121 - 250 -> 301 - 400 (Very Poor)
    expect(calculateSubIndex('pm25', 185)).toBe(350);

    // 251 - 500 -> 401 - 500 (Severe)
    expect(calculateSubIndex('pm25', 375)).toBe(450);
  });

  it('correctly maps AQI values to official CPCB health categories', () => {
    expect(getAQICategory(35)).toBe('Good');
    expect(getAQICategory(85)).toBe('Satisfactory');
    expect(getAQICategory(150)).toBe('Moderate');
    expect(getAQICategory(250)).toBe('Poor');
    expect(getAQICategory(350)).toBe('Very Poor');
    expect(getAQICategory(450)).toBe('Severe');
    expect(getAQICategory(550)).toBe('Hazardous');
  });

  it('calculates winter thermal inversion risk using meteorological boundary inputs', () => {
    // Early morning (07:00), cold temp (12°C), high humidity (85%), calm wind (2 km/h)
    const severeRisk = calculateInversionRisk(12, 85, 2, 7);
    expect(severeRisk).toBe('Severe');

    // Afternoon (14:00), warmer temp (24°C), lower humidity (45%), breezy (12 km/h)
    const lowRisk = calculateInversionRisk(24, 45, 12, 14);
    expect(lowRisk).toBe('Low');
  });

  it('builds comprehensive pollutant details with safe limits and sources', () => {
    const detail = buildPollutantDetail('pm25', 210);
    expect(detail.name).toBe('PM25');
    expect(detail.safeLimit24h).toBe(60);
    expect(detail.percentOfLimit).toBe(350);
    expect(detail.category).toBe('Very Poor');
    expect(detail.primarySources).toContain('Vehicular exhaust');
  });
});
