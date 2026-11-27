'use client';

import React, { useState } from 'react';
import { 
  Home, 
  Wind, 
  ShieldCheck, 
  CheckSquare, 
  Square, 
  Calculator, 
  Clock, 
  Sparkles, 
  AlertCircle,
  CheckCircle2,
  Sliders,
  UtensilsCrossed,
  Droplets,
  Layers,
  Flame,
  Info
} from 'lucide-react';
import { useAirWise } from '@/context/AirWiseContext';
import { RoomConfig, IndoorChecklistItem } from '@/types';

const INITIAL_ROOMS: RoomConfig[] = [
  {
    id: 'living_room',
    name: 'Living & Dining Room',
    type: 'living_room',
    icon: 'Home',
    defaultAreaSqFt: 280,
    ceilingHeightFt: 10,
    recommendedACH: 4.5,
    hasAirConditioner: true,
    hasPlants: true,
    sealedWindows: false,
  },
  {
    id: 'master_bedroom',
    name: 'Master Bedroom',
    type: 'master_bedroom',
    icon: 'Moon',
    defaultAreaSqFt: 180,
    ceilingHeightFt: 10,
    recommendedACH: 5.0,
    hasAirConditioner: true,
    hasPlants: false,
    sealedWindows: true,
  },
  {
    id: 'nursery',
    name: "Children's Nursery / Study",
    type: 'nursery',
    icon: 'Baby',
    defaultAreaSqFt: 140,
    ceilingHeightFt: 10,
    recommendedACH: 5.0,
    hasAirConditioner: true,
    hasPlants: true,
    sealedWindows: true,
  },
  {
    id: 'kitchen',
    name: 'Kitchen & Utility',
    type: 'kitchen',
    icon: 'Utensils',
    defaultAreaSqFt: 110,
    ceilingHeightFt: 10,
    recommendedACH: 6.0,
    hasAirConditioner: false,
    hasPlants: false,
    sealedWindows: false,
  },
  {
    id: 'home_office',
    name: 'Home Office / Studio',
    type: 'home_office',
    icon: 'Briefcase',
    defaultAreaSqFt: 120,
    ceilingHeightFt: 10,
    recommendedACH: 4.5,
    hasAirConditioner: true,
    hasPlants: true,
    sealedWindows: true,
  },
];

const INITIAL_CHECKLIST: IndoorChecklistItem[] = [
  {
    id: 'c1',
    category: 'ventilation',
    title: 'Morning Window Seal (05:00 - 11:00 AM)',
    description: 'Keep all exterior balconies and windows locked tight during surface inversion trapping.',
    timeWindow: 'Morning 05:00 - 11:00',
    completed: true,
    priority: 'High',
    pmImpactEst: '-45 µg/m³',
  },
  {
    id: 'c2',
    category: 'purifier',
    title: 'Engage Bedroom HEPA on Medium Speed',
    description: 'Run continuous air filtration; auto-mode sensors often underestimate sub-micron particles.',
    timeWindow: 'Continuous 24/7',
    completed: true,
    priority: 'High',
    pmImpactEst: '-60 µg/m³',
  },
  {
    id: 'c3',
    category: 'cooking',
    title: 'Kitchen Door Isolation & Exhaust Run',
    description: 'Keep kitchen door closed during frying or tadka; leave exhaust running for 10 minutes post-cooking.',
    timeWindow: 'Meal prep hours',
    completed: false,
    priority: 'High',
    pmImpactEst: '-35 µg/m³',
  },
  {
    id: 'c4',
    category: 'dust',
    title: 'Damp Microfiber Mopping (Zero Dry Sweeping)',
    description: 'Dry brooms resuspend coarse dust into breathing zones; use a damp mop with water.',
    timeWindow: 'Afternoon 12:00',
    completed: false,
    priority: 'Medium',
    pmImpactEst: '-20 µg/m³',
  },
  {
    id: 'c5',
    category: 'lifestyle',
    title: 'Zero Incense, Dhoop or Mosquito Coil Burning',
    description: 'Burning one incense stick emits PM2.5 equivalent to 4-5 cigarettes in an unventilated room.',
    timeWindow: 'All day',
    completed: true,
    priority: 'High',
    pmImpactEst: '-80 µg/m³',
  },
  {
    id: 'c6',
    category: 'ventilation',
    title: 'Brief Midday Flush (13:30 - 14:00)',
    description: 'If outdoor AQI < 200, open opposite windows for 15 mins to replenish CO2, then re-seal immediately.',
    timeWindow: 'Afternoon 13:30',
    completed: false,
    priority: 'Routine',
    pmImpactEst: 'Replenishes O2',
  },
];

