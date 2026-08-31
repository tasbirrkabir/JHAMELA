import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db";
import { Flame, ArrowRight, ShieldAlert, Sparkles, Users } from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "নাগরিক সমস্যা ও ট্রেন্ড — JHAMELA Issues",
  description: "বাংলাদেশের বিভিন্ন নাগরিক সেবায় বারবার ঘটে চলা সমস্যা, অনিয়ম এবং ভুক্তভোগীদের অভিজ্ঞতা ক্লাস্টার।",
  openGraph: {
    title: "সমস্যা ও ট্রেন্ড | JHAMELA Issues",
    description: "নাগরিক সেবার সাধারণ ভোগান্তি ও সমস্যা ক্লাস্টারসমূহ।",
    url: "https://jhamela-gules.vercel.app/issues",
  },
};

export default async function IssuesIndexPage() {
  const clusters = await db.issueCluster.findMany({
    where: { status: "active" },
    include: {
      _count: {
        select: {
          reports: { where: { moderationStatus: "approved" } },
          confirmations: true,
        },
      },
    },
    orderBy: { affectedCount: "desc" },
  });

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 space-y-8">
      {/* Header */}
      <div className="brutal-card p-6 bg-[var(--bg-surface)] border-brutal shadow-hard space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 border-2 border-[var(--border-strong)] rounded-full bg-[var(--bg-canvas)] text-xs font-bold font-body-bn">
          <Flame className="h-3.5 w-3.5 text-[var(--brand-accent)]" />
          <span>পাবলিক ইস্যু প্যাটার্ন</span>
        </div>
        <h1 className="font-display-bn text-3xl md:text-4xl font-black text-[var(--fg-primary)]">
          সমস্যা ও ভোগান্তি ক্লাস্টার
        </h1>
        <p className="font-body-bn text-sm text-[var(--fg-muted)] max-w-2xl">
          ব্যক্তিগত বিচ্ছিন্ন অভিযোগ নয় — যখন একাধিক মানুষের সাথে একই সমস্যা ঘটে, তখন তা একটি প্যাটার্ন হিসেবে চিহ্নিত হয়।
        </p>
      </div>

      {/* Clusters List */}
      {clusters.length === 0 ? (
        <div className="brutal-card p-8 bg-[var(--bg-surface)] border-brutal text-center space-y-3">
          <Sparkles className="h-8 w-8 text-[var(--brand-accent)] mx-auto" />
          <h2 className="font-display-bn text-xl font-bold">এখনও কোনো সক্রিয় সমস্যা ক্লাস্টার নেই</h2>
          <p className="font-body-bn text-xs text-[var(--fg-muted)]">
            নাগরিকদের রিপোর্ট জমা পড়ার সাথে সাথে স্বয়ংক্রিয়ভাবে নতুন সমস্যা ক্লাস্টার তৈরি হবে।
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {clusters.map((cluster) => (
            <Link
              key={cluster.id}
              href={`/issues/${cluster.slug}`}
              className="brutal-card p-5 bg-[var(--bg-surface)] hover:bg-[var(--bg-muted-surface)] transition-transform hover:-translate-y-0.5 border-brutal shadow-hard flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold font-body-bn text-[var(--state-danger)]">
                    <Flame className="h-3.5 w-3.5" />
                    <span>সক্রিয় সমস্যা</span>
                  </span>
                  <span className="font-latin text-xs font-bold px-2 py-0.5 bg-[var(--bg-canvas)] border border-[var(--border-strong)] rounded">
                    স্কোর: {cluster.jhamelaScore != null ? `${cluster.jhamelaScore.toFixed(1)}/১০` : "—"}
                  </span>
                </div>

                <h3 className="font-display-bn text-xl font-bold text-[var(--fg-primary)]">
                  {cluster.titleBn}
                </h3>
                <p className="font-latin text-xs text-[var(--fg-muted)]">
                  {cluster.titleEn}
                </p>

                {cluster.summaryBn && (
                  <p className="font-body-bn text-xs text-[var(--fg-muted)] line-clamp-2 leading-relaxed">
                    {cluster.summaryBn}
                  </p>
                )}
              </div>

              <div className="mt-4 pt-3 border-t border-[var(--border-strong)]/20 flex items-center justify-between text-xs font-body-bn text-[var(--fg-muted)]">
                <span className="inline-flex items-center gap-1 font-semibold">
                  <Users className="h-3.5 w-3.5 text-[var(--brand-accent)]" />
                  <span>{cluster.affectedCount} জন ভুক্তভোগী</span>
                </span>
                <span className="font-bold text-[var(--brand-accent)] flex items-center gap-1">
                  বিস্তারিত <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
