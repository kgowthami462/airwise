'use client';

import React, { useState, useMemo } from 'react';
import { 
  Search, 
  MapPin, 
  Navigation, 
  X, 
  Building2, 
  Check, 
  AlertCircle,
  Radio,
  Clock,
  Compass
} from 'lucide-react';
import { useAirWise } from '@/context/AirWiseContext';
import { 
  POPULAR_LOCALITIES, 
  INDIAN_MONITORING_STATIONS, 
  IndianLocality, 
  calculateDistanceKm, 
  findNearestStation 
} from '@/constants/indianStations';

interface LocationSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function LocationSearchModal({ isOpen, onClose }: LocationSearchModalProps) {
  const { 
    activeLocality, 
    activeStation, 
    selectLocality, 
    useDeviceLocation, 
    isLocating, 
    error 
  } = useAirWise();

  const [query, setQuery] = useState('');
  const [selectedCityFilter, setSelectedCityFilter] = useState<string>('All');

  const cities = ['All', 'Delhi NCR', 'Mumbai', 'Bengaluru', 'Kolkata', 'Hyderabad', 'Lucknow', 'Patna', 'Jaipur'];

  // Filter localities based on search query and city
  const filteredLocalities = useMemo(() => {
    let list = POPULAR_LOCALITIES;

    if (selectedCityFilter !== 'All') {
      if (selectedCityFilter === 'Delhi NCR') {
        list = list.filter((l) => ['Delhi', 'Noida', 'Gurugram', 'Ghaziabad', 'Faridabad'].includes(l.city));
      } else {
        list = list.filter((l) => l.city.toLowerCase() === selectedCityFilter.toLowerCase());
      }
    }

    if (!query.trim()) return list;

    const q = query.toLowerCase().trim();
    return list.filter((loc) => {
      const matchName = loc.name.toLowerCase().includes(q);
      const matchCity = loc.city.toLowerCase().includes(q);
      const matchPin = loc.pinCodes.some((pin) => pin.includes(q));
      const matchSources = loc.prominentLocalSources.some((src) => src.toLowerCase().includes(q));
      return matchName || matchCity || matchPin || matchSources;
    });
  }, [query, selectedCityFilter]);

  if (!isOpen) return null;

  const handleSelect = (locality: IndianLocality) => {
    selectLocality(locality);
    onClose();
  };

