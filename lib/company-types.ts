import type { ASMData } from "@/components/data/attack-surface-data";
import type { CVE, ThreatStats } from "@/components/data/vulnerabilities-data";
import type { PRScenario } from "@/components/data/code-security-data";
import type { IncidentReplayData } from "@/components/data/incidents-data";
import type { EvolutionStage } from "@/components/data/firewall-data";
import type { Alert } from "@/components/data/notifications-data";
import type { OrgProfile } from "@/components/data/profile-data";
import type { SettingsConfig } from "@/components/data/settings-data";
import type { PolicyLine, ExploitStep, SsrEndpoint, AiSuggestion } from "@/components/data/audit-data";
import type { SystemHealth, AttackSurfaceMetrics, AIState, CodeRiskMetrics, HumanRiskMetrics, ThreatLog } from "@/components/data/home-data";

export interface CompanyData {
  id: number;
  company: { name: string; domain: string; industry: string };
  stats: typeof import("@/components/data/company_stats.json");
  home: {
    systemHealth: SystemHealth;
    attackSurface: AttackSurfaceMetrics;
    aiState: AIState;
    codeRisk: CodeRiskMetrics;
    humanRisk: HumanRiskMetrics;
    threatFeed: ThreatLog[];
  };
  attackSurface: ASMData;
  vulnerabilities: { cves: CVE[]; threatStats: ThreatStats };
  codeSecurity: PRScenario[];
  incidents: IncidentReplayData[];
  firewall: EvolutionStage[];
  alerts: Alert[];
  profile: OrgProfile;
  settings: SettingsConfig;
  audits: {
    vulnerablePolicy: PolicyLine[];
    securePolicy: PolicyLine[];
    exploitSteps: ExploitStep[];
    discoveredEndpoints: SsrEndpoint[];
    aiSuggestions: AiSuggestion[];
  };
}

export interface CompanySession {
  email: string;
  companyId: number;
  companyName: string;
}
