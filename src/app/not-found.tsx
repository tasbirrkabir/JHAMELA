import Link from "next/link";
import { AlertTriangle, Home, Search, MapPin, FileText } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-2xl flex-1 flex-col items-center justify-center px-4 py-16 text-center">
      <div className="brutal-card p-8 md:p-10 bg-[var(--bg-surface)] border-brutal shadow-hard space-y-6 w-full">
        {/* Error icon badge */}
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border-2 border-[var(--border-strong)] bg-[var(--brand-accent)]/10 text-[var(--brand-accent)]">
          <AlertTriangle className="h-8 w-8" />
        </div>

        <div className="space-y-2">
          <div className="font-latin text-xs font-bold uppercase tracking-widest text-[var(--brand-accent)]">
            404 · Page Not Found
          </div>
          <h1 className="font-display-bn text-3xl md:text-4xl font-black text-[var(--fg-primary)]">
            পৃষ্ঠাটি খুঁজে পাওয়া যায়নি
          </h1>
          <p className="font-body-bn text-sm text-[var(--fg-muted)] max-w-md mx-auto">
            আপনি যে পেজটি খুঁজছেন তা হয়তো সরানো হয়েছে, নাম পরিবর্তন করা হয়েছে বা সাময়িকভাবে অনুপলব্ধ রয়েছে।
          </p>
        </div>

        {/* Quick Links */}
        <div className="grid gap-2 sm:grid-cols-2 pt-2">
          <Link
            href="/"
            className="brutal-btn flex items-center justify-center gap-2 bg-[var(--brand-primary)] px-4 py-3 font-body-bn text-sm font-bold text-[var(--brand-primary-foreground)] shadow-hard-sm"
          >
            <Home className="h-4 w-4" />
            <span>হোমপেজে ফিরে যান</span>
          </Link>
          <Link
            href="/services"
            className="brutal-btn flex items-center justify-center gap-2 border-2 border-[var(--border-strong)] bg-[var(--bg-canvas)] px-4 py-3 font-body-bn text-sm font-bold text-[var(--fg-primary)] shadow-hard-sm"
          >
            <Search className="h-4 w-4" />
            <span>সেবা তালিকা দেখুন</span>
          </Link>
          <Link
            href="/map"
            className="brutal-btn flex items-center justify-center gap-2 border-2 border-[var(--border-strong)] bg-[var(--bg-canvas)] px-4 py-3 font-body-bn text-sm font-bold text-[var(--fg-primary)] shadow-hard-sm"
          >
            <MapPin className="h-4 w-4" />
            <span>ঝামেলা ম্যাপ</span>
          </Link>
          <Link
            href="/reports"
            className="brutal-btn flex items-center justify-center gap-2 border-2 border-[var(--border-strong)] bg-[var(--bg-canvas)] px-4 py-3 font-body-bn text-sm font-bold text-[var(--fg-primary)] shadow-hard-sm"
          >
            <FileText className="h-4 w-4" />
            <span>সকল রিপোর্ট</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
