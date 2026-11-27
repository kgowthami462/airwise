import { describe, it, expect } from 'vitest';
import { calculateDailyPlan, COMMUTE_MODES_METADATA } from '../lib/emissionCalculator';

describe('Low-Emission Daily Planner & Emission Factors', () => {
  it('correctly computes baseline vs optimized transit footprint', () => {
    const plan = calculateDailyPlan({
      currentCommuteMode: 'petrol_car',
      distanceKm: 15,
      passengers: 1,
      plannedOutdoorTime: 'early_morning',
      outdoorActivityType: 'running_sports',
      hasHEPAAtHome: true,
      cookingFuel: 'lpg_piped_gas',
    }, 350);

    // Roundtrip = 30 km
    // Petrol car = 142g CO2/km -> 30 * 142 = 4260g = 4.26 kg
    expect(plan.baselineCO2Kg).toBe(4.26);

    // Metro rail recommendation for distance > 6km and severe smog
    expect(plan.optimizedRoutine.recommendedCommuteMode).toBe('metro_train');
    
    // Metro rail = 16g CO2/km -> 30 * 16 = 480g = 0.48 kg
    expect(plan.optimizedRoutine.co2Kg).toBe(0.48);

    // Positive CO2 savings
    expect(plan.savings.co2KgAverted).toBeGreaterThan(3.5);
    expect(plan.savings.costINRSaved).toBeGreaterThan(100);

    // Recommends shifting outdoor time from morning to afternoon due to inversion
    expect(plan.optimizedRoutine.recommendedOutdoorTime).toContain('afternoon');
  });

  it('prohibits outdoor cycling/walking recommendations when AQI is Severe (> 300)', () => {
    const plan = calculateDailyPlan({
      currentCommuteMode: 'cycling_walking',
      distanceKm: 4,
      passengers: 1,
      plannedOutdoorTime: 'early_morning',
      outdoorActivityType: 'walking',
      hasHEPAAtHome: false,
      cookingFuel: 'lpg_piped_gas',
    }, 420); // Severe smog

    // Because AQI > 300, open cycling is dangerous to lungs; shifts to sheltered metro
    expect(plan.optimizedRoutine.recommendedCommuteMode).toBe('metro_train');
  });
});
