import { db } from "@/lib/db";
import { computeAggregate, sufficiencyFromCount, hassleLevel } from "@/lib/aggregation";
import { JsonLd } from "@/components/jhamela/json-ld";
import { getServiceSchemas } from "@/lib/structured-data";
import { notFound } from "next/navigation";
import type { Metadata } from "next";

const BASE_URL = "https://jhamela.local";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const service = await db.service.findUnique({
    where: { slug },
    select: { id: true, slug: true, nameBn: true, nameEn: true, descriptionBn: true, descriptionEn: true, officialInfoUrl: true },
  });
  if (!service) return { title: "Service not found" };

  const reportCount = await db.report.count({
    where: { serviceId: service.id, moderationStatus: "approved" },
  });
  const sufficiency = sufficiencyFromCount(reportCount);

  let desc = `${service.nameBn} নিয়ে কমিউনিটি-রিপোর্টেড অভিজ্ঞতা`;
  if (reportCount > 0) {
    desc += ` — ${reportCount}টি অনুমোদিত রিপোর্ট (${sufficiency})`;
  } else {
    desc += ` — এখনও তথ্য জমেনি`;
  }

  return {
    title: `${service.nameBn} — বাস্তব অভিজ্ঞতা ও কমিউনিটি তথ্য`,
    description: desc,
    alternates: { canonical: `${BASE_URL}/services/${slug}` },
    openGraph: {
      title: `${service.nameBn} — JHAMELA`,
      description: desc,
      type: "website",
      locale: "bn_BD",
      url: `${BASE_URL}/services/${slug}`,
    },
    robots: {
      index: reportCount > 0,
      follow: true,
    },
  };
}

