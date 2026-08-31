"use client";

import * as React from "react";
import Link from "next/link";
import { AlertCircle, RefreshCw, Home } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  React.useEffect(() => {
    console.error("Global uncaught error:", error);
  }, [error]);

  return (
    <html lang="bn">
      <body className="flex min-h-screen items-center justify-center bg-[#F5F1E8] p-4 text-[#0A0A0A]">
        <div className="w-full max-w-lg border-[3px] border-[#0A0A0A] bg-[#FFFBF0] p-8 text-center shadow-[4px_4px_0px_0px_#0A0A0A] space-y-6">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#0A0A0A] bg-[#E63946]/10 text-[#E63946]">
            <AlertCircle className="h-7 w-7" />
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl font-bold">ঝামেলা প্ল্যাটফর্মে সাময়িক সমস্যা হয়েছে</h1>
            <p className="text-sm text-[#5C5346]">
              সার্ভারে সংযোগে সমস্যা বা লোডিং ত্রুটি ঘটেছে। পুনরায় চেষ্টা করতে পারেন।
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button
              onClick={() => reset()}
              className="inline-flex items-center justify-center gap-2 border-2 border-[#0A0A0A] bg-[#E63946] px-5 py-2.5 text-sm font-bold text-white shadow-[2px_2px_0px_0px_#0A0A0A] w-full sm:w-auto"
            >
              <RefreshCw className="h-4 w-4" />
              <span>রিলোড করুন</span>
            </button>
            <a
              href="/"
              className="inline-flex items-center justify-center gap-2 border-2 border-[#0A0A0A] bg-[#F5F1E8] px-5 py-2.5 text-sm font-bold text-[#0A0A0A] shadow-[2px_2px_0px_0px_#0A0A0A] w-full sm:w-auto"
            >
              <Home className="h-4 w-4" />
              <span>হোমে যান</span>
            </a>
          </div>
        </div>
      </body>
    </html>
  );
}
