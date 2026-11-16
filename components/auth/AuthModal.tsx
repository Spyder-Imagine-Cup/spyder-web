"use client";

import { X } from "lucide-react";
import SignInForm from "./SignInForm";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (userId: string, onboardingCompleted: boolean) => void;
}

export default function AuthModal({ isOpen, onClose, onSuccess }: AuthModalProps) {
  if (!isOpen) return null;
  return <div className="fixed inset-0 z-[100] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="sign-in-title">
    <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose} />
    <div className="relative w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
      <button type="button" onClick={onClose} aria-label="Close sign in" className="absolute right-4 top-4 p-2 text-slate-500"><X size={20} /></button>
      <h1 id="sign-in-title" className="mb-2 text-2xl font-bold text-slate-900 dark:text-white">Welcome to Spyder</h1>
      <p className="mb-6 text-sm text-slate-500">Sign in with your registered company email.</p>
      <SignInForm onSuccess={email => onSuccess(email, true)} />
    </div>
  </div>;
}
