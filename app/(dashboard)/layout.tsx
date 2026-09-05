"use client";
import React, { useState } from "react";
import { Sidebar, SidebarBody, SidebarLink } from "../components/ui/sidebar";
import {
  IconArrowLeft,
  IconBrandTabler,
  IconSettings,
  IconUserBolt,
  IconBell,
  IconWorld,
  IconBug,
  IconAlertTriangle,
  IconCode,
  IconShieldLock,
  IconClipboardCheck,
} from "@tabler/icons-react";
import Link from "next/link";
import { motion } from "framer-motion";
import { cn } from "../lib/utils";
import Image from "next/image";

const NavigationRail = () => {
    // ... (unchanged)
    // For brevity of replacement chunk, I will assume NavigationRail is stable or I can reuse previous chunk logic if I were rewriting file.
    // However, replace_file_content requires context.
    // I will target the imports first to add the new icons.
    return (
    <div className="h-full w-14 md:w-16 bg-neutral-900 border-r border-neutral-800 flex flex-col items-center py-4 justify-between z-50 flex-shrink-0">
      <div className="flex flex-col items-center gap-4">
        <Link href="/home" className="h-8 w-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold">
           DM
        </Link>
        <div className="h-px w-8 bg-neutral-700" />
      </div>

       <div className="flex flex-col items-center gap-4 text-neutral-400">
         <Link href="/notifications" className="p-2 hover:bg-neutral-800 rounded-lg transition-colors group relative">
             <IconBell className="h-5 w-5 group-hover:text-white" />
         </Link>
         <Link href="/settings" className="p-2 hover:bg-neutral-800 rounded-lg transition-colors group">
             <IconSettings className="h-5 w-5 group-hover:text-white" />
         </Link>
         <Link href="/profile" className="p-2 hover:bg-neutral-800 rounded-lg transition-colors group">
             <div className="h-6 w-6 rounded-full bg-neutral-700 overflow-hidden border border-neutral-600">
                <IconUserBolt className="h-full w-full p-0.5" />
             </div>
         </Link>
         <Link href="/" className="p-2 hover:bg-neutral-800 rounded-lg transition-colors group mt-2">
             <IconArrowLeft className="h-5 w-5 group-hover:text-red-400" />
         </Link>
       </div>
    </div>
  );
};

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div
      className={cn(
        "flex flex-col md:flex-row bg-gray-100 dark:bg-neutral-800 w-full flex-1 mx-auto border border-neutral-200 dark:border-neutral-700 overflow-hidden",
        "h-screen" 
      )}
    >
      <NavigationRail />
      <Sidebar open={open} setOpen={setOpen}>
        <SidebarBody className="justify-between gap-10 bg-neutral-50 dark:bg-neutral-900 border-r dark:border-neutral-800">
          <div className="flex flex-1 flex-col overflow-x-hidden overflow-y-auto">
            {open ? <Logo /> : <LogoIcon />}
            <div className="mt-8 flex flex-col gap-2">
              <div className="text-xs font-semibold text-neutral-400 uppercase tracking-wider px-2 mb-2">
                  {open ? "Security Overview" : "..."}
              </div>
              <SidebarLink
                link={{
                  label: "Overview",
                  href: "/home",
                  icon: (
                    <IconBrandTabler className="h-5 w-5 shrink-0 text-neutral-700 dark:text-neutral-200" />
                  ),
                }}
              />
              <SidebarLink
                link={{
                  label: "Attack Surface",
                  href: "/attack-surface",
                  icon: (
                    <IconWorld className="h-5 w-5 shrink-0 text-neutral-700 dark:text-neutral-200" />
                  ),
                }}
              />
              <SidebarLink
                link={{
                  label: "Vulnerabilities",
                  href: "/vulnerabilities",
                  icon: (
                    <IconBug className="h-5 w-5 shrink-0 text-neutral-700 dark:text-neutral-200" />
                  ),
                }}
              />
              <SidebarLink
                link={{
                  label: "Incidents",
                  href: "/incidents",
                  icon: (
                    <IconAlertTriangle className="h-5 w-5 shrink-0 text-neutral-700 dark:text-neutral-200" />
                  ),
                }}
              />
              <SidebarLink
                link={{
                  label: "Code Security",
                  href: "/code-security",
                  icon: (
                    <IconCode className="h-5 w-5 shrink-0 text-neutral-700 dark:text-neutral-200" />
                  ),
                }}
              />
              <SidebarLink
                link={{
                  label: "Firewall",
                  href: "/firewall",
                  icon: (
                    <IconShieldLock className="h-5 w-5 shrink-0 text-neutral-700 dark:text-neutral-200" />
                  ),
                }}
              />
               <SidebarLink
                link={{
                  label: "Audits",
                  href: "/audits",
                  icon: (
                    <IconClipboardCheck className="h-5 w-5 shrink-0 text-neutral-700 dark:text-neutral-200" />
                  ),
                }}
              />
            </div>
          </div>
        </SidebarBody>
      </Sidebar>
      <div className="flex flex-1 w-full h-full overflow-y-auto bg-white dark:bg-neutral-900 border-l border-neutral-200 dark:border-neutral-700">
          {children}
      </div>
    </div>
  );
}

export const Logo = () => {
  return (
    <Link
      href="/home"
      className="font-normal flex space-x-2 items-center text-sm text-black py-1 relative z-20"
    >
      <Image
        src="/image.png"
        className="h-6 w-6 shrink-0 rounded-none object-contain"
        width={50}
        height={50}
        alt="Spyder"
      />
      <motion.span
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="font-medium text-black dark:text-white whitespace-pre"
      >
        Spyder
      </motion.span>
    </Link>
  );
};
export const LogoIcon = () => {
  return (
    <Link
      href="/home"
      className="font-normal flex space-x-2 items-center text-sm text-black py-1 relative z-20"
    >
      <Image
        src="/image.png"
        className="h-6 w-6 shrink-0 rounded-none object-contain"
        width={50}
        height={50}
        alt="Spyder"
      />
    </Link>
  );
};
