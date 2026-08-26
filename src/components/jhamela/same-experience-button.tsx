"use client";

import * as React from "react";
import { useLocale } from "@/components/locale-provider";
import { toBnDigits } from "@/components/jhamela/ui-primitives";
import { trackGrowthEvent } from "@/lib/analytics";
import { Users, Plus, Check, Loader2, Sparkles, X, UserCheck, ThumbsUp, Lock } from "lucide-react";
import { toast } from "sonner";

interface SameExperienceButtonProps {
  reportId: string;
  clusterId?: string | null;
  initialCount?: number;
  compact?: boolean;
}

export function SameExperienceButton({
  reportId,
  clusterId,
  initialCount = 0,
  compact = false,
}: SameExperienceButtonProps) {
  const { t, locale } = useLocale();
  const [count, setCount] = React.useState(initialCount);
  const [hasConfirmed, setHasConfirmed] = React.useState(false);
  const [loadingReaction, setLoadingReaction] = React.useState<string | null>(null);
  const [showModal, setShowModal] = React.useState(false);

  // Form states for adding mini-details
  const [miniText, setMiniText] = React.useState("");
  const [locationText, setLocationText] = React.useState("");
  const [approxDate, setApproxDate] = React.useState("this_week");
  const [submittingMini, setSubmittingMini] = React.useState(false);

  // Check localStorage for local confirmed state
  React.useEffect(() => {
    try {
      if (typeof window !== "undefined") {
        const stored = localStorage.getItem(`jh_confirmed_${reportId}`);
        if (stored) {
          setHasConfirmed(true);
        }
      }
    } catch {}
  }, [reportId]);

  const handleQuickReaction = async (reactionType: "same_as_reported" | "similar_experience" | "different_experience") => {
    if (loadingReaction) return;
    setLoadingReaction(reactionType);
    trackGrowthEvent("same_experience_clicked", { reportId, reactionType });

    try {
      const res = await fetch(`/api/reports/${reportId}/same-experience`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reactionType }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setCount((prev) => (data.totalCount ? Math.max(prev + 1, data.totalCount) : prev + 1));
        setHasConfirmed(true);
        try {
          localStorage.setItem(`jh_confirmed_${reportId}`, "1");
        } catch {}
        toast.success(t("reaction.recorded"), {
          description: reactionType === "same_as_reported" ? "আপনার প্রতিক্রিয়া গণনা করা হয়েছে।" : "আপনার মতামত যুক্ত হয়েছে।",
        });
      }
    } catch {
      toast.error(t("common.error"), { description: "সাময়িক সমস্যা হয়েছে। আবার চেষ্টা করুন।" });
    } finally {
      setLoadingReaction(null);
    }
  };

  const handleMiniSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingMini) return;
    setSubmittingMini(true);
    trackGrowthEvent("same_experience_submitted", { reportId, hasText: !!miniText });

    try {
      const res = await fetch(`/api/reports/${reportId}/same-experience`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reactionType: "same_as_reported",
          shortText: miniText.trim() || undefined,
          locationText: locationText.trim() || undefined,
          approxDate,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setCount((prev) => (data.totalCount ? Math.max(prev + 1, data.totalCount) : prev + 1));
        setHasConfirmed(true);
        try {
          localStorage.setItem(`jh_confirmed_${reportId}`, "1");
        } catch {}
        setShowModal(false);
        setMiniText("");
        setLocationText("");
        toast.success(t("reaction.recorded"), {
          description: "আপনার অভিজ্ঞতা বেনামে যুক্ত হয়েছে।",
        });
      }
    } catch {
      toast.error(t("common.error"));
    } finally {
      setSubmittingMini(false);
    }
  };

  return (
    <div className="mt-3 pt-3 border-t-2 border-[var(--border-strong)]/20">
      {/* Aggregate Count Banner */}
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-1.5 font-body-bn text-xs font-bold text-[var(--brand-primary)]">
          <Users className="h-3.5 w-3.5 text-[var(--brand-accent)]" />
          <span>
            {locale === "bn"
              ? `${toBnDigits(count)} জন বলেছেন তাদের সাথেও এমন হয়েছে`
              : `${count} people said this happened to them too`}
          </span>
        </div>

        {hasConfirmed && (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold font-body-bn text-[var(--state-success)] bg-[var(--state-success)]/10 px-2 py-0.5 rounded-full border border-[var(--state-success)]/30">
            <Check className="h-3 w-3" />
            যুক্ত হয়েছেন
          </span>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => handleQuickReaction("same_as_reported")}
          disabled={loadingReaction !== null}
          className={`brutal-btn flex-1 min-w-[130px] px-2.5 py-1.5 text-xs font-bold font-body-bn flex items-center justify-center gap-1 transition-all ${
            hasConfirmed
              ? "bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)]"
              : "bg-[var(--bg-surface)] text-[var(--fg-primary)] hover:bg-[var(--brand-accent)] hover:text-white"
          }`}
        >
          {loadingReaction === "same_as_reported" ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <>
              <UserCheck className="h-3.5 w-3.5" />
              <span>{t("reaction.same")}</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => handleQuickReaction("similar_experience")}
          disabled={loadingReaction !== null}
          className="brutal-btn px-2.5 py-1.5 text-xs font-bold font-body-bn bg-[var(--bg-muted-surface)] text-[var(--fg-primary)] hover:bg-[var(--bg-surface)] flex items-center gap-1"
          title="একই অভিজ্ঞতা"
        >
          {loadingReaction === "similar_experience" ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <>
              <ThumbsUp className="h-3.5 w-3.5" />
              <span>{t("reaction.similar")}</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="brutal-btn px-2.5 py-1.5 text-xs font-bold font-body-bn bg-[var(--bg-canvas)] text-[var(--fg-primary)] hover:bg-[var(--brand-primary)] hover:text-white flex items-center gap-1"
          title="বিস্তারিত অভিজ্ঞতা যোগ করুন"
        >
          <Plus className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">অভিজ্ঞতা যোগ করুন</span>
        </button>
      </div>

      {/* Mini Add Experience Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs animate-in fade-in">
          <div className="brutal-card bg-[var(--bg-surface)] text-[var(--fg-primary)] p-5 w-full max-w-md shadow-hard border-brutal relative">
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-3 right-3 p-1 text-[var(--fg-muted)] hover:text-[var(--fg-primary)] rounded"
              aria-label={t("common.close")}
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-2 mb-1">
              <span className="h-7 w-7 rounded-full bg-[var(--brand-accent)] text-white flex items-center justify-center text-xs shadow-hard-sm">
                <Sparkles className="h-4 w-4" />
              </span>
              <h3 className="font-display-bn text-lg font-bold text-[var(--fg-primary)]">
                {t("reaction.modal.title")}
              </h3>
            </div>
            <p className="font-body-bn text-xs text-[var(--fg-muted)] mb-4">
              {t("reaction.modal.subtitle")}
            </p>

            <form onSubmit={handleMiniSubmit} className="space-y-3 font-body-bn">
              <div>
                <label className="block text-xs font-bold mb-1">
                  {t("reaction.modal.whatHappened")}
                </label>
                <textarea
                  value={miniText}
                  onChange={(e) => setMiniText(e.target.value)}
                  placeholder="যেমনঃ আমার কাছ থেকেও অতিরিক্ত টাকা চাওয়া হয়েছিল..."
                  rows={3}
                  maxLength={300}
                  className="w-full p-2.5 text-xs bg-[var(--bg-canvas)] border-2 border-[var(--border-strong)] rounded focus:outline-none focus:ring-2 focus:ring-[var(--brand-accent)]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-bold mb-1">
                    {t("reaction.modal.whereHappened")}
                  </label>
                  <input
                    type="text"
                    value={locationText}
                    onChange={(e) => setLocationText(e.target.value)}
                    placeholder="যেমনঃ মিরপুর, ঢাকা"
                    maxLength={100}
                    className="w-full p-2 text-xs bg-[var(--bg-canvas)] border-2 border-[var(--border-strong)] rounded focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold mb-1">
                    {t("reaction.modal.whenHappened")}
                  </label>
                  <select
                    value={approxDate}
                    onChange={(e) => setApproxDate(e.target.value)}
                    className="w-full p-2 text-xs bg-[var(--bg-canvas)] border-2 border-[var(--border-strong)] rounded focus:outline-none"
                  >
                    <option value="today">{t("stepForm.date.today")}</option>
                    <option value="this_week">{t("stepForm.date.this_week")}</option>
                    <option value="this_month">{t("stepForm.date.this_month")}</option>
                    <option value="earlier">{t("stepForm.date.earlier")}</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t-2 border-[var(--border-strong)]/20">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-3 py-1.5 text-xs font-bold font-body-bn text-[var(--fg-muted)] hover:underline"
                >
                  {t("common.cancel")}
                </button>
                <button
                  type="submit"
                  disabled={submittingMini}
                  className="brutal-btn bg-[var(--brand-accent)] px-4 py-2 text-xs font-bold text-white flex items-center gap-1.5"
                >
                  {submittingMini ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Lock className="h-3.5 w-3.5" />}
                  <span>{t("reaction.modal.submit")}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
