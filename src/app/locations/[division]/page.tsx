import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { toReportDTO } from "@/lib/server-utils";
import { ReportCard } from "@/components/jhamela/report-card";
import { ArrowLeft, Building2, MapPin, ArrowRight, Lock } from "lucide-react";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ division: string }>;
}): Promise<Metadata> {
  const { division: divisionSlug } = await params;
  const division = await db.division.findUnique({
    where: { slug: divisionSlug },
  });
  if (!division) return { title: "বিভাগ পাওয়া যায়নি | JHAMELA" };

  return {
    title: `${division.nameBn} বিভাগ — নাগরিক সেবা ও অভিজ্ঞতা | JHAMELA`,
    description: `${division.nameBn} (${division.nameEn}) বিভাগের জেলাভিত্তিক নাগরিক সেবা, ভোগান্তির মাত্রা ও বাস্তব অভিজ্ঞতা।`,
    openGraph: {
      title: `${division.nameBn} বিভাগ | JHAMELA Locations`,
      description: `${division.nameBn} বিভাগের সেবা ইনটেলিজেন্স ও রিপোর্ট।`,
      url: `https://jhamela-gules.vercel.app/locations/${divisionSlug}`,
    },
  };
}

export default async function DivisionDetailPage({
  params,
}: {
  params: Promise<{ division: string }>;
}) {
  const { division: divisionSlug } = await params;
  const division = await db.division.findUnique({
    where: { slug: divisionSlug },
    include: {
      districts: {
        where: { active: true },
        include: {
          _count: { select: { upazilas: true } },
        },
        orderBy: { nameBn: "asc" },
      },
    },
  });

  if (!division) notFound();

  // Fetch approved reports from this division
  const reportsRaw = await db.report.findMany({
    where: {
      moderationStatus: "approved",
      upazila: {
        district: { divisionId: division.id },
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

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 space-y-8">
      {/* Breadcrumbs */}
      <div className="flex items-center justify-between text-xs font-body-bn text-[var(--fg-muted)]">
        <Link href="/locations" className="inline-flex items-center gap-1.5 hover:underline text-[var(--brand-accent)] font-bold">
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>সকল বিভাগ ও জেলা</span>
        </Link>
        <span className="font-latin text-[11px]">Division: {division.slug}</span>
      </div>

      {/* Header Banner */}
      <div className="brutal-card p-6 md:p-8 bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)] border-brutal shadow-hard space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 border-2 border-white/40 rounded-full bg-[var(--brand-accent)] text-white text-xs font-bold font-body-bn">
          <Building2 className="h-3.5 w-3.5" />
          <span>বিভাগীয় ইনটেলিজেন্স</span>
        </div>
        <h1 className="font-display-bn text-3xl md:text-5xl font-black">
          {division.nameBn} বিভাগ
        </h1>
        <p className="font-latin text-sm text-white/70">
          {division.nameEn} Division
        </p>
      </div>

      {/* Districts Grid */}
      <section className="space-y-4">
        <h2 className="font-display-bn text-2xl font-bold text-[var(--fg-primary)]">
          {division.nameBn} বিভাগের জেলাসমূহ ({division.districts.length}টি)
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4">
          {division.districts.map((dst) => {
            const shortSlug = dst.slug.startsWith(`${division.slug}-`)
              ? dst.slug.replace(`${division.slug}-`, "")
              : dst.slug;

            return (
              <Link
                key={dst.id}
                href={`/locations/${division.slug}/${shortSlug}`}
                className="brutal-card-sm p-4 bg-[var(--bg-surface)] hover:bg-[var(--bg-muted-surface)] transition-transform hover:-translate-y-0.5 flex flex-col justify-between"
              >
                <div>
                  <h3 className="font-display-bn text-base font-bold text-[var(--fg-primary)]">
                    {dst.nameBn} জেলা
                  </h3>
                  <p className="font-latin text-xs text-[var(--fg-muted)]">
                    {dst.nameEn}
                  </p>
                </div>

                <div className="mt-3 pt-2 border-t border-[var(--border-strong)]/20 flex items-center justify-between text-xs font-body-bn text-[var(--fg-muted)]">
                  <span>{dst._count.upazilas}টি উপজেলা</span>
                  <ArrowRight className="h-3.5 w-3.5 text-[var(--brand-accent)]" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Reports in this Division */}
      <section className="space-y-4">
        <h2 className="font-display-bn text-2xl font-bold text-[var(--fg-primary)]">
          {division.nameBn} বিভাগের সাম্প্রতিক অভিজ্ঞতা
        </h2>
        {reports.length === 0 ? (
          <div className="brutal-card p-6 bg-[var(--bg-surface)] border-brutal text-center space-y-2">
            <p className="font-body-bn text-sm text-[var(--fg-muted)]">
              {division.nameBn} বিভাগে এখনও কোনো অনুমোদিত রিপোর্ট জমা পড়েনি।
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
