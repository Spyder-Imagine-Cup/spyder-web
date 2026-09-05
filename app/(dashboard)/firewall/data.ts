
export type LayerStatus = 'idle' | 'active' | 'learning' | 'locked';

export interface IntelligenceLayer {
  id: string;
  label: string;
  status: LayerStatus;
  description: string;
  activity?: string; // e.g. "Analyzing Payload"
}

export interface StaticRule {
  id: string;
  name: string; // e.g., "SQL Injection"
  status: 'active' | 'inactive' | 'breached';
  lastUpdated: string;
}

export interface ImpactCard {
  id: string;
  title: string;
  type: 'Analysis' | 'Defense' | 'Evolution';
  scope: string; // e.g., "Auth Middleware"
  confidenceGain: number;
  status: 'active' | 'pending';
  timestamp: string;
}

export interface LearnedBehavior {
  id: string;
  pattern: string;
  status: 'stored' | 'reusable' | 'propagated';
  detectionCount: number;
}

export interface EvolutionStage {
  id: string; // T0, T1, T2, T3
  label: string;
  description: string;
  
  // Data for components
  layers: IntelligenceLayer[];
  staticRules: StaticRule[];
  impactCards: ImpactCard[];
  learnedBehaviors: LearnedBehavior[];
  
  // Visual state
  packetColor: 'red' | 'orange' | 'green';
  isThreatNeutralized: boolean;
}

export const evolutionScenarios: EvolutionStage[] = [
  {
    id: "T0",
    label: "Initial Exploit",
    description: "Unknown threat signature enters the network.",
    layers: [
      { id: "signal", label: "Signal Intake", status: "active", description: "Raw Traffic Analysis", activity: "Ingesting Stream" },
      { id: "feature", label: "Feature Extraction", status: "idle", description: "Header/Payload Parsing" },
      { id: "correlation", label: "Behavior Correlation", status: "idle", description: "Cross-request Mapping" },
      { id: "policy", label: "Policy Mutation", status: "idle", description: "Rule Generation" }
    ],
    staticRules: [
      { id: "sqli", name: "SQL Injection Block", status: "breached", lastUpdated: "14 days ago" },
      { id: "xss", name: "XSS Filter", status: "breached", lastUpdated: "14 days ago" },
      { id: "auth", name: "Auth Header Check", status: "breached", lastUpdated: "14 days ago" }
    ],
    impactCards: [
        { id: "i1", title: "New Traffic Anomaly", type: "Analysis", scope: "Gateway", confidenceGain: 0, status: "active", timestamp: "Now" }
    ],
    learnedBehaviors: [],
    packetColor: "red",
    isThreatNeutralized: false
  },
  {
    id: "T1",
    label: "Variant Detected",
    description: "AI identifies pattern across multiple requests.",
    layers: [
      { id: "signal", label: "Signal Intake", status: "active", description: "Raw Traffic Analysis" },
      { id: "feature", label: "Feature Extraction", status: "active", description: "Header/Payload Parsing", activity: "High Entropy Detected" },
      { id: "correlation", label: "Behavior Correlation", status: "learning", description: "Cross-request Mapping" },
      { id: "policy", label: "Policy Mutation", status: "idle", description: "Rule Generation" }
    ],
    staticRules: [
      { id: "sqli", name: "SQL Injection Block", status: "breached", lastUpdated: "14 days ago" },
      { id: "xss", name: "XSS Filter", status: "breached", lastUpdated: "14 days ago" },
      { id: "auth", name: "Auth Header Check", status: "breached", lastUpdated: "14 days ago" }
    ],
    impactCards: [
        { id: "i2", title: "Entropy Deviation", type: "Analysis", scope: "Headers", confidenceGain: 15, status: "active", timestamp: "T+2s" },
      { id: "i3", title: "Pattern Grouping", type: "Analysis", scope: "Session", confidenceGain: 25, status: "pending", timestamp: "T+2.5s" }
    ],
    learnedBehaviors: [
        { id: "lb1", pattern: "Suspicious Header Entropy", status: "stored", detectionCount: 12 }
    ],
    packetColor: "orange",
    isThreatNeutralized: false
  },
  {
    id: "T2",
    label: "Correlation",
    description: "System correlates behavior with attack intent.",
    layers: [
      { id: "signal", label: "Signal Intake", status: "active", description: "Raw Traffic Analysis" },
      { id: "feature", label: "Feature Extraction", status: "active", description: "Header/Payload Parsing" },
      { id: "correlation", label: "Behavior Correlation", status: "active", description: "Cross-request Mapping", activity: "Attack Context Found" },
      { id: "policy", label: "Policy Mutation", status: "learning", description: "Rule Generation" }
    ],
    staticRules: [
      { id: "sqli", name: "SQL Injection Block", status: "breached", lastUpdated: "14 days ago" },
      { id: "xss", name: "XSS Filter", status: "breached", lastUpdated: "14 days ago" },
      { id: "auth", name: "Auth Header Check", status: "breached", lastUpdated: "14 days ago" }
    ],
    impactCards: [
        { id: "i4", title: "Attack Scope Defined", type: "Evolution", scope: "Global", confidenceGain: 65, status: "active", timestamp: "T+5s" },
        { id: "i5", title: "Mitigation Proposed", type: "Defense", scope: "WAF Layer", confidenceGain: 78, status: "pending", timestamp: "T+5.5s" }
    ],
    learnedBehaviors: [
        { id: "lb1", pattern: "Suspicious Header Entropy", status: "reusable", detectionCount: 45 },
        { id: "lb2", pattern: "Auth Token Manipulation", status: "stored", detectionCount: 8 }
    ],
    packetColor: "orange",
    isThreatNeutralized: false
  },
  {
    id: "T3",
    label: "Auto-Mitigation",
    description: "Attack neutralized and policy propagated.",
    layers: [
      { id: "signal", label: "Signal Intake", status: "active", description: "Raw Traffic Analysis" },
      { id: "feature", label: "Feature Extraction", status: "active", description: "Header/Payload Parsing" },
      { id: "correlation", label: "Behavior Correlation", status: "active", description: "Cross-request Mapping" },
      { id: "policy", label: "Policy Mutation", status: "locked", description: "Rule Generation", activity: "Signature Deployed" }
    ],
    staticRules: [
      { id: "sqli", name: "SQL Injection Block", status: "breached", lastUpdated: "14 days ago" },
      { id: "xss", name: "XSS Filter", status: "breached", lastUpdated: "14 days ago" },
      { id: "auth", name: "Auth Header Check", status: "breached", lastUpdated: "14 days ago" }
    ],
    impactCards: [
        { id: "i6", title: "Threat Neutralized", type: "Defense", scope: "Edge", confidenceGain: 100, status: "active", timestamp: "Now" },
        { id: "i7", title: "Policy Propagated", type: "Evolution", scope: "Cluster", confidenceGain: 100, status: "active", timestamp: "Now" }
    ],
    learnedBehaviors: [
        { id: "lb1", pattern: "Suspicious Header Entropy", status: "propagated", detectionCount: 154 },
        { id: "lb2", pattern: "Auth Token Manipulation", status: "propagated", detectionCount: 92 },
        { id: "lb3", pattern: "Injection Payload Variant", status: "propagated", detectionCount: 12 }
    ],
    packetColor: "green",
    isThreatNeutralized: true
  }
];
