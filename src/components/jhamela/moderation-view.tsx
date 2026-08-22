"use client";

import * as React from "react";
import { useLocale } from "@/components/locale-provider";
import { useApp } from "@/lib/app-store";
import { toBnDigits, relativeTime } from "@/components/jhamela/ui-primitives";
import { Lock, Check, X, EyeOff, AlertTriangle, Loader2, RefreshCw } from "lucide-react";

interface AdminReport {
  id: string;
  serviceId: string | null;
  serviceSlug: string;
  serviceNameBn: string;
  serviceNameEn: string;
  serviceType: string;
  serviceText: string | null;
  locationId: string | null;
  locationLabelBn: string;
  locationLabelEn: string;
  locationType: string;
  locationText: string | null;
  totalCost: number | null;
  extraCost: number | null;
  timeTakenDays: number | null;
  visitCount: number | null;
  intermediaryStatus: string;
  intermediaryFee: number | null;
  hassleRating: number;
  experienceText: string | null;
  evidenceAttached: boolean;
  submittedAt: string;
  moderationStatus: string;
  riskScore: number;
  riskFlags: string[];
}

interface Stats {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
  hidden: number;
  needsReview: number;
  today: number;
}

const STATUS_FILTERS = ["pending", "needs_review", "approved", "rejected", "hidden", "all"] as const;

export function ModerationView() {
  const { t, locale } = useLocale();
  const { goHome } = useApp();
  const [authed, setAuthed] = React.useState(false);
  const [code, setCode] = React.useState("");
  const [error, setError] = React.useState("");

  // Persist auth in sessionStorage
  React.useEffect(() => {
    const stored = typeof sessionStorage !== "undefined" ? sessionStorage.getItem("jh_admin") : null;
    if (stored === "1") setAuthed(true);
  }, []);

  const tryLogin = () => {
    // Verify against the server by calling stats endpoint
    (async () => {
      try {
        const res = await fetch(`/api/admin/stats?code=${encodeURIComponent(code)}`);
        if (res.ok) {
          setAuthed(true);
          sessionStorage.setItem("jh_admin", "1");
          setError("");
        } else {
          setError(t("mod.accessDenied"));
        }
      } catch {
        setError(t("mod.accessDenied"));
      }
    })();
  };

  if (!authed) {
    return (
      <div className="mx-auto max-w-md flex-1 px-4 py-12">
        <div className="brutal-card-sm p-6">
          <div className="font-display-bn mb-3 flex items-center gap-2 text-2xl font-bold">
            <Lock className="h-6 w-6" />
            {t("mod.login")}
          </div>
          <p className="font-body-bn mb-4 text-sm text-[var(--fg-muted)]">{t("mod.subtitle")}</p>
          <input
            type="password"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && tryLogin()}
            placeholder={t("mod.password")}
            className="font-latin mb-3 w-full border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] p-3 outline-none focus:border-[var(--brand-accent)]"
            autoFocus
          />
          {error && <p className="font-body-bn mb-3 text-sm text-[var(--state-danger)]">{error}</p>}
          <button onClick={tryLogin} className="brutal-btn w-full bg-[var(--brand-primary)] py-3 font-body-bn font-bold text-[var(--brand-primary-foreground)]">
            {t("mod.enter")}
          </button>
          <button onClick={goHome} className="font-body-bn mt-3 w-full text-center text-sm text-[var(--fg-muted)] hover:underline">
            ← {t("service.back")}
          </button>
          <p className="font-body-bn mt-4 border-t-2 border-[var(--border-strong)]/20 pt-3 text-xs text-[var(--fg-muted)]">
            {locale === "bn" ? "ডেভ অ্যাক্সেস কোড:" : "Dev access code:"}{" "}
            <code className="font-latin bg-[var(--bg-muted-surface)] px-1">jhamela-dev-admin</code>
          </p>
        </div>
      </div>
    );
  }

  return <ModerationDashboard code={code} />;
}

