"use client";

import ThreatMeter from "./components/ThreatMeter";
import CVECards from "./components/CVECards";
import { mockCVEData, mockThreatStats } from "./data";
import { ShieldCheck, Calendar, Bell } from "lucide-react";

export default function VulnerabilitiesPage() {
  return (
    <div className="min-h-full bg-slate-50 dark:bg-slate-950 p-6 font-[family-name:var(--font-sans)]">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
           <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
             <ShieldCheck className="text-blue-600" />
             CVE & Zero-Day Intelligence
           </h1>
           <p className="text-slate-500 mt-1">Pre-exploit risk reasoning and threat forecasting.</p>
        </div>
        <div className="flex gap-3">
             <button className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                <Calendar size={16} />
                Last 30 Days
             </button>
             <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors shadow-sm">
                <Bell size={16} />
                Configure Alerts
             </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Top Section: Threat Meter (Takes up 1 col, simpler layout) or full width? 
              Design prompt said "Top Section: Risk Summary". 
              Let's make it a sidebar item or a top banner. 
              Given the "Cards" are middle, maybe Meter is left col? 
              Let's try: Meter (1 col) + Cards (3 cols).
          */}
          <div className="space-y-6">
              <ThreatMeter 
                  score={mockThreatStats.score} 
                  level={mockThreatStats.level} 
                  confidence={mockThreatStats.confidence} 
                  label={mockThreatStats.label} 
              />
              
              {/* Additional Stats / Context could go here */}
              <div className="bg-white dark:bg-slate-900/50 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
                  <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-widest mb-4">Total Analysed</h3>
                  <div className="text-3xl font-bold text-slate-900 dark:text-white mb-1">1,402</div>
                  <div className="text-sm text-green-600 flex items-center gap-1">
                      +12 new today
                  </div>
              </div>
          </div>

          <div className="lg:col-span-3">
               {/* Middle Section: CVE Intelligence Cards */}
               <CVECards cves={mockCVEData} />
          </div>
      </div>
    </div>
  );
}