export default function IndoorAirQualityLab() {
  const { airQualityData } = useAirWise();
  const currentAQI = airQualityData?.aqi || 360;

  const [rooms] = useState<RoomConfig[]>(INITIAL_ROOMS);
  const [selectedRoomId, setSelectedRoomId] = useState<string>('master_bedroom');
  const [roomArea, setRoomArea] = useState<number>(180);
  const [ceilingHeight, setCeilingHeight] = useState<number>(10);
  const [checklist, setChecklist] = useState<IndoorChecklistItem[]>(INITIAL_CHECKLIST);
  const [userPurifierCADR, setUserPurifierCADR] = useState<string>('260');

  const selectedRoom = rooms.find((r) => r.id === selectedRoomId) || rooms[0];

  // Calculations for CADR
  const roomVolumeCuFt = roomArea * ceilingHeight;
  const roomVolumeM3 = Math.round(roomVolumeCuFt * 0.0283168 * 10) / 10;
  const targetACH = selectedRoom.recommendedACH;
  const requiredCADR_M3H = Math.round(roomVolumeM3 * targetACH);
  const requiredCADR_CFM = Math.round(requiredCADR_M3H / 1.7);

  // User purifier evaluation
  const parsedUserCADR = parseFloat(userPurifierCADR) || 0;
  const achievedACH = roomVolumeM3 > 0 ? Math.round((parsedUserCADR / roomVolumeM3) * 10) / 10 : 0;
  const isPurifierAdequate = achievedACH >= targetACH;

  const completedCount = checklist.filter((item) => item.completed).length;
  const progressPercent = Math.round((completedCount / checklist.length) * 100);

  const toggleChecklistItem = (id: string) => {
    setChecklist((prev) =>
      prev.map((item) => (item.id === id ? { ...item, completed: !item.completed } : item))
    );
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Intro Header */}
      <div className="bg-white rounded-2xl p-5 sm:p-6 border border-sage-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
              Indoor Defense Lab
            </span>
            <span className="text-xs text-sage-600 font-medium">
              Outdoor AQI Grounding: <strong>{currentAQI}</strong>
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-forest-950">
            Indoor Air Quality & Purification Lab
          </h2>
          <p className="text-xs text-forest-600 mt-0.5">
            Scientific room-by-room CADR matching, diurnal window scheduling, and cooking smoke mitigation
          </p>
        </div>

        {/* Indoor Health Shield Rating */}
        <div className="bg-forest-900 text-ivory-50 px-4 py-2.5 rounded-xl text-right flex-shrink-0">
          <div className="text-[11px] text-sage-300 font-medium">Daily Checklist Shield</div>
          <div className="text-xl font-black text-emerald-300">{progressPercent}% Protected</div>
          <div className="text-[10px] text-sage-400">{completedCount} of {checklist.length} actions complete</div>
        </div>
      </div>

      {/* Room Selector Pills */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {rooms.map((room) => {
          const isSelected = room.id === selectedRoomId;
          return (
            <button
              key={room.id}
              onClick={() => {
                setSelectedRoomId(room.id);
                setRoomArea(room.defaultAreaSqFt);
                setCeilingHeight(room.ceilingHeightFt);
              }}
              className={`px-4 py-2.5 rounded-xl border text-xs sm:text-sm font-semibold whitespace-nowrap transition-all flex items-center gap-2 ${
                isSelected
                  ? 'bg-forest-700 text-white border-forest-800 shadow-sm'
                  : 'bg-white hover:bg-sage-50 text-forest-800 border-sage-300'
              }`}
            >
              <Home className="w-4 h-4" />
              <span>{room.name}</span>
            </button>
          );
        })}
      </div>

      {/* Main Grid: CADR Calculator & Room Guidance */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Interactive CADR Calculator */}
        <div className="lg:col-span-6 bg-white rounded-2xl p-6 border border-sage-200 shadow-sm space-y-5">
          <div className="flex items-center justify-between border-b border-sage-200 pb-3">
            <div>
              <h3 className="text-base font-bold text-forest-900 flex items-center gap-2">
                <Calculator className="w-5 h-5 text-emerald-600" />
                Air Purifier CADR Matcher
              </h3>
              <p className="text-xs text-forest-600">
                Calculates required Clean Air Delivery Rate for {selectedRoom.name}
              </p>
            </div>
            <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
              Target: {targetACH} ACH
            </span>
          </div>

          {/* Dimension Controls */}
          <div className="grid grid-cols-2 gap-4 text-xs">
            <div className="space-y-1.5">
              <label className="font-semibold text-forest-800">
                Floor Area: <span className="text-forest-950 font-bold">{roomArea} sq.ft</span>
              </label>
              <input
                type="range"
                min="50"
                max="600"
                step="10"
                value={roomArea}
                onChange={(e) => setRoomArea(parseInt(e.target.value))}
                className="w-full accent-forest-700"
              />
              <div className="flex justify-between text-[10px] text-sage-500">
                <span>50 sq.ft</span>
                <span>600 sq.ft</span>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="font-semibold text-forest-800">
                Ceiling Height: <span className="text-forest-950 font-bold">{ceilingHeight} ft</span>
              </label>
              <input
                type="range"
                min="8"
                max="14"
                step="0.5"
                value={ceilingHeight}
                onChange={(e) => setCeilingHeight(parseFloat(e.target.value))}
                className="w-full accent-forest-700"
              />
              <div className="flex justify-between text-[10px] text-sage-500">
                <span>8 ft</span>
                <span>14 ft</span>
              </div>
            </div>
          </div>

          {/* Calculation Output Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="p-3.5 rounded-xl bg-forest-50 border border-emerald-200 text-center">
              <div className="text-[11px] text-forest-700 font-medium">Room Volume</div>
              <div className="text-lg font-black text-forest-950">{roomVolumeM3} m³</div>
              <div className="text-[10px] text-sage-600">({roomVolumeCuFt} cu.ft)</div>
            </div>

            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-300 text-center">
              <div className="text-[11px] text-emerald-800 font-medium">Required CADR</div>
              <div className="text-lg font-black text-emerald-900">{requiredCADR_M3H} m³/h</div>
              <div className="text-[10px] text-emerald-700 font-semibold">{requiredCADR_CFM} CFM</div>
            </div>

            <div className="col-span-2 sm:col-span-1 p-3.5 rounded-xl bg-sage-50 border border-sage-200 text-center">
              <div className="text-[11px] text-forest-700 font-medium">Filter Spec</div>
              <div className="text-base font-bold text-forest-950">True HEPA H13</div>
              <div className="text-[10px] text-sage-600">99.97% @ 0.3µm</div>
            </div>
          </div>

          {/* Diagnostic: Test My Air Purifier */}
          <div className="p-4 rounded-xl bg-ivory-100/90 border border-sage-300 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-bold text-xs text-forest-900 flex items-center gap-1.5">
                <Sliders className="w-4 h-4 text-emerald-700" />
                Diagnose My Existing Air Purifier
              </span>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                isPurifierAdequate
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-rose-100 text-rose-800'
              }`}>
                {isPurifierAdequate ? '✓ Meets ACH Standard' : '⚠️ Undersized for Smog'}
              </span>
            </div>

            <div className="flex items-center gap-3 text-xs">
              <div className="flex-1">
                <label className="text-[11px] text-forest-700 block mb-1">
                  Enter Purifier CADR (m³/h):
                </label>
                <input
                  type="number"
                  value={userPurifierCADR}
                  onChange={(e) => setUserPurifierCADR(e.target.value)}
                  placeholder="e.g. 260"
                  className="w-full bg-white border border-sage-300 rounded-lg p-2 text-xs font-bold text-forest-950 focus:outline-none focus:border-forest-600"
                />
              </div>

              <div className="text-right flex-shrink-0">
                <div className="text-[11px] text-forest-600">Air Changes / Hour</div>
                <div className={`text-xl font-black ${isPurifierAdequate ? 'text-emerald-700' : 'text-rose-700'}`}>
                  {achievedACH} ACH
                </div>
                <div className="text-[10px] text-sage-600">Target: {targetACH} ACH</div>
              </div>
            </div>

            <p className="text-[10px] text-forest-600 leading-snug">
              {isPurifierAdequate 
                ? `Your purifier delivers sufficient airflow (${achievedACH} ACH) to maintain safe particulate levels in this ${selectedRoom.name} during severe smog.`
                : `Your purifier provides only ${achievedACH} ACH (below target ${targetACH} ACH). During severe smog, run continuous maximum speed and seal all door drafts.`}
            </p>
          </div>

          {/* Placement & Filter Schedule Tips */}
          <div className="bg-ivory-50 rounded-xl p-4 border border-sage-200 space-y-2 text-xs text-forest-800">
            <h4 className="font-bold text-forest-900 flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-emerald-600" />
              Purifier Placement & Maintenance Protocol
            </h4>
            <ul className="space-y-1.5 text-[11px] text-forest-700 list-disc pl-4">
              <li>Place the purifier at least <strong>1.5 feet away from walls</strong> and corners to allow unrestricted 360-degree air intake.</li>
              <li>Vacuum or brush the <strong>pre-filter screen every 15 days</strong> to remove hair and coarse dust without degrading the inner HEPA pleats.</li>
              <li>During severe winter smog (AQI &gt; 300), replace the true HEPA filter every <strong>4 to 5 months</strong> rather than the standard 12-month manufacturer estimate.</li>
            </ul>
          </div>
        </div>

        {/* Right Column: Diurnal Ventilation & Room Directives */}
        <div className="lg:col-span-6 bg-white rounded-2xl p-6 border border-sage-200 shadow-sm space-y-5">
          <div className="flex items-center justify-between border-b border-sage-200 pb-3">
            <div>
              <h3 className="text-base font-bold text-forest-900 flex items-center gap-2">
                <Clock className="w-5 h-5 text-emerald-600" />
                Diurnal Window & Ventilation Timeline
              </h3>
              <p className="text-xs text-forest-600">
                Synchronized with daily winter atmospheric boundary layer cycles
              </p>
            </div>
          </div>

          {/* Timeline visualization */}
          <div className="space-y-2.5">
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-3">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-600 mt-1 flex-shrink-0" />
              <div className="text-xs">
                <div className="font-bold text-rose-950 flex items-center justify-between">
                  <span>05:00 AM – 11:00 AM (CRITICAL: KEEP SEALED)</span>
                  <span className="text-[10px] bg-rose-200 text-rose-800 px-2 py-0.5 rounded font-semibold">Inversion Trap</span>
                </div>
                <p className="text-rose-800 text-[11px] mt-0.5">
                  Overnight cold surface inversion traps diesel soot, waste burning, and dust at ground level. Opening windows floods your room with peak toxic PM2.5.
                </p>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-start gap-3">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 mt-1 flex-shrink-0" />
              <div className="text-xs">
                <div className="font-bold text-emerald-950 flex items-center justify-between">
                  <span>01:00 PM – 03:30 PM (SAFEST VENTILATION WINDOW)</span>
                  <span className="text-[10px] bg-emerald-200 text-emerald-900 px-2 py-0.5 rounded font-semibold">Boundary Lift</span>
                </div>
                <p className="text-emerald-800 text-[11px] mt-0.5">
                  Solar heating elevates atmospheric mixing layer to 1,200m+. If outdoor AQI &lt; 200, open opposite windows for 15 mins of brisk cross-ventilation, then re-seal.
                </p>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-3">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-600 mt-1 flex-shrink-0" />
              <div className="text-xs">
                <div className="font-bold text-amber-950 flex items-center justify-between">
                  <span>06:00 PM – 10:00 PM (SEAL SLEEPING ROOMS)</span>
                  <span className="text-[10px] bg-amber-200 text-amber-900 px-2 py-0.5 rounded font-semibold">Evening Rush</span>
                </div>
                <p className="text-amber-800 text-[11px] mt-0.5">
                  Dropping sunset temperatures recreate surface lid while freight trucks enter city boundaries. Keep bedroom doors shut.
                </p>
              </div>
            </div>
          </div>

          {/* Room Specific Specifics */}
          <div className="p-4 rounded-xl bg-sage-50 border border-sage-200 space-y-2">
            <h4 className="text-xs font-bold text-forest-900 flex items-center gap-1.5">
              <UtensilsCrossed className="w-4 h-4 text-forest-700" />
              Room Specific Protection: {selectedRoom.name}
            </h4>
            <div className="text-xs text-forest-800 leading-relaxed space-y-1">
              {selectedRoom.type === 'kitchen' && (
                <p>
                  Cooking oils heated above smoke point create ultra-fine volatile aerosols (&lt; 0.1 µm). Always turn on your exhaust fan 2 minutes <em>before</em> heating oil, and seal the kitchen door from the living room.
                </p>
              )}
              {selectedRoom.type === 'master_bedroom' && (
                <p>
                  You spend 7–8 continuous hours in this room. Designate it as your primary clean-air sanctuary. Place draft stoppers under doors and run the HEPA air purifier continuously on medium speed throughout the night.
                </p>
              )}
              {selectedRoom.type === 'nursery' && (
                <p>
                  Children sleep closer to the floor where heavy settled particulates can resuspend. Ensure all carpets are vacuumed with a HEPA vacuum and eliminate soft toys that trap fine soot.
                </p>
              )}
              {selectedRoom.type === 'living_room' && (
                <p>
                  High foot traffic from balconies and front doors introduces outdoor road dust. Place dual entrance mats (one outdoor scraping mat, one indoor absorbent microfiber mat) to reduce tracked-in particulate by 60%.
                </p>
              )}
              {selectedRoom.type === 'home_office' && (
                <p>
                  Electronic equipment like laser printers and PC fan exhausts can circulate indoor dust. Position your air purifier between your work desk and the door.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Daily Indoor Air Checklist */}
      <div className="bg-white rounded-2xl p-6 border border-sage-200 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-sage-200 pb-3">
          <div>
            <h3 className="text-base font-bold text-forest-900 flex items-center gap-2">
              <CheckSquare className="w-5 h-5 text-emerald-600" />
              Daily Household Clean-Air Checklist
            </h3>
            <p className="text-xs text-forest-600">
              Interactive habits to cut indoor particulate concentrations by up to 70%
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-forest-800">
              {completedCount} / {checklist.length} Completed
            </span>
            <div className="w-24 h-2 bg-sage-200 rounded-full overflow-hidden">
              <div 
                className="h-full bg-emerald-600 rounded-full transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {checklist.map((item) => (
            <div
              key={item.id}
              onClick={() => toggleChecklistItem(item.id)}
              className={`p-4 rounded-xl border text-left cursor-pointer transition-all flex flex-col justify-between gap-3 ${
                item.completed
                  ? 'bg-emerald-50/70 border-emerald-300 shadow-xs'
                  : 'bg-white hover:bg-sage-50/70 border-sage-200'
              }`}
            >
              <div className="flex items-start gap-3">
                <button
                  type="button"
                  className="mt-0.5 text-forest-800 focus:outline-none"
                  aria-label={item.completed ? 'Mark uncompleted' : 'Mark completed'}
                >
                  {item.completed ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  ) : (
                    <Square className="w-5 h-5 text-sage-400" />
                  )}
                </button>
                <div className="space-y-1">
                  <div className={`text-xs font-bold ${item.completed ? 'text-forest-950 line-through opacity-85' : 'text-forest-950'}`}>
                    {item.title}
                  </div>
                  <p className="text-[11px] text-forest-600 leading-snug">
                    {item.description}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between text-[10px] pt-1 border-t border-sage-100">
                <span className="text-sage-600 font-medium">{item.timeWindow}</span>
                <span className="font-bold text-emerald-700 bg-emerald-100/80 px-2 py-0.5 rounded">
                  {item.pmImpactEst}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
