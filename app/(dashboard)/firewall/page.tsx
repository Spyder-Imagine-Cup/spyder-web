"use client";

import { useState } from "react";
import { evolutionScenarios } from "./data";
import IntelligenceStack from "./components/IntelligenceStack";
import StaticPanel from "./components/StaticPanel";
import NarrativeTimeline from "./components/NarrativeTimeline";
import ImpactFeed from "./components/ImpactFeed";
import LearnedBehaviors from "./components/LearnedBehaviors";
import { ShieldAlert, ShieldCheck } from "lucide-react";

export default function FirewallPage() {
  const [stageIndex, setStageIndex] = useState(0);
  const currentStage = evolutionScenarios[stageIndex];

  return (
    <div className="flex flex-col h-full w-full bg-slate-50 dark:bg-slate-950 font-[family-name:var(--font-sans)] overflow-hidden">
        
        {/* Header */}
        <div className="h-16 px-6 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between shrink-0 z-20">
             <div>
                <h1 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    Adaptive Intelligent Firewall
                    <span className="text-xs font-normal text-slate-400 border border-slate-200 dark:border-slate-700 px-2 py-0.5 rounded-full">v2.4-Hybrid</span>
                </h1>
                <p className="text-xs text-slate-500">Autonomous Policy Evolution & Reinforcement System</p>
             </div>

             <div className="flex items-center gap-4">
                 <div className="flex flex-col items-end">
                     <span className="text-[10px] font-bold text-slate-400 uppercase">Defense Status</span>
                     {currentStage.isThreatNeutralized ? (
                          <span className="text-sm font-bold text-green-600 dark:text-green-400 flex items-center gap-1.5">
                              <ShieldCheck size={16} /> THREAT NEUTRALIZED
                          </span>
                     ) : (
                          <span className="text-sm font-bold text-red-600 dark:text-red-400 flex items-center gap-1.5 animate-pulse">
                              <ShieldAlert size={16} /> DEFENSE EVOLVING
                          </span>
                     )}
                 </div>
             </div>
        </div>

        {/* Main Workspace */}
        <div className="flex-1 p-6 flex flex-col min-h-0 bg-slate-100 dark:bg-black/20 overflow-hidden relative">
            
            {/* Top Half: Static vs AI (The Core "Teaching" Area) */}
            <div className="h-[45%] grid grid-cols-12 gap-6 min-h-0 mb-6 shrink-0">
                {/* Left: Static - Fails */}
                <div className="col-span-4 h-full">
                    <StaticPanel rules={currentStage.staticRules} />
                </div>
                
                {/* Right: AI - Evolves */}
                <div className="col-span-8 h-full">
                    <IntelligenceStack stage={currentStage} />
                </div>
            </div>

            {/* Bottom Half: Evidence & Timeline */}
            <div className="flex-1 grid grid-cols-12 gap-6 min-h-0">
                
                {/* Left: Learning & Impact */}
                <div className="col-span-8 grid grid-cols-2 gap-6 h-full min-h-0">
                     <div className="h-full min-h-0 overflow-hidden">
                         <LearnedBehaviors behaviors={currentStage.learnedBehaviors} />
                     </div>
                     <div className="h-full min-h-0 overflow-hidden no-scrollbar">
                         <ImpactFeed cards={currentStage.impactCards} />
                     </div>
                </div>

                {/* Right: Timeline Control */}
                <div className="col-span-4 h-full flex flex-col justify-end">
                    <div className="bg-blue-50/50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-900/30 rounded-xl p-4 mb-4 flex-1">
                        <h4 className="text-sm font-bold text-slate-800 dark:text-white mb-2">Stage Analysis</h4>
                        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                            {currentStage.description}
                        </p>
                    </div>
                    <NarrativeTimeline 
                        stages={evolutionScenarios} 
                        currentIndex={stageIndex} 
                        onSetIndex={setStageIndex} 
                    />
                </div>
            </div>

        </div>
    </div>
  );
}
