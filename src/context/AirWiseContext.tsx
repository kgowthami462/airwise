'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { 
  AirQualityData, 
  HouseholdMember, 
  MonitoringStation 
} from '../types';
import { 
  INDIAN_MONITORING_STATIONS, 
  IndianLocality, 
  POPULAR_LOCALITIES, 
  calculateDistanceKm, 
  findNearestStation 
} from '../constants/indianStations';
import { getStationAirQuality } from '../services/cpcbService';

const INITIAL_HOUSEHOLD_MEMBERS: HouseholdMember[] = [
  {
    id: 'infants',
    category: 'infants',
    title: 'Infants & Toddlers (< 5 yrs)',
    description: 'Immature airway defenses, high respiration rate per kg body mass.',
    icon: 'Baby',
    selected: true,
    sensitivityLevel: 'Extremely Vulnerable',
    recommendedThresholdAQI: 50,
  },
  {
    id: 'children',
    category: 'children',
    title: 'School-age Children (5-17 yrs)',
    description: 'Active outdoor school commutes, developing lung capacity.',
    icon: 'GraduationCap',
    selected: true,
    sensitivityLevel: 'High',
    recommendedThresholdAQI: 100,
  },
  {
    id: 'elderly',
    category: 'elderly',
    title: 'Elderly Parents / Seniors (65+ yrs)',
    description: 'Vulnerable to systemic vascular inflammation and arterial stiffness.',
    icon: 'HeartHandshake',
    selected: true,
    sensitivityLevel: 'Extremely Vulnerable',
    recommendedThresholdAQI: 75,
  },
  {
    id: 'asthma',
    category: 'asthma',
    title: 'Asthma / Bronchitis / Respiratory',
    description: 'Hyper-reactive airways susceptible to acute bronchospasms.',
    icon: 'Activity',
    selected: true,
    sensitivityLevel: 'Extremely Vulnerable',
    recommendedThresholdAQI: 60,
  },
  {
    id: 'cardiac',
    category: 'cardiac',
    title: 'Cardiovascular / Hypertension',
    description: 'PM2.5 triggers plaque instability and microvascular strain.',
    icon: 'HeartPulse',
    selected: false,
    sensitivityLevel: 'High',
    recommendedThresholdAQI: 80,
  },
  {
    id: 'pregnant',
    category: 'pregnant',
    title: 'Expectant Mothers / Pregnancy',
    description: 'PM2.5 penetrates placental barrier; fetal growth protection needed.',
    icon: 'ShieldAlert',
    selected: false,
    sensitivityLevel: 'High',
    recommendedThresholdAQI: 60,
  },
  {
    id: 'athletes',
    category: 'athletes',
    title: 'Outdoor Runners & Athletes',
    description: 'Minute ventilation exceeds 70L/min during workouts.',
    icon: 'Zap',
    selected: false,
    sensitivityLevel: 'Medium',
    recommendedThresholdAQI: 150,
  },
  {
    id: 'pets',
    category: 'pets',
    title: 'Domestic Pets (Dogs & Cats)',
    description: 'Close proximity to ground dust resuspension and tailpipe height.',
    icon: 'Dog',
    selected: false,
    sensitivityLevel: 'Medium',
    recommendedThresholdAQI: 150,
  },
  {
    id: 'healthy_adults',
    category: 'healthy_adults',
    title: 'Healthy Adults (18-64 yrs)',
    description: 'Standard physiological resilience; avoid prolonged toxic smog.',
    icon: 'User',
    selected: true,
    sensitivityLevel: 'Low',
    recommendedThresholdAQI: 200,
  },
];

interface AirWiseContextType {
  activeLocality: IndianLocality;
  activeStation: MonitoringStation;
  airQualityData: AirQualityData | null;
  householdMembers: HouseholdMember[];
  dataMode: 'live' | 'cached' | 'demo';
  isLoading: boolean;
  isLocating: boolean;
  error: string | null;
  selectLocality: (locality: IndianLocality) => void;
  selectStation: (station: MonitoringStation) => void;
  useDeviceLocation: () => Promise<void>;
  toggleHouseholdMember: (id: string) => void;
  setDataMode: (mode: 'live' | 'cached' | 'demo') => void;
  refreshData: () => Promise<void>;
}