function ModerationDashboard({ code }: { code: string }) {
  const { t, locale } = useLocale();
  const { goHome } = useApp();
  const [filter, setFilter] = React.useState<typeof STATUS_FILTERS[number]>("pending");
  const [reports, setReports] = React.useState<AdminReport[]>([]);
  const [stats, setStats] = React.useState<Stats | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [acting, setActing] = React.useState<string | null>(null);

  const load = React.useCallback(async () => {
    setLoading(true);
    try {
      const [repRes, statsRes] = await Promise.all([
        fetch(`/api/admin/reports?status=${filter}&code=${encodeURIComponent(code || "jhamela-dev-admin")}`),
        fetch(`/api/admin/stats?code=${encodeURIComponent(code || "jhamela-dev-admin")}`),
      ]);
      if (repRes.ok) {
        const data = await repRes.json();
        setReports(data.reports ?? []);
      }
      if (statsRes.ok) setStats(await statsRes.json());
    } catch {
      /* ignore */
    } finally {
      setLoading(false);
    }
  }, [filter, code]);

  React.useEffect(() => {
    load();
  }, [load]);

  const act = async (id: string, action: "approve" | "reject" | "hide" | "needs_review") => {
    setActing(id);
    try {
      await fetch(`/api/admin/reports/${id}?action=${action}&code=${encodeURIComponent(code || "jhamela-dev-admin")}`, {
        method: "POST",
      });
      await load();
    } finally {
      setActing(null);
    }
  };

  return (
    <div className="mx-auto max-w-5xl flex-1 px-4 py-6">
      <div className="mb-4 flex items-center justify-between gap-2">
        <h1 className="font-display-bn text-2xl font-bold sm:text-3xl">{t("mod.title")}</h1>
        <button onClick={goHome} className="brutal-btn bg-[var(--bg-surface)] px-3 py-2 font-body-bn text-sm">
          ← {t("service.back")}
        </button>
      </div>

      {/* Stats */}
      {stats && (
        <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
          <StatBox label={t("mod.stats.total")} value={stats.total} color="primary" />
          <StatBox label={t("mod.stats.pending")} value={stats.pending} color="warning" />
          <StatBox label={t("mod.needsReview")} value={stats.needsReview} color="danger" />
          <StatBox label={t("mod.stats.approved")} value={stats.approved} color="success" />
          <StatBox label={t("mod.rejected")} value={stats.rejected} color="danger" />
          <StatBox label={t("mod.hidden")} value={stats.hidden} color="muted" />
          <StatBox label={t("mod.stats.today")} value={stats.today} color="accent" />
        </div>
      )}

      {/* Filters */}
      <div className="mb-4 flex flex-wrap gap-2">
        {STATUS_FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`brutal-pill border-2 font-body-bn text-xs ${
              filter === f
                ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)]"
                : "border-[var(--border-strong)] bg-[var(--bg-surface)]"
            }`}
          >
            {f === "all" ? t("mod.all") : t(`mod.${f === "needs_review" ? "needsReview" : f === "pending" ? "queue" : f}`)}
          </button>
        ))}
        <button onClick={load} className="brutal-pill border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] font-body-bn text-xs">
          <RefreshCw className="h-3 w-3" />
        </button>
      </div>

      {/* Queue */}
      {loading ? (
        <div className="brutal-card-sm p-6 text-center">
          <Loader2 className="mx-auto h-6 w-6 animate-spin text-[var(--fg-muted)]" />
        </div>
      ) : reports.length === 0 ? (
        <div className="brutal-card-sm p-6 text-center">
          <p className="font-body-bn text-[var(--fg-muted)]">{t("mod.noReports")}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {reports.map((r) => (
            <AdminReportRow key={r.id} report={r} acting={acting === r.id} onAct={act} />
          ))}
        </div>
      )}
    </div>
  );
}

function StatBox({ label, value, color }: { label: string; value: number; color: string }) {
  const colors: Record<string, string> = {
    primary: "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)]",
    warning: "border-[var(--state-warning)] bg-[var(--state-warning)]/10 text-[var(--state-warning)]",
    danger: "border-[var(--state-danger)] bg-[var(--state-danger)]/10 text-[var(--state-danger)]",
    success: "border-[var(--state-success)] bg-[var(--state-success)]/10 text-[var(--state-success)]",
    muted: "border-[var(--fg-muted)] bg-[var(--bg-muted-surface)] text-[var(--fg-muted)]",
    accent: "border-[var(--brand-accent)] bg-[var(--brand-accent)]/10 text-[var(--brand-accent)]",
  };
  return (
    <div className={`brutal-card-sm border-2 p-2 ${colors[color]}`}>
      <div className="font-body-bn text-[10px] font-semibold uppercase tracking-wide opacity-80">{label}</div>
      <div className="font-latin text-xl font-extrabold">{toBnDigits(value)}</div>
    </div>
  );
}

