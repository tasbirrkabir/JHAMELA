import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { toReportDTO } from "@/lib/server-utils";
import { ReportCard } from "@/components/jhamela/report-card";
import { SameExperienceButton } from "@/components/jhamela/same-experience-button";
import { ArrowLeft, Flame, Users, Tag, Lock, ArrowRight, AlertTriangle } from "lucide-react";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const cluster = await db.issueCluster.findUnique({
    where: { slug },
  });
  if (!cluster) return { title: "সমস্যা পাওয়া যায়নি | JHAMELA" };

  return {
    title: `${cluster.titleBn} — সমস্যা প্যাটার্ন ও অভিজ্ঞতা | JHAMELA`,
    description: `${cluster.titleBn} (${cluster.titleEn}) — ${cluster.affectedCount} জন ভুক্তভোগীর অভিজ্ঞতা এবং সমাধান চিত্র।`,
    openGraph: {
      title: `${cluster.titleBn} | JHAMELA Issues`,
      description: cluster.summaryBn || cluster.titleBn,
      url: `https://jhamela-gules.vercel.app/issues/${slug}`,
    },
  };
}

export default async function IssueDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const cluster = await db.issueCluster.findUnique({
    where: { slug },
    include: {
      reports: {
        where: { moderationStatus: "approved" },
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
      },
    },
  });

  if (!cluster) notFound();

  const reports = cluster.reports.map(toReportDTO);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 space-y-8">
      {/* Breadcrumbs */}
      <div className="flex items-center justify-between text-xs font-body-bn text-[var(--fg-muted)]">
        <Link href="/issues" className="inline-flex items-center gap-1.5 hover:underline text-[var(--brand-accent)] font-bold">
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>সকল সমস্যা ও ট্রেন্ড</span>
        </Link>
        <span className="font-latin text-[11px]">Slug: {cluster.slug}</span>
      </div>

      {/* Header Banner */}
      <div className="brutal-card p-6 md:p-8 bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)] border-brutal shadow-hard space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 border-2 border-white/40 rounded-full bg-[var(--brand-accent)] text-white text-xs font-bold font-body-bn">
          <Flame className="h-3.5 w-3.5" />
          <span>পাবলিক সমস্যা ক্লাস্টার</span>
        </div>
        <h1 className="font-display-bn text-3xl md:text-5xl font-black">
          {cluster.titleBn}
        </h1>
        <p className="font-latin text-sm text-white/70">
          {cluster.titleEn}
        </p>

        {cluster.summaryBn && (
          <p className="font-body-bn text-sm md:text-base text-white/90 pt-1 leading-relaxed max-w-2xl">
            {cluster.summaryBn}
          </p>
        )}

        {/* Stats Row */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-4 border-t border-white/20">
          <div className="p-3 bg-white/10 border border-white/20 rounded">
            <span className="font-body-bn text-xs text-white/70 block">ভুক্তভোগী সংখ্যা</span>
            <span className="font-latin text-xl font-bold text-white">
              {cluster.affectedCount} জন
            </span>
          </div>
          <div className="p-3 bg-white/10 border border-white/20 rounded">
            <span className="font-body-bn text-xs text-white/70 block">ঝামেলা স্কোর</span>
            <span className="font-latin text-xl font-bold text-[var(--brand-accent)]">
              {cluster.jhamelaScore != null ? `${cluster.jhamelaScore.toFixed(1)} / ১০` : "—"}
            </span>
          </div>
          <div className="p-3 bg-white/10 border border-white/20 rounded col-span-2 sm:col-span-1">
            <span className="font-body-bn text-xs text-white/70 block">স্ট্যাটাস</span>
            <span className="font-body-bn text-sm font-bold text-white uppercase">
              {cluster.status === "active" ? "সক্রিয় সমস্যা" : cluster.status}
            </span>
          </div>
        </div>
      </div>

      {/* Linked Experiences */}
      <section className="space-y-4">
        <h2 className="font-display-bn text-2xl font-bold text-[var(--fg-primary)]">
          সংযুক্ত নাগরিক রিপোর্ট ({reports.length}টি)
        </h2>
        {reports.length === 0 ? (
          <div className="brutal-card p-6 bg-[var(--bg-surface)] border-brutal text-center space-y-2">
            <p className="font-body-bn text-sm text-[var(--fg-muted)]">
              এই সমস্যা ক্লাস্টারের সাথে এখনও সরাসরি কোনো অনুমোদিত রিপোর্ট লিঙ্ক হয়নি।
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
