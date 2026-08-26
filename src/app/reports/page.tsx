import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db";
import { toReportDTO } from "@/lib/server-utils";
import { ReportCard } from "@/components/jhamela/report-card";
import { FileText, ShieldAlert, Sparkles, Filter, MapPin } from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "সকল নাগরিক অভিজ্ঞতা ও রিপোর্ট — JHAMELA",
  description: "বাংলাদেশের বিভিন্ন সরকারি ও বেসরকারি সেবা নিয়ে নাগরিকদের সরাসরি ও বেনামে শেয়ার করা বাস্তব অভিজ্ঞতা, খরচ, সময় এবং দালালের তথ্য।",
  openGraph: {
    title: "সকল রিপোর্ট ও অভিজ্ঞতা | JHAMELA Reports",
    description: "বাংলাদেশের বিভিন্ন সেবার অনুমোদিত বাস্তব গণঅভিজ্ঞতা ব্রাউজ করুন।",
    url: "https://jhamela-gules.vercel.app/reports",
  },
};

export default async function ReportsIndexPage() {
  const reportsRaw = await db.report.findMany({
    where: { moderationStatus: "approved" },
    include: {
      service: { include: { category: true } },
      location: true,
      upazila: {
        include: {
          district: {
            include: { division: true },
          },
        },
      },
      cluster: true,
    },
    orderBy: { submittedAt: "desc" },
    take: 50,
  });

  const reports = reportsRaw.map(toReportDTO);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 space-y-6">
      {/* Header */}
      <div className="brutal-card p-6 bg-[var(--bg-surface)] border-brutal shadow-hard space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 border-2 border-[var(--border-strong)] rounded-full bg-[var(--bg-canvas)] text-xs font-bold font-body-bn">
          <FileText className="h-3.5 w-3.5 text-[var(--brand-accent)]" />
          <span>নাগরিক ইনটেলিজেন্স ফিড</span>
        </div>
        <h1 className="font-display-bn text-3xl md:text-4xl font-black text-[var(--fg-primary)]">
          অনুমোদিত গণঅভিজ্ঞতা ও রিপোর্ট
        </h1>
        <p className="font-body-bn text-sm text-[var(--fg-muted)] max-w-2xl">
          বাংলাদেশের বিভিন্ন সেবা নিয়ে নাগরিকদের সরাসরি ও বেনামে শেয়ার করা অভিজ্ঞতা। প্রতিটি রিপোর্ট একটি তথ্যবিন্দু যা সামগ্রিক চিত্র তৈরিতে সাহায্য করে।
        </p>
      </div>

      {/* Reports Count & Directory */}
      <div className="flex items-center justify-between">
        <span className="font-body-bn text-sm font-bold text-[var(--fg-muted)]">
          মোট অনুমোদিত রিপোর্ট: <span className="font-latin text-[var(--fg-primary)]">{reports.length}</span>টি
        </span>
        <Link
          href="/share"
          className="brutal-btn bg-[var(--brand-accent)] px-4 py-2 text-xs font-bold font-body-bn text-white shadow-hard-sm"
        >
          + নিজের অভিজ্ঞতা জানান
        </Link>
      </div>

      {reports.length === 0 ? (
        <div className="brutal-card p-8 bg-[var(--bg-surface)] border-brutal shadow-hard text-center space-y-3">
          <ShieldAlert className="h-8 w-8 text-[var(--fg-muted)] mx-auto" />
          <h2 className="font-display-bn text-xl font-bold">এখনো কোনো অনুমোদিত রিপোর্ট নেই</h2>
          <p className="font-body-bn text-xs text-[var(--fg-muted)]">
            আপনার অভিজ্ঞতা শেয়ার করে প্রথম রিপোর্টটি জমা দিন।
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {reports.map((report) => (
            <div key={report.id} className="relative group">
              <ReportCard report={report} />
              <div className="mt-2 flex justify-end">
                <Link
                  href={`/reports/${report.id}`}
                  className="font-body-bn text-xs font-bold text-[var(--brand-accent)] hover:underline"
                >
                  একক রিপোর্ট লিঙ্ক →
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
