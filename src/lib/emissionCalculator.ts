import { CommuteMode, CommuteOptionDetail, DailyPlannerInput, DailyPlannerOutput } from '../types';

/**
 * Emission factors, cost-per-km, and in-cabin exposure risk metadata for each
 * commute transport mode available in Indian cities.
 *
 * Data sources:
 * - **TERI** (The Energy and Resources Institute): Vehicular lifecycle CO₂ emission factors.
 * - **ARAI** (Automotive Research Association of India): BS-VI and EV lifecycle tailpipe
 *   and non-exhaust (tire/brake abrasion) PM2.5 emission factors.
 * - **DMRC CDM verification**: Metro rail per-passenger-km CO₂ estimates.
 * - **CSE Winter Studies**: In-cabin particulate infiltration exposure risk ratings.
 */
export const COMMUTE_MODES_METADATA: Record<CommuteMode, CommuteOptionDetail> = {
  petrol_car: {
    mode: 'petrol_car',
    name: 'Petrol Car (Solo ICE)',
    co2GramsPerKm: 142,
    pm25GramsPerKm: 0.045, // exhaust + brake/tire abrasion
    costPerKmINR: 7.2,
    inCabinExposureRisk: 'High',
    category: 'private_fossil',
  },
  diesel_suv: {
    mode: 'diesel_suv',
    name: 'Diesel SUV / Crossover',
    co2GramsPerKm: 178,
    pm25GramsPerKm: 0.082,
    costPerKmINR: 6.8,
    inCabinExposureRisk: 'High',
    category: 'private_fossil',
  },
  ice_two_wheeler: {
    mode: 'ice_two_wheeler',
    name: 'Petrol Motorcycle / Scooter',
    co2GramsPerKm: 42,
    pm25GramsPerKm: 0.035,
    costPerKmINR: 2.3,
    inCabinExposureRisk: 'High', // direct exhaust inhalation in traffic
    category: 'private_fossil',
  },
  ev_car: {
    mode: 'ev_car',
    name: 'Electric Passenger Car (EV)',
    co2GramsPerKm: 38, // India average grid lifecycle emission
    pm25GramsPerKm: 0.012, // regenerative braking reduces brake dust; only tire wear
    costPerKmINR: 1.2,
    inCabinExposureRisk: 'Moderate',
    category: 'private_electric',
  },
  ev_two_wheeler: {
    mode: 'ev_two_wheeler',
    name: 'Electric Scooter (e-2W)',
    co2GramsPerKm: 14,
    pm25GramsPerKm: 0.006,
    costPerKmINR: 0.35,
    inCabinExposureRisk: 'High',
    category: 'private_electric',
  },
  cng_auto: {
    mode: 'cng_auto',
    name: 'CNG Auto-Rickshaw',
    co2GramsPerKm: 62,
    pm25GramsPerKm: 0.015,
    costPerKmINR: 4.5,
    inCabinExposureRisk: 'High',
    category: 'private_fossil',
  },
  metro_train: {
    mode: 'metro_train',
    name: 'Rapid Metro / Urban Rail',
    co2GramsPerKm: 16, // per passenger-km at ~70% load factor
    pm25GramsPerKm: 0.002,
    costPerKmINR: 2.2,
    inCabinExposureRisk: 'Low', // station & coach HVAC particulate filtration
    category: 'public_transit',
  },
  electric_bus: {
    mode: 'electric_bus',
    name: 'Electric City Bus (e-Bus)',
    co2GramsPerKm: 22, // per passenger-km
    pm25GramsPerKm: 0.004,
    costPerKmINR: 1.5,
    inCabinExposureRisk: 'Low',
    category: 'public_transit',
  },
  cng_bus: {
    mode: 'cng_bus',
    name: 'CNG Low-Floor Bus',
    co2GramsPerKm: 38,
    pm25GramsPerKm: 0.009,
    costPerKmINR: 1.5,
    inCabinExposureRisk: 'Moderate',
    category: 'public_transit',
  },
  cycling_walking: {
    mode: 'cycling_walking',
    name: 'Bicycle / Active Walking',
    co2GramsPerKm: 0,
    pm25GramsPerKm: 0,
    costPerKmINR: 0,
    inCabinExposureRisk: 'High', // heavy breathing during high smog hours
    category: 'active',
  },
};

/**
 * Array of scientific references and key assumptions underlying the emission
 * calculations and exposure recommendations in this module.
 *
 * Each entry cites the institutional source (e.g. TERI, ARAI, DMRC, CSE, SAFAR-India)
 * and provides a brief detail of the data point or methodology used.
 */