const AirWiseContext = createContext<AirWiseContextType | undefined>(undefined);

export function AirWiseProvider({ children }: { children: ReactNode }) {
  const [activeLocality, setActiveLocality] = useState<IndianLocality>(POPULAR_LOCALITIES[0]); // Anand Vihar, Delhi
  const [activeStation, setActiveStation] = useState<MonitoringStation>(POPULAR_LOCALITIES[0].nearestStation);
  const [airQualityData, setAirQualityData] = useState<AirQualityData | null>(null);
  const [householdMembers, setHouseholdMembers] = useState<HouseholdMember[]>(INITIAL_HOUSEHOLD_MEMBERS);
  const [dataMode, setDataModeState] = useState<'live' | 'cached' | 'demo'>('live');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isLocating, setIsLocating] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Load air quality data whenever active station or dataMode changes
  const loadAirQuality = useCallback(async (station: MonitoringStation, mode: 'live' | 'cached' | 'demo') => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getStationAirQuality(station.id, mode);
      // Ensure distance is preserved
      if (station.distanceKm !== undefined) {
        data.station.distanceKm = station.distanceKm;
      }
      setAirQualityData(data);
    } catch (err: any) {
      console.error('Failed to load air quality data:', err);
      setError('Unable to fetch live monitoring station metrics. Serving cached sensor observation.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAirQuality(activeStation, dataMode);
  }, [activeStation, dataMode, loadAirQuality]);

  const selectLocality = useCallback((locality: IndianLocality) => {
    setActiveLocality(locality);
    const stationWithDistance = {
      ...locality.nearestStation,
      distanceKm: calculateDistanceKm(
        locality.coordinates.lat,
        locality.coordinates.lng,
        locality.nearestStation.coordinates.lat,
        locality.nearestStation.coordinates.lng
      ),
    };
    setActiveStation(stationWithDistance);
  }, []);

  const selectStation = useCallback((station: MonitoringStation) => {
    setActiveStation(station);
  }, []);

  const useDeviceLocation = useCallback(async () => {
    if (typeof window === 'undefined' || !navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      return;
    }

    setIsLocating(true);
    setError(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const { station, distanceKm } = findNearestStation(latitude, longitude);

        const customLocality: IndianLocality = {
          name: `Current Location (${latitude.toFixed(3)}°N, ${longitude.toFixed(3)}°E)`,
          city: station.city,
          state: station.state,
          pinCodes: [station.pinCode],
          coordinates: { lat: latitude, lng: longitude },
          nearestStation: { ...station, distanceKm },
          zoneType: 'Residential Suburban',
          typicalWinterAQI: 300,
          prominentLocalSources: ['Nearby urban vehicular flow', 'Local ambient surface inversion'],
        };

        setActiveLocality(customLocality);
        setActiveStation({ ...station, distanceKm });
        setIsLocating(false);
      },
      (err) => {
        console.warn('Geolocation error:', err.message);
        setError('Location permission denied or unavailable. You can search by locality or PIN code instead.');
        setIsLocating(false);
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  }, []);

  const toggleHouseholdMember = useCallback((id: string) => {
    setHouseholdMembers((prev) =>
      prev.map((m) => (m.id === id ? { ...m, selected: !m.selected } : m))
    );
  }, []);

  const setDataMode = useCallback((mode: 'live' | 'cached' | 'demo') => {
    setDataModeState(mode);
  }, []);

  const refreshData = useCallback(async () => {
    await loadAirQuality(activeStation, dataMode);
  }, [activeStation, dataMode, loadAirQuality]);

  return (
    <AirWiseContext.Provider
      value={{
        activeLocality,
        activeStation,
        airQualityData,
        householdMembers,
        dataMode,
        isLoading,
        isLocating,
        error,
        selectLocality,
        selectStation,
        useDeviceLocation,
        toggleHouseholdMember,
        setDataMode,
        refreshData,
      }}
    >
      {children}
    </AirWiseContext.Provider>
  );
}

export function useAirWise() {
  const context = useContext(AirWiseContext);
  if (!context) {
    throw new Error('useAirWise must be used within an AirWiseProvider');
  }
  return context;
}
