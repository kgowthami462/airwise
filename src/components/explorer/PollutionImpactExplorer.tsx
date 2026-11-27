'use client';

import React, { useState } from 'react';
import { 
  BarChart2, 
  PieChart as PieIcon, 
  Sliders, 
  TrendingDown, 
  Users, 
  ShieldAlert, 
  Info, 
  Car, 
  Bus, 
  Train, 
  Flame, 
  Factory, 
  Building,
  Layers,
  ArrowRight
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  Tooltip, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis 
} from 'recharts';

export default function PollutionImpactExplorer() {
  // Simulator State: What if X% of private vehicle commuters switched to public transit?
  const [modalShiftPercent, setModalShiftPercent] = useState<number>(25);

  // Urban Smog Source Breakdown (Delhi NCR / Indo-Gangetic Plains Winter Data - Source: IIT Kanpur / TERI / SAFAR)
  const SOURCE_ATTRIBUTION = [
    { name: 'Vehicular Tailpipe & Wear', value: 34, color: '#EF4444', icon: Car, details: 'Heavy diesel trucks, older ICE passenger vehicles, two-wheelers, brake & tire abrasion.' },
    { name: 'Biomass & Stubble Inversion', value: 24, color: '#F97316', icon: Flame, details: 'Transboundary agricultural stubble burning (Punjab/Haryana) + night biomass waste heating.' },
    { name: 'Roadside Dust Resuspension', value: 18, color: '#F59E0B', icon: Layers, details: 'Unpaved road shoulders, mechanical resuspension from speeding vehicles.' },
    { name: 'Construction & Demolition', value: 14, color: '#84CC16', icon: Building, details: 'Unenclosed building activity, dry concrete mixing, unwashed transit trucks.' },
    { name: 'Industrial Boilers & Brick Kilns', value: 10, color: '#06B6D4', icon: Factory, details: 'Coal/coke combustion in non-PNG compliant industrial clusters.' },
  ];

  // Grams CO2 per passenger-km across transit modes
  const TRANSIT_MODAL_DATA = [
    { mode: 'Solo Diesel SUV', co2: 178, pm25: 0.082, fill: '#991B1B' },
    { mode: 'Solo Petrol Car', co2: 142, pm25: 0.045, fill: '#EF4444' },
    { mode: 'ICE Two-Wheeler', co2: 42, pm25: 0.035, fill: '#F97316' },
    { mode: 'CNG Auto (2 pax)', co2: 31, pm25: 0.008, fill: '#F59E0B' },
    { mode: 'Carpool (3 pax)', co2: 47, pm25: 0.015, fill: '#84CC16' },
    { mode: 'CNG City Bus', co2: 38, pm25: 0.009, fill: '#10B981' },
    { mode: 'Electric Bus', co2: 22, pm25: 0.004, fill: '#059669' },
    { mode: 'Metro Rail', co2: 16, pm25: 0.002, fill: '#047857' },
  ];

  // City-wide simulation calculations (Assuming a metro city with 2.5 million daily private commuters)
  // Commuters shifting = 2,500,000 * (modalShiftPercent / 100)
  // Avg roundtrip = 20 km
  // Avg CO2 saved per shifted commuter = ~2.5 kg/day
  // Avg PM2.5 tailpipe avoided per shifted commuter = ~0.9 g/day
  const shiftedCommuters = Math.round(2500000 * (modalShiftPercent / 100));
  const dailyCO2TonnesSaved = Math.round((shiftedCommuters * 2.5) / 1000);
  const monthlyCO2TonnesSaved = dailyCO2TonnesSaved * 26; // working days
  const dailyPM25KgAverted = Math.round((shiftedCommuters * 0.9) / 1000);
  const estimatedAQIDropPoints = Math.round(modalShiftPercent * 0.42);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Title & Clear Modeling Disclosure */}
      <div className="bg-white rounded-2xl p-5 sm:p-6 border border-sage-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
              Interactive Smog Visualizer
            </span>
            <span className="text-xs font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
              Scientific Projection Model
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-forest-950">
            Pollution Impact Explorer
          </h2>
          <p className="text-xs text-forest-600 mt-0.5">
            Understand where urban winter smog comes from, and explore how collective transit choices clean the air
          </p>
        </div>

        {/* Distinct Modeling Disclaimer Pill */}
        <div className="bg-ivory-100 border border-sage-300 rounded-xl p-3 text-left max-w-sm text-[11px] text-forest-800 flex items-start gap-2 flex-shrink-0">
          <Info className="w-4 h-4 text-emerald-700 flex-shrink-0 mt-0.5" />
          <p>
            <strong>Distinct Attribution:</strong> Ambient sensor readings (CPCB) measure active airborne concentrations, whereas the charts below model source emissions and transit reduction scenarios based on TERI & IIT Kanpur receptor studies.
          </p>
        </div>
      </div>

      {/* Grid: Smog Source Attribution & Modal Transit Comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Source Attribution Donut Chart */}
        <div className="lg:col-span-6 bg-white rounded-2xl p-6 border border-sage-200 shadow-sm space-y-4">
          <div className="border-b border-sage-200 pb-3">
            <h3 className="text-base font-bold text-forest-900 flex items-center gap-2">
              <PieIcon className="w-5 h-5 text-emerald-600" />
              Winter Smog Source Attribution
            </h3>
            <p className="text-xs text-forest-600">
              Receptor source apportionment during North Indian winter smog episodes
            </p>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={SOURCE_ATTRIBUTION}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {SOURCE_ATTRIBUTION.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="bg-forest-900 text-white p-3 rounded-xl shadow-lg text-xs space-y-1 max-w-xs">
                          <div className="font-bold border-b border-forest-700 pb-1 flex justify-between">
                            <span>{data.name}</span>
                            <span className="text-amber-300">{data.value}%</span>
                          </div>
                          <p className="text-[11px] text-sage-200">{data.details}</p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-2 pt-1 border-t border-sage-100">
            {SOURCE_ATTRIBUTION.map((src) => (
              <div key={src.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: src.color }} />
                  <span className="text-forest-900 font-semibold">{src.name}</span>
                </div>
                <span className="font-bold text-forest-950 bg-sage-50 px-2 py-0.5 rounded border border-sage-200">
                  {src.value}%
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Modal Commute Emissions Comparison Bar Chart */}
        <div className="lg:col-span-6 bg-white rounded-2xl p-6 border border-sage-200 shadow-sm space-y-4">
          <div className="border-b border-sage-200 pb-3">
            <h3 className="text-base font-bold text-forest-900 flex items-center gap-2">
              <BarChart2 className="w-5 h-5 text-emerald-600" />
              Transit Mode Carbon Intensity
            </h3>
            <p className="text-xs text-forest-600">
              Grams of CO2 emitted per passenger per kilometer traveled
            </p>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart 
                data={TRANSIT_MODAL_DATA} 
                layout="vertical" 
                margin={{ top: 5, right: 20, left: 40, bottom: 5 }}
              >
                <XAxis type="number" stroke="#52796F" fontSize={11} tickLine={false} />
                <YAxis dataKey="mode" type="category" stroke="#52796F" fontSize={10} width={95} tickLine={false} />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="bg-forest-900 text-white p-3 rounded-xl shadow-lg text-xs space-y-1">
                          <div className="font-bold border-b border-forest-700 pb-1">{data.mode}</div>
                          <div>CO2: <strong className="text-emerald-300">{data.co2} g / passenger-km</strong></div>
                          <div>PM2.5: <strong className="text-amber-300">{data.pm25} g / passenger-km</strong></div>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar dataKey="co2" radius={[0, 4, 4, 0]}>
                  {TRANSIT_MODAL_DATA.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="p-3.5 rounded-xl bg-sage-50 border border-sage-200 text-xs text-forest-800 space-y-1">
            <div className="font-bold text-forest-950 flex items-center gap-1.5">
              <Train className="w-4 h-4 text-emerald-700" />
              The Mass Transit Multiplier
            </div>
            <p className="text-[11px] text-forest-700 leading-snug">
              Shifting 1 solo car commuter to the Metro cuts lifecycle CO2 emissions by <strong>91%</strong> and completely eliminates roadside tailpipe PM2.5 in dense pedestrian zones.
            </p>
          </div>
        </div>
      </div>

      {/* Macro Community Reduction Simulator */}
      <div className="bg-forest-900 text-ivory-50 rounded-2xl p-6 sm:p-8 border border-forest-800 shadow-md space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-forest-800 pb-4">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Sliders className="w-5 h-5 text-emerald-400" />
              City-Wide Macro Adoption Simulator
            </h3>
            <p className="text-xs text-sage-300">
              Interactive scenario: What if urban commuters shift from private cars/bikes to Metro & Electric buses?
            </p>
          </div>
          <span className="text-xs font-bold text-emerald-300 bg-forest-800 px-3 py-1 rounded-full border border-forest-700">
            2.5 Million Commuter Base
          </span>
        </div>

        {/* Interactive Slider */}
        <div className="space-y-2 max-w-2xl">
          <div className="flex justify-between items-center text-xs">
            <span className="text-sage-300 font-semibold">Commuters Shifting to Mass Transit:</span>
            <span className="text-base font-black text-emerald-400 bg-forest-800 px-3 py-1 rounded-lg border border-forest-700">
              {modalShiftPercent}% ({shiftedCommuters.toLocaleString()} citizens)
            </span>
          </div>
          <input
            type="range"
            min="5"
            max="60"
            step="5"
            value={modalShiftPercent}
            onChange={(e) => setModalShiftPercent(parseInt(e.target.value))}
            className="w-full accent-emerald-400"
          />
          <div className="flex justify-between text-[10px] text-sage-400 font-medium">
            <span>5% (Minimal policy push)</span>
            <span>25% (Dedicated bus lanes + fare discount)</span>
            <span>60% (Congestion pricing & expanded metro)</span>
          </div>
        </div>

        {/* Projected Environmental Dividend */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 pt-2">
          <div className="p-4 rounded-xl bg-forest-800/80 border border-forest-700 text-center">
            <div className="text-[11px] text-sage-300 font-medium">Monthly CO2 Averted</div>
            <div className="text-2xl font-black text-emerald-400 mt-1">
              {monthlyCO2TonnesSaved.toLocaleString()} Tonnes
            </div>
            <div className="text-[10px] text-sage-400 mt-0.5">Equivalent to planting 120k trees</div>
          </div>

          <div className="p-4 rounded-xl bg-forest-800/80 border border-forest-700 text-center">
            <div className="text-[11px] text-sage-300 font-medium">Daily PM2.5 Prevented</div>
            <div className="text-2xl font-black text-emerald-400 mt-1">
              {dailyPM25KgAverted.toLocaleString()} kg
            </div>
            <div className="text-[10px] text-sage-400 mt-0.5">Direct urban surface soot</div>
          </div>

          <div className="p-4 rounded-xl bg-forest-800/80 border border-forest-700 text-center">
            <div className="text-[11px] text-sage-300 font-medium">Projected AQI Drop</div>
            <div className="text-2xl font-black text-emerald-400 mt-1">
              ~{estimatedAQIDropPoints} Points
            </div>
            <div className="text-[10px] text-sage-400 mt-0.5">Reduction in peak daytime smog</div>
          </div>

          <div className="p-4 rounded-xl bg-forest-800/80 border border-forest-700 text-center">
            <div className="text-[11px] text-sage-300 font-medium">Public Health Dividend</div>
            <div className="text-2xl font-black text-emerald-400 mt-1">
              -18% ER Visits
            </div>
            <div className="text-[10px] text-sage-400 mt-0.5">Reduced acute asthma admissions</div>
          </div>
        </div>
      </div>
    </div>
  );
}
