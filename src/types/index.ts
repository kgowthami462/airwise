/** CPCB National Air Quality Index category labels, ranging from 'Good' to 'Hazardous'. */
export type AQICategory = 
  | 'Good' 
  | 'Satisfactory' 
  | 'Moderate' 
  | 'Poor' 
  | 'Very Poor' 
  | 'Severe' 
  | 'Hazardous';

/** Detailed analysis of a single pollutant, including its sub-index, CPCB safe limit, health impact, and primary emission sources. */
export interface PollutantDetail {
  code: 'pm25' | 'pm10' | 'no2' | 'so2' | 'co' | 'o3';
  name: string;
  fullName: string;
  value: number;
  unit: string;
  subIndex: number;
  category: AQICategory;
  safeLimit24h: number; // Indian CPCB standard safe limit (e.g. 60 for PM2.5, 100 for PM10)
  percentOfLimit: number;
  healthImpact: string;
  primarySources: string[];
}

/** A CPCB / DPCC / SPCB continuous ambient air quality monitoring station (CAAQMS). */
export interface MonitoringStation {
  id: string;
  code: string;
  name: string;
  locality: string;
  city: string;
  state: string;
  pinCode: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  distanceKm?: number;
  agency: string; // e.g., "CPCB - Central Pollution Control Board" or "DPCC"
  stationType: 'Industrial' | 'Residential & Commercial' | 'Commercial & Industrial' | 'Traffic & Urban' | 'Rural';
  lastUpdated: string;
  status: 'active' | 'maintenance' | 'offline';
}

/** Current weather conditions relevant to air quality assessment, including thermal inversion risk. */
export interface WeatherCondition {
  temperature: number; // Celsius
  humidity: number;    // %
  windSpeed: number;   // km/h
  windDirection: string; // e.g. "NW"
  pressure: number;    // hPa
  condition: string;   // e.g. "Winter Smog / Haze"
  inversionRisk: 'Low' | 'Moderate' | 'High' | 'Severe';
  dewPoint: number;
  visibilityKm: number;
}

/** A single two-hour interval AQI reading in a diurnal (24-hour) pollution cycle. */
export interface HourlyAQIReading {
  time: string; // e.g. "06:00"
  aqi: number;
  pm25: number;
  pm10: number;
  category: AQICategory;
  isInversionPeak?: boolean;
}

/** A single day's AQI summary within a 7-day rolling trend. */
export interface DailyAQITrend {
  date: string; // e.g. "2026-11-21"
  dayName: string; // e.g. "Mon"
  avgAqi: number;
  maxAqi: number;
  minAqi: number;
  category: AQICategory;
}

/** Main air quality data model for dashboard display, combining station telemetry, pollutant analysis, weather, and health advisories. */
export interface AirQualityData {
  aqi: number;
  category: AQICategory;
  color: string;
  textColor: string;
  bgColor: string;
  borderColor: string;
  prominentPollutant: 'pm25' | 'pm10' | 'no2' | 'so2' | 'co' | 'o3';
  healthAdvisory: string;
  immediateActions: string[];
  maskRecommendation: 'No mask required' | 'Basic cloth mask' | 'N95 / FFP2 recommended' | 'Strict N95 / N99 fit required';
  outdoorActivitySafety: 'Safe' | 'Sensitive groups limit' | 'Avoid prolonged exertion' | 'Avoid all outdoor activity';
  purifierRecommendation: 'Off / Natural ventilation' | 'Low / Eco speed' | 'Continuous medium speed' | 'Maximum Turbo / Continuous HEPA';
  pollutants: Record<'pm25' | 'pm10' | 'no2' | 'so2' | 'co' | 'o3', PollutantDetail>;
  weather: WeatherCondition;
  station: MonitoringStation;
  hourlyTrends: HourlyAQIReading[];
  dailyTrends: DailyAQITrend[];
  dataMode: 'live' | 'cached' | 'demo';
  dataSourceAttribution: string;
  lastUpdated: string;
}

/** Vulnerability category for a household member, used to tailor health advisories. */
export type HouseholdCategory = 
  | 'infants' 
  | 'children' 
  | 'elderly' 
  | 'asthma' 
  | 'cardiac' 
  | 'pregnant' 
  | 'athletes' 
  | 'healthy_adults'
  | 'pets';

/** A selectable household member profile with sensitivity level and recommended safe AQI threshold. */
export interface HouseholdMember {
  id: string;
  category: HouseholdCategory;
  title: string;
  description: string;
  icon: string;
  selected: boolean;
  sensitivityLevel: 'Low' | 'Medium' | 'High' | 'Extremely Vulnerable';
  recommendedThresholdAQI: number; // safe threshold
}

