"use client";

import { useState } from "react";
import Link from "next/link";
import type { ChatSection } from "@/lib/demo-chat";
import type { CompanyData } from "@/lib/company-types";
import type { SecurityIssue } from "@/components/data/code-security-data";
import CVECards from "@/components/CVECards";
import ThreatMeter from "@/components/ThreatMeter";
import AssetList from "@/components/AssetList";
import AssetDetails from "@/components/AssetDetails";
import FindingsList from "@/components/FindingsList";
import CodeContextPanel from "@/components/CodeContextPanel";
import AlertCard from "@/components/AlertCard";
import PolicyDiffViewer from "@/components/PolicyDiffViewer";
import DiscoveredEndpoints from "@/components/DiscoveredEndpoints";
import ImpactFeed from "@/components/ImpactFeed";
import HealthStrip from "@/components/HealthStrip";
import AttackSurfaceCard from "@/components/AttackSurfaceCard";
import ThreatFeed from "@/components/ThreatFeed";
import AutonomyControl from "@/components/AutonomyControl";
import IntegrationsGrid from "@/components/IntegrationsGrid";
import SecurityScorecard from "@/components/SecurityScorecard";

const destinations = {
  cve: ["CVE intelligence", "/vulnerabilities"], assets: ["Attack surface", "/attack-surface"],
  code: ["Code security", "/code-security"], incidents: ["Incident response", "/incidents"],
  firewall: ["Firewall", "/firewall"], audits: ["Security audits", "/audits"],
  alerts: ["Alerts", "/notifications"], profile: ["Company profile", "/profile"],
  settings: ["Settings", "/settings"], overview: ["Security overview", "/home"],
};

export default function ChatResults({ sections }: { sections: ChatSection[] }) {
  return <div className="space-y-6">
    {sections.map(section => <section key={section.type} className="min-w-0 space-y-3">
      <div className="flex items-center justify-between border-b border-slate-200 pb-2 dark:border-slate-700">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">{destinations[section.type][0]}</h3>
        <Link href={destinations[section.type][1]} className="text-xs font-medium text-blue-600">Open page ↗</Link>
      </div>
      <Result section={section} />
    </section>)}
  </div>;
}

function Result({ section }: { section: ChatSection }) {
  switch (section.type) {
    case "cve": return section.data.cves.length ? <><ThreatMeter {...section.data.threatStats} /><CVECards cves={section.data.cves} compact /></> : <p className="text-sm text-slate-500">No matching CVE in this company&apos;s data.</p>;
    case "assets": return <AssetResult data={section.data} />;
    case "code": return <CodeResult scenarios={section.data} />;
    case "alerts": return <div className="space-y-3">{section.data.map(alert => <AlertCard key={alert.id} alert={alert} />)}</div>;
    case "audits": return <AuditResult data={section.data} />;
    case "incidents": return <div className="space-y-3">{section.data.map(incident => <article key={incident.id} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900"><div className="mb-2 flex items-center justify-between gap-2"><span className="font-mono text-xs text-slate-500">{incident.id}</span><span className="rounded border border-orange-200 bg-orange-50 px-2 py-1 text-xs font-bold text-orange-700">{incident.severity}</span></div><h4 className="font-bold text-slate-900 dark:text-white">{incident.type}</h4><p className="mt-1 text-xs text-slate-500">{incident.service} · {incident.time_detected}</p><p className="mt-3 text-sm text-slate-600 dark:text-slate-300">{incident.description}</p><div className="mt-3 rounded-lg border border-purple-100 bg-purple-50 p-3 text-xs text-purple-800 dark:border-purple-900 dark:bg-purple-950 dark:text-purple-200">{incident.ai_analysis}</div></article>)}</div>;
    case "firewall": return <ImpactFeed cards={section.data.flatMap(stage => stage.impactCards)} />;
    case "profile": return <><div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900"><h4 className="text-lg font-bold text-slate-900 dark:text-white">{section.data.name}</h4><p className="text-xs text-slate-500">{section.data.industry} · {section.data.tier} · {section.data.environment}</p><div className="mt-3 space-y-2">{section.data.contacts.map(contact => <p key={contact.email} className="break-words text-sm text-slate-600 dark:text-slate-300">{contact.name} · {contact.role}<br />{contact.email}</p>)}</div></div><SecurityScorecard profile={section.data} /></>;
    case "settings": return <><AutonomyControl config={section.data.autonomy} /><IntegrationsGrid integrations={section.data.integrations} /></>;
    case "overview": return <><HealthStrip health={section.data.systemHealth} /><AttackSurfaceCard metrics={section.data.attackSurface} /><ThreatFeed logs={section.data.threatFeed} /></>;
  }
}

function AssetResult({ data }: { data: CompanyData["attackSurface"] }) {
  const [selectedId, setSelectedId] = useState<string>();
  const nodes = [...data.domains, ...data.subdomains, ...data.ports, ...data.services];
  const selected = nodes.find(node => node.id === selectedId);
  return <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700"><AssetList data={data} onSelect={setSelectedId} selectedId={selectedId} />{selected && <AssetDetails node={selected} />}</div>;
}

function CodeResult({ scenarios }: { scenarios: CompanyData["codeSecurity"] }) {
  const [selected, setSelected] = useState<SecurityIssue | null>(null);
  return <div className="space-y-3">{scenarios.map(scenario => <div key={scenario.id} className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700"><p className="bg-slate-50 p-3 text-xs font-semibold text-slate-600 dark:bg-slate-900 dark:text-slate-300">{scenario.context.repository} · PR #{scenario.context.pr_number}</p><FindingsList issues={scenario.issues} selectedId={selected?.id} onSelect={setSelected} /></div>)}{selected && <CodeContextPanel issue={selected} />}</div>;
}

function AuditResult({ data }: { data: CompanyData["audits"] }) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  return <><PolicyDiffViewer secure={data.securePolicy} vulnerable={data.vulnerablePolicy} isFixed={false} /><DiscoveredEndpoints endpoints={data.discoveredEndpoints} selectedId={selectedId} onSelect={setSelectedId} /></>;
}