function AdminReportRow({
  report, acting, onAct,
}: {
  report: AdminReport;
  acting: boolean;
  onAct: (id: string, action: "approve" | "reject" | "hide" | "needs_review") => void;
}) {
  const { t, locale } = useLocale();
  // Manual / "Other" entry: show the raw text + an "Other" badge for the moderator
  const isOtherService = report.serviceType === "other";
  const isOtherLocation = report.locationType === "other";
  const name = isOtherService
    ? `${t("report.other")}: ${report.serviceText ?? ""}`
    : (locale === "bn" ? report.serviceNameBn : report.serviceNameEn);
  const loc = isOtherLocation
    ? `${t("report.other")}: ${report.locationText ?? ""}`
    : (locale === "bn" ? report.locationLabelBn : report.locationLabelEn);

  const statusColor: Record<string, string> = {
    pending: "border-[var(--state-warning)] bg-[var(--state-warning)]/10 text-[var(--state-warning)]",
    needs_review: "border-[var(--state-danger)] bg-[var(--state-danger)]/10 text-[var(--state-danger)]",
    approved: "border-[var(--state-success)] bg-[var(--state-success)]/10 text-[var(--state-success)]",
    rejected: "border-[var(--fg-muted)] bg-[var(--bg-muted-surface)] text-[var(--fg-muted)]",
    hidden: "border-[var(--fg-muted)] bg-[var(--bg-muted-surface)] text-[var(--fg-muted)]",
  };

  return (
    <div className="brutal-card-sm p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="font-body-bn flex items-center gap-2 font-bold">
            {name}
            {isOtherService && (
              <span className="brutal-pill border-2 border-[var(--brand-accent)] bg-[var(--brand-accent)]/10 text-[10px] text-[var(--brand-accent)]">
                {t("report.other")}
              </span>
            )}
            <span className={`brutal-pill border-2 text-[10px] ${statusColor[report.moderationStatus] ?? ""}`}>
              {report.moderationStatus}
            </span>
            {report.riskScore >= 30 && (
              <span className="brutal-pill border-2 border-[var(--state-danger)] bg-[var(--state-danger)]/10 text-[10px] text-[var(--state-danger)]">
                <AlertTriangle className="h-2.5 w-2.5" />
                risk: {toBnDigits(report.riskScore)}
              </span>
            )}
          </div>
          <div className="font-body-bn text-xs text-[var(--fg-muted)]">
            {loc}
            {isOtherLocation && (
              <span className="brutal-pill ml-1 inline-flex border-2 border-[var(--brand-accent)] bg-[var(--brand-accent)]/10 text-[9px] text-[var(--brand-accent)]">
                {t("report.other")}
              </span>
            )}
            {" · "}{relativeTime(report.submittedAt, locale, t)}
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="mt-2 grid grid-cols-2 gap-1 text-xs sm:grid-cols-4">
        <span className="font-body-bn">৳ {report.totalCost ?? "—"}</span>
        <span className="font-body-bn">{toBnDigits(report.timeTakenDays ?? "—")} {locale === "bn" ? "দিন" : "d"}</span>
        <span className="font-body-bn">{toBnDigits(report.visitCount ?? "—")} {locale === "bn" ? "বার" : "visits"}</span>
        <span className="font-body-bn">{report.intermediaryStatus} {report.intermediaryFee ? `৳${toBnDigits(report.intermediaryFee)}` : ""}</span>
      </div>

      {/* Experience */}
      {report.experienceText && (
        <p className="font-body-bn mt-2 border-l-2 border-[var(--brand-accent)] bg-[var(--bg-muted-surface)]/50 p-2 text-xs">
          {report.experienceText}
        </p>
      )}

      {/* Risk flags */}
      {report.riskFlags.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1">
          <span className="font-body-bn text-[10px] font-semibold uppercase text-[var(--fg-muted)]">
            {t("mod.riskFlags")}:
          </span>
          {report.riskFlags.map((f) => (
            <span key={f} className="brutal-pill border border-[var(--state-danger)] bg-[var(--state-danger)]/5 text-[10px] text-[var(--state-danger)]">
              {f}
            </span>
          ))}
        </div>
      )}

      {/* Actions */}
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          onClick={() => onAct(report.id, "approve")}
          disabled={acting}
          className="brutal-btn flex items-center gap-1 bg-[var(--state-success)] px-3 py-1.5 font-body-bn text-xs font-bold text-white disabled:opacity-50"
        >
          {acting ? <Loader2 className="h-3 w-3 animate-spin" /> : <Check className="h-3 w-3" />}
          {t("mod.approve")}
        </button>
        <button
          onClick={() => onAct(report.id, "reject")}
          disabled={acting}
          className="brutal-btn flex items-center gap-1 bg-[var(--state-danger)] px-3 py-1.5 font-body-bn text-xs font-bold text-white disabled:opacity-50"
        >
          <X className="h-3 w-3" />
          {t("mod.reject")}
        </button>
        <button
          onClick={() => onAct(report.id, "hide")}
          disabled={acting}
          className="brutal-btn flex items-center gap-1 bg-[var(--bg-muted-surface)] px-3 py-1.5 font-body-bn text-xs font-bold disabled:opacity-50"
        >
          <EyeOff className="h-3 w-3" />
          {t("mod.hide")}
        </button>
      </div>
    </div>
  );
}
