'use client';

import React, { useState } from 'react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import ErrorBoundary from '@/components/layout/ErrorBoundary';
import AirQualityDashboard from '@/components/dashboard/AirQualityDashboard';
import AIFamilySafetyAssistant from '@/components/assistant/AIFamilySafetyAssistant';
import IndoorAirQualityLab from '@/components/indoor/IndoorAirQualityLab';
import LowEmissionDailyPlanner from '@/components/planner/LowEmissionDailyPlanner';
import PollutionImpactExplorer from '@/components/explorer/PollutionImpactExplorer';
import CommunityActionHub from '@/components/community/CommunityActionHub';

export default function Home() {
  const [activeTab, setActiveTab] = useState<string>('dashboard');

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5]">
      {/* Sticky Global Header with Location Search & Mode Switches */}
      <Header activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Main Content Area */}
      <main id="main-content" className="flex-1 max-w-7xl w-full mx-auto px-4 py-6 sm:py-8 space-y-8">
        {activeTab === 'dashboard' && (
          <ErrorBoundary>
            <AirQualityDashboard />
          </ErrorBoundary>
        )}
        {activeTab === 'assistant' && (
          <ErrorBoundary>
            <AIFamilySafetyAssistant />
          </ErrorBoundary>
        )}
        {activeTab === 'indoor' && (
          <ErrorBoundary>
            <IndoorAirQualityLab />
          </ErrorBoundary>
        )}
        {activeTab === 'planner' && (
          <ErrorBoundary>
            <LowEmissionDailyPlanner />
          </ErrorBoundary>
        )}
        {activeTab === 'explorer' && (
          <ErrorBoundary>
            <PollutionImpactExplorer />
          </ErrorBoundary>
        )}
        {activeTab === 'community' && (
          <ErrorBoundary>
            <CommunityActionHub />
          </ErrorBoundary>
        )}
      </main>

      {/* Global Footer with CPCB Attribution & Disclaimers */}
      <Footer />
    </div>
  );
}
