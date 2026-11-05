// Run with Node 24+: node scripts/generate-demo-data.mjs [dataset numbers]
// Rebuilds numbered demo snapshots from the original fixtures.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import * as home from "../components/data/home-data.ts";
import { sampleASMData } from "../components/data/attack-surface-data.ts";
import { sampleCVEData, sampleThreatStats } from "../components/data/vulnerabilities-data.ts";
import { prScenarios } from "../components/data/code-security-data.ts";
import { incidentScenarios } from "../components/data/incidents-data.ts";
import { evolutionScenarios } from "../components/data/firewall-data.ts";
import { alerts } from "../components/data/notifications-data.ts";
import { orgProfile } from "../components/data/profile-data.ts";
import { settingsData } from "../components/data/settings-data.ts";
import * as audits from "../components/data/audit-data.ts";

const original = {
  id: 1,
  company: { name: "Acme Corp", domain: "company.com", industry: "FinTech" },
  stats: JSON.parse(readFileSync(new URL("../components/data/company_stats.json", import.meta.url), "utf8")),
  home, attackSurface: sampleASMData,
  vulnerabilities: { cves: sampleCVEData, threatStats: sampleThreatStats },
  codeSecurity: prScenarios, incidents: incidentScenarios, firewall: evolutionScenarios,
  alerts, profile: { ...orgProfile, name: "Acme Corp" }, settings: settingsData, audits,
};

