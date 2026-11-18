import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parseRegisteredEmails } from "../lib/registered-emails.ts";
import { buildDemoReply, NETWORK_ERROR } from "../lib/demo-chat.ts";

const companies = [1, 2, 3, 4, 5].map(id => JSON.parse(readFileSync(new URL(`../data/companies/${id}.json`, import.meta.url), "utf8")));

test("allowlist supports case, CRLF, hyphenated emails and default numbers", () => {
  const entries = parseRegisteredEmails("# comment\r\n USER@EXAMPLE.COM - 2 \r\nfirst-last@example.com - 3\nmissing@example.com\ninvalid@example.com - nope\nnegative@example.com - -2\nzero@example.com - 0\nnot-an-email - 2\n");
  assert.equal(entries.get("user@example.com"), 2);
  assert.equal(entries.get("first-last@example.com"), 3);
  for (const key of ["missing", "invalid", "negative", "zero"]) assert.equal(entries.get(`${key}@example.com`), 1);
  assert.equal(entries.has("not-an-email"), false);
  assert.equal(entries.has("outsider@example.com"), false);
});

test("registered primary email keeps original company dataset 1", () => {
  const entries = parseRegisteredEmails(readFileSync(new URL("../data/registered-emails.txt", import.meta.url), "utf8"));
  assert.equal(entries.get("agarwallakshya94@gmail.com"), 1);
  assert.equal(companies[0].company.name, "Acme Corp");
});

test("every company has all dashboard sections and distinct company context", () => {
  for (const company of companies) {
    for (const key of ["home", "attackSurface", "vulnerabilities", "codeSecurity", "incidents", "firewall", "alerts", "profile", "settings", "audits"]) assert.ok(company[key], `${company.id}: ${key}`);
    assert.ok(company.codeSecurity.length && company.incidents.length);
    assert.equal(company.attackSurface.metadata.organization, company.company.name);
    assert.equal(company.profile.name, company.company.name);
    assert.ok(company.attackSurface.domains.some(domain => domain.name === company.company.domain));
    const repositoryOwner = { 1: "acme", 2: "northstar", 3: "harbor", 4: "pinecrest", 5: "meadow" }[company.id];
    assert.ok(company.codeSecurity.every(pr => pr.context.repository.startsWith(`${repositoryOwner}/`)));
  }
  assert.equal(new Set(companies.map(company => company.company.name)).size, 5);
});

test("chat matches case-insensitive CVEs, specific IDs, product names and mixed categories", () => {
  const company = companies[0];
  assert.equal(buildDemoReply("show me CvEs", company)[0].type, "cve");
  const specific = buildDemoReply("Explain CVE-2023-44487", company)[0];
  assert.equal(specific.data.cves.length, 1);
  assert.equal(specific.data.cves[0].cve_id, "CVE-2023-44487");
  assert.ok(buildDemoReply("Apache Struts", company)[0].data.cves.every(cve => cve.product === "Apache Struts"));
  assert.deepEqual(buildDemoReply("Show CVEs and alerts", company).map(section => section.type), ["cve", "alerts"]);
  assert.equal(buildDemoReply("CVE-2099-99999", company)[0].data.cves.length, 0);
});

test("chat supports every section and returns only the selected company's records", () => {
  const prompts = { assets: "assets", code: "code security", incidents: "incidents", firewall: "firewall", audits: "CORS audits", alerts: "notifications", profile: "company profile", settings: "integrations", overview: "security overview" };
  for (const company of companies) {
    for (const [type, prompt] of Object.entries(prompts)) assert.ok(buildDemoReply(prompt, company).some(section => section.type === type));
    assert.deepEqual(buildDemoReply("CVEs", company)[0].data.cves, company.vulnerabilities.cves);
    assert.equal(buildDemoReply("company profile", company)[0].data.name, company.company.name);
  }
});

test("unmatched text produces the required network fallback", () => {
  assert.deepEqual(buildDemoReply("tell me a joke about bananas", companies[0]), []);
  assert.equal(NETWORK_ERROR, "Sorry cannot reached to the servers due to network issue");
});
