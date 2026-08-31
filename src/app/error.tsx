"use client";

import * as React from "react";
import Link from "next/link";
import { AlertCircle, RefreshCw, Home } from "lucide-react";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  React.useEffect(() => {
    console.error("Application error caught by ErrorBoundary:", error);
  }, [error]);

  return (
    <div className="mx-auto flex max-w-2xl flex-1 flex-col items-center justify-center px-4 py-16 text-center">
      <div className="brutal-card p-8 md:p-10 bg-[var(--bg-surface)] border-brutal shadow-hard space-y-6 w-full">
        {/* Error icon badge */}
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border-2 border-[var(--border-strong)] bg-[var(--state-danger)]/10 text-[var(--state-danger)]">
          <AlertCircle className="h-8 w-8" />
        </div>

        <div className="space-y-2">
          <div className="font-latin text-xs font-bold uppercase tracking-widest text-[var(--state-danger)]">
            Something went wrong
          </div>
          <h1 className="font-display-bn text-3xl md:text-4xl font-black text-[var(--fg-primary)]">
            সাময়িক সমস্যা দেখা দিয়েছে
          </h1>
          <p className="font-body-bn text-sm text-[var(--fg-muted)] max-w-md mx-auto">
            পৃষ্ঠাটি লোড করতে একটি অপ্রত্যাশিত সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন অথবা হোমপেজে ফিরে যান।
          </p>
          {error?.digest && (
            <div className="font-latin text-[10px] text-[var(--fg-muted)]/70">
              Error ID: {error.digest}
            </div>
          )}
        </div>

        {/* Recovery Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button
            onClick={() => reset()}
            className="brutal-btn flex items-center justify-center gap-2 bg-[var(--brand-accent)] px-5 py-3 font-body-bn text-sm font-bold text-white shadow-hard-sm w-full sm:w-auto"
          >
            <RefreshCw className="h-4 w-4" />
            <span>আবার চেষ্টা করুন</span>
          </button>
          <Link
            href="/"
            className="brutal-btn flex items-center justify-center gap-2 border-2 border-[var(--border-strong)] bg-[var(--bg-canvas)] px-5 py-3 font-body-bn text-sm font-bold text-[var(--fg-primary)] shadow-hard-sm w-full sm:w-auto"
          >
            <Home className="h-4 w-4" />
            <span>হোমে যান</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
