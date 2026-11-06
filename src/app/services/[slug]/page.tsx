import { db } from "@/lib/db";
import { computeAggregate, sufficiencyFromCount, hassleLevel } from "@/lib/aggregation";
import { JsonLd } from "@/components/jhamela/json-ld";
import { getServiceSchemas } from "@/lib/structured-data";
import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft, Briefcase, FileText, Lock, ShieldCheck, MapPin } from "lucide-react";
import { getServerLocale } from "@/lib/server-locale";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const service = await db.service.findUnique({
    where: { slug },
    select: { id: true, slug: true, nameBn: true, nameEn: true, descriptionBn: true, descriptionEn: true, officialInfoUrl: true },
  });
  if (!service) return { title: "সেবা পাওয়া যায়নি | JHAMELA" };

  return {
    title: `${service.nameBn} - বাস্তব অভিজ্ঞতা, খরচ ও সময় | JHAMELA`,
    description: `${service.nameBn} (${service.nameEn}) নিয়ে কমিউনিটি-রিপোর্টেড অভিজ্ঞতা ও ভোগান্তির চিত্র`,
  };
}

export default async function ServicePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const locale = await getServerLocale();
  const isEn = locale === "en";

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
  const sufficiencyLabel = isEn
    ? sufficiency === "meaningful" ? "Sufficient Data" : sufficiency === "emerging" ? "Emerging Data" : "Preliminary (Sparse Data)"
    : sufficiency === "meaningful" ? "যথেষ্ট তথ্য" : sufficiency === "emerging" ? "তথ্য জমছে" : "প্রাথমিক তথ্য (তথ্য অপ্রতুল)";

  const hassleLabel = hassle.sufficient
    ? (hassle.level === "low" ? (isEn ? "Low Hassle" : "কম ঝামেলা") : hassle.level === "medium" ? (isEn ? "Moderate Hassle" : "মাঝারি ঝামেলা") : (isEn ? "High Hassle" : "বেশি ঝামেলা"))
    : (isEn ? "Insufficient Data" : "পর্যাপ্ত তথ্য নেই");

  // Intermediary signal
  const determinate = reports.filter(r => r.intermediaryStatus !== "prefer_not_to_say");
  const usedIntermediary = reports.filter(r => r.intermediaryStatus === "yes" || r.intermediaryStatus === "assisted_by_known_person");
  const intermediaryPct = determinate.length > 0 ? Math.round((usedIntermediary.length / determinate.length) * 100) : null;

  // Format numbers
  const bnDigits = (n: number) => isEn ? String(n) : String(n).replace(/[0-9]/g, d => "০১২৩৪৫৬৭৮৯"[Number(d)]);
  const formatCost = (v: number | null) => v != null ? `৳${bnDigits(v)}` : "-";
  const formatDays = (v: number | null) => v != null ? `${bnDigits(v)} ${isEn ? "days" : "দিন"}` : "-";
  const formatVisits = (v: number | null) => v != null ? `${bnDigits(v)} ${isEn ? "visits" : "বার"}` : "-";

  const jsonLd = getServiceSchemas(service.slug, service.nameEn, reportCount, sufficiency);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 space-y-6">
      <JsonLd data={jsonLd} />

      {/* Navigation Breadcrumbs */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-body-bn text-[var(--fg-muted)]">
        <div className="flex items-center gap-2">
          <Link href="/services" className="inline-flex items-center gap-1.5 hover:underline text-[var(--brand-accent)] font-bold">
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{isEn ? "All Services" : "সকল সেবা"}</span>
          </Link>
          <span>/</span>
          {service.category && (
            <Link href={`/categories/${service.category.slug}`} className="hover:underline font-bold">
              {isEn ? service.category.nameEn : service.category.nameBn}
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
            <span>{isEn ? "Citizen Service Intelligence" : "নাগরিক সেবা ইনটেলিজেন্স"}</span>
          </div>

          <Link
            href={`/services/${slug}/guide`}
            className="brutal-btn bg-[var(--bg-canvas)] text-[var(--fg-primary)] px-3.5 py-1.5 text-xs font-bold font-body-bn flex items-center gap-1.5 shadow-hard-sm"
          >
            <FileText className="h-3.5 w-3.5 text-[var(--brand-accent)]" />
            <span>{isEn ? "Preparation Guide & Checklist →" : "প্রস্তুতি গাইড ও চেকলিস্ট →"}</span>
          </Link>
        </div>

        <h1 className="font-display-bn text-3xl md:text-5xl font-black">
          {isEn ? service.nameEn : service.nameBn}
        </h1>
        <p className="font-latin text-sm text-white/70">
          {isEn ? service.nameBn : service.nameEn}
        </p>

        {(service.descriptionEn || service.descriptionBn) && (
          <p className="font-body-bn text-sm md:text-base text-white/90 pt-1 leading-relaxed max-w-2xl">
            {isEn ? (service.descriptionEn || service.descriptionBn) : service.descriptionBn}
          </p>
        )}
      </div>

      {/* Intelligence & Aggregates */}
      <div className="brutal-card p-6 bg-[var(--bg-surface)] border-brutal shadow-hard space-y-4">
        <div className="flex items-center justify-between border-b border-[var(--border-strong)]/30 pb-3">
          <h2 className="font-display-bn text-xl font-bold text-[var(--fg-primary)]">
            {isEn ? "Community Aggregates & Reality Check" : "কমিউনিটি এগ্রিগেট ও বাস্তব চিত্র"}
          </h2>
          <span className="font-body-bn text-xs px-2.5 py-1 bg-[var(--bg-canvas)] border border-[var(--border-strong)] rounded font-semibold text-[var(--fg-muted)]">
            {reportCount > 0 ? (isEn ? `Total ${bnDigits(reportCount)} reports` : `মোট ${bnDigits(reportCount)}টি রিপোর্ট`) : (isEn ? "Sparse Data" : "তথ্য অপ্রতুল")}
          </span>
        </div>

        {reportCount > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <MetricCard label={isEn ? "Median Cost" : "গড় খরচ"} value={formatCost(agg.medianTotalCost)} />
            <MetricCard label={isEn ? "Median Time" : "গড় সময়"} value={formatDays(agg.medianTimeDays)} />
            <MetricCard label={isEn ? "Median Visits" : "গড় ভিজিট"} value={formatVisits(agg.medianVisitCount)} />
            <MetricCard label={isEn ? "Broker Dependency" : "দালাল নির্ভরশীলতা"} value={intermediaryPct !== null ? `${bnDigits(intermediaryPct)}%` : "-"} />
          </div>
        ) : (
          <div className="p-6 bg-[var(--bg-canvas)] border-2 border-[var(--border-strong)] rounded-lg text-center space-y-2">
            <p className="font-body-bn text-sm font-bold text-[var(--fg-primary)]">
              {isEn ? "No approved reports for this service yet." : "এই সেবার এখনও কোনো অনুমোদিত রিপোর্ট নেই।"}
            </p>
            <p className="font-body-bn text-xs text-[var(--fg-muted)]">
              {isEn ? "Have you completed this recently? Share your experience to help others." : "আপনি কি সম্প্রতি এই কাজটি করিয়েছেন? আপনার অভিজ্ঞতা শেয়ার করে অন্যদের সহায়তা করুন।"}
            </p>
            <div className="pt-2">
              <Link
                href={`/share?service=${slug}`}
                className="brutal-btn bg-[var(--brand-accent)] text-white px-4 py-2 text-xs font-bold font-body-bn shadow-hard-xs inline-block"
              >
                {isEn ? "Share your experience" : "নিজের অভিজ্ঞতা জানান"}
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="p-3.5 bg-[var(--bg-canvas)] border-2 border-[var(--border-strong)] rounded-lg text-center space-y-1">
      <span className="font-body-bn text-xs font-bold text-[var(--fg-muted)] block">{label}</span>
      <span className="font-latin text-base md:text-lg font-black text-[var(--brand-primary)] block">{value}</span>
    </div>
  );
}
