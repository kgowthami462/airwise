'use client';

import React, { useState } from 'react';
import { 
  Wind, 
  AlertTriangle, 
  Thermometer, 
  Droplets, 
  Compass, 
  Eye, 
  ShieldCheck, 
  CheckCircle2, 
  Info,
  Clock,
  Radio,
  Activity,
  Layers,
  ChevronRight,
  TrendingDown,
  TrendingUp,
  MapPin
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  BarChart, 
  Bar, 
  Cell 
} from 'recharts';
import { useAirWise } from '@/context/AirWiseContext';

export default function AirQualityDashboard() {
  const { 
    activeLocality, 
    activeStation, 
    airQualityData, 
    dataMode, 
    isLoading 
  } = useAirWise();

  const [activeChartTab, setActiveChartTab] = useState<'diurnal' | 'weekly'>('diurnal');

  if (isLoading || !airQualityData) {
    return (
      <div className="py-20 flex flex-col items-center justify-center text-forest-800">
        <div className="w-12 h-12 rounded-full border-4 border-sage-300 border-t-forest-700 animate-spin mb-4" />
        <p className="text-sm font-semibold">Connecting to CPCB Monitoring Station telemetry...</p>
        <p className="text-xs text-sage-600 mt-1">Retrieving PM2.5, PM10, meteorological, and historical records</p>
      </div>
    );
  }

  const { 
    aqi, 
    category, 
    color, 
    textColor, 
    bgColor, 
    borderColor, 
    prominentPollutant, 
    healthAdvisory, 
    immediateActions, 
    maskRecommendation, 
    outdoorActivitySafety, 
    purifierRecommendation, 
    pollutants, 
    weather, 
    hourlyTrends, 
    dailyTrends, 
    dataSourceAttribution, 
    lastUpdated 
  } = airQualityData;

  // Formatting date
  const updatedTime = new Date(lastUpdated).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Station Context Banner & Emergency Warning */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-sage-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="text-xs font-bold uppercase tracking-wider text-forest-700 bg-forest-100 px-2.5 py-0.5 rounded-full">
              {activeLocality.zoneType}
            </span>
            <span className="text-xs text-sage-600 font-medium">
              Nearest Station: <strong>{activeStation.name}</strong>
            </span>
            {activeStation.distanceKm !== undefined && (
              <span className="text-xs text-forest-600 bg-sage-100 px-2 py-0.5 rounded-full font-medium">
                {activeStation.distanceKm} km away
              </span>
            )}
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-forest-950">
            {activeLocality.name}, {activeLocality.city}
          </h1>
          <p className="text-xs text-forest-600 mt-0.5">
            Real-time telemetry via {dataSourceAttribution}
          </p>
        </div>

        {/* Data Mode & Freshness Pill */}
        <div className="flex flex-col sm:items-end gap-1.5 flex-shrink-0">
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full border ${
                dataMode === 'live'
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                  : dataMode === 'cached'
                  ? 'bg-amber-50 text-amber-800 border-amber-300'
                  : 'bg-blue-50 text-blue-800 border-blue-300'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  dataMode === 'live' ? 'bg-emerald-500 animate-pulse' : dataMode === 'cached' ? 'bg-amber-500' : 'bg-blue-500'
                }`}
              />
              <span className="capitalize">{dataMode} Station Telemetry</span>
            </span>
          </div>
          <span className="text-[11px] text-sage-500">
            Observation logged at {updatedTime} IST
          </span>
        </div>
      </div>

      {/* Hero Card: Primary AQI Metric & Health Directive */}
      <div className={`rounded-2xl p-6 sm:p-8 border shadow-sm transition-all ${bgColor} ${borderColor}`}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left: AQI Number & Category */}
          <div className="lg:col-span-5 flex flex-col sm:flex-row items-center sm:items-start gap-6 text-center sm:text-left">
            <div 
              className="w-32 h-32 sm:w-36 sm:h-36 rounded-3xl flex flex-col items-center justify-center text-white shadow-lg flex-shrink-0"
              style={{ backgroundColor: color }}
            >
              <span className="text-xs font-semibold uppercase tracking-widest opacity-90">National AQI</span>
              <span className="text-5xl sm:text-6xl font-black tracking-tight">{aqi}</span>
              <span className="text-[11px] font-medium opacity-85 mt-0.5">CPCB NAQI</span>
            </div>

            <div className="space-y-2">
              <div className="inline-block">
                <span 
                  className="text-sm sm:text-base font-extrabold uppercase tracking-wide px-3 py-1 rounded-lg text-white shadow-sm inline-block"
                  style={{ backgroundColor: color }}
                >
                  {category}
                </span>
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-forest-950 leading-snug">
                {healthAdvisory}
              </h2>
              <div className="flex items-center gap-2 text-xs font-semibold text-forest-800 pt-1">
                <Layers className="w-4 h-4 text-forest-700" />
                <span>
                  Prominent Driver:{' '}
                  <strong className="uppercase underline decoration-forest-400">
                    {pollutants[prominentPollutant].fullName}
                  </strong>
                </span>
              </div>
            </div>
          </div>

          {/* Right: Prescriptive Action Triage */}
          <div className="lg:col-span-7 bg-white/90 backdrop-blur-sm rounded-xl p-5 border border-sage-200/80 shadow-sm space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-forest-800 flex items-center gap-2 border-b border-sage-200 pb-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              Immediate Household Directives
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3 rounded-lg bg-sage-50 border border-sage-200">
                <div className="text-[11px] text-forest-600 font-semibold mb-1">Mask Protection</div>
                <div className="font-bold text-forest-900 leading-tight">{maskRecommendation}</div>
              </div>
              <div className="p-3 rounded-lg bg-sage-50 border border-sage-200">
                <div className="text-[11px] text-forest-600 font-semibold mb-1">Outdoor Safety</div>
                <div className="font-bold text-forest-900 leading-tight">{outdoorActivitySafety}</div>
              </div>
              <div className="p-3 rounded-lg bg-sage-50 border border-sage-200">
                <div className="text-[11px] text-forest-600 font-semibold mb-1">Air Purifier Setting</div>
                <div className="font-bold text-forest-900 leading-tight">{purifierRecommendation}</div>
              </div>
            </div>

            <div className="space-y-1.5 pt-1">
              {immediateActions.map((action, idx) => (
                <div key={idx} className="flex items-start gap-2 text-xs text-forest-900">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0 mt-0.5" />
                  <span>{action}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Pollutant Matrix Breakdown */}
      <div className="bg-white rounded-2xl p-6 border border-sage-200 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-sage-200 pb-3">
          <div>
            <h3 className="text-base font-bold text-forest-900 flex items-center gap-2">
              <Activity className="w-5 h-5 text-emerald-600" />
              Criteria Pollutant Concentrations
            </h3>
            <p className="text-xs text-forest-600">
              Evaluated against Indian Central Pollution Control Board (CPCB) 24-hour statutory safe limits
            </p>
          </div>
          <span className="text-[11px] font-semibold text-sage-600 bg-sage-100 px-2.5 py-1 rounded-full self-start sm:self-auto">
            Micrograms per cubic meter (µg/m³)
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {(Object.keys(pollutants) as Array<keyof typeof pollutants>).map((key) => {
            const p = pollutants[key];
            const isCritical = p.percentOfLimit > 100;

            return (
              <div 
                key={p.code} 
                className="p-4 rounded-xl border border-sage-200 hover:border-sage-300 transition-all bg-ivory-50/60 space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs font-bold text-forest-950 uppercase">{p.name}</span>
                    <div className="text-[11px] text-forest-600 line-clamp-1">{p.fullName}</div>
                  </div>
                  <div className="text-right">
                    <span className="text-lg font-black text-forest-950">{p.value}</span>
                    <span className="text-xs text-sage-600 ml-1">{p.unit}</span>
                  </div>
                </div>

                {/* Limit Progress Bar */}
                <div>
                  <div className="flex justify-between text-[11px] text-forest-700 font-semibold mb-1">
                    <span>CPCB Limit: {p.safeLimit24h} {p.unit}</span>
                    <span className={isCritical ? 'text-rose-700 font-bold' : 'text-emerald-700'}>
                      {p.percentOfLimit}% of safe limit
                    </span>
                  </div>
                  <div className="w-full h-2 bg-sage-200 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-500 ${
                        p.percentOfLimit <= 100 
                          ? 'bg-emerald-500' 
                          : p.percentOfLimit <= 250 
                          ? 'bg-amber-500' 
                          : 'bg-rose-600'
                      }`}
                      style={{ width: `${Math.min(p.percentOfLimit, 100)}%` }}
                    />
                  </div>
                </div>

                <p className="text-[11px] text-forest-600 leading-tight pt-1">
                  <strong>Impact:</strong> {p.healthImpact}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Atmospheric & Thermal Inversion Conditions */}
      <div className="bg-white rounded-2xl p-6 border border-sage-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-sage-200 pb-3">
          <div>
            <h3 className="text-base font-bold text-forest-900 flex items-center gap-2">
              <Thermometer className="w-5 h-5 text-emerald-600" />
              Meteorology & Thermal Inversion Trap
            </h3>
            <p className="text-xs text-forest-600">
              Atmospheric boundary conditions governing urban smog dispersion
            </p>
          </div>
          <span 
            className={`text-xs font-bold px-3 py-1 rounded-full ${
              weather.inversionRisk === 'Severe' 
                ? 'bg-rose-100 text-rose-800 border border-rose-300'
                : weather.inversionRisk === 'High'
                ? 'bg-orange-100 text-orange-800 border border-orange-300'
                : 'bg-emerald-100 text-emerald-800 border border-emerald-300'
            }`}
          >
            {weather.inversionRisk} Inversion Risk
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
          <div className="p-3.5 rounded-xl bg-sage-50 border border-sage-200">
            <Thermometer className="w-5 h-5 text-forest-700 mx-auto mb-1" />
            <div className="text-xs text-forest-600 font-medium">Temperature</div>
            <div className="text-lg font-bold text-forest-900">{weather.temperature}°C</div>
            <div className="text-[10px] text-sage-600">Dew Point: {weather.dewPoint}°C</div>
          </div>

          <div className="p-3.5 rounded-xl bg-sage-50 border border-sage-200">
            <Droplets className="w-5 h-5 text-forest-700 mx-auto mb-1" />
            <div className="text-xs text-forest-600 font-medium">Relative Humidity</div>
            <div className="text-lg font-bold text-forest-900">{weather.humidity}%</div>
            <div className="text-[10px] text-sage-600">Aerosol trapping</div>
          </div>

          <div className="p-3.5 rounded-xl bg-sage-50 border border-sage-200">
            <Compass className="w-5 h-5 text-forest-700 mx-auto mb-1" />
            <div className="text-xs text-forest-600 font-medium">Wind Vector</div>
            <div className="text-lg font-bold text-forest-900">{weather.windSpeed} km/h</div>
            <div className="text-[10px] text-sage-600">Direction: {weather.windDirection}</div>
          </div>

          <div className="p-3.5 rounded-xl bg-sage-50 border border-sage-200">
            <Eye className="w-5 h-5 text-forest-700 mx-auto mb-1" />
            <div className="text-xs text-forest-600 font-medium">Surface Visibility</div>
            <div className="text-lg font-bold text-forest-900">{weather.visibilityKm} km</div>
            <div className="text-[10px] text-sage-600">{weather.condition}</div>
          </div>
        </div>

        <div className="bg-sage-50/80 rounded-xl p-3.5 border border-sage-200 text-xs text-forest-800 leading-relaxed flex items-start gap-2.5">
          <Info className="w-4 h-4 text-emerald-700 flex-shrink-0 mt-0.5" />
          <p>
            <strong>Thermal Inversion Science:</strong> During cold winter nights and mornings, the ground cools rapidly, cooling the adjacent air layer. Warm air sits atop this cold layer, acting like a lid that traps vehicular emissions, dust, and smoke below 200 meters. The lid begins lifting between 12:30 PM and 3:30 PM under solar heating.
          </p>
        </div>
      </div>

      {/* Historical Air Quality Trends (Recharts) */}
      <div className="bg-white rounded-2xl p-6 border border-sage-200 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-sage-200 pb-3">
          <div>
            <h3 className="text-base font-bold text-forest-900">
              Air Quality Trends & Diurnal Cycles
            </h3>
            <p className="text-xs text-forest-600">
              Identify low-pollution windows and recurring rush-hour spikes
            </p>
          </div>

          <div className="flex items-center gap-1 bg-sage-100 p-1 rounded-xl self-start sm:self-auto text-xs font-semibold" role="tablist" aria-label="Chart view options">
            <button
              onClick={() => setActiveChartTab('diurnal')}
              role="tab"
              aria-pressed={activeChartTab === 'diurnal'}
              className={`px-3 py-1.5 rounded-lg transition ${
                activeChartTab === 'diurnal'
                  ? 'bg-forest-700 text-white shadow-sm'
                  : 'text-forest-700 hover:text-forest-900'
              }`}
            >
              24-Hour Diurnal Curve
            </button>
            <button
              onClick={() => setActiveChartTab('weekly')}
              role="tab"
              aria-pressed={activeChartTab === 'weekly'}
              className={`px-3 py-1.5 rounded-lg transition ${
                activeChartTab === 'weekly'
                  ? 'bg-forest-700 text-white shadow-sm'
                  : 'text-forest-700 hover:text-forest-900'
              }`}
            >
              7-Day Trend
            </button>
          </div>
        </div>

        {/* Charts Container */}
        <div className="h-72 w-full pt-2" aria-label={activeChartTab === 'diurnal' ? '24-hour diurnal air quality chart' : '7-day air quality trend chart'}>
          {activeChartTab === 'diurnal' ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={hourlyTrends} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="aqiGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#EF4444" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#F59E0B" stopOpacity={0.05} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="time" stroke="#52796F" fontSize={11} tickLine={false} />
                <YAxis stroke="#52796F" fontSize={11} domain={[0, 'auto']} tickLine={false} />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="bg-forest-900 text-white p-3 rounded-xl shadow-lg text-xs space-y-1">
                          <div className="font-bold border-b border-forest-700 pb-1 flex justify-between gap-4">
                            <span>Time: {data.time}</span>
                            <span className="text-amber-300 font-semibold">{data.category}</span>
                          </div>
                          <div>AQI: <strong className="text-white">{data.aqi}</strong></div>
                          <div>PM2.5: <strong>{data.pm25} µg/m³</strong></div>
                          <div>PM10: <strong>{data.pm10} µg/m³</strong></div>
                          {data.isInversionPeak && (
                            <div className="text-[10px] text-rose-300 font-medium pt-0.5">
                              ⚠️ Morning Inversion Spike Window
                            </div>
                          )}
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Area 
                  type="monotone" 
                  dataKey="aqi" 
                  stroke="#DC2626" 
                  strokeWidth={2.5} 
                  fillOpacity={1} 
                  fill="url(#aqiGradient)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dailyTrends} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="dayName" stroke="#52796F" fontSize={11} tickLine={false} />
                <YAxis stroke="#52796F" fontSize={11} domain={[0, 'auto']} tickLine={false} />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="bg-forest-900 text-white p-3 rounded-xl shadow-lg text-xs space-y-1">
                          <div className="font-bold border-b border-forest-700 pb-1">
                            {data.dayName} ({data.date})
                          </div>
                          <div>Average AQI: <strong className="text-emerald-300">{data.avgAqi}</strong></div>
                          <div>Daily Peak: <strong className="text-rose-300">{data.maxAqi}</strong></div>
                          <div>Daily Minimum: <strong className="text-lime-300">{data.minAqi}</strong></div>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar dataKey="avgAqi" radius={[6, 6, 0, 0]}>
                  {dailyTrends.map((entry, index) => {
                    const barColor = entry.avgAqi > 400 ? '#991B1B' : entry.avgAqi > 300 ? '#EF4444' : entry.avgAqi > 200 ? '#F97316' : '#F59E0B';
                    return <Cell key={`cell-${index}`} fill={barColor} />;
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between text-xs text-forest-700 pt-2 border-t border-sage-100 gap-2">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
              <span>Morning Inversion Trap: 06:00 - 09:30</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              <span>Safest Window: 13:00 - 15:30</span>
            </span>
          </div>
          <span className="text-[11px] text-sage-500">
            Source: CPCB Continuous Air Monitoring Log
          </span>
        </div>
      </div>
    </div>
  );
}
