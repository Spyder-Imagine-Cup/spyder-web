"use client";

import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import SignInForm from "./SignInForm";

export default function AccessDenied() {
  return <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10 dark:bg-slate-950">
    <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-lg dark:border-slate-800 dark:bg-slate-900">
      <ShieldCheck className="mb-4 text-blue-600" size={36} />
      <h1 className="mb-2 text-2xl font-bold text-slate-900 dark:text-white">Login to Spyder</h1>
      <p className="mb-6 text-sm text-slate-500">Sign in to access your security dashboard.</p>
      <SignInForm />
      <Link href="/" className="mt-6 block text-center text-sm text-blue-600">Back to Spyder</Link>
    </section>
  </main>;
}
