'use client';

import React, { useState } from 'react';
import { 
  Wind, 
  MapPin, 
  Users, 
  RefreshCw, 
  ChevronDown
} from 'lucide-react';
import { useAirWise } from '@/context/AirWiseContext';
import LocationSearchModal from '../search/LocationSearchModal';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export default function Header({ activeTab, setActiveTab }: HeaderProps) {
  const { 
    activeLocality, 
    activeStation, 
    airQualityData, 
    householdMembers, 
    dataMode, 
    setDataMode, 
    refreshData, 
    isLoading 
  } = useAirWise();

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [showModeDropdown, setShowModeDropdown] = useState(false);

  const selectedCount = householdMembers.filter((m) => m.selected).length;

  const navItems = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'assistant', label: 'AI Safety' },
    { id: 'indoor', label: 'Indoor Lab' },
    { id: 'planner', label: 'Low-Emission Planner' },
    { id: 'explorer', label: 'Impact Explorer' },
    { id: 'community', label: 'Community Hub' },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 bg-[#FAF8F5]/95 backdrop-blur-md border-b border-sage-200 shadow-sm transition-all">
        {/* Top Utility Bar */}
        <div className="bg-forest-900 text-ivory-100 text-xs py-1.5 px-4">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>
                Monitoring at{' '}
                <strong className="text-white">{activeStation.name}</strong>
                {activeStation.distanceKm !== undefined && (
                  <span className="text-sage-300 ml-1">
                    ({activeStation.distanceKm} km from {activeLocality.name})
                  </span>
                )}
              </span>
            </div>

            <div className="flex items-center gap-3">
              {/* Data Mode Switcher */}
              <div className="relative">
                <button
                  onClick={() => setShowModeDropdown(!showModeDropdown)}
                  className="flex items-center gap-1.5 text-xs bg-forest-800/80 hover:bg-forest-700 px-2.5 py-0.5 rounded border border-forest-600 transition"
                  title="Toggle data attribution mode"
                  aria-expanded={showModeDropdown}
                  aria-haspopup="true"
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      dataMode === 'live'
                        ? 'bg-emerald-400'
                        : dataMode === 'cached'
                        ? 'bg-amber-400'
                        : 'bg-blue-400'
                    }`}
                  />
                  <span className="capitalize">{dataMode} Data</span>
                  <ChevronDown className="w-3 h-3 text-sage-300" />
                </button>

                {showModeDropdown && (
                  <div className="absolute right-0 mt-1 w-48 bg-white text-forest-900 rounded-lg shadow-lg border border-sage-200 py-1.5 z-50 text-xs" role="menu">
                    <button
                      onClick={() => {
                        setDataMode('live');
                        setShowModeDropdown(false);
                      }}
                      className="w-full text-left px-3 py-1.5 hover:bg-sage-50 flex items-center justify-between"
                      role="menuitem"
                    >
                      <span className="font-medium">Live CPCB / OpenAQ</span>
                      {dataMode === 'live' && <span className="text-emerald-600 font-bold">✓</span>}
                    </button>
                    <button
                      onClick={() => {
                        setDataMode('cached');
                        setShowModeDropdown(false);
                      }}
                      className="w-full text-left px-3 py-1.5 hover:bg-sage-50 flex items-center justify-between"
                      role="menuitem"
                    >
                      <span>Cached Station Log</span>
                      {dataMode === 'cached' && <span className="text-amber-600 font-bold">✓</span>}
                    </button>
                    <button
                      onClick={() => {
                        setDataMode('demo');
                        setShowModeDropdown(false);
                      }}
                      className="w-full text-left px-3 py-1.5 hover:bg-sage-50 flex items-center justify-between"
                      role="menuitem"
                    >
                      <span>Demonstration Mode</span>
                      {dataMode === 'demo' && <span className="text-blue-600 font-bold">✓</span>}
                    </button>
                  </div>
                )}
              </div>

              {/* Timestamp */}
              {airQualityData && (
                <span className="text-sage-300 text-[11px] hidden sm:inline">
                  Updated {new Date(airQualityData.lastUpdated).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Main Header Bar */}
        <div className="max-w-7xl mx-auto px-4 py-3 sm:py-3.5 flex flex-wrap items-center justify-between gap-4">
          {/* Logo & Tagline */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-forest-700 text-ivory-50 flex items-center justify-center shadow-md">
              <Wind className="w-6 h-6 text-emerald-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-xl tracking-tight text-forest-900">AIRWISE</span>
                <span className="text-[10px] uppercase font-semibold tracking-wider px-2 py-0.5 rounded-full bg-forest-100 text-forest-700">
                  Urban Intelligence
                </span>
              </div>
              <p className="text-xs text-forest-600 font-medium hidden sm:block">
                Breathe smarter. Live healthier.
              </p>
            </div>
          </div>

          {/* Quick Controls: Location & Household */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Location Selector Button */}
            <button
              onClick={() => setIsSearchOpen(true)}
              className="flex items-center gap-2 bg-white hover:bg-sage-50 text-forest-900 px-3 py-2 rounded-xl border border-sage-300 shadow-sm text-xs sm:text-sm font-medium transition"
              aria-label="Change location"
            >
              <MapPin className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              <div className="text-left">
                <div className="leading-tight font-semibold text-forest-900 line-clamp-1">
                  {activeLocality.name}
                </div>
                <div className="text-[11px] text-forest-600 leading-tight">
                  {activeLocality.city}
                </div>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-sage-500 ml-1" />
            </button>

            {/* Household Vulnerability Pill */}
            <button
              onClick={() => setActiveTab('assistant')}
              className="hidden md:flex items-center gap-1.5 bg-sage-100 hover:bg-sage-200 text-forest-800 px-3 py-2 rounded-xl border border-sage-300 text-xs font-medium transition"
              title="Manage household sensitivity profiles"
            >
              <Users className="w-4 h-4 text-forest-700" />
              <span>{selectedCount} Vulnerable</span>
            </button>

            {/* Refresh Button */}
            <button
              onClick={refreshData}
              disabled={isLoading}
              className={`p-2 rounded-xl border border-sage-300 bg-white hover:bg-sage-50 text-forest-700 transition ${
                isLoading ? 'opacity-60 cursor-not-allowed' : ''
              }`}
              title="Refresh station sensor metrics"
              aria-label="Refresh station data"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-emerald-600' : ''}`} />
            </button>
          </div>
        </div>

        {/* Navigation Tabs Bar */}
        <div className="border-t border-sage-200 bg-white/70">
          <div className="max-w-7xl mx-auto px-4 flex items-center overflow-x-auto no-scrollbar py-1">
            <nav className="flex space-x-1 sm:space-x-2" aria-label="Tabs">
              {navItems.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`whitespace-nowrap px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors ${
                      isActive
                        ? 'bg-forest-700 text-white shadow-sm'
                        : 'text-forest-700 hover:text-forest-900 hover:bg-sage-100'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </nav>
          </div>
        </div>
      </header>

      {/* Location Search Modal */}
      <LocationSearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
    </>
  );
}
