import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import {
  computeCompanyScorecard,
  applyKAnonymityGate,
  type WorkplaceReportRecord,
} from "@/lib/workplace-aggregation";
import { CompanyScorecard } from "@/components/jhamela/workplace/company-scorecard";
import { ExitStoryCard } from "@/components/jhamela/workplace/exit-story-card";
import { getServerLocale } from "@/lib/server-locale";
import {
  PlusCircle,
  Building2,
  ShieldAlert,
  MessageSquare,
  FileText,
  BadgeCheck,
} from "lucide-react";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const company = await db.company.findUnique({
    where: { slug, active: true },
    select: { nameBn: true, nameEn: true, city: true },
  });

  if (!company) {
    return { title: "কোম্পানি পাওয়া যায়নি - ঝামেলা" };
  }

  return {
    title: `${company.nameBn} (${company.nameEn}) - কর্মক্ষেত্র অভিজ্ঞতা ও রেড-ফ্ল্যাগ স্কোরকার্ড`,
    description: `${company.nameBn}-এ বেতন নিয়মিততা, কাজের চাপ, বন্ডের বাধ্যবাধকতা ও চাকরি ছাড়ার কারণ সংক্রান্ত প্রাক্তন কর্মীদের বাস্তব অভিজ্ঞতা।`,
  };
}

