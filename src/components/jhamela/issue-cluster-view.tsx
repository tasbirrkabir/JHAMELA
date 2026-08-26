"use client";

import * as React from "react";
import { useLocale } from "@/components/locale-provider";
import { useApp } from "@/lib/app-store";
import { toBnDigits } from "@/components/jhamela/ui-primitives";
import { JhamelaScoreBadge } from "@/components/jhamela/jhamela-score-badge";
import { ReportCard } from "@/components/jhamela/report-card";
import { trackGrowthEvent } from "@/lib/analytics";
import type { IssueClusterDTO } from "@/lib/types";
import { Users, TrendingUp, Sparkles, ArrowLeft, Loader2, Share2, Check, CheckCircle2, UserCheck } from "lucide-react";
import { toast } from "sonner";

export function IssueClusterView() {
  const { t, locale } = useLocale();
  const { selectedClusterSlug, goHome, startReport } = useApp();

  const [cluster, setCluster] = React.useState<IssueClusterDTO | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [hasConfirmed, setHasConfirmed] = React.useState(false);
  const [confirming, setConfirming] = React.useState(false);

  React.useEffect(() => {
    if (!selectedClusterSlug) return;
    trackGrowthEvent("issue_cluster_viewed", { slug: selectedClusterSlug });

    let active = true;
    async function fetchCluster() {
      setLoading(true);
      try {
        const res = await fetch(`/api/clusters/${selectedClusterSlug}`);
        const data = await res.json();
        if (active && res.ok && data.cluster) {
          setCluster(data.cluster);
        }
      } catch (err) {
        console.error("Failed to load cluster:", err);
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchCluster();
    return () => {
      active = false;
    };
  }, [selectedClusterSlug]);

  const handleClusterSameExperience = async () => {
    if (!cluster || confirming || hasConfirmed) return;
    setConfirming(true);
    trackGrowthEvent("same_experience_clicked", { clusterSlug: cluster.slug });

    try {
      // Pick first report ID from cluster or fallback
      const reportId = cluster.recentReports?.[0]?.id || cluster.id;
      const res = await fetch(`/api/reports/${reportId}/same-experience`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clusterId: cluster.id,
          reactionType: "same_as_reported",
        }),
      });

      if (res.ok) {
        setHasConfirmed(true);
        setCluster((prev) => (prev ? { ...prev, affectedCount: prev.affectedCount + 1 } : null));
        toast.success(t("reaction.recorded"), {
          description: "আপনিও এই ক্লাস্টারে ভুক্তভোগী হিসেবে যুক্ত হয়েছেন।",
        });
      }
    } catch {
      toast.error(t("common.error"));
    } finally {
      setConfirming(false);
    }
  };

  const handleShare = () => {
    trackGrowthEvent("share_clicked", { type: "cluster", slug: selectedClusterSlug || "" });
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      toast.success("লিঙ্ক কপি করা হয়েছে!", { description: "বন্ধুদের সাথে শেয়ার করুন।" });
    }
  };

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[var(--brand-accent)]" />
      </div>
    );
  }

  if (!cluster) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h2 className="font-display-bn text-2xl font-bold">সমস্যা ক্লাস্টার পাওয়া যায়নি</h2>
        <button onClick={goHome} className="mt-4 brutal-btn bg-[var(--brand-primary)] px-4 py-2 text-white">
          হোমে ফিরে যান
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      {/* Back button */}
      <button
        onClick={goHome}
        className="inline-flex items-center gap-1 text-xs font-bold font-body-bn text-[var(--fg-muted)] hover:text-[var(--fg-primary)] mb-4"
      >
        <ArrowLeft className="h-4 w-4" />
        হোম পেজে ফিরে যান
      </button>

      {/* Main Cluster Banner */}
      <div className="brutal-card p-6 bg-[var(--bg-surface)] border-brutal shadow-hard space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 border-2 border-[var(--border-strong)] rounded-full bg-[var(--brand-accent)] text-white text-xs font-bold font-body-bn shadow-hard-sm">
            <Sparkles className="h-3.5 w-3.5" />
            <span>সমস্যা ক্লাস্টার #{cluster.slug.slice(0, 8)}</span>
          </div>

          <button
            onClick={handleShare}
            className="brutal-btn px-3 py-1 bg-[var(--bg-canvas)] text-xs font-bold font-body-bn flex items-center gap-1.5"
          >
            <Share2 className="h-3.5 w-3.5" />
            <span>শেয়ার করুন</span>
          </button>
        </div>

        <h1 className="font-display-bn text-2xl sm:text-3xl font-bold text-[var(--fg-primary)] leading-snug">
          {cluster.titleBn}
        </h1>

        {cluster.summaryBn && (
          <p className="font-body-bn text-sm sm:text-base text-[var(--fg-muted)] leading-relaxed">
            {cluster.summaryBn}
          </p>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
          <div className="p-3 bg-[var(--bg-canvas)] border-2 border-[var(--border-strong)] rounded">
            <div className="flex items-center gap-1.5 text-xs font-bold font-body-bn text-[var(--brand-accent)]">
              <Users className="h-4 w-4" />
              <span>ভুক্তভোগী মানুষ</span>
            </div>
            <div className="font-latin text-2xl font-black text-[var(--fg-primary)] mt-1">
              {toBnDigits(cluster.affectedCount)} জন
            </div>
          </div>

          <div className="p-3 bg-[var(--bg-canvas)] border-2 border-[var(--border-strong)] rounded">
            <div className="flex items-center gap-1.5 text-xs font-bold font-body-bn text-[var(--brand-primary)]">
              <TrendingUp className="h-4 w-4" />
              <span>ঝামেলা স্কোর</span>
            </div>
            <div className="font-latin text-2xl font-black text-[var(--fg-primary)] mt-1">
              {toBnDigits(cluster.jhamelaScore)} / ১০
            </div>
          </div>

          <div className="col-span-2 sm:col-span-1 p-3 bg-[var(--bg-canvas)] border-2 border-[var(--border-strong)] rounded flex flex-col justify-center">
            <span className="text-[11px] font-bold font-body-bn text-[var(--fg-muted)]">অবস্থা</span>
            <span className="font-body-bn text-sm font-bold text-[var(--state-danger)] flex items-center gap-1 mt-0.5">
              <span className="h-2 w-2 rounded-full bg-[var(--state-danger)] animate-pulse" />
              সক্রিয় সমস্যা
            </span>
          </div>
        </div>

        {/* Problem Tags */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          {cluster.tags.map((tag, i) => (
            <span key={i} className="brutal-pill text-xs font-bold bg-[var(--bg-muted-surface)]">
              #{tag}
            </span>
          ))}
        </div>

        {/* CTA: আমার সাথেও হয়েছে */}
        <div className="pt-4 border-t-2 border-[var(--border-strong)]/20 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div>
            <h3 className="font-display-bn text-base font-bold text-[var(--fg-primary)]">
              {t("cluster.cta")}
            </h3>
            <p className="font-body-bn text-xs text-[var(--fg-muted)]">
              এক ক্লিকে আপনার সমর্থন জানান। আপনার পরিচয় সম্পূর্ণ গোপন থাকবে।
            </p>
          </div>

          <button
            onClick={handleClusterSameExperience}
            disabled={confirming || hasConfirmed}
            className={`brutal-btn px-5 py-2.5 text-sm font-bold font-body-bn flex items-center gap-2 ${
              hasConfirmed
                ? "bg-[var(--state-success)] text-white"
                : "bg-[var(--brand-accent)] text-white hover:bg-[var(--brand-accent)]/90"
            }`}
          >
            {hasConfirmed ? (
              <>
                <CheckCircle2 className="h-4 w-4" />
                <span>আপনিও যুক্ত আছেন</span>
              </>
            ) : confirming ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                <UserCheck className="h-4 w-4" />
                <span>{t("reaction.same")}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Related Individual Experiences */}
      <div className="mt-8 space-y-4">
        <h2 className="font-display-bn text-xl font-bold text-[var(--fg-primary)]">
          {t("cluster.related")} ({toBnDigits(cluster.recentReports?.length || 0)})
        </h2>

        {(cluster.recentReports || []).length === 0 ? (
          <p className="font-body-bn text-sm text-[var(--fg-muted)] p-4 brutal-card bg-[var(--bg-surface)]">
            এই ক্লাস্টারে এখনও বিস্তারিত পাবলিক রিপোর্ট জমেনি।
          </p>
        ) : (
          <div className="space-y-3">
            {cluster.recentReports?.map((rep) => (
              <ReportCard key={rep.id} report={rep} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
