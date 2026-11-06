import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { toReportDTO } from "@/lib/server-utils";
import { ReportCard } from "@/components/jhamela/report-card";
import { ArrowLeft, Tag, ArrowRight, FileText } from "lucide-react";
import { getServerLocale } from "@/lib/server-locale";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const cat = await db.category.findUnique({
    where: { slug },
  });
  if (!cat) return { title: "ক্যাটাগরি পাওয়া যায়নি | JHAMELA" };

  return {
    title: `${cat.nameBn} - সেবা ও অভিজ্ঞতা | JHAMELA`,
    description: `${cat.nameBn} (${cat.nameEn}) বিভাগের অন্তর্ভুক্ত সকল সরকারি ও নাগরিক সেবার তালিকা, বাস্তব অভিজ্ঞতা ও তথ্য।`,
  };
}

export default async function CategoryDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const locale = await getServerLocale();
  const isEn = locale === "en";

  const cat = await db.category.findUnique({
    where: { slug },
    include: {
      services: {
        where: { active: true },
        include: {
          _count: {
            select: {
              reports: { where: { moderationStatus: "approved" } },
            },
          },
        },
        orderBy: { nameBn: "asc" },
      },
    },
  });

  if (!cat) notFound();

  const serviceIds = cat.services.map((s) => s.id);
  const reportsRaw = await db.report.findMany({
    where: {
      serviceId: { in: serviceIds },
      moderationStatus: "approved",
    },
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
    take: 20,
  });

  const reports = reportsRaw.map(toReportDTO);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 space-y-8">
      {/* Breadcrumbs */}
      <div className="flex items-center justify-between text-xs font-body-bn text-[var(--fg-muted)]">
        <Link href="/categories" className="inline-flex items-center gap-1.5 hover:underline text-[var(--brand-accent)] font-bold">
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{isEn ? "All Categories" : "সকল ক্যাটাগরি"}</span>
        </Link>
        <span className="font-latin text-[11px]">Slug: {cat.slug}</span>
      </div>

      {/* Header Banner */}
      <div className="brutal-card p-6 md:p-8 bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)] border-brutal shadow-hard space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 border-2 border-white/40 rounded-full bg-[var(--brand-accent)] text-white text-xs font-bold font-body-bn">
          <Tag className="h-3.5 w-3.5" />
          <span>{isEn ? "Service Sector" : "সেবা বিভাগ"}</span>
        </div>
        <h1 className="font-display-bn text-3xl md:text-5xl font-black">
          {isEn ? cat.nameEn : cat.nameBn}
        </h1>
        <p className="font-latin text-sm text-white/70">
          {isEn ? cat.nameBn : cat.nameEn}
        </p>
      </div>

      {/* Included Services Section */}
      <section className="space-y-4">
        <h2 className="font-display-bn text-2xl font-bold text-[var(--fg-primary)]">
          {isEn
            ? `Included Services (${cat.services.length})`
            : `অন্তর্ভুক্ত সেবাসমূহ (${cat.services.length}টি)`}
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
          {cat.services.map((svc) => (
            <Link
              key={svc.id}
              href={`/services/${svc.slug}`}
              className="brutal-card-sm p-4 bg-[var(--bg-surface)] hover:bg-[var(--bg-muted-surface)] transition-transform hover:-translate-y-0.5 flex flex-col justify-between"
            >
              <div className="space-y-1">
                <h3 className="font-display-bn text-base font-bold text-[var(--fg-primary)]">
                  {isEn ? svc.nameEn : svc.nameBn}
                </h3>
                <p className="font-latin text-xs text-[var(--fg-muted)]">
                  {isEn ? svc.nameBn : svc.nameEn}
                </p>
              </div>

              <div className="mt-3 pt-2 border-t border-[var(--border-strong)]/20 flex items-center justify-between text-xs font-body-bn text-[var(--fg-muted)]">
                <span>
                  {isEn
                    ? `${svc._count.reports} reports`
                    : `${svc._count.reports}টি রিপোর্ট`}
                </span>
                <span className="font-bold text-[var(--brand-accent)] flex items-center gap-1">
                  {isEn ? "Details" : "বিস্তারিত"} <ArrowRight className="h-3 w-3" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Recent Experiences for this Category */}
      <section className="space-y-4">
        <h2 className="font-display-bn text-2xl font-bold text-[var(--fg-primary)]">
          {isEn ? "Recent Community Experiences" : "সাম্প্রতিক নাগরিক অভিজ্ঞতা"}
        </h2>
        {reports.length === 0 ? (
          <div className="brutal-card p-8 bg-[var(--bg-surface)] border-brutal text-center space-y-2">
            <FileText className="h-8 w-8 text-[var(--fg-muted)] mx-auto opacity-50" />
            <p className="font-body-bn text-sm text-[var(--fg-muted)]">
              {isEn
                ? "No approved reports under this category yet."
                : "এই ক্যাটাগরিতে এখনও কোনো রিপোর্ট জমা পড়েনি।"}
            </p>
            <Link
              href="/share"
              className="inline-block brutal-btn px-4 py-2 bg-[var(--brand-accent)] text-white text-xs font-bold font-body-bn shadow-hard-xs mt-2"
            >
              {isEn ? "Submit first experience" : "প্রথম অভিজ্ঞতা জানান"}
            </Link>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {reports.map((r) => (
              <ReportCard key={r.id} report={r} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
