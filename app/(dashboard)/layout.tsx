import { getCompanyAccess } from "@/lib/auth";
import { CompanyProvider } from "@/components/CompanyProvider";
import DashboardShell from "@/components/DashboardShell";
import AccessDenied from "@/components/auth/AccessDenied";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const access = await getCompanyAccess();
  if (!access) return <AccessDenied />;
  return <CompanyProvider {...access}><DashboardShell>{children}</DashboardShell></CompanyProvider>;
}
