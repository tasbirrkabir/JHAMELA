"use client";

import * as React from "react";
import { ThumbsUp, ThumbsDown, Check } from "lucide-react";
import { toast } from "sonner";

interface HelpfulVoteProps {
  targetType: "report" | "guide";
  targetId: string;
  className?: string;
}

export function HelpfulVote({ targetType, targetId, className = "" }: HelpfulVoteProps) {
  const [stats, setStats] = React.useState<{
    helpfulCount: number;
    notHelpfulCount: number;
    totalVotes: number;
    userVoted: "helpful" | "not_helpful" | null;
  } | null>(null);

  const [loading, setLoading] = React.useState(false);
  const [justVoted, setJustVoted] = React.useState(false);

  React.useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch(`/api/helpful?targetType=${targetType}&targetId=${targetId}`);
        if (res.ok && active) {
          const data = await res.json();
          setStats(data);
        }
      } catch {}
    })();
    return () => { active = false; };
  }, [targetType, targetId]);

  const handleVote = async (isHelpful: boolean) => {
    if (loading) return;
    setLoading(true);

    try {
      const res = await fetch("/api/helpful", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetType, targetId, isHelpful }),
      });

      if (res.ok) {
        const data = await res.json();
        setStats(data);
        setJustVoted(true);
        toast.success("মতামতের জন্য ধন্যবাদ!");
      }
    } catch {
      toast.error("ভোট গ্রহণ করা সম্ভব হয়নি");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`brutal-card-sm p-3 bg-[var(--bg-canvas)] border border-[var(--border-strong)] flex flex-wrap items-center justify-between gap-3 text-xs font-body-bn ${className}`}>
      <div className="flex items-center gap-2">
        <span className="font-bold text-[var(--fg-primary)]">
          এই তথ্যটি কি সাহায্য করেছে?
        </span>
        {justVoted && (
          <span className="text-[11px] text-[var(--state-success)] font-semibold flex items-center gap-1">
            <Check className="h-3 w-3" />
            <span>ধন্যবাদ!</span>
          </span>
        )}
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => handleVote(true)}
          disabled={loading}
          className={`px-2.5 py-1 rounded border transition-colors flex items-center gap-1.5 font-bold ${
            stats?.userVoted === "helpful"
              ? "bg-[var(--state-success)] text-white border-[var(--state-success)] shadow-hard-sm"
              : "bg-[var(--bg-surface)] text-[var(--fg-primary)] border-[var(--border-strong)] hover:bg-[var(--bg-muted-surface)]"
          }`}
        >
          <ThumbsUp className="h-3 w-3" />
          <span>হ্যাঁ</span>
          {stats && stats.helpfulCount > 0 && (
            <span className="font-latin text-[10px] opacity-80">({stats.helpfulCount})</span>
          )}
        </button>

        <button
          type="button"
          onClick={() => handleVote(false)}
          disabled={loading}
          className={`px-2.5 py-1 rounded border transition-colors flex items-center gap-1.5 font-bold ${
            stats?.userVoted === "not_helpful"
              ? "bg-[var(--state-danger)] text-white border-[var(--state-danger)] shadow-hard-sm"
              : "bg-[var(--bg-surface)] text-[var(--fg-primary)] border-[var(--border-strong)] hover:bg-[var(--bg-muted-surface)]"
          }`}
        >
          <ThumbsDown className="h-3 w-3" />
          <span>না</span>
          {stats && stats.notHelpfulCount > 0 && (
            <span className="font-latin text-[10px] opacity-80">({stats.notHelpfulCount})</span>
          )}
        </button>
      </div>
    </div>
  );
}
