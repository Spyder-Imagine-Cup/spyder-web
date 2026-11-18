import type { CompanyData } from "./company-types";

export const NETWORK_ERROR = "Sorry cannot reached to the servers due to network issue";

export type ChatSection =
  | { type: "cve"; data: CompanyData["vulnerabilities"] }
  | { type: "assets"; data: CompanyData["attackSurface"] }
  | { type: "code"; data: CompanyData["codeSecurity"] }
  | { type: "incidents"; data: CompanyData["incidents"] }
  | { type: "firewall"; data: CompanyData["firewall"] }
  | { type: "audits"; data: CompanyData["audits"] }
  | { type: "alerts"; data: CompanyData["alerts"] }
  | { type: "profile"; data: CompanyData["profile"] }
  | { type: "settings"; data: CompanyData["settings"] }
  | { type: "overview"; data: CompanyData["home"] };

export function buildDemoReply(prompt: string, company: CompanyData): ChatSection[] {
  const text = prompt.toLowerCase();
  const sections: ChatSection[] = [];
  if (/cve|vulnerabilit|zero[ -]?day|cvss|exploit/.test(text) || company.vulnerabilities.cves.some(cve => text.includes(cve.product.toLowerCase()))) {
    const ids = text.match(/cve-\d{4}-\d{4,}/g);
    const products = company.vulnerabilities.cves.filter(cve => text.includes(cve.product.toLowerCase()));
    const cves = ids ? company.vulnerabilities.cves.filter(cve => ids.includes(cve.cve_id.toLowerCase())) : products.length ? products : company.vulnerabilities.cves;
    sections.push({ type: "cve", data: { ...company.vulnerabilities, cves } });
  }
  if (/attack surface|\b(assets?|domains?|subdomains?|ports?|services?|recon|reconnaissance)\b/.test(text) || company.attackSurface.subdomains.some(asset => text.includes(asset.name.toLowerCase()))) sections.push({ type: "assets", data: company.attackSurface });
  if (/\b(code|github|repo|repository|repositories|pull request|prs?|secrets?|sast)\b/.test(text) || company.codeSecurity.some(pr => pr.issues.some(issue => text.includes(issue.file.toLowerCase())))) sections.push({ type: "code", data: company.codeSecurity });
  if (/\b(incidents?|breach|replay|attacks?|response)\b/.test(text) || company.incidents.some(incident => text.includes(incident.id.toLowerCase()))) sections.push({ type: "incidents", data: company.incidents });
  if (/\b(firewall|waf|rules?|defen[cs]e|mitigation)\b/.test(text)) sections.push({ type: "firewall", data: company.firewall });
  if (/\b(audits?|cors|csp|ssrf|polic(?:y|ies)|compliance|endpoints?)\b/.test(text)) sections.push({ type: "audits", data: company.audits });
  if (/\b(alerts?|notifications?|phishing)\b/.test(text)) sections.push({ type: "alerts", data: company.alerts });
  if (/\b(company|profile|organization|organisation|contacts?)\b/.test(text) || text.includes(company.company.name.toLowerCase())) sections.push({ type: "profile", data: company.profile });
  if (/\b(settings?|config(?:uration)?|integrations?|thresholds?|autonomy)\b/.test(text)) sections.push({ type: "settings", data: company.settings });
  if (/\b(overview|summary|health|dashboard|risk|threats?|status)\b/.test(text)) sections.push({ type: "overview", data: company.home });
  return sections;
}
