'use client';

import React, { useState, useMemo } from 'react';
import { 
  Compass, 
  Car, 
  Bike, 
  Train, 
  Bus, 
  Footprints, 
  Leaf, 
  ShieldCheck, 
  TrendingDown, 
  IndianRupee, 
  HelpCircle, 
  CheckCircle, 
  ChevronRight,
  Flame,
  Clock,
  Info,
  Sliders
} from 'lucide-react';
import { useAirWise } from '@/context/AirWiseContext';
import { CommuteMode, DailyPlannerInput } from '@/types';
import { 
  COMMUTE_MODES_METADATA, 
  SCIENTIFIC_SOURCES_AND_ASSUMPTIONS, 
  calculateDailyPlan 
} from '@/lib/emissionCalculator';

export default function LowEmissionDailyPlanner() {
  const { airQualityData } = useAirWise();
  const currentAQI = airQualityData?.aqi || 360;

  // Form State
  const [commuteMode, setCommuteMode] = useState<CommuteMode>('petrol_car');
  const [distanceKm, setDistanceKm] = useState<number>(14);
  const [passengers, setPassengers] = useState<number>(1);
  const [outdoorTime, setOutdoorTime] = useState<string>('early_morning');
  const [outdoorType, setOutdoorType] = useState<DailyPlannerInput['outdoorActivityType']>('running_sports');
  const [hasHEPA, setHasHEPA] = useState<boolean>(true);
  const [cookingFuel, setCookingFuel] = useState<DailyPlannerInput['cookingFuel']>('lpg_piped_gas');
  const [showAssumptionsModal, setShowAssumptionsModal] = useState<boolean>(false);

  // Compute results dynamically
  const planOutput = useMemo(() => {
    return calculateDailyPlan(
      {
        currentCommuteMode: commuteMode,
        distanceKm,
        passengers,
        plannedOutdoorTime: outdoorTime,
        outdoorActivityType: outdoorType,
        hasHEPAAtHome: hasHEPA,
        cookingFuel,
      },
      currentAQI
    );
  }, [commuteMode, distanceKm, passengers, outdoorTime, outdoorType, hasHEPA, cookingFuel, currentAQI]);

  const commuteModesList: { mode: CommuteMode; label: string; icon: any }[] = [
    { mode: 'petrol_car', label: 'Petrol Car', icon: Car },
    { mode: 'diesel_suv', label: 'Diesel SUV', icon: Car },
    { mode: 'ice_two_wheeler', label: 'Petrol Bike / Scooter', icon: Bike },
    { mode: 'ev_car', label: 'Electric Car (EV)', icon: Car },
    { mode: 'ev_two_wheeler', label: 'Electric Scooter', icon: Bike },
    { mode: 'cng_auto', label: 'CNG Auto-Rickshaw', icon: Car },
    { mode: 'metro_train', label: 'Rapid Metro Rail', icon: Train },
    { mode: 'electric_bus', label: 'Electric City Bus', icon: Bus },
    { mode: 'cng_bus', label: 'CNG City Bus', icon: Bus },
    { mode: 'cycling_walking', label: 'Walking / Cycling', icon: Footprints },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Module Title Header */}
      <div className="bg-white rounded-2xl p-5 sm:p-6 border border-sage-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
              Low-Emission Daily Engine
            </span>
            <span className="text-xs text-sage-600 font-medium">
              Real-time Inversion Shield Active
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-forest-950">
            Low-Emission Daily Routine Planner
          </h2>
          <p className="text-xs text-forest-600 mt-0.5">
            Optimize your daily commute, outdoor timing, and household fuel choices to cut personal emissions while avoiding toxic exposure
          </p>
        </div>

        <button
          onClick={() => setShowAssumptionsModal(true)}
          className="flex items-center gap-1.5 text-xs font-semibold text-forest-800 bg-sage-100 hover:bg-sage-200 px-3 py-2 rounded-xl border border-sage-300 transition"
        >
          <HelpCircle className="w-4 h-4 text-forest-700" />
          <span>Assumptions & Citations</span>
        </button>
      </div>

      {/* Main Form & Calculation Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: User Inputs */}
        <div className="lg:col-span-5 bg-white rounded-2xl p-6 border border-sage-200 shadow-sm space-y-5">
          <h3 className="text-base font-bold text-forest-900 border-b border-sage-200 pb-3 flex items-center gap-2">
            <Sliders className="w-5 h-5 text-emerald-600" />
            Your Current Routine Profile
          </h3>

          {/* Commute Mode Selector */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-forest-800 block">
              Current Primary Commute Mode
            </label>
            <div className="grid grid-cols-2 gap-2">
              {commuteModesList.map((item) => {
                const IconComponent = item.icon;
                const isSelected = commuteMode === item.mode;
                return (
                  <button
                    key={item.mode}
                    type="button"
                    onClick={() => setCommuteMode(item.mode)}
                    className={`p-2.5 rounded-xl border text-left text-xs font-semibold transition flex items-center gap-2 ${
                      isSelected
                        ? 'bg-forest-700 text-white border-forest-800 shadow-sm'
                        : 'bg-white hover:bg-sage-50 text-forest-800 border-sage-200'
                    }`}
                  >
                    <IconComponent className="w-4 h-4 flex-shrink-0" />
                    <span className="line-clamp-1">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Commute Distance Slider */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center text-xs">
              <label className="font-bold text-forest-800">One-way Commute Distance</label>
              <span className="font-extrabold text-forest-950 bg-sage-100 px-2 py-0.5 rounded">
                {distanceKm} km ({distanceKm * 2} km roundtrip)
              </span>
            </div>
            <input
              type="range"
              min="2"
              max="50"
              step="1"
              value={distanceKm}
              onChange={(e) => setDistanceKm(parseInt(e.target.value))}
              className="w-full accent-forest-700"
            />
            <div className="flex justify-between text-[10px] text-sage-500">
              <span>2 km</span>
              <span>25 km</span>
              <span>50 km</span>
            </div>
          </div>

          {/* Passenger Occupancy / Carpool Slider (for private cars) */}
          {(commuteMode === 'petrol_car' || commuteMode === 'diesel_suv' || commuteMode === 'ev_car') && (
            <div className="space-y-1.5 p-3 rounded-xl bg-sage-50 border border-sage-200">
              <div className="flex justify-between items-center text-xs">
                <label className="font-bold text-forest-800">Vehicle Occupants (Carpooling)</label>
                <span className="font-extrabold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                  {passengers} {passengers === 1 ? 'Solo Driver' : 'Persons Sharing'}
                </span>
              </div>
              <input
                type="range"
                min="1"
                max="5"
                step="1"
                value={passengers}
                onChange={(e) => setPassengers(parseInt(e.target.value))}
                className="w-full accent-emerald-600"
              />
              <div className="flex justify-between text-[10px] text-sage-600 font-medium">
                <span>1 (Solo)</span>
                <span>2 (1 Passenger)</span>
                <span>4 (Full Carpool)</span>
              </div>
            </div>
          )}

          {/* Planned Outdoor Timing */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-forest-800 block">
              Planned Outdoor Activity Timing
            </label>
            <div className="grid grid-cols-3 gap-2 text-xs">
              <button
                type="button"
                onClick={() => setOutdoorTime('early_morning')}
                className={`p-2 rounded-xl border text-center transition font-semibold ${
                  outdoorTime === 'early_morning'
                    ? 'bg-rose-50 border-rose-300 text-rose-950 ring-1 ring-rose-400'
                    : 'bg-white hover:bg-sage-50 text-forest-800 border-sage-200'
                }`}
              >
                <div>Early Morning</div>
                <div className="text-[10px] text-sage-500 font-normal">06:00 - 09:30</div>
              </button>

              <button
                type="button"
                onClick={() => setOutdoorTime('afternoon')}
                className={`p-2 rounded-xl border text-center transition font-semibold ${
                  outdoorTime === 'afternoon'
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-950 ring-1 ring-emerald-500'
                    : 'bg-white hover:bg-sage-50 text-forest-800 border-sage-200'
                }`}
              >
                <div>Afternoon</div>
                <div className="text-[10px] text-sage-500 font-normal">13:00 - 15:30</div>
              </button>

              <button
                type="button"
                onClick={() => setOutdoorTime('evening')}
                className={`p-2 rounded-xl border text-center transition font-semibold ${
                  outdoorTime === 'evening'
                    ? 'bg-amber-50 border-amber-300 text-amber-950 ring-1 ring-amber-500'
                    : 'bg-white hover:bg-sage-50 text-forest-800 border-sage-200'
                }`}
              >
                <div>Evening</div>
                <div className="text-[10px] text-sage-500 font-normal">18:00 - 21:00</div>
              </button>
            </div>
          </div>

          {/* Household Fuel & Purifier Options */}
          <div className="grid grid-cols-2 gap-3 text-xs pt-1">
            <div className="space-y-1">
              <label className="font-bold text-forest-800">Cooking Energy</label>
              <select
                value={cookingFuel}
                onChange={(e) => setCookingFuel(e.target.value as any)}
                className="w-full bg-sage-50 border border-sage-300 rounded-lg p-2 text-xs text-forest-900 focus:outline-none focus:border-forest-600"
              >
                <option value="lpg_piped_gas">LPG / Piped PNG</option>
                <option value="electric_induction">Electric Induction</option>
                <option value="biomass">Biomass / Wood Chulha</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="font-bold text-forest-800">Home HEPA Purifier</label>
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setHasHEPA(!hasHEPA)}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-semibold w-full transition ${
                    hasHEPA
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                      : 'bg-sage-100 border-sage-300 text-forest-700'
                  }`}
                >
                  {hasHEPA ? '✓ Operating at Home' : '✕ No Purifier'}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Comparative Emission & Exposure Delta */}
        <div className="lg:col-span-7 bg-white rounded-2xl p-6 border border-sage-200 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-sage-200 pb-3">
            <div>
              <h3 className="text-base font-bold text-forest-900 flex items-center gap-2">
                <Leaf className="w-5 h-5 text-emerald-600" />
                Optimized Routine vs Baseline Footprint
              </h3>
              <p className="text-xs text-forest-600">
                Calculated over a {distanceKm * 2} km daily roundtrip commute
              </p>
            </div>
            <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
              Low-Emission Recommendation
            </span>
          </div>

          {/* Metric Savings Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
            <div className="p-3.5 rounded-xl bg-forest-50 border border-emerald-200">
              <div className="text-[11px] text-forest-700 font-medium">CO2 Averted</div>
              <div className="text-xl font-black text-emerald-700">
                {planOutput.savings.co2KgAverted} kg
              </div>
              <div className="text-[10px] text-sage-600">daily reduction</div>
            </div>

            <div className="p-3.5 rounded-xl bg-forest-50 border border-emerald-200">
              <div className="text-[11px] text-forest-700 font-medium">PM2.5 Prevented</div>
              <div className="text-xl font-black text-emerald-700">
                {planOutput.savings.pm25GramsAverted} g
              </div>
              <div className="text-[10px] text-sage-600">tailpipe + brake dust</div>
            </div>

            <div className="p-3.5 rounded-xl bg-forest-50 border border-emerald-200">
              <div className="text-[11px] text-forest-700 font-medium">Exposure Reduced</div>
              <div className="text-xl font-black text-emerald-700">
                -{planOutput.savings.exposureReductionPercent}%
              </div>
              <div className="text-[10px] text-sage-600">toxic particle dose</div>
            </div>

            <div className="p-3.5 rounded-xl bg-forest-50 border border-emerald-200">
              <div className="text-[11px] text-forest-700 font-medium">Fuel Cost Saved</div>
              <div className="text-xl font-black text-emerald-700">
                ₹{planOutput.savings.costINRSaved}
              </div>
              <div className="text-[10px] text-sage-600">per day saved</div>
            </div>
          </div>

          {/* Recommended Mode & Timing Shift */}
          <div className="space-y-3">
            <div className="p-4 rounded-xl bg-sage-50/80 border border-sage-200 space-y-1.5">
              <div className="text-xs font-bold uppercase tracking-wider text-forest-800 flex items-center justify-between">
                <span>Commute Transition</span>
                <span className="text-emerald-700 font-bold bg-emerald-100 px-2 py-0.5 rounded">
                  Recommended: {COMMUTE_MODES_METADATA[planOutput.optimizedRoutine.recommendedCommuteMode].name}
                </span>
              </div>
              <p className="text-xs text-forest-700 leading-relaxed">
                {planOutput.optimizedRoutine.commuteShiftReason}
              </p>
            </div>

            <div className="p-4 rounded-xl bg-sage-50/80 border border-sage-200 space-y-1.5">
              <div className="text-xs font-bold uppercase tracking-wider text-forest-800 flex items-center justify-between">
                <span>Diurnal Workout / Outdoor Shift</span>
                <span className="text-emerald-700 font-bold bg-emerald-100 px-2 py-0.5 rounded">
                  Recommended: {planOutput.optimizedRoutine.recommendedOutdoorTime}
                </span>
              </div>
              <p className="text-xs text-forest-700 leading-relaxed">
                {planOutput.optimizedRoutine.outdoorShiftReason}
              </p>
            </div>
          </div>

          {/* Actionable Low-Emission Checklist */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-forest-900 uppercase tracking-wider">
              Step-by-Step Practical Routine Directives
            </h4>
            <div className="space-y-1.5">
              {planOutput.practicalChecklist.map((item, idx) => (
                <div key={idx} className="flex items-start gap-2 text-xs text-forest-800 bg-ivory-50 p-2.5 rounded-lg border border-sage-200">
                  <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Transparent Assumptions & Citations Modal */}
      {showAssumptionsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-forest-950/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl shadow-2xl border border-sage-300 w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden">
            <div className="p-5 border-b border-sage-200 flex items-center justify-between bg-ivory-50">
              <div>
                <h3 className="text-base font-bold text-forest-900 flex items-center gap-2">
                  <Info className="w-5 h-5 text-emerald-600" />
                  Scientific Methodology & Emission Factors
                </h3>
                <p className="text-xs text-forest-600">
                  Peer-reviewed transport emission factors and in-cabin micro-environment citations
                </p>
              </div>
              <button
                onClick={() => setShowAssumptionsModal(false)}
                className="text-sage-500 hover:text-forest-800 text-sm font-bold p-1 rounded"
              >
                ✕
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4 text-xs text-forest-800 leading-relaxed">
              {SCIENTIFIC_SOURCES_AND_ASSUMPTIONS.map((item, idx) => (
                <div key={idx} className="p-3.5 rounded-xl bg-sage-50 border border-sage-200 space-y-1">
                  <div className="font-bold text-forest-950 text-sm">{item.topic}</div>
                  <div className="text-[11px] font-semibold text-emerald-800">{item.source}</div>
                  <p className="text-forest-700">{item.detail}</p>
                </div>
              ))}

              <div className="p-3.5 rounded-xl bg-ivory-100 border border-sage-300 space-y-1">
                <div className="font-bold text-forest-950">Fuel Pricing Assumptions (India Averages)</div>
                <p className="text-[11px] text-forest-700">
                  Petrol: ₹100/L (14 km/L); Diesel: ₹90/L (15 km/L); 2-Wheeler: ₹100/L (45 km/L); EV Tariff: ₹8/kWh (7 km/kWh); Metro Fare: Tiered DMRC / Namma Metro average ₹2.2/km.
                </p>
              </div>
            </div>

            <div className="p-3.5 border-t border-sage-200 bg-ivory-50 text-right">
              <button
                onClick={() => setShowAssumptionsModal(false)}
                className="px-4 py-2 bg-forest-700 text-white rounded-xl text-xs font-semibold hover:bg-forest-800 transition"
              >
                Close Transparency Drawer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
