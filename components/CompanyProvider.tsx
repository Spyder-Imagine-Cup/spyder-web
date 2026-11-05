"use client";

import { createContext, useContext } from "react";
import type { CompanyData, CompanySession } from "@/lib/company-types";

const CompanyContext = createContext<{ data: CompanyData; session: CompanySession } | null>(null);

export function CompanyProvider({ data, session, children }: { data: CompanyData; session: CompanySession; children: React.ReactNode }) {
  return <CompanyContext.Provider value={{ data, session }}>{children}</CompanyContext.Provider>;
}

export function useCompany() {
  const value = useContext(CompanyContext);
  if (!value) throw new Error("Company data requires an authenticated dashboard");
  return value;
}