export default async function ServiceGEOPage({ params }: { params: Promise<{ slug: string }> }) {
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
      totalCost: true, extraCost: true, timeTakenDays: true, visitCount: true,
      intermediaryStatus: true, intermediaryFee: true, hassleRating: true,
    },
    take: 500,
  });

  const reportCount = reports.length;
  const sufficiency = sufficiencyFromCount(reportCount);
  const agg = computeAggregate(reports);
  const hassle = hassleLevel(agg.medianHassleRating, reportCount);

  // Fetch a few approved anonymized reports for display
  const recentReports = await db.report.findMany({
    where: { serviceId: service.id, moderationStatus: "approved" },
    select: {
      totalCost: true, timeTakenDays: true, visitCount: true,
      intermediaryStatus: true, hassleRating: true,
      experienceText: true, evidenceAttached: true, submittedAt: true,
    },
    orderBy: { submittedAt: "desc" },
    take: 5,
  });

  const lastUpdated = reportCount > 0
    ? reports.length > 0 ? new Date().toISOString() : null
    : null;

  // Format sufficiency label
  const sufficiencyLabel = sufficiency === "meaningful" ? "যথেষ্ট তথ্য"
    : sufficiency === "emerging" ? "তথ্য জমছে"
    : "তথ্য অপ্রতুল";

  const hassleLabel = hassle.sufficient
    ? (hassle.level === "low" ? "কম ঝামেলা" : hassle.level === "medium" ? "মাঝারি ঝামেলা" : "বেশি ঝামেলা")
    : "পর্যাপ্ত তথ্য নেই";

  // Intermediary label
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
    <div className="min-h-screen bg-[var(--bg-canvas)] font-body-bn text-[var(--fg-primary)]">
      <JsonLd data={jsonLd} />

      <div className="mx-auto max-w-4xl px-4 py-8">
        {/* Header */}
        <div className="mb-2">
          <a href="/" className="font-body-bn text-sm text-[var(--fg-muted)] hover:underline">← JHAMELA হোম</a>
        </div>

        <h1 className="font-display-bn text-3xl font-bold sm:text-4xl">
          {service.nameBn} — বাস্তব অভিজ্ঞতা ও কমিউনিটি তথ্য
        </h1>

        {service.descriptionBn && (
          <p className="font-body-bn mt-2 text-sm text-[var(--fg-muted)]">{service.descriptionBn}</p>
        )}

        {/* Data confidence */}
        <div className="mt-4 border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] p-4">
          <h2 className="font-display-bn text-lg font-bold">JHAMELA কমিউনিটি তথ্য</h2>
          <p className="font-body-bn mt-1 text-sm text-[var(--fg-muted)]">
            এই তথ্য {bnDigits(reportCount)}টি অনুমোদিত কমিউনিটি রিপোর্টের ওপর ভিত্তি করে। ডেটা কনফিডেন্স: {sufficiencyLabel}।
          </p>

          {/* Metrics — only show if data exists */}
          {reportCount > 0 ? (
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Metric label="গড় খরচ" value={formatCost(agg.medianTotalCost)} />
              <Metric label="গড় সময়" value={formatDays(agg.medianTimeDays)} />
              <Metric label="গড় ভিজিট" value={formatVisits(agg.medianVisitCount)} />
              <Metric label="ঝামেলার মাত্রা" value={hassleLabel} />
            </div>
          ) : (
            <p className="font-body-bn mt-3 text-sm text-[var(--state-warning)]">
              এই সেবার জন্য এখনও কোনো অভিজ্ঞতা জমেনি। প্রথম অভিজ্ঞতা জানান।
            </p>
          )}

          {/* Intermediary signal */}
          {intermediaryPct != null && reportCount >= 3 && (
            <p className="font-body-bn mt-3 text-sm">
              <strong>মধ্যস্থতাকারী নির্ভরতা:</strong> {bnDigits(intermediaryPct)}% অভিজ্ঞতায় মধ্যস্থতাকারী ব্যবহারের কথা উল্লেখ করা হয়েছে।
            </p>
          )}

          {lastUpdated && (
            <p className="font-body-bn mt-2 text-xs text-[var(--fg-muted)]">
              সর্বশেষ হালনাগাদ: {new Date(lastUpdated).toLocaleDateString("bn-BD")}
            </p>
          )}
        </div>

        {/* Recent experiences — only if data exists */}
        {recentReports.length > 0 && (
          <div className="mt-6">
            <h2 className="font-display-bn text-xl font-bold">মানুষের অভিজ্ঞতা</h2>
            <p className="font-body-bn mt-1 text-xs text-[var(--fg-muted)]">
              নিচের অভিজ্ঞতাগুলো বেনামি এবং সম্প্রদায়ের দ্বারা জমানো। একটি অভিজ্ঞতা একটি তথ্যবিন্দু, চূড়ান্ত সিদ্ধান্ত নয়।
            </p>
            <div className="mt-3 space-y-3">
              {recentReports.map((r, i) => (
                <div key={i} className="border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] p-3">
                  <div className="flex flex-wrap gap-3 text-xs">
                    <span>খরচ: {formatCost(r.totalCost)}</span>
                    <span>সময়: {formatDays(r.timeTakenDays)}</span>
                    <span>ভিজিট: {formatVisits(r.visitCount)}</span>
                    <span>ঝামেলা: {bnDigits(r.hassleRating)}/৫</span>
                  </div>
                  {r.experienceText && (
                    <p className="font-body-bn mt-2 border-l-2 border-[var(--brand-accent)] bg-[var(--bg-muted-surface)]/50 p-2 text-sm">
                      {r.experienceText}
                    </p>
                  )}
                  {r.evidenceAttached && (
                    <span className="font-body-bn mt-1 inline-block text-xs text-[var(--state-success)]">প্রমাণ যুক্ত</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Official information */}
        {service.officialInfoUrl && (
          <div className="mt-6 border-2 border-[var(--brand-primary)] bg-[var(--brand-primary)]/5 p-4">
            <h2 className="font-display-bn text-lg font-bold">সরকারি তথ্য</h2>
            <p className="font-body-bn mt-1 text-xs text-[var(--fg-muted)]">
              নিচের লিংকটি JHAMELA-এর যাচাইকৃত অফিসিয়াল উৎস তালিকা থেকে যুক্ত। সরকারি নিয়ম, ফি ও প্রক্রিয়ার জন্য সংশ্লিষ্ট কর্তৃপক্ষের তথ্য যাচাই করুন।
            </p>
            <a
              href={service.officialInfoUrl}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="font-body-bn mt-2 inline-block text-sm font-bold text-[var(--brand-primary)] underline"
            >
              অফিসিয়াল সরকারি ওয়েবসাইট ↗
            </a>
          </div>
        )}

        {/* Important note */}
        <div className="mt-6 border-l-4 border-[var(--state-warning)] bg-[var(--state-warning)]/5 p-4">
          <p className="font-body-bn text-sm">
            JHAMELA-এর তথ্য কমিউনিটির অভিজ্ঞতার ওপর ভিত্তি করে। সরকারি নিয়ম, ফি ও প্রক্রিয়ার জন্য সংশ্লিষ্ট সরকারি কর্তৃপক্ষের তথ্য যাচাই করুন।
            <a href="/?view=about" className="ml-2 text-[var(--brand-accent)] underline">পদ্ধতিগত তথ্য</a>
          </p>
        </div>

        {/* Anonymous experience CTA */}
        <div className="mt-6 border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] p-4">
          <h2 className="font-display-bn text-lg font-bold">নিজের অভিজ্ঞতা জানান</h2>
          <p className="font-body-bn mt-1 text-sm text-[var(--fg-muted)]">
            আপনার পরিচয় নয়, আপনার অভিজ্ঞতা গুরুত্বপূর্ণ। বেনামেলে অভিজ্ঞতা শেয়ার করতে পারেন।
          </p>
          <a href="/" className="font-body-bn mt-2 inline-block text-sm font-bold text-[var(--brand-accent)] underline">
            নিজের ঝামেলা জানান →
          </a>
        </div>
      </div>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-2 border-[var(--border-strong)] bg-[var(--bg-canvas)] p-3">
      <div className="font-body-bn text-xs font-semibold uppercase text-[var(--fg-muted)]">{label}</div>
      <div className="font-latin mt-1 text-lg font-bold">{value}</div>
    </div>
  );
}