/** A single message in the AI Family Safety Assistant chat conversation. */
export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  content: string;
  timestamp: string;
  groundedAQI?: number;
  groundedLocation?: string;
  groundedVulnerableGroups?: string[];
  suggestedFollowUps?: string[];
}

/** Configuration for a room in the household indoor air quality assessment. */
export interface RoomConfig {
  id: string;
  name: string;
  type: 'living_room' | 'master_bedroom' | 'nursery' | 'kitchen' | 'home_office' | 'balcony_entry';
  icon: string;
  defaultAreaSqFt: number;
  ceilingHeightFt: number;
  recommendedACH: number; // Air changes per hour (typically 4-5 for polluted cities)
  currentPurifierCADR?: number; // m3/h or CFM
  currentPM25?: number; // indoor estimated or measured
  hasAirConditioner: boolean;
  hasPlants: boolean;
  sealedWindows: boolean;
}

/** A single actionable item in the indoor air quality improvement checklist. */
export interface IndoorChecklistItem {
  id: string;
  category: 'ventilation' | 'purifier' | 'cooking' | 'dust' | 'lifestyle';
  title: string;
  description: string;
  timeWindow: string; // e.g. "Morning 06:00 - 10:00"
  completed: boolean;
  priority: 'High' | 'Medium' | 'Routine';
  pmImpactEst: string; // e.g. "-25 µg/m³"
}

/** Commute transport mode identifier for emission and exposure calculations. */
export type CommuteMode = 
  | 'petrol_car' 
  | 'diesel_suv' 
  | 'ice_two_wheeler' 
  | 'ev_car' 
  | 'ev_two_wheeler' 
  | 'cng_auto' 
  | 'metro_train' 
  | 'electric_bus' 
  | 'cng_bus' 
  | 'cycling_walking';

/** Emission, cost, and exposure metadata for a single commute transport mode. */
export interface CommuteOptionDetail {
  mode: CommuteMode;
  name: string;
  co2GramsPerKm: number;
  pm25GramsPerKm: number;
  costPerKmINR: number;
  inCabinExposureRisk: 'High' | 'Medium' | 'Low' | 'Moderate';
  category: 'private_fossil' | 'private_electric' | 'public_transit' | 'active';
}

/** User-provided inputs for the daily commute and activity planner. */
export interface DailyPlannerInput {
  currentCommuteMode: CommuteMode;
  distanceKm: number;
  passengers: number;
  plannedOutdoorTime: string; // "early_morning" | "afternoon" | "evening"
  outdoorActivityType: 'walking' | 'running_sports' | 'errand' | 'none';
  hasHEPAAtHome: boolean;
  cookingFuel: 'lpg_piped_gas' | 'electric_induction' | 'biomass';
}

/** Computed output of the daily planner, comparing baseline vs. optimized routine with savings. */
export interface DailyPlannerOutput {
  baselineCO2Kg: number;
  baselinePM25Grams: number;
  baselineCostINR: number;
  optimizedRoutine: {
    recommendedCommuteMode: CommuteMode;
    commuteShiftReason: string;
    recommendedOutdoorTime: string;
    outdoorShiftReason: string;
    co2Kg: number;
    pm25Grams: number;
    costINR: number;
  };
  savings: {
    co2KgAverted: number;
    pm25GramsAverted: number;
    costINRSaved: number;
    exposureReductionPercent: number;
  };
  practicalChecklist: string[];
}

/** A single day's challenge in the 7-day Clean Air Challenge gamification feature. */
export interface CleanAirChallengeDay {
  day: number;
  title: string;
  focus: string;
  description: string;
  actionableStep: string;
  co2ImpactEst: string;
  completed: boolean;
  category: 'home' | 'transit' | 'community' | 'lifestyle';
  badgeName: string;
}

/** A citizen-submitted hyperlocal pollution incident report with status tracking. */
export interface PollutionReport {
  id: string;
  ticketId: string;
  category: 'biomass_trash_burning' | 'construction_dust' | 'idling_commercial' | 'unpaved_road_dust' | 'industrial_smoke' | 'other';
  locality: string;
  city: string;
  landmark: string;
  severity: 'Moderate' | 'Severe' | 'Critical Emergency';
  description: string;
  hasPhoto: boolean;
  photoUrl?: string;
  timestamp: string;
  status: 'Received' | 'Assigned to Ward Inspector' | 'Under Investigation' | 'Resolved';
  actionAuthority: string; // e.g. "DPCC Flying Squad / Municipal Ward 42"
}
