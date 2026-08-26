import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { toReportDTO } from "@/lib/server-utils";
import { ReportCard } from "@/components/jhamela/report-card";
import { ArrowLeft, Tag, Briefcase, FileText, ArrowRight, Lock } from "lucide-react";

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
    title: `${cat.nameBn} — সেবা ও অভিজ্ঞতা | JHAMELA`,
    description: `${cat.nameBn} (${cat.nameEn}) বিভাগের অন্তর্ভুক্ত সকল সরকারি ও নাগরিক সেবার তালিকা, বাস্তব অভিজ্ঞতা ও তথ্য।`,
    openGraph: {
      title: `${cat.nameBn} — ক্যাটাগরি | JHAMELA`,
      description: `${cat.nameBn} সেবা বিভাগ সংক্রান্ত কমিউনিটি ইনটেলিজেন্স।`,
      url: `https://jhamela-gules.vercel.app/categories/${slug}`,
    },
  };
}

export default async function CategoryDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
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

  // Fetch approved reports belonging to this category's services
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
          <span>সকল ক্যাটাগরি</span>
        </Link>
        <span className="font-latin text-[11px]">Slug: {cat.slug}</span>
      </div>

      {/* Header Banner */}
      <div className="brutal-card p-6 md:p-8 bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)] border-brutal shadow-hard space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 border-2 border-white/40 rounded-full bg-[var(--brand-accent)] text-white text-xs font-bold font-body-bn">
          <Tag className="h-3.5 w-3.5" />
          <span>সেবা বিভাগ</span>
        </div>
        <h1 className="font-display-bn text-3xl md:text-5xl font-black">
          {cat.nameBn}
        </h1>
        <p className="font-latin text-sm text-white/70">
          {cat.nameEn}
        </p>
      </div>

      {/* Included Services Section */}
      <section className="space-y-4">
        <h2 className="font-display-bn text-2xl font-bold text-[var(--fg-primary)]">
          অন্তর্ভুক্ত সেবাসমূহ ({cat.services.length}টি)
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
                  {svc.nameBn}
                </h3>
                <p className="font-latin text-xs text-[var(--fg-muted)]">
                  {svc.nameEn}
                </p>
              </div>

              <div className="mt-3 pt-2 border-t border-[var(--border-strong)]/20 flex items-center justify-between text-xs font-body-bn text-[var(--fg-muted)]">
                <span>{svc._count.reports}টি রিপোর্ট</span>
                <span className="font-bold text-[var(--brand-accent)] flex items-center gap-1">
                  বিস্তারিত <ArrowRight className="h-3 w-3" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Recent Experiences for this Category */}
      <section className="space-y-4">
        <h2 className="font-display-bn text-2xl font-bold text-[var(--fg-primary)]">
          এই ক্যাটাগরির সাম্প্রতিক অভিজ্ঞতা
        </h2>
        {reports.length === 0 ? (
          <div className="brutal-card p-6 bg-[var(--bg-surface)] border-brutal text-center space-y-2">
            <p className="font-body-bn text-sm text-[var(--fg-muted)]">
              এই বিভাগের অন্তর্ভুক্ত সেবায় এখনও কোনো অভিজ্ঞতা যুক্ত হয়নি।
            </p>
            <Link
              href="/share"
              className="brutal-btn bg-[var(--brand-accent)] px-4 py-2 text-xs font-bold font-body-bn text-white inline-flex items-center gap-1.5"
            >
              <Lock className="h-3.5 w-3.5" />
              <span>প্রথম অভিজ্ঞতা জানান</span>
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
