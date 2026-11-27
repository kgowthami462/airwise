import { describe, it, expect } from 'vitest';
import { findNearestStation, calculateDistanceKm } from '../constants/indianStations';
import { generateDiurnalReadings, getStationAirQuality } from '../services/cpcbService';

describe('CPCB Monitoring Station Resolution & Telemetry', () => {
  it('correctly calculates Haversine distance between coordinates', () => {
    // Anand Vihar (28.6469, 77.3160) to Connaught Place (28.6304, 77.2177) is ~9.7 km
    const dist = calculateDistanceKm(28.6469, 77.3160, 28.6304, 77.2177);
    expect(dist).toBeGreaterThan(8);
    expect(dist).toBeLessThan(12);
  });

  it('locates the nearest monitoring station for a given latitude and longitude', () => {
    // Coordinates near Bandra, Mumbai
    const { station, distanceKm } = findNearestStation(19.0600, 72.8600);
    expect(station.city).toBe('Mumbai');
    expect(station.id).toBe('mumbai-bkc');
    expect(distanceKm).toBeLessThan(3);
  });

  it('generates authentic diurnal winter curve with morning peak inversion', () => {
    const diurnal = generateDiurnalReadings(300, 180, 260);
    expect(diurnal).toHaveLength(12);

    // Morning readings (06:00 & 08:00) should be higher than afternoon (14:00)
    const morning8AM = diurnal.find((d) => d.time === '08:00');
    const afternoon2PM = diurnal.find((d) => d.time === '14:00');

    expect(morning8AM).toBeDefined();
    expect(afternoon2PM).toBeDefined();
    expect(morning8AM!.aqi).toBeGreaterThan(afternoon2PM!.aqi);
    expect(morning8AM!.isInversionPeak).toBe(true);
  });

  it('retrieves station telemetry with complete pollutant matrix', async () => {
    const data = await getStationAirQuality('delhi-anand-vihar');
    expect(data.station.id).toBe('delhi-anand-vihar');
    expect(data.aqi).toBeGreaterThan(200);
    expect(data.pollutants.pm25.value).toBeGreaterThan(0);
    expect(data.pollutants.pm10.value).toBeGreaterThan(0);
    expect(data.dataSourceAttribution).toContain('Continuous Ambient Air Quality Monitoring');
  });
});
