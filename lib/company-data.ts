import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import type { CompanyData } from "./company-types";

import { parseRegisteredEmails } from "./registered-emails";

export async function getRegisteredCompany(email: string): Promise<CompanyData | null> {
  const contents = await readFile(path.join(process.cwd(), "data/registered-emails.txt"), "utf8");
  const id = parseRegisteredEmails(contents).get(email.trim().toLowerCase());
  if (id === undefined) return null;
  return loadCompany(id);
}

async function loadCompany(id: number): Promise<CompanyData> {
  try {
    const contents = await readFile(path.join(process.cwd(), `data/companies/${id}.json`), "utf8");
    const data: CompanyData = JSON.parse(contents);
    if (data.id !== id || !data.company?.name || !data.vulnerabilities?.cves || !data.profile || !data.home) {
      throw new Error(`Invalid company dataset ${id}`);
    }
    return data;
  } catch (error) {
    // A typo/missing file falls back, but malformed JSON should be reported for repair.
    if (id !== 1 && (error as NodeJS.ErrnoException).code === "ENOENT") return loadCompany(1);
    throw error;
  }
}
