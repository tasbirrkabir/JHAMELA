import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { toReportDTO } from "@/lib/server-utils";
import { JsonLd } from "@/components/jhamela/json-ld";
import { ReportDetailView } from "@/components/jhamela/report-detail-view";
import { ArrowLeft } from "lucide-react";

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
  const desc = `${serviceName} নিয়ে ${districtName}-এর নাগরিক অভিজ্ঞতা ও ভোগান্তির বাস্তব চিত্র।`;

  return {
    title: `${serviceName} - নাগরিক অভিজ্ঞতা ও রিপোর্ট | JHAMELA`,
    description: desc,
    openGraph: {
      title: `${serviceName} - ${districtName} | JHAMELA`,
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
      service: {
        include: {
          category: true,
          guide: true,
        },
      },
      location: true,
      upazila: {
        include: {
          district: {
            include: { division: true },
          },
        },
      },
      cluster: true,
      updates: {
        where: { moderationStatus: "approved" },
        orderBy: { createdAt: "asc" },
      },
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

      {/* Report Detail View with Tabs (Standard, Reality Card, Receipt) & Feature Integrations */}
      <ReportDetailView
        report={report}
        divisionSlug={divisionSlug}
        districtSlug={districtSlug}
        upazilaSlug={upazilaSlug}
        categoryNameBn={reportRaw.service?.category?.nameBn}
        officialCost={reportRaw.service?.guide?.officialFeeBdt}
        officialDays={null}
      />
    </div>
  );
}