export const SCIENTIFIC_SOURCES_AND_ASSUMPTIONS = [
  {
    topic: 'Vehicular Tailpipe & Non-Exhaust Emissions',
    source: 'The Energy and Resources Institute (TERI) & ARAI Emission Factor Database for India (BS-VI & EV Lifecycle)',
    detail: 'Private ICE cars emit ~142-178g CO2/km and ~0.045-0.082g PM2.5/km including non-exhaust tire and brake wear.',
  },
  {
    topic: 'Rapid Transit Rail Efficiency',
    source: 'Delhi Metro Rail Corporation (DMRC) Clean Development Mechanism (CDM) Verification by UNFCCC',
    detail: 'Average electric metro rail draws clean regenerative braking and grid power equivalent to ~16g CO2 per passenger-km.',
  },
  {
    topic: 'In-Cabin Infiltration & Micro-environment Exposure',
    source: 'Centre for Science and Environment (CSE) Winter Exposure Studies & CPCB Ambient Air Standards',
    detail: 'Open-air two-wheelers and auto-rickshaws expose commuters to 100% of roadside particulate plumes (up to 450 µg/m³ peak). Air-conditioned Metro coaches with primary and secondary air handling units filter out 65-80% of ambient particulates.',
  },
  {
    topic: 'Thermal Inversion Diurnal Pattern',
    source: 'System of Air Quality and Weather Forecasting And Research (SAFAR-India)',
    detail: 'Surface thermal inversions trap ground-level pollutants heavily between 05:00 and 10:00 AM. Shift outdoor physical activities to afternoon (13:00 - 16:00) when solar heating elevates the atmospheric boundary layer mixing height to 1200+ meters.',
  },
];

/**
 * Computes a daily commute and activity plan comparing the user's current routine
 * against an optimized alternative, with CO₂, PM2.5, and cost savings.
 *
 * @param input - The user's current commute mode, distance, passengers, planned outdoor
 *   activity time, activity type, home HEPA status, and cooking fuel type.
 * @param currentAQI - The current ambient AQI value (defaults to 320 for winter smog scenario).
 * @returns A {@link DailyPlannerOutput} containing baseline metrics, recommended routine,
 *   computed savings, and an actionable checklist of practical steps.
 */
