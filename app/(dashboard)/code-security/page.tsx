"use client";

import { useState } from "react";
import { mockPRContext, mockSecurityIssues, SecurityIssue } from "./data";
import FindingsList from "./components/FindingsList";
import CodeContextPanel from "./components/CodeContextPanel";
import { GitPullRequest, GitBranch, Github, CheckCircle2, XCircle, AlertCircle, Shield, Play } from "lucide-react";

export default function CodeSecurityPage() {
  const [selectedIssue, setSelectedIssue] = useState<SecurityIssue | null>(mockSecurityIssues[0]);

  return (
    <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-950 font-[family-name:var(--font-sans)] overflow-hidden">
        
        {/* Top Bar: Repository Context */}
        <div className="h-16 px-6 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-4">
                <div className="p-2 bg-slate-100 dark:bg-slate-800 rounded-full">
                    <Github size={20} className="text-slate-900 dark:text-white" />
                </div>
                <div>
                    <div className="flex items-center gap-2 text-sm text-slate-500 mb-0.5">
                        <span className="font-semibold text-slate-900 dark:text-slate-200">{mockPRContext.repository}</span>
                        <span>/</span>
                        <div className="flex items-center gap-1">
                            <GitPullRequest size={14} />
                            <span>#{mockPRContext.pr_number}</span>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="flex items-center gap-1.5 text-xs font-mono bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded text-slate-600 dark:text-slate-300">
                             <GitBranch size={12} />
                             {mockPRContext.branch}
                        </div>
                        <div className="flex items-center gap-1 text-xs text-slate-400">
                            <span className="font-mono">{mockPRContext.commit_hash}</span>
                             <span>by {mockPRContext.author.name}</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="flex items-center gap-6">
                 {/* Status Badge & Gate Reason */}
                 <div className="flex flex-col items-end">
                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-red-50 border border-red-200 text-red-700 dark:bg-red-900/20 dark:border-red-800 dark:text-red-400 mb-1">
                        <XCircle size={16} />
                        <span className="text-sm font-bold">Merge Blocked</span>
                    </div>
                    <div className="flex items-center gap-3 text-[10px] font-medium text-slate-500">
                        <span className="flex items-center gap-1 text-red-600 dark:text-red-400">
                            <span className="w-1.5 h-1.5 rounded-full bg-red-600 dark:bg-red-400"></span>
                            {mockPRContext.stats.critical_issues} Critical Issue
                        </span>
                        <span className="flex items-center gap-1 text-purple-600 dark:text-purple-400">
                            <span className="w-1.5 h-1.5 rounded-full bg-purple-600 dark:bg-purple-400"></span>
                            {mockPRContext.stats.intent_risks} Intent Risk
                        </span>
                    </div>
                 </div>
                 
                 <div className="h-8 w-px bg-slate-200 dark:bg-slate-800"></div>

                 <div className="flex gap-3">
                     <button className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                        Re-run Scan
                     </button>
                      <button className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors shadow-sm flex items-center gap-2">
                        <Play size={16} />
                        Request Changes
                     </button>
                 </div>
            </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 flex overflow-hidden p-6 gap-6">
             {/* Left: Findings List */}
             <div className="w-1/3 min-w-[400px] flex flex-col">
                  <FindingsList 
                      issues={mockSecurityIssues} 
                      selectedId={selectedIssue?.id} 
                      onSelect={setSelectedIssue} 
                  />
                  
                  {/* Summary Stats (Bottom Left) */}
                  <div className="mt-4 grid grid-cols-3 gap-4">
                      <div className="bg-white dark:bg-slate-900 p-3 rounded-lg border border-slate-200 dark:border-slate-800 flex flex-col items-center">
                          <span className="text-2xl font-bold text-slate-900 dark:text-white">{mockPRContext.stats.total_issues}</span>
                          <span className="text-[10px] text-slate-500 uppercase tracking-wider">Total</span>
                      </div>
                      <div className="bg-red-50 dark:bg-red-900/10 p-3 rounded-lg border border-red-100 dark:border-red-800/30 flex flex-col items-center">
                          <span className="text-2xl font-bold text-red-600 dark:text-red-400">{mockPRContext.stats.critical_issues}</span>
                          <span className="text-[10px] text-red-600/70 dark:text-red-400/70 uppercase tracking-wider">Critical</span>
                      </div>
                       <div className="bg-purple-50 dark:bg-purple-900/10 p-3 rounded-lg border border-purple-100 dark:border-purple-800/30 flex flex-col items-center">
                          <span className="text-2xl font-bold text-purple-600 dark:text-purple-400">{mockPRContext.stats.intent_risks}</span>
                          <span className="text-[10px] text-purple-600/70 dark:text-purple-400/70 uppercase tracking-wider">Intent</span>
                      </div>
                  </div>
             </div>

             {/* Right: Code Context */}
             <div className="flex-1 min-w-0">
                 <CodeContextPanel issue={selectedIssue} />
             </div>
        </div>

    </div>
  );
}
