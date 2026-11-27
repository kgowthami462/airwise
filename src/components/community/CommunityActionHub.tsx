'use client';

import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Award, 
  Flame, 
  Car, 
  Building, 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  Send, 
  Camera, 
  CheckSquare, 
  Sparkles, 
  Calendar, 
  TrendingUp,
  FileText,
  MapPin,
  ShieldCheck,
  Target
} from 'lucide-react';
import { useAirWise } from '@/context/AirWiseContext';
import { CleanAirChallengeDay, PollutionReport } from '@/types';

const INITIAL_CHALLENGES: CleanAirChallengeDay[] = [
  {
    day: 1,
    title: 'Home Seal & HEPA Filter Check',
    focus: 'Indoor Havens',
    description: 'Inspect weather-stripping on all balcony doors and clean your air purifier pre-filter screen.',
    actionableStep: 'Vacuumed dust from pre-filter mesh and sealed bedroom door gaps.',
    co2ImpactEst: '3.5 kg avoided',
    completed: true,
    category: 'home',
    badgeName: 'Seal Master 🛡️',
  },
  {
    day: 2,
    title: 'Public Transit / Carpool Day',
    focus: 'Commute Emissions',
    description: 'Leave the private ICE vehicle parked. Take the Metro, electric bus, or carpool with colleagues.',
    actionableStep: 'Used Metro rail for daily work roundtrip commute.',
    co2ImpactEst: '4.8 kg CO2 saved',
    completed: true,
    category: 'transit',
    badgeName: 'Transit Pioneer 🚇',
  },
  {
    day: 3,
    title: 'Anti-Idling Pledge',
    focus: 'Traffic Hotspots',
    description: 'Switch off vehicle ignition whenever waiting at red traffic lights with countdown timers > 15s.',
    actionableStep: 'Turned off ignition at 6 traffic intersections.',
    co2ImpactEst: '0.8 kg CO2 saved',
    completed: true,
    category: 'transit',
    badgeName: 'Clean Intersection 🚦',
  },
  {
    day: 4,
    title: 'Zero Waste Burning Vigilance',
    focus: 'Community Watch',
    description: 'Inspect your local street or colony. If you spot leaf or garbage burning, report it via citizen portal.',
    actionableStep: 'Ensured gardener / waste collector composted garden leaves instead of burning.',
    co2ImpactEst: '12 kg PM prevented',
    completed: false,
    category: 'community',
    badgeName: 'Zero Burn Guard 🔥',
  },
  {
    day: 5,
    title: 'Indoor Air Quality Green Setup',
    focus: 'Biophilic Defense',
    description: 'Clean broad-leaf indoor plants (Snake plant, Areca palm) to remove dust accumulation on leaves.',
    actionableStep: 'Wiped foliage with damp cloth to optimize natural stomatal particulate capture.',
    co2ImpactEst: 'Indoor micro-filter',
    completed: false,
    category: 'lifestyle',
    badgeName: 'Green Sanctuary 🌿',
  },
  {
    day: 6,
    title: 'Damp Clean Sweep',
    focus: 'Coarse Dust Suppression',
    description: 'Replace dry broom sweeping on balconies and entrances with damp microfiber wet-mopping.',
    actionableStep: 'Eliminated dry sweeping in the house to avoid PM10 resuspension.',
    co2ImpactEst: 'PM10 eliminated',
    completed: false,
    category: 'home',
    badgeName: 'Dust Terminator 🧹',
  },
  {
    day: 7,
    title: 'Community Clean-Air Kit',
    focus: 'Neighborhood Care',
    description: 'Gift certified N95 respirators to your local building security guard, sanitation worker, or delivery agent.',
    actionableStep: 'Distributed 3 N95 masks to outdoor frontline workers in our society.',
    co2ImpactEst: 'Direct health shield',
    completed: false,
    category: 'community',
    badgeName: 'Clean Air Champion 🏆',
  },
];

