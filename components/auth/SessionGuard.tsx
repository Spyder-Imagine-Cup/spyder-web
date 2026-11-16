"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useCompany } from "@/components/CompanyProvider";

export default function SessionGuard() {
  const pathname = usePathname();
  const { session } = useCompany();
  useEffect(() => {
    let active = true;
    const check = () => fetch("/api/auth/session", { cache: "no-store" }).then(res => res.json()).then(({ session: current }) => {
      if (active && (!current || current.email !== session.email || current.companyId !== session.companyId)) window.location.reload();
    }).catch(() => {});
    check();
    const onFocus = () => { check(); };
    const onPageShow = (event: PageTransitionEvent) => { if (event.persisted) check(); };
    window.addEventListener("focus", onFocus);
    window.addEventListener("pageshow", onPageShow);
    return () => { active = false; window.removeEventListener("focus", onFocus); window.removeEventListener("pageshow", onPageShow); };
  }, [pathname, session.email, session.companyId]);
  return null;
}