export function calculateDailyPlan(input: DailyPlannerInput, currentAQI: number = 320): DailyPlannerOutput {
  const modeData = COMMUTE_MODES_METADATA[input.currentCommuteMode];
  const roundTripDistance = input.distanceKm * 2;
  const passengers = Math.max(input.passengers || 1, 1);

  // Baseline calculations with passenger occupancy scaling for private vehicles
  const effectiveOccupancy = (input.currentCommuteMode === 'petrol_car' || input.currentCommuteMode === 'diesel_suv' || input.currentCommuteMode === 'ev_car')
    ? passengers
    : 1;

  const baselineCO2Kg = Math.round(((modeData.co2GramsPerKm * roundTripDistance) / (1000 * effectiveOccupancy)) * 100) / 100;
  const baselinePM25Grams = Math.round(((modeData.pm25GramsPerKm * roundTripDistance) / effectiveOccupancy) * 100) / 100;
  const baselineCostINR = Math.round((modeData.costPerKmINR * roundTripDistance) / effectiveOccupancy);

  // Recommended Alternative Mode
  let recommendedMode: CommuteMode = 'metro_train';
  let commuteShiftReason = '';

  if (input.currentCommuteMode === 'metro_train' || input.currentCommuteMode === 'electric_bus') {
    recommendedMode = input.currentCommuteMode;
    commuteShiftReason = 'You are already utilizing optimal clean urban transit! Keep using rapid transit during winter smog.';
  } else if (input.distanceKm > 6) {
    recommendedMode = 'metro_train';
    commuteShiftReason = 'Shift from private fossil vehicle to Metro rail. Eliminates high-density tailpipe emissions and reduces in-transit toxic particulate inhalation by ~75%.';
  } else if (input.distanceKm <= 3 && currentAQI < 200) {
    recommendedMode = 'cycling_walking';
    commuteShiftReason = 'Short distance allows active walking or cycling, avoiding cold-start ICE vehicle emissions.';
  } else {
    recommendedMode = 'electric_bus';
    commuteShiftReason = 'Switching to electric city bus or carpool cuts individual vehicular emissions by 70%.';
  }

  // If severe smog (AQI > 300), cycling/walking is discouraged for health safety
  if (currentAQI >= 300 && (recommendedMode === 'cycling_walking' || input.currentCommuteMode === 'cycling_walking')) {
    recommendedMode = 'metro_train';
    commuteShiftReason = 'High ambient smog (AQI > 300) makes open-air cycling hazardous to deep lung tissue. Rapid air-conditioned Metro is strongly recommended.';
  }

  const recModeData = COMMUTE_MODES_METADATA[recommendedMode];
  const recCO2Kg = Math.round(((recModeData.co2GramsPerKm * roundTripDistance) / 1000) * 100) / 100;
  const recPM25Grams = Math.round((recModeData.pm25GramsPerKm * roundTripDistance) * 100) / 100;
  const recCostINR = Math.round(recModeData.costPerKmINR * roundTripDistance);

  // Outdoor activity timing optimization
  let recommendedOutdoorTime = 'afternoon';
  let outdoorShiftReason = '';

  if (input.plannedOutdoorTime === 'early_morning') {
    recommendedOutdoorTime = 'afternoon (13:00 - 15:30)';
    outdoorShiftReason = 'Shift morning outdoor activity to early afternoon. Winter thermal inversion traps 3x higher PM2.5 concentrations at sunrise (06:00 - 09:30). Solar heating raises boundary layer by afternoon, dispersing toxic surface layer.';
  } else if (input.plannedOutdoorTime === 'evening') {
    recommendedOutdoorTime = 'midday (12:30 - 15:00)';
    outdoorShiftReason = 'Evening rush hour combines cooling temperatures with bumper-to-bumper tailpipe exhaust. Shift workouts to midday.';
  } else {
    recommendedOutdoorTime = 'afternoon (13:00 - 15:30)';
    outdoorShiftReason = 'Maintain afternoon schedule. Atmospheric mixing height is at its peak.';
  }

  // Calculate savings
  const co2KgAverted = Math.max(Math.round((baselineCO2Kg - recCO2Kg) * 100) / 100, 0);
  const pm25GramsAverted = Math.max(Math.round((baselinePM25Grams - recPM25Grams) * 100) / 100, 0);
  const costINRSaved = Math.max(baselineCostINR - recCostINR, 0);

  // Exposure reduction estimate
  let exposureReductionPercent = 0;
  if (recommendedMode === 'metro_train' && (input.currentCommuteMode === 'ice_two_wheeler' || input.currentCommuteMode === 'cng_auto')) {
    exposureReductionPercent = 78;
  } else if (recommendedMode === 'metro_train' && (input.currentCommuteMode === 'petrol_car' || input.currentCommuteMode === 'diesel_suv')) {
    exposureReductionPercent = 55;
  } else if (input.plannedOutdoorTime === 'early_morning') {
    exposureReductionPercent = 45;
  } else {
    exposureReductionPercent = 30;
  }

  // Actionable checklist
  const practicalChecklist = [
    `Commute via ${recModeData.name} for your ${roundTripDistance} km roundtrip to save ~${co2KgAverted} kg CO2 and avoid road toxic plumes.`,
    `Schedule outdoor activities during ${recommendedOutdoorTime} to avoid winter surface inversion traps.`,
    currentAQI > 250
      ? 'Wear a certified N95 / FFP2 respirator for all walking legs and transit station platforms.'
      : 'Maintain steady pace without strenuous aerobic outdoor exertion.',
    input.cookingFuel === 'biomass'
      ? 'Switch immediately from biomass/wood chulha to LPG or electric induction to eliminate lethal indoor PM2.5 spikes (> 600 µg/m³).'
      : 'Always keep kitchen exhaust fan engaged for 10 minutes following cooking to remove cooking oil aerosols.',
    input.hasHEPAAtHome
      ? 'Keep home windows sealed between 05:00 - 11:00 AM and run HEPA air purifier on medium auto-mode in bedrooms.'
      : 'Create a single sealed clean-air haven room in the household; damp mop floors rather than dry sweeping to prevent dust resuspension.',
  ];

  return {
    baselineCO2Kg,
    baselinePM25Grams,
    baselineCostINR,
    optimizedRoutine: {
      recommendedCommuteMode: recommendedMode,
      commuteShiftReason,
      recommendedOutdoorTime,
      outdoorShiftReason,
      co2Kg: recCO2Kg,
      pm25Grams: recPM25Grams,
      costINR: recCostINR,
    },
    savings: {
      co2KgAverted,
      pm25GramsAverted,
      costINRSaved,
      exposureReductionPercent,
    },
    practicalChecklist,
  };
}