export default async function CompanyProfilePage({ params }: PageProps) {
  const { slug } = await params;
  if (!slug) notFound();

  const locale = await getServerLocale();
  const isEn = locale === "en";

  const company = await db.company.findUnique({
    where: { slug, active: true },
    include: {
      officialResponse: {
        where: { active: true },
      },
    },
  });

  if (!company) notFound();

  // Fetch approved reports
  const rawReports = await db.workplaceReport.findMany({
    where: {
      companyId: company.id,
      moderationStatus: "approved",
    },
    orderBy: { submittedAt: "desc" },
  });

  const reportRecords: WorkplaceReportRecord[] = rawReports.map((r) => ({
    id: r.id,
    companyId: r.companyId,
    employmentStatus: r.employmentStatus,
    department: r.department,
    tenureRange: r.tenureRange,
    primaryReason: r.primaryReason,
    salaryDelayed: r.salaryDelayed,
    salaryDelayDays: r.salaryDelayDays,
    forcedUnpaidOvertime: r.forcedUnpaidOvertime,
    bondOrCheckRequired: r.bondOrCheckRequired,
    releaseLetterDisputed: r.releaseLetterDisputed,
    verbalAbuseOrHarassment: r.verbalAbuseOrHarassment,
    whatHappened: r.whatHappened,
    wishIKnew: r.wishIKnew,
    sameExperienceCount: r.sameExperienceCount,
    submittedAt: r.submittedAt,
  }));

  const scorecard = computeCompanyScorecard(reportRecords);
  const gatedResult = applyKAnonymityGate(scorecard, reportRecords, 3);

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] py-6 sm:py-10 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Breadcrumb */}
        <div className="text-xs font-bold font-body-bn text-[var(--fg-muted)] flex items-center gap-1.5">
          <Link href="/workplace" className="hover:text-black">
            {isEn ? "Workplace Hub" : "কর্মক্ষেত্র হাব"}
          </Link>
          <span>/</span>
          <span className="text-black">{isEn ? (company.nameEn || company.nameBn) : company.nameBn}</span>
        </div>

        {/* Employer Scorecard Component */}
        <CompanyScorecard
          company={{
            slug: company.slug,
            nameBn: company.nameBn,
            nameEn: company.nameEn,
            industry: company.industry,
            city: company.city,
            websiteUrl: company.websiteUrl,
          }}
          scorecard={gatedResult.scorecard}
          isGated={gatedResult.isGated}
          requiredCount={gatedResult.requiredCount}
        />

        {/* Official Employer Right-of-Reply Statement (if verified) */}
        {company.officialResponse && (
          <div className="bg-blue-50 border-[2.5px] border-blue-900 p-5 rounded-lg shadow-[4px_4px_0px_#1e3a8a] space-y-2">
            <div className="flex items-center gap-2 text-blue-950 font-bold text-sm font-body-bn">
              <BadgeCheck className="w-5 h-5 text-blue-700" />
              <span>{isEn ? "Verified Employer Response" : "অফিসিয়াল কোম্পানির বক্তব্য (Verified Employer Response)"}</span>
            </div>
            <p className="text-xs sm:text-sm font-medium font-body-bn text-blue-900 leading-relaxed whitespace-pre-line">
              "{company.officialResponse.statementText}"
            </p>
            <div className="text-[10px] text-blue-700 font-mono pt-1">
              {isEn ? "Updated:" : "আপডেট:"} {new Date(company.officialResponse.updatedAt).toLocaleDateString(isEn ? "en-US" : "bn-BD")}
            </div>
          </div>
        )}

        {/* Exit Stories Section */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b-2 border-black pb-3">
            <div>
              <h2 className="text-xl sm:text-2xl font-black font-display-bn flex items-center gap-2">
                <FileText className="w-5 h-5 text-[var(--brand-primary)]" />
                <span>{isEn ? "Former Employee Exit Stories (\"Why I Quit\")" : "প্রাক্তন কর্মীদের প্রস্থান বিবরণী (\"Why I Quit\")"}</span>
              </h2>
              <p className="text-xs text-[var(--fg-muted)] font-body-bn mt-0.5">
                {isEn ? "Direct, verified anonymous workplace accounts" : "সরাসরি কর্মীদের সত্য ও বেনামী কাজের অভিজ্ঞতা"}
              </p>
            </div>

            <Link
              href="/workplace/submit"
              className="px-4 py-2 bg-[var(--brand-primary)] text-white font-bold font-body-bn text-xs sm:text-sm border-2 border-black rounded shadow-[2px_2px_0px_#000] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[1px_1px_0px_#000] transition-all flex items-center gap-1.5 shrink-0 self-start sm:self-auto"
            >
              <PlusCircle className="w-4 h-4" />
              <span>{isEn ? "Add your experience" : "আপনার অভিজ্ঞতা যোগ করুন"}</span>
            </Link>
          </div>

          {/* Gated Staging Notice if < 3 reports */}
          {gatedResult.isGated ? (
            <div className="bg-[var(--bg-surface)] border-[2.5px] border-black p-8 rounded-lg text-center space-y-3 shadow-[4px_4px_0px_#000]">
              <ShieldAlert className="w-10 h-10 text-amber-600 mx-auto" />
              <h3 className="font-bold font-body-bn text-lg text-[var(--fg-primary)]">
                {isEn ? "Detailed narratives temporarily private" : "বিস্তারিত বিবরণ সাময়িকভাবে সংরক্ষিত"}
              </h3>
              <p className="text-xs sm:text-sm text-[var(--fg-muted)] font-body-bn max-w-lg mx-auto">
                {isEn
                  ? `This organization currently has ${gatedResult.currentCount} report(s). To protect employee privacy in small teams, individual story narratives remain private until at least ${gatedResult.requiredCount} independent reports are gathered.`
                  : `এই প্রতিষ্ঠানে বর্তমানে ${gatedResult.currentCount}টি অভিজ্ঞতা জমা পড়েছে। ক্ষুদ্র টিমে কর্মীদের পরিচয় গোপন রাখতে কমপক্ষে ${gatedResult.requiredCount}টি স্বাধীন অভিজ্ঞতা জমা না হওয়া পর্যন্ত বিস্তারিত গল্প প্রকাশিত হয় না।`}
              </p>
              <div className="pt-2">
                <Link
                  href="/workplace/submit"
                  className="inline-block px-5 py-2.5 bg-black text-white font-bold font-body-bn text-xs sm:text-sm rounded border border-black shadow-[2px_2px_0px_#000]"
                >
                  {isEn ? "Worked here? Share an experience ↗" : "আপনিও কি এখানে কাজ করেছেন? ৩য় অভিজ্ঞতা শেয়ার করুন ↗"}
                </Link>
              </div>
            </div>
          ) : gatedResult.stories.length === 0 ? (
            <div className="bg-[var(--bg-surface)] border-[2.5px] border-black p-8 rounded-lg text-center space-y-3 shadow-[4px_4px_0px_#000]">
              <Building2 className="w-10 h-10 text-[var(--fg-muted)] mx-auto" />
              <p className="font-bold font-body-bn text-base">
                {isEn ? "No experience reports submitted for this organization yet." : "এই প্রতিষ্ঠানে এখনও কোনো অভিজ্ঞতা জমা পড়েনি।"}
              </p>
              <Link
                href="/workplace/submit"
                className="inline-block px-4 py-2 bg-[var(--brand-primary)] text-white font-bold font-body-bn text-sm border-2 border-black rounded shadow-[2px_2px_0px_#000]"
              >
                {isEn ? "Share First Experience ↗" : "প্রথম অভিজ্ঞতা শেয়ার করুন ↗"}
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {gatedResult.stories.map((story) => (
                <ExitStoryCard key={story.id} story={story} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
