"use client";

import { useState } from "react";
import ThreatMeter from "./components/ThreatMeter";
import CVECards from "./components/CVECards";
import AlertConfigurationPanel from "./components/AlertConfigurationPanel";
import { mockCVEData, mockThreatStats } from "./data";
import { ShieldCheck, Calendar, Bell } from "lucide-react";
import { AnimatePresence } from "framer-motion";

export default function VulnerabilitiesPage() {
  const [isAlertPanelOpen, setIsAlertPanelOpen] = useState(false);
  return (
    <div className="flex flex-col w-full h-full bg-slate-50 dark:bg-slate-950 p-6 font-[family-name:var(--font-sans)] overflow-hidden">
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
             <button 
                onClick={() => setIsAlertPanelOpen(!isAlertPanelOpen)}
                className={`flex items-center gap-2 px-4 py-2 ${isAlertPanelOpen ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white' : 'bg-blue-600 text-white hover:bg-blue-700'} rounded-lg text-sm font-medium transition-colors shadow-sm`}
             >
                <Bell size={16} />
                Configure Alerts
             </button>
        </div>
      </div>

      <div className="flex flex-1 min-h-0 overflow-hidden ">
        {/* Scrollable Main Content */}
        <div className="flex-1 overflow-y-auto no-scrollbar pr-2">
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                {/* Left: Threat Meter */}
                <div className="space-y-6">
                    <ThreatMeter 
                        score={mockThreatStats.score} 
                        level={mockThreatStats.level} 
                        confidence={mockThreatStats.confidence} 
                        label={mockThreatStats.label} 
                    />
                    
                    {/* Additional Stats */}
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

        {/* Right Panel: Alerts Config */}
        <AnimatePresence>
            {isAlertPanelOpen && (
                <div className="shrink-0 h-full"> 
                    <AlertConfigurationPanel onClose={() => setIsAlertPanelOpen(false)} />
                </div>
            )}
        </AnimatePresence>
      </div>
    </div>
  );
}
