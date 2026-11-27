'use client';

import React from 'react';
import { Wind, Shield, Award, ExternalLink, Heart } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-forest-950 text-ivory-100 border-t border-forest-800 mt-16 pt-12 pb-8">
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
          {/* Col 1: Brand */}
          <div className="md:col-span-1">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-bold">
                <Wind className="w-5 h-5" />
              </div>
              <span className="font-bold text-lg text-white tracking-tight">AIRWISE</span>
            </div>
            <p className="text-xs text-sage-300 mb-3 leading-relaxed">
              Breathe smarter. Live healthier. An urban air intelligence platform safeguarding families and communities during severe winter smog episodes.
            </p>
            <div className="flex items-center gap-2 text-[11px] text-sage-400">
              <Shield className="w-3.5 h-3.5 text-emerald-400" />
              <span>Grounded in verified CPCB CAAQMS sensors</span>
            </div>
          </div>

          {/* Col 2: Core Modules */}
          <div>
            <h4 className="text-xs uppercase font-bold tracking-wider text-sage-400 mb-3">
              Intelligence Modules
            </h4>
            <ul className="space-y-2 text-xs text-sage-200">
              <li>Live CPCB Air Quality Dashboard</li>
              <li>AI Family Safety Assistant (Gemini)</li>
              <li>Indoor Air Quality Lab & CADR Calc</li>
              <li>Low-Emission Daily Routine Planner</li>
              <li>Pollution Impact & Source Explorer</li>
              <li>Community Clean-Air Action Hub</li>
            </ul>
          </div>

          {/* Col 3: Sensor Attribution & Transparency */}
          <div>
            <h4 className="text-xs uppercase font-bold tracking-wider text-sage-400 mb-3">
              Data Attribution & Standards
            </h4>
            <ul className="space-y-2 text-xs text-sage-200">
              <li>Central Pollution Control Board (CPCB)</li>
              <li>Delhi Pollution Control Committee (DPCC)</li>
              <li>State Pollution Control Boards (SPCBs)</li>
              <li>OpenAQ Open Global Air Quality Network</li>
              <li>National Air Quality Index (NAQI) Standards</li>
            </ul>
          </div>

          {/* Col 4: Public Health & Disclaimer */}
          <div>
            <h4 className="text-xs uppercase font-bold tracking-wider text-sage-400 mb-3">
              Public Health Notice
            </h4>
            <p className="text-[11px] text-sage-300 leading-relaxed bg-forest-900/80 p-3 rounded-lg border border-forest-800">
              AIRWISE provides environmental exposure guidance based on atmospheric sensor telemetry. Recommendations do not constitute clinical diagnoses. Consult licensed medical specialists for respiratory symptoms.
            </p>
          </div>
        </div>

        <div className="border-t border-forest-800/80 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-sage-400">
          <p>© {new Date().getFullYear()} AIRWISE Intelligence. Built for urban clean air resilience.</p>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1 text-sage-300">
              Crafted with <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" /> for clean skies
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
