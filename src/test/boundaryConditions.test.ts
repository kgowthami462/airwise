import { describe, it, expect } from 'vitest';
import { calculateSubIndex, getAQICategory } from '../lib/aqiCalculator';
import { calculateDailyPlan } from '../lib/emissionCalculator';
import { findNearestStation, calculateDistanceKm } from '../constants/indianStations';

describe('Boundary Conditions & Stress Testing', () => {
  it('handles negative or zero pollutant concentrations safely', () => {
    expect(calculateSubIndex('pm25', -10)).toBe(0);
    expect(calculateSubIndex('pm25', 0)).toBe(0);
    expect(calculateSubIndex('pm10', 0)).toBe(0);
  });

  it('handles off-the-scale hazardous concentrations (AQI > 500)', () => {
    // PM2.5 = 650 µg/m³ (Severe emergency winter peak)
    const severeIndex = calculateSubIndex('pm25', 650);
    expect(severeIndex).toBeGreaterThan(500);
    expect(getAQICategory(severeIndex)).toBe('Hazardous');
  });

  it('handles 0 km or extreme distance commute inputs gracefully', () => {
    const zeroPlan = calculateDailyPlan({
      currentCommuteMode: 'petrol_car',
      distanceKm: 0,
      passengers: 1,
      plannedOutdoorTime: 'afternoon',
      outdoorActivityType: 'none',
      hasHEPAAtHome: true,
      cookingFuel: 'lpg_piped_gas',
    }, 150);

    expect(zeroPlan.baselineCO2Kg).toBe(0);
    expect(zeroPlan.savings.co2KgAverted).toBe(0);

    const longPlan = calculateDailyPlan({
      currentCommuteMode: 'petrol_car',
      distanceKm: 150,
      passengers: 4, // Carpool of 4
      plannedOutdoorTime: 'early_morning',
      outdoorActivityType: 'walking',
      hasHEPAAtHome: false,
      cookingFuel: 'lpg_piped_gas',
    }, 380);

    // 150 km one way -> 300 km roundtrip
    // Petrol car = 142g/km / 4 passengers = 35.5g/km -> 300 * 35.5 = 10.65 kg
    expect(longPlan.baselineCO2Kg).toBe(10.65);
    expect(longPlan.savings.co2KgAverted).toBeGreaterThan(0);
  });

  it('safely resolves remote coordinates to nearest Indian station without throwing', () => {
    // Remote coordinates in Himalayas (e.g. Leh, Ladakh)
    const result = findNearestStation(34.1526, 77.5771);
    expect(result.station).toBeDefined();
    expect(result.distanceKm).toBeGreaterThan(100);
  });
});
