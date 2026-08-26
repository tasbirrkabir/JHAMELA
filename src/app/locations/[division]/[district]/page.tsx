import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { toReportDTO } from "@/lib/server-utils";
import { computeJhamelaScore } from "@/lib/jhamela-score";
import { ReportCard } from "@/components/jhamela/report-card";
import { ArrowLeft, MapPin, ArrowRight, Lock, Building2 } from "lucide-react";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ division: string; district: string }>;
}): Promise<Metadata> {
  const { division: divisionSlug, district: districtSlug } = await params;
  const division = await db.division.findUnique({ where: { slug: divisionSlug } });
  if (!division) return { title: "জেলা পাওয়া যায়নি | JHAMELA" };

  const district = await db.district.findFirst({
    where: {
      divisionId: division.id,
      OR: [{ slug: districtSlug }, { slug: `${divisionSlug}-${districtSlug}` }],
    },
  });
  if (!district) return { title: "জেলা পাওয়া যায়নি | JHAMELA" };

  return {
    title: `${district.nameBn} জেলা — সেবা ভোগান্তি ও ইনটেলিজেন্স | JHAMELA`,
    description: `${district.nameBn} (${district.nameEn}) জেলার নাগরিক সেবার বাস্তব খরচ, সময়, দালালের উপস্থিতি ও ভোগান্তির রিপোর্ট।`,
    openGraph: {
      title: `${district.nameBn} জেলা | JHAMELA Locations`,
      description: `${district.nameBn} জেলার উপজেলাভিত্তিক নাগরিক অভিজ্ঞতা।`,
      url: `https://jhamela-gules.vercel.app/locations/${divisionSlug}/${districtSlug}`,
    },
  };
}

export default async function DistrictDetailPage({
  params,
}: {
  params: Promise<{ division: string; district: string }>;
}) {
  const { division: divisionSlug, district: districtSlug } = await params;
  const division = await db.division.findUnique({ where: { slug: divisionSlug } });
  if (!division) notFound();

  const district = await db.district.findFirst({
    where: {
      divisionId: division.id,
      OR: [{ slug: districtSlug }, { slug: `${divisionSlug}-${districtSlug}` }],
    },
    include: {
      upazilas: {
        where: { active: true },
        orderBy: { nameBn: "asc" },
      },
    },
  });

  if (!district) notFound();

  // Fetch approved reports from this district
  const reportsRaw = await db.report.findMany({
    where: {
      moderationStatus: "approved",
      upazila: {
        districtId: district.id,
      },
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
  const scoreResult = computeJhamelaScore(reportsRaw);
  const isLowConfidence = reportsRaw.length < 3;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 space-y-8">
      {/* Breadcrumbs */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-body-bn text-[var(--fg-muted)]">
        <div className="flex items-center gap-1.5">
          <Link href="/locations" className="hover:underline font-bold text-[var(--brand-accent)]">
            সকল জেলা
          </Link>
          <span>/</span>
          <Link href={`/locations/${division.slug}`} className="hover:underline font-bold">
            {division.nameBn} বিভাগ
          </Link>
          <span>/</span>
          <span className="text-[var(--fg-primary)] font-bold">{district.nameBn} জেলা</span>
        </div>
        <span className="font-latin text-[11px]">District: {district.slug}</span>
      </div>

      {/* Header Card */}
      <div className="brutal-card p-6 md:p-8 bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)] border-brutal shadow-hard space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 border-2 border-white/40 rounded-full bg-[var(--brand-accent)] text-white text-xs font-bold font-body-bn">
          <MapPin className="h-3.5 w-3.5" />
          <span>জেলা ইনটেলিজেন্স</span>
        </div>
        <h1 className="font-display-bn text-3xl md:text-5xl font-black">
          {district.nameBn} জেলা
        </h1>
        <p className="font-latin text-sm text-white/70">
          {district.nameEn} District · {division.nameBn} Division
        </p>

        {/* Jhamela Score Box */}
        <div className="pt-2">
          <div className="inline-block p-3 bg-white/10 border border-white/20 rounded">
            <span className="font-body-bn text-xs text-white/80 block">ঝামেলা স্কোর</span>
            <span className="font-latin text-2xl font-black text-[var(--brand-accent)]">
              {scoreResult.score != null ? `${scoreResult.score.toFixed(1)} / 10` : "—"}
            </span>
            {isLowConfidence && reportsRaw.length > 0 && (
              <span className="font-body-bn text-[11px] text-white/70 block mt-0.5">
                (প্রাথমিক স্কোর — {reportsRaw.length}টি অভিজ্ঞতার ভিত্তিতে)
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Upazilas Grid */}
      <section className="space-y-4">
        <h2 className="font-display-bn text-2xl font-bold text-[var(--fg-primary)]">
          {district.nameBn} জেলার উপজেলাসমূহ ({district.upazilas.length}টি)
        </h2>
        <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 md:grid-cols-4">
          {district.upazilas.map((upz) => {
            // Short upazila slug e.g. "patnitala"
            const shortDistrictSlug = district.slug.startsWith(`${division.slug}-`)
              ? district.slug.replace(`${division.slug}-`, "")
              : district.slug;
            const shortUpazilaSlug = upz.slug.startsWith(`${shortDistrictSlug}-`)
              ? upz.slug.replace(`${shortDistrictSlug}-`, "")
              : upz.slug;

            return (
              <Link
                key={upz.id}
                href={`/locations/${division.slug}/${shortDistrictSlug}/${shortUpazilaSlug}`}
                className="brutal-card-sm p-3 bg-[var(--bg-surface)] hover:bg-[var(--bg-muted-surface)] transition-transform hover:-translate-y-0.5 flex flex-col justify-between"
              >
                <div>
                  <h3 className="font-display-bn text-sm font-bold text-[var(--fg-primary)]">
                    {upz.nameBn}
                  </h3>
                  <p className="font-latin text-[11px] text-[var(--fg-muted)]">
                    {upz.nameEn}
                  </p>
                </div>
                <div className="mt-2 pt-1 border-t border-[var(--border-strong)]/20 flex justify-end">
                  <ArrowRight className="h-3 w-3 text-[var(--brand-accent)]" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Reports from this District */}
      <section className="space-y-4">
        <h2 className="font-display-bn text-2xl font-bold text-[var(--fg-primary)]">
          {district.nameBn} জেলার অনুমোদিত অভিজ্ঞতা
        </h2>
        {reports.length === 0 ? (
          <div className="brutal-card p-6 bg-[var(--bg-surface)] border-brutal text-center space-y-2">
            <p className="font-body-bn text-sm text-[var(--fg-muted)]">
              {district.nameBn} জেলায় এখনও কোনো অভিজ্ঞতা যুক্ত হয়নি।
            </p>
            <Link
              href="/share"
              className="brutal-btn bg-[var(--brand-accent)] px-4 py-2 text-xs font-bold font-body-bn text-white inline-flex items-center gap-1.5"
            >
              <Lock className="h-3.5 w-3.5" />
              <span>নিজের অভিজ্ঞতা যোগ করুন</span>
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {reports.map((report) => (
              <ReportCard key={report.id} report={report} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
