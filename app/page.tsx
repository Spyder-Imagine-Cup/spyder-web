"use client";

import MapContainer from "../components/MapContainer"
import Image from "next/image"
import { TotalRequests, TopCountries, RegionCount, StatsGrid } from "../components/StatsDisplay"
import { useState, useEffect } from "react"
import OnboardingWizard from "@/components/onboarding/OnboardingWizard"
import AuthModal from "@/components/auth/AuthModal"
import { useRouter } from "next/navigation"
import { LogIn, UserPlus } from "lucide-react"

export default function Home() {
  const router = useRouter();
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "signup">("login");
  const [userId, setUserId] = useState<string | null>(null);

  // Check for existing session on mount
  useEffect(() => {
    const storedUserId = localStorage.getItem("userId");
    if (storedUserId) {
      setUserId(storedUserId);
    }
  }, []);

  const handleAuthSuccess = (newUserId: string, onboardingCompleted: boolean) => {
    setUserId(newUserId);
    setShowAuthModal(false);
    
    if (onboardingCompleted) {
      // User has completed onboarding, go to dashboard
      router.push("/home");
    } else {
      // New user, show onboarding
      setShowOnboarding(true);
    }
  };

  const handleOpenAuth = (mode: "login" | "signup") => {
    setAuthMode(mode);
    setShowAuthModal(true);
  };

  const handleLogout = () => {
    localStorage.removeItem("userId");
    setUserId(null);
  };

  return (
    <main className="font-mono h-screen w-full relative overflow-hidden flex flex-col bg-blue-50">
      {/* Background Map & Overlay */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <MapContainer />
      </div>
      <div className="absolute inset-0 bg-blue-50/30 backdrop-blur-[2px] z-10 pointer-events-none"></div>

      {/* Auth Modal */}
      <AuthModal 
        isOpen={showAuthModal} 
        onClose={() => setShowAuthModal(false)} 
        onSuccess={handleAuthSuccess}
      />

      {/* Onboarding Wizard Modal */}
      <OnboardingWizard 
        isOpen={showOnboarding} 
        onClose={() => setShowOnboarding(false)}
        userId={userId}
      />

      {/* Main Content */}
      <div className="relative z-20 w-full h-full flex flex-col p-6 md:p-8 lg:p-12">
        
        {/* Top Right Auth Buttons */}
        <div className="absolute top-6 right-6 md:top-8 md:right-8 lg:top-12 lg:right-12 z-30 flex items-center gap-3 pointer-events-auto">
          {userId ? (
            <button 
              onClick={handleLogout}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-white/80 backdrop-blur-sm border border-slate-200 rounded-lg hover:bg-white transition-colors shadow-sm"
            >
              Logout
            </button>
          ) : (
            <>
              <button 
                onClick={() => handleOpenAuth("login")}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white/80 backdrop-blur-sm border border-slate-200 rounded-lg hover:bg-white transition-colors shadow-sm"
              >
                <LogIn size={16} />
                Login
              </button>
              <button 
                onClick={() => handleOpenAuth("signup")}
                className="flex items-center gap-2 px-4 py-2 text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors shadow-md shadow-blue-500/20"
              >
                <UserPlus size={16} />
                Sign Up
              </button>
            </>
          )}
        </div>

        {/* Header Section */}
        <div className="flex-none mb-10 mt-2 pl-4 md:pl-12">
          <div className="w-full text-left max-w-3xl bg-blue-50/40 backdrop-blur-md p-8 rounded-3xl border border-white/50 shadow-2xl">
            <h1 className="text-4xl md:text-5xl font-bold text-gray-800 tracking-tight leading-none mb-2 opacity-90 flex items-center gap-3">
              <span className="font-[family-name:var(--font-almendra)]">Spyder</span>
              <Image 
                src="/image.png" 
                alt="Spyder Logo" 
                width={50} 
                height={50} 
                className="w-10 h-10 md:w-12 md:h-12 object-contain"
              />
            </h1>
            <p className="text-3xl md:text-4xl lg:text-5xl text-gray-900 font-extrabold mb-6 tracking-tight">
              Azure AI-Powered Security
            </p>
            <p className="text-lg md:text-xl text-gray-800 font-medium leading-relaxed mb-8">
              Autonomous threat prevention with Azure Agent & OpenAI.
              <br className="hidden md:block"/> See, trace, and stop attacks across your entire web infrastructure—in real time.
            </p>

             {/* Action Buttons */}
             <div className="flex flex-row gap-3 justify-start pointer-events-auto">
                {userId ? (
                  <button 
                    onClick={() => router.push("/home")}
                    className="px-6 py-3 bg-blue-700 text-white font-bold rounded-lg hover:bg-blue-800 transition-all shadow-md hover:shadow-lg text-base"
                  >
                    Go to Dashboard
                  </button>
                ) : (
                  <button 
                    onClick={() => handleOpenAuth("signup")}
                    className="px-6 py-3 bg-blue-700 text-white font-bold rounded-lg hover:bg-blue-800 transition-all shadow-md hover:shadow-lg text-base"
                  >
                    Get Started Free
                  </button>
                )}
                <button className="px-6 py-3 border-2 border-blue-800 text-blue-800 font-bold rounded-lg hover:bg-white/50 transition-colors text-base">
                  Explore Live Demo
                </button>
             </div>
          </div>
        </div>

        {/* Dashboard Grid */}
        <div className="flex-1 min-h-0 w-full pl-4 md:pl-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Analytics Stats */}
          <div className="lg:col-span-4 w-full flex flex-col justify-start h-full">
            <div className="w-full md:w-[480px] space-y-4 bg-blue-50/60 backdrop-blur-md p-5 rounded-xl border border-white/50 shadow-md pointer-events-auto">
              <div className="border-b border-gray-300 pb-2 mb-2">
                 <h2 className="text-lg font-extrabold text-black mb-0">Live Traffic</h2>
                 <p className="text-gray-800 font-medium text-xs">Global Network Activity</p>
              </div>
              <TotalRequests />
              
              <div className="pt-2 border-t border-gray-300">
                <h3 className="font-bold text-black text-xs uppercase mb-2">Top Protected Regions</h3>
                <TopCountries limit={5} />
              </div>

               <RegionCount />
            </div>
          </div>

          {/* Middle/Right Column: Security Features & Map Visual Space */}
          <div className="lg:col-span-8 w-full h-full flex flex-col">
             {/* Security Features Grid - Floating over map */}
             <div className="w-full pointer-events-auto">
                <div className="flex items-center gap-4 mb-8">
                   <h2 className="text-3xl font-bold text-slate-900">AI Defense Grid</h2>
                   <div className="h-px flex-1 bg-gradient-to-r from-gray-900 to-transparent"></div>
                </div>
                <div className="bg-blue-50/50 backdrop-blur-md p-4 rounded-2xl border border-white/40 shadow-lg">
                  <StatsGrid />
                </div>
             </div>
          </div>
        </div>

      </div>
    </main>
  )
}
