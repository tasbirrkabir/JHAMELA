import { db } from "@/lib/db";
import { computeAggregate, sufficiencyFromCount, hassleLevel } from "@/lib/aggregation";
import { JsonLd } from "@/components/jhamela/json-ld";
import { getServiceSchemas } from "@/lib/structured-data";
import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft, Briefcase, Tag, Lock, ArrowRight, ShieldCheck, FileText, MapPin } from "lucide-react";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const service = await db.service.findUnique({
    where: { slug },
    select: { id: true, slug: true, nameBn: true, nameEn: true, descriptionBn: true, descriptionEn: true, officialInfoUrl: true },
  });
  if (!service) return { title: "সেবা পাওয়া যায়নি | JHAMELA" };

  const reportCount = await db.report.count({
    where: { serviceId: service.id, moderationStatus: "approved" },
  });
  const sufficiency = sufficiencyFromCount(reportCount);

  let desc = `${service.nameBn} নিয়ে কমিউনিটি-রিপোর্টেড অভিজ্ঞতা ও ভোগান্তির চিত্র`;
  if (reportCount > 0) {
    desc += ` — ${reportCount}টি অনুমোদিত রিপোর্ট`;
  } else {
    desc += ` — এখনও তথ্য জমেনি`;
  }

  return {
    title: `${service.nameBn} — বাস্তব অভিজ্ঞতা, খরচ ও সময় | JHAMELA`,
    description: desc,
    alternates: { canonical: `https://jhamela-gules.vercel.app/services/${slug}` },
    openGraph: {
      title: `${service.nameBn} — JHAMELA`,
      description: desc,
      type: "website",
      locale: "bn_BD",
      url: `https://jhamela-gules.vercel.app/services/${slug}`,
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export default async function ServicePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const service = await db.service.findUnique({
    where: { slug },
    include: { category: true },
  });
  if (!service) notFound();

  // Fetch approved reports for aggregation
  const reports = await db.report.findMany({
    where: { serviceId: service.id, moderationStatus: "approved" },
    select: {
      id: true,
      totalCost: true, extraCost: true, timeTakenDays: true, visitCount: true,
      intermediaryStatus: true, intermediaryFee: true, hassleRating: true,
      experienceText: true, evidenceAttached: true, submittedAt: true,
      upazila: {
        include: {
          district: {
            include: { division: true },
          },
        },
      },
    },
    orderBy: { submittedAt: "desc" },
    take: 50,
  });

  const reportCount = reports.length;
  const sufficiency = sufficiencyFromCount(reportCount);
  const agg = computeAggregate(reports);
  const hassle = hassleLevel(agg.medianHassleRating, reportCount);

  // Format sufficiency label
  const sufficiencyLabel = sufficiency === "meaningful" ? "যথেষ্ট তথ্য"
    : sufficiency === "emerging" ? "তথ্য জমছে"
    : "প্রাথমিক তথ্য (তথ্য অপ্রতুল)";

  const hassleLabel = hassle.sufficient
    ? (hassle.level === "low" ? "কম ঝামেলা" : hassle.level === "medium" ? "মাঝারি ঝামেলা" : "বেশি ঝামেলা")
    : "পর্যাপ্ত তথ্য নেই";

  // Intermediary signal
  const determinate = reports.filter(r => r.intermediaryStatus !== "prefer_not_to_say");
  const usedIntermediary = reports.filter(r => r.intermediaryStatus === "yes" || r.intermediaryStatus === "assisted_by_known_person");
  const intermediaryPct = determinate.length > 0 ? Math.round((usedIntermediary.length / determinate.length) * 100) : null;

  // Format numbers
  const bnDigits = (n: number) => String(n).replace(/[0-9]/g, d => "০১২৩৪৫৬৭৮৯"[Number(d)]);
  const formatCost = (v: number | null) => v != null ? `৳${bnDigits(v)}` : "—";
  const formatDays = (v: number | null) => v != null ? `${bnDigits(v)} দিন` : "—";
  const formatVisits = (v: number | null) => v != null ? `${bnDigits(v)} বার` : "—";

  const jsonLd = getServiceSchemas(service.slug, service.nameEn, reportCount, sufficiency);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 space-y-6">
      <JsonLd data={jsonLd} />

      {/* Navigation Breadcrumbs */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-body-bn text-[var(--fg-muted)]">
        <div className="flex items-center gap-2">
          <Link href="/services" className="inline-flex items-center gap-1.5 hover:underline text-[var(--brand-accent)] font-bold">
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>সকল সেবা</span>
          </Link>
          <span>/</span>
          {service.category && (
            <Link href={`/categories/${service.category.slug}`} className="hover:underline font-bold">
              {service.category.nameBn}
            </Link>
          )}
        </div>
        <span className="font-latin text-[11px]">Slug: {service.slug}</span>
      </div>

      {/* Hero Service Card */}
      <div className="brutal-card p-6 md:p-8 bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)] border-brutal shadow-hard space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 border-2 border-white/40 rounded-full bg-[var(--brand-accent)] text-white text-xs font-bold font-body-bn">
            <Briefcase className="h-3.5 w-3.5" />
            <span>নাগরিক সেবা ইনটেলিজেন্স</span>
          </div>

          <Link
            href={`/services/${slug}/guide`}
            className="brutal-btn bg-[var(--bg-canvas)] text-[var(--fg-primary)] px-3.5 py-1.5 text-xs font-bold font-body-bn flex items-center gap-1.5 shadow-hard-sm"
          >
            <FileText className="h-3.5 w-3.5 text-[var(--brand-accent)]" />
            <span>প্রস্তুতি গাইড ও চেকলিস্ট →</span>
          </Link>
        </div>

        <h1 className="font-display-bn text-3xl md:text-5xl font-black">
          {service.nameBn}
        </h1>
        <p className="font-latin text-sm text-white/70">
          {service.nameEn}
        </p>

        {service.descriptionBn && (
          <p className="font-body-bn text-sm md:text-base text-white/90 pt-1 leading-relaxed max-w-2xl">
            {service.descriptionBn}
          </p>
        )}
      </div>

      {/* Intelligence & Aggregates */}
      <div className="brutal-card p-6 bg-[var(--bg-surface)] border-brutal shadow-hard space-y-4">
        <div className="flex items-center justify-between border-b border-[var(--border-strong)]/30 pb-3">
          <h2 className="font-display-bn text-xl font-bold text-[var(--fg-primary)]">
            কমিউনিটি এগ্রিগেট ও বাস্তব চিত্র
          </h2>
          <span className="font-body-bn text-xs px-2.5 py-1 bg-[var(--bg-canvas)] border border-[var(--border-strong)] rounded font-semibold text-[var(--fg-muted)]">
            {reportCount > 0 ? `মোট ${bnDigits(reportCount)}টি রিপোর্ট` : "তথ্য অপ্রতুল"}
          </span>
        </div>

        {reportCount > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <MetricCard label="গড় খরচ" value={formatCost(agg.medianTotalCost)} />
            <MetricCard label="গড় সময়" value={formatDays(agg.medianTimeDays)} />
            <MetricCard label="গড় ভিজিট" value={formatVisits(agg.medianVisitCount)} />
            <MetricCard label="ঝামেলার মাত্রা" value={hassleLabel} />
          </div>
        ) : (
          <div className="p-4 bg-[var(--bg-canvas)] border border-[var(--border-strong)] rounded text-center space-y-1">
            <p className="font-body-bn text-sm text-[var(--fg-muted)]">
              এই সেবার জন্য এখনও পর্যাপ্ত রিপোর্ট জমা পড়েনি।
            </p>
            <p className="font-body-bn text-xs text-[var(--brand-accent)] font-bold">
              আপনার অভিজ্ঞতা যোগ করে প্রথম রিপোর্টটি জানান।
            </p>
          </div>
        )}

        {intermediaryPct != null && (
          <div className="p-3 bg-[var(--bg-canvas)] border border-[var(--border-strong)] rounded text-xs font-body-bn flex items-center justify-between">
            <span>দালাল ও মধ্যস্থতাকারী নির্ভরতা</span>
            <span className="font-latin font-bold text-[var(--brand-accent)]">{bnDigits(intermediaryPct)}%</span>
          </div>
        )}
      </div>

      {/* Recent Experiences for this Service */}
      {reports.length > 0 && (
        <div className="space-y-3">
          <h2 className="font-display-bn text-2xl font-bold text-[var(--fg-primary)]">
            নাগরিকদের অভিজ্ঞতা ({bnDigits(reports.length)}টি)
          </h2>
          <div className="space-y-3">
            {reports.map((r) => {
              const locationLabel = r.upazila?.district
                ? `${r.upazila.district.division?.nameBn || ""} → ${r.upazila.district.nameBn} → ${r.upazila.nameBn}`
                : "বাংলাদেশ";
              return (
                <div key={r.id} className="brutal-card-sm p-4 bg-[var(--bg-surface)] space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-body-bn text-[var(--fg-muted)]">
                    <span className="inline-flex items-center gap-1 font-bold text-[var(--fg-primary)]">
                      <MapPin className="h-3 w-3 text-[var(--state-success)]" />
                      {locationLabel}
                    </span>
                    <span className="font-latin">{new Date(r.submittedAt).toLocaleDateString("bn-BD")}</span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-body-bn bg-[var(--bg-canvas)] p-2.5 border border-[var(--border-strong)] rounded">
                    <div>খরচ: <span className="font-latin font-bold">{formatCost(r.totalCost)}</span></div>
                    <div>সময়: <span className="font-latin font-bold">{formatDays(r.timeTakenDays)}</span></div>
                    <div>ভিজিট: <span className="font-latin font-bold">{formatVisits(r.visitCount)}</span></div>
                    <div>ঝামেলা: <span className="font-latin font-bold">{bnDigits(r.hassleRating)}/৫</span></div>
                  </div>

                  {r.experienceText && (
                    <p className="font-body-bn text-xs sm:text-sm border-l-2 border-[var(--brand-accent)] bg-[var(--bg-muted-surface)]/50 p-2.5">
                      {r.experienceText}
                    </p>
                  )}

                  <div className="flex justify-end pt-1">
                    <Link href={`/reports/${r.id}`} className="font-body-bn text-xs font-bold text-[var(--brand-accent)] hover:underline">
                      রিপোর্ট বিস্তারিত →
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Official Government Info */}
      {service.officialInfoUrl && (
        <div className="brutal-card p-5 bg-[var(--bg-surface)] border-brutal space-y-2">
          <h3 className="font-display-bn text-base font-bold">অফিসিয়াল সরকারি তথ্য ও নিয়ম</h3>
          <p className="font-body-bn text-xs text-[var(--fg-muted)]">
            সরকারি নিয়ম, প্রক্রিয়া ও অফিসিয়াল ফি জানতে সংশ্লিষ্ট কর্তৃপক্ষের ওয়েবসাইট ভিজিট করুন।
          </p>
          <a
            href={service.officialInfoUrl}
            target="_blank"
            rel="noopener noreferrer nofollow"
            className="font-body-bn text-xs font-bold text-[var(--brand-primary)] underline inline-flex items-center gap-1"
          >
            অফিসিয়াল সরকারি পোর্টাল ↗
          </a>
        </div>
      )}

      {/* Share CTA */}
      <div className="brutal-card p-6 bg-[var(--bg-muted-surface)] border-brutal shadow-hard flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="space-y-1 text-center sm:text-left">
          <h3 className="font-display-bn text-lg font-bold text-[var(--fg-primary)]">
            {service.nameBn} নিয়ে আপনার অভিজ্ঞতা জানান
          </h3>
          <p className="font-body-bn text-xs text-[var(--fg-muted)]">
            আপনার অভিজ্ঞতা অন্য নাগরিককে হয়রানি ও অতিরিক্ত খরচ থেকে বাঁচাবে।
          </p>
        </div>
        <Link
          href={`/share?service=${service.slug}`}
          className="brutal-btn bg-[var(--brand-accent)] px-5 py-2.5 text-xs font-bold font-body-bn text-white shadow-hard-sm shrink-0 flex items-center gap-1.5"
        >
          <Lock className="h-4 w-4" />
          <span>অভিজ্ঞতা যোগ করুন</span>
        </Link>
      </div>
    </div>
  );
}

function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="p-3 bg-[var(--bg-canvas)] border border-[var(--border-strong)] rounded">
      <span className="font-body-bn text-xs text-[var(--fg-muted)] block">{label}</span>
      <span className="font-latin text-base font-bold text-[var(--fg-primary)] mt-0.5 block">{value}</span>
    </div>
  );
}
