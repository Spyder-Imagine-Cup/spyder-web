"use client";

import { useState } from 'react';
import { mockASMData } from './data';
import AssetList from './components/AssetList';
import AttackSurfaceGraph from './components/AttackSurfaceGraph';
import AssetDetails from './components/AssetDetails';
import { Search, Info, LayoutTemplate, PanelLeftClose, PanelRightClose, PanelRightOpen } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function AttackSurface() {
  // Default to api.company.com (sub-1)
  const initialNode = mockASMData.subdomains.find(s => s.id === 'sub-1');
  const [selectedNodeId, setSelectedNodeId] = useState<string | undefined>('sub-1');
  const [selectedNode, setSelectedNode] = useState<any>(initialNode ? { ...initialNode, group: 'subdomain' } : null);
  
  const [showLeftPanel, setShowLeftPanel] = useState(true);
  const [showRightPanel, setShowRightPanel] = useState(true);
  const [timeline, setTimeline] = useState('all');

  const handleSelect = (id: string, type: string) => {
    setSelectedNodeId(id);
    
    // Find the node object from data
    let node = null;
    if (type === 'domain') node = mockASMData.domains.find(d => d.id === id);
    else if (type === 'subdomain') node = mockASMData.subdomains.find(s => s.id === id);
    else if (type === 'port') node = mockASMData.ports.find(p => p.id === id);
    else if (type === 'service') node = mockASMData.services.find(s => s.id === id);
    
    if (node) setSelectedNode({ ...node, group: type }); // Ensure group is set for consistency
    else if (!id) setSelectedNode(null); // Clear if deselecting
  };

  const handleGraphClick = (node: any) => {
    if (node) {
        setSelectedNodeId(node.id);
        setSelectedNode(node);
        if (!showRightPanel) setShowRightPanel(true);
    } else {
        // Clicked background
        setSelectedNodeId(undefined);
        setSelectedNode(null);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 overflow-hidden">
      {/* Top Bar */}
      <div className="h-14 border-b border-slate-200 dark:border-slate-800 flex items-center px-4 bg-white dark:bg-slate-900 shadow-sm z-10 shrink-0 gap-4">
        <div className="flex items-center gap-2">
            {!showLeftPanel && (
                <button 
                    onClick={() => setShowLeftPanel(true)}
                    className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md text-slate-500 transition-colors"
                    title="Show Inventory"
                >
                    <LayoutTemplate className="w-4 h-4" />
                </button>
            )}
            <h1 className="text-lg font-semibold flex items-center gap-2">
                <span className="w-2 h-6 bg-blue-600 rounded-sm"></span>
                Attack Surface
            </h1>
        </div>
        
        <div className="h-6 w-px bg-slate-200 dark:bg-slate-800 mx-2"></div>
        
        <div className="flex items-center gap-2 text-sm">
            <span className="text-slate-500">Org:</span>
            <span className="font-medium bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded flex items-center gap-1">
                {mockASMData.metadata.organization}
                <span className="text-[10px] uppercase text-slate-400 border border-slate-300 dark:border-slate-700 px-1 rounded ml-1">{mockASMData.metadata.environment}</span>
            </span>
        </div>

        <div className="ml-auto flex items-center gap-4">
             <div className="relative">
                <Search className="absolute left-2.5 top-1.5 h-4 w-4 text-slate-400" />
                <input 
                    type="text" 
                    placeholder="Search assets..." 
                    className="h-8 pl-9 pr-4 text-sm bg-slate-100 dark:bg-slate-800 border-none rounded-full w-64 focus:ring-2 focus:ring-blue-500 outline-none"
                />
             </div>
             <div className="flex items-center gap-2 border border-slate-200 dark:border-slate-800 rounded-lg p-1 bg-slate-50 dark:bg-slate-900">
                <div className="text-xs text-slate-500 px-2">Risk Score</div>
                <div className="text-lg font-bold text-red-600 px-2 border-l border-slate-200 dark:border-slate-800">
                    {mockASMData.metadata.risk_score}
                </div>
             </div>
             {!showRightPanel && (
                <button 
                    onClick={() => setShowRightPanel(true)}
                    className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md text-slate-500 transition-colors border border-slate-200 dark:border-slate-700"
                    title="Show Details Panel"
                >
                    <PanelRightOpen className="w-4 h-4" />
                </button>
             )}
        </div>
      </div>

      {/* Main Content Areas */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Left Pane: Asset Inventory (20%) */}
        <AnimatePresence mode="wait">
            {showLeftPanel && (
                <motion.div 
                    initial={{ width: 0, opacity: 0 }}
                    animate={{ width: "16rem", opacity: 1 }}
                    exit={{ width: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: "easeInOut" }}
                    className="shrink-0 border-r border-slate-200 dark:border-slate-800 relative group overflow-hidden"
                >
                    <div className="w-64 h-full"> {/* Inner container with fixed width to prevent content squishing */}
                        <AssetList 
                            data={mockASMData} 
                            onSelect={handleSelect} 
                            selectedId={selectedNodeId} 
                        />
                         <button 
                            onClick={() => setShowLeftPanel(false)}
                            className="absolute top-2 right-2 p-1 bg-transparent hover:bg-slate-200 dark:hover:bg-slate-800 rounded text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity"
                            title="Collapse"
                         >
                             <PanelLeftClose className="w-4 h-4" />
                         </button>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>

        {/* Center Pane: Graph (55% implied by flex-1) */}
        <div className="flex-1 bg-slate-50 dark:bg-slate-900/50 p-4 relative min-w-0"> {/* min-w-0 crucial for flex child text truncation/shrinking */}
            <AttackSurfaceGraph 
                data={mockASMData} 
                onNodeClick={handleGraphClick}
                selectedNodeId={selectedNodeId}
                timeline={timeline}
            />
            
            {/* Overlay Title */}
            <div className="absolute top-6 left-6 pointer-events-none opacity-50">
                <h2 className="text-xs font-mono uppercase tracking-widest text-slate-500">Visualization</h2>
                <div className="text-sm font-semibold">Network Graph</div>
            </div>
        </div>

        {/* Right Pane: Asset Details (25%) */}
        <AnimatePresence mode="wait">
            {showRightPanel && (
                <motion.div 
                    initial={{ width: 0, opacity: 0 }}
                    animate={{ width: "20rem", opacity: 1 }}
                    exit={{ width: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: "easeInOut" }}
                    className="shrink-0 border-l border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl z-10 relative group overflow-hidden"
                >
                    <div className="w-80 h-full"> {/* Inner fixed width */}
                        <AssetDetails node={selectedNode} />
                        <button 
                            onClick={() => setShowRightPanel(false)}
                            className="absolute top-2 right-2 p-1 bg-transparent hover:bg-slate-200 dark:hover:bg-slate-800 rounded text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity z-20"
                            title="Collapse"
                         >
                             <PanelRightClose className="w-4 h-4" />
                         </button>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
      </div>
      
      {/* Bottom Bar */}
      <div className="h-8 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center px-4 text-xs text-slate-500 justify-between shrink-0">
          <div className="flex gap-4 items-center">
              <span className="hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer">Filters: All Attributes</span>
              <div className="h-4 w-px bg-slate-300 dark:bg-slate-700"></div>
              <div className="flex items-center gap-2">
                  <span className="font-semibold text-slate-600 dark:text-slate-400">Time Range:</span>
                  <div className="flex bg-slate-100 dark:bg-slate-800 rounded p-0.5">
                      <button 
                        onClick={() => setTimeline('all')}
                        className={`px-2 py-0.5 rounded text-[10px] transition-colors ${timeline === 'all' ? 'bg-white dark:bg-slate-700 shadow-sm text-blue-600 dark:text-blue-400 font-medium' : 'hover:text-slate-900 dark:hover:text-slate-300'}`}
                      >
                        All History
                      </button>
                      <button 
                        onClick={() => setTimeline('7d')}
                        className={`px-2 py-0.5 rounded text-[10px] transition-colors ${timeline === '7d' ? 'bg-white dark:bg-slate-700 shadow-sm text-blue-600 dark:text-blue-400 font-medium' : 'hover:text-slate-900 dark:hover:text-slate-300'}`}
                      >
                        Last 7d
                      </button>
                      <button 
                        onClick={() => setTimeline('24h')}
                        className={`px-2 py-0.5 rounded text-[10px] transition-colors ${timeline === '24h' ? 'bg-white dark:bg-slate-700 shadow-sm text-blue-600 dark:text-blue-400 font-medium' : 'hover:text-slate-900 dark:hover:text-slate-300'}`}
                      >
                        Last 24h
                      </button>
                  </div>
              </div>
          </div>
          <div className="flex items-center gap-1">
              <Info size={12} />
              <span>Data updated 5 mins ago</span>
          </div>
      </div>
    </div>
  );
}