function variant(id, name, domain, industry, slug) {
  const serialized = JSON.stringify(original)
    .replaceAll("company.com", domain).replaceAll("acquired-startup.io", `legacy.${domain}`)
    .replaceAll("Acme Corp Global", name).replaceAll("Acme Corp", name)
    .replaceAll("acme.com", domain).replaceAll("acme/", `${slug}/`)
    .replaceAll("ORG-8821-X", `ORG-${id}`).replaceAll("org-8823", `org-${id}`);
  const data = JSON.parse(serialized);
  data.id = id;
  data.company = { name, domain, industry };
  data.stats.company_profile.industry = industry;
  data.stats.company_profile.employees = id === 2 ? 320 : 85;
  data.profile.industry = industry;
  data.profile.tier = id === 2 ? "Business" : "Starter";
  data.profile.riskClass = id === 2 ? "Medium" : "Low";
  data.profile.riskScore = id === 2 ? 78 : 93;
  data.attackSurface.metadata.risk_score = id === 2 ? 5.2 : 2.1;
  data.home.systemHealth.activeNodes = id === 2 ? 48 : 16;
  data.home.attackSurface.riskScore = id === 2 ? 38 : 8;
  data.home.codeRisk.openPRs = id === 2 ? 5 : 2;
  data.home.aiState.activeRules = id === 2 ? 970 : 412;
  data.home.humanRisk.phishingAttempts = id === 2 ? 6 : 1;
  data.home.threatFeed = data.home.threatFeed.slice(0, id === 2 ? 4 : 2);
  data.vulnerabilities.cves = data.vulnerabilities.cves.filter(cve => id === 2 ? cve.ai_predicted_risk !== "Critical" : ["Low", "Medium"].includes(cve.ai_predicted_risk));
  data.vulnerabilities.threatStats = { score: id === 2 ? 48 : 19, level: id === 2 ? "Medium" : "Low", confidence: "90% (High)", label: "Company risk forecast" };
  data.incidents = data.incidents.slice(id === 2 ? 0 : 1, id === 2 ? 2 : 3);
  data.codeSecurity = data.codeSecurity.slice(id === 2 ? 1 : 2);
  data.alerts = data.alerts.slice(id === 2 ? 1 : 2);
  data.settings.autonomy.level = id === 2 ? 45 : 80;
  data.settings.notifications[0].recipients = [`security@${domain}`];

  if (id === 4) {
    data.stats.company_profile.employees = 680;
    data.stats.company_profile.locations = ["Mumbai", "Bengaluru", "Dubai"];
    data.profile.tier = "Enterprise";
    data.profile.riskClass = "High";
    data.profile.riskScore = 61;
    data.profile.contacts = [
      { name: "Arjun Mehta", role: "CISO", email: `arjun@${domain}`, phone: "+91 22 5550 0104" },
      { name: "Nina Rao", role: "Security Lead", email: `nina@${domain}`, phone: "+91 22 5550 0105" },
    ];
    data.attackSurface.metadata.risk_score = 7.6;
    data.attackSurface.subdomains.push({ id: "sub-5", domain_id: "dom-1", name: `billing.${domain}`, ip: "203.0.113.24", risk: "high", internet_facing: true, type: "subdomain", discovered_at: "2026-12-01T10:00:00Z" });
    data.attackSurface.ports.push({ id: "port-6", subdomain_id: "sub-5", port: 8443, protocol: "HTTPS", risk: "high", type: "port" });
    data.attackSurface.services.push({ id: "svc-5", port_id: "port-6", name: "Payments Gateway", version: "2.6.0", risk: "high", cves: ["CVE-2023-44487"], type: "service", ai_reasoning: ["Payment ingress requires an HTTP/2 security update."] });
    data.attackSurface.relationships.edges.push({ from: "dom-1", to: "sub-5" }, { from: "sub-5", to: "port-6" }, { from: "port-6", to: "svc-5" });
    data.home.systemHealth = { ...data.home.systemHealth, status: "degraded", uptime: "99.91%", activeNodes: 96, threatLevel: "elevated", lastScan: "3 minutes ago" };
    data.home.aiState = { ...data.home.aiState, mode: "supervised", confidence: 89, activeRules: 1680 };
    data.home.codeRisk = { criticalVulnerabilities: 2, openPRs: 11, riskyDependencies: 5, coverage: 76 };
    data.home.humanRisk = { phishingAttempts: 18, anomalousLogins: 4, compromisedDevices: 1, trainingStatus: 81 };
    data.home.threatFeed = JSON.parse(serialized).home.threatFeed;
    data.vulnerabilities.cves = JSON.parse(serialized).vulnerabilities.cves.filter(cve => ["High", "Critical"].includes(cve.ai_predicted_risk));
    data.vulnerabilities.cves.find(cve => cve.cve_id === "CVE-2023-44487").affected_asset_names.push(`billing.${domain}`);
    data.vulnerabilities.cves.forEach(cve => { cve.affected_assets = cve.affected_asset_names.length; });
    data.vulnerabilities.threatStats = { score: 81, level: "High", confidence: "89% (High)", label: "Company risk forecast" };
    data.codeSecurity = JSON.parse(serialized).codeSecurity.slice(0, 2);
    data.incidents = JSON.parse(serialized).incidents.slice(0, 2);
    data.alerts = JSON.parse(serialized).alerts;
    data.settings.autonomy = { level: 35, mode: "Supervised", description: "High-impact payment system changes require approval from the security team." };
    data.settings.thresholds.autoBlockScore = 90;
    data.stats.security_overview.trend = "deteriorating";
  }

  if (id === 5) {
    data.stats.company_profile.employees = 210;
    data.stats.company_profile.size = "Business";
    data.stats.company_profile.locations = ["Pune", "Hyderabad"];
    data.profile.tier = "Business";
    data.profile.riskClass = "Medium";
    data.profile.riskScore = 84;
    data.profile.contacts = [
      { name: "Maya Shah", role: "Security Director", email: `maya@${domain}`, phone: "+91 20 5550 0105" },
      { name: "Leo Fernandes", role: "Platform Lead", email: `leo@${domain}`, phone: "+91 20 5550 0106" },
    ];
    data.attackSurface.metadata.risk_score = 3.8;
    data.attackSurface.domains = data.attackSurface.domains.filter(item => item.id !== "dom-2");
    data.attackSurface.subdomains = data.attackSurface.subdomains.filter(item => item.id !== "sub-4");
    data.attackSurface.ports = data.attackSurface.ports.filter(item => item.id !== "port-4");
    data.attackSurface.services = data.attackSurface.services.filter(item => item.id !== "svc-3");
    const ids = new Set([...data.attackSurface.domains, ...data.attackSurface.subdomains, ...data.attackSurface.ports, ...data.attackSurface.services].map(item => item.id));
    data.attackSurface.relationships.edges = data.attackSurface.relationships.edges.filter(edge => ids.has(edge.from) && ids.has(edge.to));
    data.home.systemHealth = { ...data.home.systemHealth, uptime: "99.98%", activeNodes: 38, lastScan: "1 minute ago" };
    data.home.aiState = { ...data.home.aiState, confidence: 96, activeRules: 735 };
    data.home.codeRisk = { criticalVulnerabilities: 0, openPRs: 4, riskyDependencies: 1, coverage: 94 };
    data.home.humanRisk = { phishingAttempts: 3, anomalousLogins: 1, compromisedDevices: 0, trainingStatus: 97 };
    data.vulnerabilities.cves = JSON.parse(serialized).vulnerabilities.cves.filter(cve => ["Jenkins Core", "OpenSSH", "Redis"].includes(cve.product));
    data.vulnerabilities.cves.forEach(cve => { cve.affected_assets = cve.affected_asset_names.length; });
    data.vulnerabilities.threatStats = { score: 36, level: "Medium", confidence: "96% (High)", label: "Company risk forecast" };
    data.incidents = JSON.parse(serialized).incidents.slice(-1);
    data.codeSecurity = JSON.parse(serialized).codeSecurity.slice(1, 3);
    data.alerts = JSON.parse(serialized).alerts.filter(alert => alert.severity !== "critical");
    data.settings.autonomy = { level: 70, mode: "Autonomous", description: "Automatically block high-confidence threats while escalating changes that affect clinical services." };
    data.stats.security_overview.trend = "improving";
  }

  if (id >= 4) {
    const surface = data.attackSurface;
    const assets = [...surface.domains, ...surface.subdomains, ...surface.ports, ...surface.services];
    data.stats.attack_surface.total_assets = assets.length;
    data.stats.attack_surface.domains = { count: surface.domains.length, list: surface.domains.map(({ name, risk, internet_facing }) => ({ name, risk, internet_facing })) };
    data.stats.attack_surface.subdomains = { count: surface.subdomains.length, internet_facing: surface.subdomains.filter(item => item.internet_facing).length, internal: surface.subdomains.filter(item => !item.internet_facing).length, high_risk_count: surface.subdomains.filter(item => item.risk === "high").length };
    data.stats.attack_surface.open_ports = { total: surface.ports.length, risky_ports: surface.ports.filter(port => port.risk === "high").map(port => ({ port: port.port, protocol: port.protocol, risk: port.risk, asset: surface.subdomains.find(item => item.id === port.subdomain_id).name })) };
    data.stats.attack_surface.services = { total_detected: surface.services.length, outdated: surface.services.filter(service => service.risk === "high").length, vulnerable: surface.services.filter(service => service.cves.length).length };
    data.home.attackSurface = { openPorts: surface.ports.length, exposedAssets: surface.domains.filter(item => item.internet_facing).length + surface.subdomains.filter(item => item.internet_facing).length, shadowIT: id === 4 ? 2 : 0, riskScore: id === 4 ? 67 : 24, trend: id === 4 ? "up" : "down" };
    const issues = data.codeSecurity.flatMap(scenario => scenario.issues);
    data.stats.code_security.issues_detected = { total: issues.length, vulnerabilities: issues.filter(issue => issue.type === "Vulnerability").length, secret_exposures: issues.filter(issue => issue.type === "Secret Exposure").length, suspicious_intent: issues.filter(issue => issue.type === "Suspicious Intent").length };
    data.stats.code_security.top_issues = issues.slice(0, 2).map(issue => ({ type: issue.type, title: issue.title, severity: issue.severity, location: `${issue.file}:${issue.line}` }));
    data.stats.incident_response.recent_incidents = data.incidents.map(incident => ({ id: incident.id, type: incident.type, severity: incident.severity, timestamp: incident.time_detected, status: "Resolved" }));
    data.stats.incident_response.resolved_last_30d = data.incidents.length;
  }
  data.stats.security_overview.overall_score = data.profile.riskScore;
  data.stats.security_overview.risk_score = data.attackSurface.metadata.risk_score;
  data.stats.security_overview.risk_level = data.profile.riskClass;
  data.stats.security_overview.security_grade = { 2: "B", 3: "A", 4: "C+", 5: "B+" }[id];
  data.stats.security_overview.active_threats = data.alerts.filter(alert => alert.status === "active").length;
  data.stats.security_overview.critical_issues = data.vulnerabilities.cves.filter(cve => cve.ai_predicted_risk === "Critical").length;
  data.stats.vulnerability_intelligence.active_cves = data.vulnerabilities.cves.length;
  data.stats.vulnerability_intelligence.critical_cves = data.stats.security_overview.critical_issues;
  data.stats.vulnerability_intelligence.high_cves = data.vulnerabilities.cves.filter(cve => cve.ai_predicted_risk === "High").length;
  const highest = [...data.vulnerabilities.cves].sort((a, b) => b.exploit_probability - a.exploit_probability)[0];
  data.stats.vulnerability_intelligence.most_critical_cve = { id: highest.cve_id, name: highest.product, cvss: highest.cvss_score, exploit_probability: highest.exploit_probability, assets_affected: highest.affected_asset_names };
  return data;
}

mkdirSync(new URL("../data/companies/", import.meta.url), { recursive: true });
const selected = process.argv.slice(2).map(Number);
if (selected.some(id => ![1, 2, 3, 4, 5].includes(id))) throw new Error("Choose dataset numbers from 1 to 5");
const datasets = [original, variant(2, "Northstar Health", "northstar.example", "Healthcare", "northstar"), variant(3, "Harbor Commerce", "harbor.example", "E-commerce", "harbor"), variant(4, "Pinecrest Finance", "pinecrest.example", "FinTech", "pinecrest"), variant(5, "Meadow Health", "meadow.example", "Healthcare", "meadow")];
for (const data of datasets.filter(data => !selected.length || selected.includes(data.id))) {
  writeFileSync(new URL(`../data/companies/${data.id}.json`, import.meta.url), JSON.stringify(data, null, 2) + "\n");
}
