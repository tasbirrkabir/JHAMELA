import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { toReportDTO } from "@/lib/server-utils";
import { ReportCard } from "@/components/jhamela/report-card";
import { ArrowLeft, MapPin, Building2, Lock } from "lucide-react";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ division: string; district: string; upazila: string }>;
}): Promise<Metadata> {
  const { division: divisionSlug, district: districtSlug, upazila: upazilaSlug } = await params;
  const division = await db.division.findUnique({ where: { slug: divisionSlug } });
  if (!division) return { title: "উপজেলা পাওয়া যায়নি | JHAMELA" };

  const district = await db.district.findFirst({
    where: {
      divisionId: division.id,
      OR: [{ slug: districtSlug }, { slug: `${divisionSlug}-${districtSlug}` }],
    },
  });
  if (!district) return { title: "উপজেলা পাওয়া যায়নি | JHAMELA" };

  const districtPrefix = district.slug.replace(`${divisionSlug}-`, "");
  const upazila = await db.upazila.findFirst({
    where: {
      districtId: district.id,
      OR: [
        { slug: upazilaSlug },
        { slug: `${districtPrefix}-${upazilaSlug}` },
        { slug: `${district.slug}-${upazilaSlug}` },
      ],
    },
  });
  if (!upazila) return { title: "উপজেলা পাওয়া যায়নি | JHAMELA" };

  return {
    title: `${upazila.nameBn} উপজেলা, ${district.nameBn} - নাগরিক অভিজ্ঞতা | JHAMELA`,
    description: `${upazila.nameBn} (${district.nameBn} জেলা) এর নাগরিক সেবা, ভোগান্তির চিত্র ও বাস্তব অভিজ্ঞতা।`,
    openGraph: {
      title: `${upazila.nameBn} উপজেলা - ${district.nameBn} | JHAMELA`,
      description: `${upazila.nameBn} উপজেলার নাগরিক সেবা ইনটেলিজেন্স ও রিপোর্ট।`,
      url: `https://jhamela-gules.vercel.app/locations/${divisionSlug}/${districtSlug}/${upazilaSlug}`,
    },
  };
}

export default async function UpazilaDetailPage({
  params,
}: {
  params: Promise<{ division: string; district: string; upazila: string }>;
}) {
  const { division: divisionSlug, district: districtSlug, upazila: upazilaSlug } = await params;
  const division = await db.division.findUnique({ where: { slug: divisionSlug } });
  if (!division) notFound();

  const district = await db.district.findFirst({
    where: {
      divisionId: division.id,
      OR: [{ slug: districtSlug }, { slug: `${divisionSlug}-${districtSlug}` }],
    },
  });
  if (!district) notFound();

  const districtPrefix = district.slug.replace(`${divisionSlug}-`, "");
  const upazila = await db.upazila.findFirst({
    where: {
      districtId: district.id,
      OR: [
        { slug: upazilaSlug },
        { slug: `${districtPrefix}-${upazilaSlug}` },
        { slug: `${district.slug}-${upazilaSlug}` },
      ],
    },
  });
  if (!upazila) notFound();

  // Fetch approved reports from this upazila
  const reportsRaw = await db.report.findMany({
    where: {
      moderationStatus: "approved",
      upazilaId: upazila.id,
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
  const shortDistrictSlug = district.slug.replace(`${division.slug}-`, "");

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
            {division.nameBn}
          </Link>
          <span>/</span>
          <Link href={`/locations/${division.slug}/${shortDistrictSlug}`} className="hover:underline font-bold">
            {district.nameBn}
          </Link>
          <span>/</span>
          <span className="text-[var(--fg-primary)] font-bold">{upazila.nameBn} উপজেলা</span>
        </div>
        <span className="font-latin text-[11px]">Upazila: {upazila.slug}</span>
      </div>

      {/* Header Card */}
      <div className="brutal-card p-6 md:p-8 bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)] border-brutal shadow-hard space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 border-2 border-white/40 rounded-full bg-[var(--brand-accent)] text-white text-xs font-bold font-body-bn">
          <MapPin className="h-3.5 w-3.5" />
          <span>উপজেলা ইনটেলিজেন্স</span>
        </div>
        <h1 className="font-display-bn text-3xl md:text-5xl font-black">
          {upazila.nameBn} উপজেলা
        </h1>
        <p className="font-latin text-sm text-white/70">
          {upazila.nameEn} Upazila · {district.nameBn} District · {division.nameBn} Division
        </p>
      </div>

      {/* Reports from this Upazila */}
      <section className="space-y-4">
        <h2 className="font-display-bn text-2xl font-bold text-[var(--fg-primary)]">
          {upazila.nameBn} উপজেলার অনুমোদিত অভিজ্ঞতা ({reports.length}টি)
        </h2>
        {reports.length === 0 ? (
          <div className="brutal-card p-6 bg-[var(--bg-surface)] border-brutal text-center space-y-2">
            <p className="font-body-bn text-sm text-[var(--fg-muted)]">
              {upazila.nameBn} উপজেলায় এখনও কোনো অভিজ্ঞতা যুক্ত হয়নি।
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
