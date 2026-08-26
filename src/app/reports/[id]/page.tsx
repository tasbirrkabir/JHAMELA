import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { toReportDTO } from "@/lib/server-utils";
import { ReportCard } from "@/components/jhamela/report-card";
import { JsonLd } from "@/components/jhamela/json-ld";
import { ArrowLeft, Share2, MapPin, Tag, Briefcase, Calendar, ShieldCheck, Lock } from "lucide-react";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const report = await db.report.findUnique({
    where: { id },
    include: {
      service: true,
      upazila: {
        include: { district: true },
      },
    },
  });

  if (!report || report.moderationStatus !== "approved") {
    return { title: "রিপোর্ট পাওয়া যায়নি | JHAMELA" };
  }

  const serviceName = report.service?.nameBn || report.serviceText || "নাগরিক সেবা";
  const districtName = report.upazila?.district?.nameBn ? `${report.upazila.district.nameBn} জেলা` : "বাংলাদেশ";
  const desc = `${serviceName} নিয়ে ${districtName}-এর নাগরিক অভিজ্ঞতা ও ভোগান্তির বিবরণ।`;

  return {
    title: `${serviceName} — নাগরিক অভিজ্ঞতা ও রিপোর্ট | JHAMELA`,
    description: desc,
    openGraph: {
      title: `${serviceName} — ${districtName} | JHAMELA`,
      description: desc,
      url: `https://jhamela-gules.vercel.app/reports/${id}`,
    },
  };
}

export default async function ReportDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const reportRaw = await db.report.findUnique({
    where: { id },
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
  });

  if (!reportRaw || reportRaw.moderationStatus !== "approved") {
    notFound();
  }

  const report = toReportDTO(reportRaw);

  const divisionSlug = reportRaw.upazila?.district?.division?.slug;
  const districtSlug = reportRaw.upazila?.district?.slug;
  const upazilaSlug = reportRaw.upazila?.slug;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Review",
    itemReviewed: {
      "@type": "Service",
      name: report.serviceNameEn,
      alternateName: report.serviceNameBn,
    },
    reviewRating: {
      "@type": "Rating",
      ratingValue: report.hassleRating,
      bestRating: 5,
      worstRating: 1,
    },
    reviewBody: report.experienceText || "Public experience report",
    datePublished: report.submittedAt,
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 space-y-6">
      <JsonLd data={jsonLd} />

      {/* Back & Breadcrumbs */}
      <div className="flex items-center justify-between text-xs font-body-bn text-[var(--fg-muted)]">
        <Link href="/reports" className="inline-flex items-center gap-1.5 hover:underline text-[var(--brand-accent)] font-bold">
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>সকল রিপোর্ট</span>
        </Link>
        <span className="font-latin text-[11px]">ID: {report.id}</span>
      </div>

      {/* Entity Context Navigation Badges */}
      <div className="flex flex-wrap gap-2 pt-1">
        {report.serviceSlug && (
          <Link
            href={`/services/${report.serviceSlug}`}
            className="brutal-pill border-2 border-[var(--brand-primary)] bg-[var(--brand-primary)]/10 text-[var(--brand-primary)] font-body-bn text-xs font-bold hover:bg-[var(--brand-primary)]/20"
          >
            <Briefcase className="h-3 w-3" />
            <span>সেবা: {report.serviceNameBn}</span>
          </Link>
        )}
        {report.categorySlug && (
          <Link
            href={`/categories/${report.categorySlug}`}
            className="brutal-pill border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--fg-primary)] font-body-bn text-xs font-bold hover:bg-[var(--bg-muted-surface)]"
          >
            <Tag className="h-3 w-3 text-[var(--brand-accent)]" />
            <span>ক্যাটাগরি: {reportRaw.service?.category?.nameBn || "সরকারি সেবা"}</span>
          </Link>
        )}
        {divisionSlug && districtSlug && (
          <Link
            href={upazilaSlug ? `/locations/${divisionSlug}/${districtSlug}/${upazilaSlug}` : `/locations/${divisionSlug}/${districtSlug}`}
            className="brutal-pill border-2 border-[var(--state-success)] bg-[var(--state-success)]/10 text-[var(--state-success)] font-body-bn text-xs font-bold hover:bg-[var(--state-success)]/20"
          >
            <MapPin className="h-3 w-3" />
            <span>{report.locationLabelBn}</span>
          </Link>
        )}
      </div>

      {/* Main Single Report Card */}
      <div className="brutal-card p-6 bg-[var(--bg-surface)] border-brutal shadow-hard space-y-4">
        <div className="flex items-center justify-between border-b border-[var(--border-strong)]/30 pb-3">
          <div className="flex items-center gap-2 text-xs font-bold font-body-bn text-[var(--state-success)]">
            <ShieldCheck className="h-4 w-4" />
            <span>যাচাইকৃত ও অনুমোদিত বেনামি অভিজ্ঞতা</span>
          </div>
          <span className="font-latin text-xs text-[var(--fg-muted)]">
            {new Date(report.submittedAt).toLocaleDateString("bn-BD", { year: "numeric", month: "short", day: "numeric" })}
          </span>
        </div>

        <ReportCard report={report} />
      </div>

      {/* Share / CTA Box */}
      <div className="brutal-card p-6 bg-[var(--bg-muted-surface)] border-brutal shadow-hard flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="space-y-1 text-center sm:text-left">
          <h3 className="font-display-bn text-lg font-bold text-[var(--fg-primary)]">
            আপনার সাথেও কি এমন ঘটেছে?
          </h3>
          <p className="font-body-bn text-xs text-[var(--fg-muted)]">
            আপনার অভিজ্ঞতা শেয়ার করলে অন্যরাও জানতে পারবে বাস্তব খরচ ও সময়ের সঠিক চিত্র।
          </p>
        </div>
        <Link
          href={`/share?service=${report.serviceSlug || ""}`}
          className="brutal-btn bg-[var(--brand-accent)] px-5 py-2.5 text-xs font-bold font-body-bn text-white shadow-hard-sm shrink-0 flex items-center gap-1.5"
        >
          <Lock className="h-4 w-4" />
          <span>নিজের ঝামেলা জানান</span>
        </Link>
      </div>
    </div>
  );
}