  const handleCustomSearchEnter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    // If query matches a known station or PIN code directly
    const found = filteredLocalities[0];
    if (found) {
      handleSelect(found);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-forest-950/60 backdrop-blur-sm animate-fade-in">
      <div 
        className="bg-white rounded-2xl shadow-2xl border border-sage-300 w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-sage-200 flex items-center justify-between bg-ivory-50">
          <div>
            <h3 id="modal-title" className="text-lg font-bold text-forest-900 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-emerald-600" />
              Select Monitored Location
            </h3>
            <p className="text-xs text-forest-600 mt-0.5">
              Connect to real CPCB Continuous Ambient Air Quality Monitoring (CAAQMS) stations
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-forest-500 hover:text-forest-800 hover:bg-sage-100 transition"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search Input Bar */}
        <div className="p-4 border-b border-sage-200 bg-white">
          <form onSubmit={handleCustomSearchEnter} className="relative flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-sage-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by city, locality, neighbourhood, or 6-digit PIN code (e.g., Anand Vihar, 110092)..."
                className="w-full pl-9 pr-4 py-2.5 text-sm bg-sage-50/70 border border-sage-300 rounded-xl focus:bg-white focus:border-forest-600 focus:ring-1 focus:ring-forest-600 transition placeholder:text-sage-400"
                autoFocus
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-sage-400 hover:text-forest-700"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Geolocation Button */}
            <button
              type="button"
              onClick={async () => {
                await useDeviceLocation();
                onClose();
              }}
              disabled={isLocating}
              className="flex items-center gap-1.5 px-3 py-2.5 bg-forest-700 hover:bg-forest-800 text-white rounded-xl text-xs font-semibold shadow-sm transition disabled:opacity-60 flex-shrink-0"
              title="Use GPS coordinates to find nearest CPCB station"
            >
              <Navigation className={`w-3.5 h-3.5 ${isLocating ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Use GPS</span>
            </button>
          </form>

          {/* City Filter Chips */}
          <div className="flex items-center gap-1.5 mt-3 overflow-x-auto no-scrollbar pb-1">
            {cities.map((city) => (
              <button
                key={city}
                onClick={() => setSelectedCityFilter(city)}
                className={`text-xs px-2.5 py-1 rounded-full whitespace-nowrap transition ${
                  selectedCityFilter === city
                    ? 'bg-forest-700 text-white font-medium'
                    : 'bg-sage-100 hover:bg-sage-200 text-forest-700'
                }`}
              >
                {city}
              </button>
            ))}
          </div>

          {error && (
            <div className="mt-2.5 p-2 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* Results List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
          {filteredLocalities.length === 0 ? (
            <div className="text-center py-10">
              <Compass className="w-10 h-10 text-sage-400 mx-auto mb-2 opacity-60" />
              <p className="text-sm font-semibold text-forest-800">No exact locality match found</p>
              <p className="text-xs text-forest-600 max-w-sm mx-auto mt-1">
                Try searching for a nearby landmark, city name (e.g. Delhi, Mumbai, Bengaluru), or PIN code.
              </p>
            </div>
          ) : (
            filteredLocalities.map((loc) => {
              const isSelected = activeLocality.name === loc.name;
              const dist = calculateDistanceKm(
                loc.coordinates.lat,
                loc.coordinates.lng,
                loc.nearestStation.coordinates.lat,
                loc.nearestStation.coordinates.lng
              );

              return (
                <div
                  key={loc.name}
                  onClick={() => handleSelect(loc)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      handleSelect(loc);
                    }
                  }}
                  tabIndex={0}
                  role="button"
                  className={`w-full text-left p-3.5 rounded-xl border transition-all cursor-pointer flex items-start justify-between gap-3 ${
                    isSelected
                      ? 'bg-forest-50 border-emerald-600 shadow-sm ring-1 ring-emerald-600'
                      : 'bg-white hover:bg-sage-50/80 border-sage-200 hover:border-sage-300'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-forest-950">{loc.name}</span>
                      <span className="text-xs text-forest-600 font-medium">({loc.city}, {loc.state})</span>
                      {isSelected && (
                        <span className="text-[10px] font-bold bg-emerald-600 text-white px-2 py-0.5 rounded-full flex items-center gap-1">
                          <Check className="w-3 h-3" /> Active
                        </span>
                      )}
                    </div>

                    <div className="text-xs text-forest-700 flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="flex items-center gap-1 text-sage-700">
                        <Radio className="w-3 h-3 text-emerald-600" />
                        Station: <strong>{loc.nearestStation.name}</strong>
                      </span>
                      <span className="text-sage-600 font-medium">
                        • Proximity: {dist} km
                      </span>
                      <span className="text-sage-500">
                        • PIN: {loc.pinCodes.join(', ')}
                      </span>
                    </div>

                    <div className="text-[11px] text-sage-600 line-clamp-1 pt-0.5">
                      <span className="font-semibold text-forest-700">Key Smog Drivers:</span>{' '}
                      {loc.prominentLocalSources.join(', ')}
                    </div>
                  </div>

                  <div className="text-right flex-shrink-0">
                    <div className="text-xs font-semibold text-forest-700">Winter Avg</div>
                    <div className="text-base font-extrabold text-amber-700">~{loc.typicalWinterAQI} AQI</div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer Transparency Disclosure */}
        <div className="p-3.5 border-t border-sage-200 bg-ivory-100 text-[11px] text-forest-700 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-emerald-700 flex-shrink-0 mt-0.5" />
          <p className="leading-snug">
            <strong>Transparency Notice:</strong> Monitored air quality reflects sensor readings at the listed continuous ambient monitoring station. Local micro-climates, traffic corridors, and elevation may cause variations at your specific doorstep.
          </p>
        </div>
      </div>
    </div>
  );
}