export default function CommunityActionHub() {
  const { activeLocality } = useAirWise();

  // Challenge State with localStorage persistence
  const [challenges, setChallenges] = useState<CleanAirChallengeDay[]>(INITIAL_CHALLENGES);
  
  // Citizen Report Form State
  const [reportCategory, setReportCategory] = useState<PollutionReport['category']>('biomass_trash_burning');
  const [reportLocality, setReportLocality] = useState<string>(activeLocality.name);
  const [reportCity, setReportCity] = useState<string>(activeLocality.city);
  const [reportLandmark, setReportLandmark] = useState<string>('');
  const [reportSeverity, setReportSeverity] = useState<PollutionReport['severity']>('Severe');
  const [reportDesc, setReportDesc] = useState<string>('');
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [isSubmittingReport, setIsSubmittingReport] = useState<boolean>(false);
  const [submittedTicket, setSubmittedTicket] = useState<string | null>(null);

  // Active Reports State
  const [recentReports, setRecentReports] = useState<PollutionReport[]>([]);

  useEffect(() => {
    // Load persisted challenges from localStorage if present
    try {
      const saved = localStorage.getItem('airwise_challenges');
      if (saved) {
        setChallenges(JSON.parse(saved));
      }
    } catch (e) {
      // Ignore SSR / localStorage error
    }

    // Load initial reports
    fetch('/api/community/report')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.data) {
          setRecentReports(data.data);
        }
      })
      .catch((err) => console.warn('Failed to load reports:', err));
  }, []);

  const toggleChallengeDay = (dayNum: number) => {
    setChallenges((prev) => {
      const updated = prev.map((c) => (c.day === dayNum ? { ...c, completed: !c.completed } : c));
      try {
        localStorage.setItem('airwise_challenges', JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });
  };

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert('File size exceeds 5MB limit. Please choose a smaller image.');
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        setPhotoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const completedDays = challenges.filter((c) => c.completed).length;

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportDesc.trim() || !reportLocality.trim()) return;

    setIsSubmittingReport(true);
    try {
      const response = await fetch('/api/community/report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: reportCategory,
          locality: reportLocality,
          city: reportCity,
          landmark: reportLandmark,
          severity: reportSeverity,
          description: reportDesc,
          hasPhoto: Boolean(photoPreview),
          photoUrl: photoPreview || undefined,
        }),
      });

      const resJson = await response.json();
      if (resJson.success && resJson.data) {
        setSubmittedTicket(resJson.data.ticketId);
        setRecentReports((prev) => [resJson.data, ...prev]);
        setReportDesc('');
        setReportLandmark('');
        setPhotoPreview(null);
      }
    } catch (err) {
      console.error('Failed to submit report:', err);
    } finally {
      setIsSubmittingReport(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Title Header */}
      <div className="bg-white rounded-2xl p-5 sm:p-6 border border-sage-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
              Grassroots Action Hub
            </span>
            <span className="text-xs text-sage-600 font-medium">
              Citizen Science & Collective Defense
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-forest-950">
            Community Clean-Air Action Hub
          </h2>
          <p className="text-xs text-forest-600 mt-0.5">
            Take the 7-day clean air pledge, report local pollution violations to municipal ward inspectors, and track collective community impact
          </p>
        </div>

        {/* Challenge Streak Badge */}
        <div className="bg-forest-900 text-ivory-50 px-4 py-2.5 rounded-xl text-right flex-shrink-0">
          <div className="text-[11px] text-sage-300 font-medium">7-Day Challenge Streak</div>
          <div className="text-xl font-black text-emerald-300">{completedDays} of 7 Days</div>
          <div className="text-[10px] text-sage-400">3 Badges Unlocked</div>
        </div>
      </div>

      {/* 7-Day Clean-Air Challenge Section */}
      <div className="bg-white rounded-2xl p-6 border border-sage-200 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-sage-200 pb-3">
          <div>
            <h3 className="text-base font-bold text-forest-900 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-emerald-600" />
              7-Day Household Clean-Air Challenge
            </h3>
            <p className="text-xs text-forest-600">
              Daily habit modifications that protect family members and reduce neighborhood emissions
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs font-bold text-forest-800">
            <span>Progress: {Math.round((completedDays / 7) * 100)}%</span>
            <div className="w-24 h-2 bg-sage-200 rounded-full overflow-hidden">
              <div 
                className="h-full bg-emerald-600 rounded-full transition-all duration-300"
                style={{ width: `${(completedDays / 7) * 100}%` }}
              />
            </div>
          </div>
        </div>

        {/* Days Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {challenges.map((c) => (
            <div
              key={c.day}
              onClick={() => toggleChallengeDay(c.day)}
              className={`p-4 rounded-xl border text-left cursor-pointer transition-all flex flex-col justify-between gap-3 ${
                c.completed
                  ? 'bg-forest-50/70 border-emerald-300 shadow-xs ring-1 ring-emerald-400'
                  : 'bg-white hover:bg-sage-50/70 border-sage-200'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider bg-forest-100 text-forest-800 px-2 py-0.5 rounded">
                    Day {c.day}
                  </span>
                  {c.completed ? (
                    <span className="text-[11px] font-bold text-emerald-700 flex items-center gap-1">
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-600" /> Complete
                    </span>
                  ) : (
                    <span className="text-[11px] text-sage-500 font-medium">Pending</span>
                  )}
                </div>

                <div className="text-xs font-bold text-forest-950 mb-1">{c.title}</div>
                <p className="text-[11px] text-forest-600 leading-snug line-clamp-2">
                  {c.description}
                </p>
              </div>

              <div className="pt-2 border-t border-sage-100 flex items-center justify-between text-[10px]">
                <span className="font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                  {c.badgeName}
                </span>
                <span className="text-sage-600 font-medium">{c.co2ImpactEst}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Community Awareness Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-sage-200 shadow-sm space-y-2">
          <div className="w-8 h-8 rounded-lg bg-rose-100 text-rose-700 flex items-center justify-center">
            <Flame className="w-4 h-4" />
          </div>
          <h4 className="text-sm font-bold text-forest-950">Winter Inversion Explained</h4>
          <p className="text-xs text-forest-600 leading-relaxed">
            Cold air is denser than warm air. On clear winter nights, the ground chills rapidly, trapping a shallow cold layer below a warm blanket. This atmospheric lid traps tailpipe soot and biomass smoke near your doorstep until afternoon solar heating breaks it.
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-sage-200 shadow-sm space-y-2">
          <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center">
            <Car className="w-4 h-4" />
          </div>
          <h4 className="text-sm font-bold text-forest-950">The 15-Second Anti-Idling Rule</h4>
          <p className="text-xs text-forest-600 leading-relaxed">
            Idling an engine for more than 15 seconds consumes more fuel and emits more concentrated carbon monoxide and toxic hydrocarbons than restarting the vehicle. Always switch off at traffic signals with timers over 15 seconds.
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-sage-200 shadow-sm space-y-2">
          <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center">
            <Sparkles className="w-4 h-4" />
          </div>
          <h4 className="text-sm font-bold text-forest-950">The Microscopic Scale of PM2.5</h4>
          <p className="text-xs text-forest-600 leading-relaxed">
            A single human hair strand has a diameter of roughly 70 micrometers. A PM2.5 particle is under 2.5 micrometers—nearly 30 times smaller. Because they are so tiny, they evade nasal hairs and mucus traps, traveling straight into blood capillaries.
          </p>
        </div>
      </div>

      {/* Citizen Pollution Reporting Form & Active Log */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Report Form */}
        <div className="lg:col-span-6 bg-white rounded-2xl p-6 border border-sage-200 shadow-sm space-y-4">
          <div className="border-b border-sage-200 pb-3">
            <h3 className="text-base font-bold text-forest-900 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-rose-600" />
              Report Local Pollution Violations
            </h3>
            <p className="text-xs text-forest-600">
              File a verified citizen observation for municipal and environmental agency action
            </p>
          </div>

          {submittedTicket && (
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs space-y-1">
              <div className="font-bold flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4 text-emerald-700" />
                Report Registered Successfully!
              </div>
              <p>
                Tracking Ticket: <strong>{submittedTicket}</strong> has been logged and assigned to the Municipal Ward Flying Squad.
              </p>
            </div>
          )}

          <form onSubmit={handleSubmitReport} className="space-y-3.5 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="font-bold text-forest-800">Violation Category</label>
                <select
                  value={reportCategory}
                  onChange={(e) => setReportCategory(e.target.value as any)}
                  className="w-full bg-sage-50 border border-sage-300 rounded-lg p-2 text-xs text-forest-900 focus:outline-none focus:border-forest-600"
                >
                  <option value="biomass_trash_burning">Biomass / Leaf / Trash Burning</option>
                  <option value="construction_dust">Uncovered Construction Debris</option>
                  <option value="idling_commercial">Idling Commercial Diesel Trucks</option>
                  <option value="unpaved_road_dust">Heavy Unpaved Road Dust</option>
                  <option value="industrial_smoke">Visible Dark Industrial Chimney Smoke</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-forest-800">Severity Rating</label>
                <select
                  value={reportSeverity}
                  onChange={(e) => setReportSeverity(e.target.value as any)}
                  className="w-full bg-sage-50 border border-sage-300 rounded-lg p-2 text-xs text-forest-900 focus:outline-none focus:border-forest-600"
                >
                  <option value="Moderate">Moderate Violation</option>
                  <option value="Severe">Severe Hazard</option>
                  <option value="Critical Emergency">Critical Toxic Smoke Emergency</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="font-bold text-forest-800">Locality / Colony</label>
                <input
                  type="text"
                  value={reportLocality}
                  onChange={(e) => setReportLocality(e.target.value)}
                  placeholder="e.g. Anand Vihar ISBT"
                  className="w-full bg-sage-50 border border-sage-300 rounded-lg p-2 text-xs text-forest-900 focus:outline-none focus:border-forest-600"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-forest-800">City</label>
                <input
                  type="text"
                  value={reportCity}
                  onChange={(e) => setReportCity(e.target.value)}
                  placeholder="e.g. Delhi"
                  className="w-full bg-sage-50 border border-sage-300 rounded-lg p-2 text-xs text-forest-900 focus:outline-none focus:border-forest-600"
                  required
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="font-bold text-forest-800">Nearby Landmark / Street Name</label>
              <input
                type="text"
                value={reportLandmark}
                onChange={(e) => setReportLandmark(e.target.value)}
                placeholder="e.g. Behind Road No. 56 Flyover"
                className="w-full bg-sage-50 border border-sage-300 rounded-lg p-2 text-xs text-forest-900 focus:outline-none focus:border-forest-600"
              />
            </div>

            <div className="space-y-1">
              <label className="font-bold text-forest-800">Observation Description</label>
              <textarea
                value={reportDesc}
                onChange={(e) => setReportDesc(e.target.value)}
                placeholder="Describe what you observed (smoke color, duration, exact location, source)..."
                rows={3}
                className="w-full bg-sage-50 border border-sage-300 rounded-lg p-2 text-xs text-forest-900 focus:outline-none focus:border-forest-600"
                required
              />
            </div>

            {/* Photo Attachment & Preview */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="font-bold text-forest-800 flex items-center gap-1.5 cursor-pointer">
                  <Camera className="w-4 h-4 text-emerald-700" />
                  <span>Attach Violation Photo Evidence:</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoSelect}
                    className="hidden"
                  />
                  <span className="text-xs bg-sage-100 hover:bg-sage-200 text-forest-800 px-2.5 py-1 rounded-lg border border-sage-300 ml-2">
                    Browse File
                  </span>
                </label>
                {photoPreview && (
                  <button
                    type="button"
                    onClick={() => setPhotoPreview(null)}
                    className="text-[10px] text-rose-700 font-bold hover:underline"
                  >
                    Remove Photo
                  </button>
                )}
              </div>

              {photoPreview && (
                <div className="relative w-32 h-24 rounded-lg overflow-hidden border border-sage-300 shadow-xs">
                  <img src={photoPreview} alt="Incident preview" className="w-full h-full object-cover" />
                </div>
              )}
            </div>

            <div className="flex items-center justify-end pt-1">
              <button
                type="submit"
                disabled={isSubmittingReport || !reportDesc.trim()}
                className="bg-rose-700 hover:bg-rose-800 text-white px-5 py-2.5 rounded-xl font-bold flex items-center gap-1.5 shadow-sm transition disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{isSubmittingReport ? 'Filing...' : 'Submit Violation Report'}</span>
              </button>
            </div>
          </form>
        </div>

        {/* Recent Community Reports Feed */}
        <div className="lg:col-span-6 bg-white rounded-2xl p-6 border border-sage-200 shadow-sm space-y-4">
          <div className="border-b border-sage-200 pb-3 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-forest-900 flex items-center gap-2">
                <FileText className="w-5 h-5 text-emerald-600" />
                Active Local Authority Dispatch Feed
              </h3>
              <p className="text-xs text-forest-600">
                Live citizen incident reports and municipal enforcement status
              </p>
            </div>
            <span className="text-[11px] font-bold text-forest-700 bg-sage-100 px-2.5 py-0.5 rounded-full">
              {recentReports.length} Reports
            </span>
          </div>

          <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
            {recentReports.map((report) => (
              <div
                key={report.id}
                className="p-3.5 rounded-xl border border-sage-200 bg-ivory-50/60 space-y-2 text-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-forest-900 bg-sage-100 px-2 py-0.5 rounded text-[11px]">
                    {report.ticketId}
                  </span>
                  <span
                    className={`font-semibold px-2 py-0.5 rounded text-[10px] ${
                      report.status === 'Resolved'
                        ? 'bg-emerald-100 text-emerald-800'
                        : report.status === 'Assigned to Ward Inspector'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-rose-100 text-rose-800'
                    }`}
                  >
                    {report.status}
                  </span>
                </div>

                <div>
                  <div className="font-bold text-forest-950 flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-emerald-600" />
                    <span>{report.locality}, {report.city}</span>
                    {report.landmark && <span className="text-sage-600 font-normal">({report.landmark})</span>}
                  </div>
                  <p className="text-[11px] text-forest-700 mt-1 leading-snug">
                    {report.description}
                  </p>
                </div>

                <div className="flex items-center justify-between text-[10px] text-sage-600 pt-1 border-t border-sage-200">
                  <span>Assigned to: <strong>{report.actionAuthority}</strong></span>
                  <span>{new Date(report.timestamp).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
