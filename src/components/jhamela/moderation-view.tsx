"use client";

// JHAMELA - Admin Panel (Moderation Dashboard)
// Internal-only. NOT surfaced in public navigation.
// Accessible programmatically via openAdmin() with env-based auth gate.
//
// Structure:
//   AdminShell (nav: Dashboard / Reports / Audit Log + Logout)
//   ├── Dashboard (real stats + recent queue)
//   ├── Reports (filterable queue with detail workspace)
//   └── Audit Log (chronological events)

import * as React from "react";
import { useLocale } from "@/components/locale-provider";
import { useApp } from "@/lib/app-store";
import { toBnDigits, relativeTime } from "@/components/jhamela/ui-primitives";
import {
  SkeletonTableRow, SkeletonText, SkeletonMetric,
} from "@/components/jhamela/skeletons";
import {
  Lock, Check, X, EyeOff, AlertTriangle, Loader2, RefreshCw,
  LayoutDashboard, FileText, History, LogOut, ArrowLeft, ExternalLink,
} from "lucide-react";
import { cn } from "@/lib/utils";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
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
  userLink: string | null;
  evidenceAttached: boolean;
  submittedAt: string;
  moderationStatus: string;
  moderatedAt: string | null;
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

interface AuditEvent {
  id: string;
  reportId: string;
  actorId: string;
  fromStatus: string;
  toStatus: string;
  reasonCode: string | null;
  note: string | null;
  createdAt: string;
}

type AdminTab = "dashboard" | "reports" | "audit";
const STATUS_FILTERS = ["pending", "needs_review", "approved", "rejected", "hidden", "all"] as const;

// ---------------------------------------------------------------------------
export function ModerationView() {
  const { t, locale } = useLocale();
  const { goHome } = useApp();
  const [authed, setAuthed] = React.useState(false);
  const [code, setCode] = React.useState("");
  const [error, setError] = React.useState("");
  const [tab, setTab] = React.useState<AdminTab>("dashboard");
  // Lifted to shell level - switching tabs always closes any open modal
  const [selectedReport, setSelectedReport] = React.useState<AdminReport | null>(null);

  React.useEffect(() => {
    const stored = typeof sessionStorage !== "undefined" ? sessionStorage.getItem("jh_admin") : null;
    const storedCode = typeof sessionStorage !== "undefined" ? sessionStorage.getItem("jh_admin_code") : null;
    if (stored === "1") {
      setAuthed(true);
      if (storedCode) setCode(storedCode);
    }
  }, []);

  // When authed, check if reportId is in URL and load it directly
  React.useEffect(() => {
    if (!authed || typeof window === "undefined") return;
    const targetId = new URLSearchParams(window.location.search).get("reportId");
    const activeCode = code || (typeof sessionStorage !== "undefined" ? sessionStorage.getItem("jh_admin_code") : null);
    if (!targetId || !activeCode) return;

    (async () => {
      try {
        const res = await fetch(`/api/admin/reports/${encodeURIComponent(targetId)}?code=${encodeURIComponent(activeCode)}`);
        if (res.ok) {
          const data = await res.json();
          if (data.report) {
            setTab("reports");
            setSelectedReport(data.report);
          }
        }
      } catch {
        // Silently continue to standard dashboard if report fails to load
      }
    })();
  }, [authed, code]);

  const tryLogin = async () => {
    try {
      const res = await fetch(`/api/admin/stats?code=${encodeURIComponent(code)}`);
      if (res.ok) {
        setAuthed(true);
        sessionStorage.setItem("jh_admin", "1");
        sessionStorage.setItem("jh_admin_code", code);
        setError("");
      } else {
        setError(t("mod.accessDenied"));
      }
    } catch {
      setError(t("mod.accessDenied"));
    }
  };

  const logout = () => {
    setAuthed(false);
    setCode("");
    sessionStorage.removeItem("jh_admin");
    sessionStorage.removeItem("jh_admin_code");
    goHome();
  };

  // ---- LOGIN ----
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
        </div>
      </div>
    );
  }

  // ---- AUTHED SHELL ----
  const switchTab = (newTab: AdminTab) => {
    setSelectedReport(null); // close any open modal before switching
    setTab(newTab);
  };

  return (
    <div className="mx-auto max-w-6xl flex-1 px-4 py-6">
      {/* Admin header */}
      <div className="mb-6 flex items-center justify-between gap-2 border-b-[3px] border-brutal pb-4">
        <div className="flex items-center gap-3">
          <img src="/brand/jhamela-mark.svg" alt="" className="h-8 w-8" aria-hidden="true" />
          <div>
            <h1 className="font-display-bn text-2xl font-bold">JHAMELA ADMIN</h1>
            <p className="font-body-bn text-xs text-[var(--fg-muted)]">{t("mod.subtitle")}</p>
          </div>
        </div>
        <button onClick={logout} className="brutal-btn flex items-center gap-1.5 bg-[var(--bg-surface)] px-3 py-2 font-body-bn text-sm">
          <LogOut className="h-4 w-4" />
          {locale === "bn" ? "প্রস্থান" : "Logout"}
        </button>
      </div>

      {/* Tab navigation */}
      <div className="mb-6 flex gap-2">
        <TabButton active={tab === "dashboard"} onClick={() => switchTab("dashboard")} icon={<LayoutDashboard className="h-4 w-4" />} label={t("mod.title")} />
        <TabButton active={tab === "reports"} onClick={() => switchTab("reports")} icon={<FileText className="h-4 w-4" />} label={t("mod.queue")} />
        <TabButton active={tab === "audit"} onClick={() => switchTab("audit")} icon={<History className="h-4 w-4" />} label={locale === "bn" ? "অডিট লগ" : "Audit Log"} />
      </div>

      {tab === "dashboard" && <AdminDashboard code={code} />}
      {tab === "reports" && (
        <AdminReports
          code={code}
          selectedReport={selectedReport}
          setSelectedReport={setSelectedReport}
        />
      )}
      {tab === "audit" && <AdminAudit code={code} />}
    </div>
  );
}

function TabButton({ active, onClick, icon, label }: { active: boolean; onClick: () => void; icon: React.ReactNode; label: string }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex items-center gap-1.5 border-2 px-4 py-2 font-body-bn text-sm font-bold transition-colors",
        active
          ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)]"
          : "border-[var(--border-strong)] bg-[var(--bg-surface)] hover:bg-[var(--bg-muted-surface)]"
      )}
    >
      {icon}
      {label}
    </button>
  );
}

// ---------------------------------------------------------------------------
// DASHBOARD
// ---------------------------------------------------------------------------
function AdminDashboard({ code }: { code: string }) {
  const { t, locale } = useLocale();
  const [stats, setStats] = React.useState<Stats | null>(null);
  const [reports, setReports] = React.useState<AdminReport[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(false);

  const load = React.useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const [statsRes, repRes] = await Promise.all([
        fetch(`/api/admin/stats?code=${encodeURIComponent(code)}`),
        fetch(`/api/admin/reports?status=pending&limit=5&code=${encodeURIComponent(code)}`),
      ]);
      if (!statsRes.ok || !repRes.ok) throw new Error();
      setStats(await statsRes.json());
      const repData = await repRes.json();
      setReports(repData.reports ?? []);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [code]);

  React.useEffect(() => { load(); }, [load]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
          {Array.from({ length: 7 }).map((_, i) => <SkeletonMetric key={i} />)}
        </div>
        <div className="space-y-2">
          {Array.from({ length: 4 }).map((_, i) => <SkeletonTableRow key={i} columns={6} />)}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="brutal-card-sm p-6 text-center">
        <p className="font-body-bn text-[var(--state-danger)]">{locale === "bn" ? "তথ্য লোড করা যায়নি।" : "Failed to load data."}</p>
        <button onClick={load} className="brutal-btn mt-3 bg-[var(--brand-primary)] px-4 py-2 font-body-bn text-sm text-[var(--brand-primary-foreground)]">
          <RefreshCw className="h-4 w-4" />
          {t("common.retry")}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
          <StatBox label={t("mod.stats.total")} value={stats.total} color="primary" />
          <StatBox label={t("mod.stats.pending")} value={stats.pending} color="warning" />
          <StatBox label={t("mod.needsReview")} value={stats.needsReview} color="danger" />
          <StatBox label={t("mod.stats.approved")} value={stats.approved} color="success" />
          <StatBox label={t("mod.rejected")} value={stats.rejected} color="danger" />
          <StatBox label={t("mod.hidden")} value={stats.hidden} color="muted" />
          <StatBox label={t("mod.stats.today")} value={stats.today} color="accent" />
        </div>
      )}

      {/* Recent queue */}
      <div>
        <h2 className="font-display-bn mb-3 text-lg font-bold">{t("mod.queue")}</h2>
        {reports.length === 0 ? (
          <div className="brutal-card-sm p-6 text-center">
            <p className="font-body-bn text-[var(--fg-muted)]">{locale === "bn" ? "এখন কোনো রিপোর্ট রিভিউয়ের অপেক্ষায় নেই।" : "No reports pending review."}</p>
          </div>
        ) : (
          <div className="space-y-2">
            {reports.map((r) => (
              <AdminReportRow key={r.id} report={r} locale={locale} t={t} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// REPORTS QUEUE + DETAIL
// ---------------------------------------------------------------------------
function AdminReports({
  code,
  selectedReport,
  setSelectedReport,
}: {
  code: string;
  selectedReport: AdminReport | null;
  setSelectedReport: React.Dispatch<React.SetStateAction<AdminReport | null>>;
}) {
  const { t, locale } = useLocale();
  const [filter, setFilter] = React.useState<typeof STATUS_FILTERS[number]>("pending");
  const [reports, setReports] = React.useState<AdminReport[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(false);
  const [acting, setActing] = React.useState(false);

  const load = React.useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const res = await fetch(`/api/admin/reports?status=${filter}&limit=50&code=${encodeURIComponent(code)}`);
      if (!res.ok) throw new Error();
      const data = await res.json();
      setReports(data.reports ?? []);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [filter, code]);

  React.useEffect(() => { load(); }, [load]);

  // Clear selected report when component unmounts (prevents stale modal on tab switch)
  React.useEffect(() => {
    return () => { setSelectedReport(null); };
  }, [setSelectedReport]);

  const act = async (id: string, action: "approve" | "reject" | "hide", reasonCode?: string) => {
    setActing(true);
    try {
      const params = new URLSearchParams({ action, code });
      if (reasonCode) params.set("reasonCode", reasonCode);
      await fetch(`/api/admin/reports/${id}?${params}`, { method: "POST" });
      await load();
      setSelectedReport(null);
    } finally {
      setActing(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-2">
        <div className="mb-4 flex flex-wrap gap-2">
          {STATUS_FILTERS.map((f) => <div key={f} className="h-8 w-20 animate-pulse bg-[var(--bg-muted-surface)] rounded" />)}
        </div>
        {Array.from({ length: 6 }).map((_, i) => <SkeletonTableRow key={i} columns={6} />)}
      </div>
    );
  }

  if (error) {
    return (
      <div className="brutal-card-sm p-6 text-center">
        <p className="font-body-bn text-[var(--state-danger)]">{locale === "bn" ? "তথ্য লোড করা যায়নি।" : "Failed to load."}</p>
        <button onClick={load} className="brutal-btn mt-3 bg-[var(--brand-primary)] px-4 py-2 font-body-bn text-sm text-[var(--brand-primary-foreground)]">
          <RefreshCw className="h-4 w-4" />
          {t("common.retry")}
        </button>
      </div>
    );
  }

  return (
    <div>
      {/* Filters */}
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {STATUS_FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={cn(
              "brutal-pill border-2 font-body-bn text-xs",
              filter === f
                ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)]"
                : "border-[var(--border-strong)] bg-[var(--bg-surface)]"
            )}
          >
            {f === "all" ? t("mod.all") : t(`mod.${f === "needs_review" ? "needsReview" : f === "pending" ? "queue" : f}`)}
          </button>
        ))}
        <button onClick={load} className="brutal-pill border-2 border-[var(--border-strong)] bg-[var(--bg-surface)]">
          <RefreshCw className="h-3 w-3" />
        </button>
      </div>

      {/* Report detail modal */}
      {selectedReport && (
        <ReportDetail
          report={selectedReport}
          onClose={() => setSelectedReport(null)}
          onAct={act}
          acting={acting}
          locale={locale}
          t={t}
        />
      )}

      {/* Queue */}
      {reports.length === 0 ? (
        <div className="brutal-card-sm p-6 text-center">
          <p className="font-body-bn text-[var(--fg-muted)]">{locale === "bn" ? "এই ফিল্টারে কোনো রিপোর্ট পাওয়া যায়নি।" : "No reports match this filter."}</p>
        </div>
      ) : (
        <div className="space-y-2">
          {reports.map((r) => (
            <AdminReportRow key={r.id} report={r} locale={locale} t={t} onView={() => setSelectedReport(r)} />
          ))}
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// REPORT ROW (compact, scannable)
// ---------------------------------------------------------------------------
function AdminReportRow({
  report, locale, t, onView,
}: {
  report: AdminReport;
  locale: "bn" | "en";
  t: (key: string, params?: Record<string, string | number>) => string;
  onView?: () => void;
}) {
  const name = report.serviceType === "other"
    ? `${t("report.other")}: ${report.serviceText ?? ""}`
    : (locale === "bn" ? report.serviceNameBn : report.serviceNameEn);
  const loc = report.locationType === "other"
    ? `${t("report.other")}: ${report.locationText ?? ""}`
    : (locale === "bn" ? report.locationLabelBn : report.locationLabelEn);
  const riskLevel = report.riskScore >= 40 ? "high" : report.riskScore >= 20 ? "review" : "low";
  const riskColor = riskLevel === "high" ? "text-[var(--state-danger)]" : riskLevel === "review" ? "text-[var(--state-warning)]" : "text-[var(--state-success)]";

  const statusColors: Record<string, string> = {
    pending: "border-[var(--state-warning)] bg-[var(--state-warning)]/10 text-[var(--state-warning)]",
    needs_review: "border-[var(--state-danger)] bg-[var(--state-danger)]/10 text-[var(--state-danger)]",
    approved: "border-[var(--state-success)] bg-[var(--state-success)]/10 text-[var(--state-success)]",
    rejected: "border-[var(--fg-muted)] bg-[var(--bg-muted-surface)] text-[var(--fg-muted)]",
    hidden: "border-[var(--fg-muted)] bg-[var(--bg-muted-surface)] text-[var(--fg-muted)]",
  };

  return (
    <div className="brutal-card-sm p-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="font-body-bn truncate text-sm font-bold">{name}</span>
            <span className={cn("brutal-pill border-2 text-[10px]", statusColors[report.moderationStatus] ?? "")}>
              {report.moderationStatus}
            </span>
            {report.riskScore >= 20 && (
              <span className={cn("brutal-pill border-2 text-[10px]", riskColor)}>
                <AlertTriangle className="h-2.5 w-2.5" />
                risk: {toBnDigits(report.riskScore)}
              </span>
            )}
          </div>
          <div className="font-body-bn mt-0.5 text-xs text-[var(--fg-muted)]">
            {loc} · {relativeTime(report.submittedAt, locale, t)}
          </div>
        </div>
        {onView && (
          <button
            onClick={onView}
            className="brutal-pill border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] font-body-bn text-xs hover:bg-[var(--bg-muted-surface)]"
          >
            {t("mod.viewReport")}
          </button>
        )}
      </div>
      {/* Quick actions */}
      {onView && (
        <div className="mt-2 flex gap-2">
          <ActionBtn onClick={() => {}} disabled icon={<Check className="h-3 w-3" />} label={t("mod.approve")} variant="success" />
          <ActionBtn onClick={() => {}} disabled icon={<X className="h-3 w-3" />} label={t("mod.reject")} variant="danger" />
          <ActionBtn onClick={() => {}} disabled icon={<EyeOff className="h-3 w-3" />} label={t("mod.hide")} variant="muted" />
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// REPORT DETAIL (moderation workspace)
// ---------------------------------------------------------------------------
function ReportDetail({
  report, onClose, onAct, acting, locale, t,
}: {
  report: AdminReport;
  onClose: () => void;
  onAct: (id: string, action: "approve" | "reject" | "hide", reasonCode?: string) => void;
  acting: boolean;
  locale: "bn" | "en";
  t: (key: string, params?: Record<string, string | number>) => string;
}) {
  const [rejectReason, setRejectReason] = React.useState<string>("");
  const [showReject, setShowReject] = React.useState(false);

  const name = report.serviceType === "other"
    ? `${t("report.other")}: ${report.serviceText ?? ""}`
    : (locale === "bn" ? report.serviceNameBn : report.serviceNameEn);
  const loc = report.locationType === "other"
    ? `${t("report.other")}: ${report.locationText ?? ""}`
    : (locale === "bn" ? report.locationLabelBn : report.locationLabelEn);

  const rejectReasons = ["spam", "duplicate", "irrelevant", "privacy_violation", "abusive", "fabricated", "other"];

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 p-4 pt-8 overflow-y-auto"
      onClick={onClose}
      onKeyDown={(e) => { if (e.key === "Escape") { e.preventDefault(); onClose(); } }}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-4xl brutal-card bg-[var(--bg-surface)] p-0" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between border-b-[3px] border-brutal p-4">
          <h2 className="font-display-bn text-lg font-bold">{t("mod.viewReport")}</h2>
          <button onClick={onClose} className="brutal-btn bg-[var(--bg-muted-surface)] p-2">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid gap-4 p-4 md:grid-cols-[1fr_280px]">
          {/* MAIN: report data */}
          <div className="space-y-3">
            <DetailRow label={locale === "bn" ? "সেবা" : "Service"} value={name} />
            <DetailRow label={locale === "bn" ? "এলাকা" : "Location"} value={loc} />
            <div className="grid grid-cols-2 gap-2">
              <DetailRow label={t("card.cost")} value={report.totalCost != null ? `৳${toBnDigits(report.totalCost)}` : "-"} />
              <DetailRow label={t("card.time")} value={report.timeTakenDays != null ? `${toBnDigits(report.timeTakenDays)} ${locale === "bn" ? "দিন" : "d"}` : "-"} />
              <DetailRow label={t("card.visits")} value={report.visitCount != null ? toBnDigits(report.visitCount) : "-"} />
              <DetailRow label={t("card.dalal")} value={report.intermediaryStatus} />
              <DetailRow label={t("service.hassleLevel")} value={`${toBnDigits(report.hassleRating)}/৫`} />
              {report.userLink && (
                <DetailRow label={locale === "bn" ? "লিংক" : "Link"} value={
                  <a href={report.userLink} target="_blank" rel="noopener noreferrer nofollow" className="text-[var(--brand-accent)] underline">
                    {locale === "bn" ? "লিংক খুলুন" : "Open link"} <ExternalLink className="inline h-3 w-3" />
                  </a>
                } />
              )}
            </div>
            {report.experienceText && (
              <div>
                <div className="font-body-bn mb-1 text-xs font-semibold uppercase text-[var(--fg-muted)]">{locale === "bn" ? "অভিজ্ঞতা" : "Experience"}</div>
                <p className="font-body-bn border-l-2 border-[var(--brand-accent)] bg-[var(--bg-muted-surface)]/50 p-2 text-sm">{report.experienceText}</p>
              </div>
            )}
            {report.riskFlags.length > 0 && (
              <div>
                <div className="font-body-bn mb-1 text-xs font-semibold uppercase text-[var(--fg-muted)]">{t("mod.riskFlags")}</div>
                <div className="flex flex-wrap gap-1">
                  {report.riskFlags.map((f) => (
                    <span key={f} className="brutal-pill border border-[var(--state-danger)] bg-[var(--state-danger)]/5 text-[10px] text-[var(--state-danger)]">{f}</span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* SIDEBAR: trust/risk */}
          <div className="space-y-3">
            <div className="brutal-card-sm p-3 space-y-2 bg-[var(--bg-muted-surface)]">
              <h3 className="font-body-bn text-sm font-bold">{locale === "bn" ? "ট্রাস্ট / ঝুঁকি" : "Trust / Risk"}</h3>
              <RiskRow label={locale === "bn" ? "ঝুঁকি স্কোর" : "Risk score"} value={`${toBnDigits(report.riskScore)}/100`} color={report.riskScore >= 40 ? "danger" : report.riskScore >= 20 ? "warning" : "success"} />
              <RiskRow label={locale === "bn" ? "PII শনাক্ত" : "PII detected"} value={report.riskFlags.some(f => f.includes("phone") || f.includes("email") || f.includes("address")) ? locale === "bn" ? "হ্যাঁ" : "Yes" : locale === "bn" ? "না" : "No"} color={report.riskFlags.some(f => f.includes("phone") || f.includes("email") || f.includes("address")) ? "danger" : "success"} />
              <RiskRow label={locale === "bn" ? "ডুপ্লিকেট সংকেত" : "Duplicate signal"} value={report.riskFlags.includes("duplicate_text") ? locale === "bn" ? "সন্দেহজনক" : "Suspected" : locale === "bn" ? "না" : "No"} color={report.riskFlags.includes("duplicate_text") ? "warning" : "success"} />
            </div>

            {/* Actions */}
            <div className="space-y-2">
              <button
                onClick={() => onAct(report.id, "approve")}
                disabled={acting}
                className="brutal-btn flex w-full items-center justify-center gap-1.5 bg-[var(--state-success)] py-3 font-body-bn text-sm font-bold text-white disabled:opacity-50"
              >
                {acting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                {t("mod.approve")}
              </button>

              {!showReject ? (
                <button
                  onClick={() => setShowReject(true)}
                  disabled={acting}
                  className="brutal-btn flex w-full items-center justify-center gap-1.5 bg-[var(--state-danger)] py-3 font-body-bn text-sm font-bold text-white disabled:opacity-50"
                >
                  <X className="h-4 w-4" />
                  {t("mod.reject")}
                </button>
              ) : (
                <div className="space-y-2">
                  <select
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                    className="font-body-bn w-full border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] p-2 text-sm"
                  >
                    <option value="">{locale === "bn" ? "কারণ নির্বাচন করুন" : "Select reason"}</option>
                    {rejectReasons.map((r) => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                  <button
                    onClick={() => onAct(report.id, "reject", rejectReason || undefined)}
                    disabled={acting || !rejectReason}
                    className="brutal-btn flex w-full items-center justify-center gap-1.5 bg-[var(--state-danger)] py-2 font-body-bn text-sm font-bold text-white disabled:opacity-50"
                  >
                    {t("mod.reject")}
                  </button>
                </div>
              )}

              <button
                onClick={() => onAct(report.id, "hide")}
                disabled={acting}
                className="brutal-btn flex w-full items-center justify-center gap-1.5 bg-[var(--bg-muted-surface)] py-3 font-body-bn text-sm font-bold disabled:opacity-50"
              >
                <EyeOff className="h-4 w-4" />
                {t("mod.hide")}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="border-b border-[var(--border-strong)]/15 pb-2">
      <div className="font-body-bn text-[10px] font-semibold uppercase text-[var(--fg-muted)]">{label}</div>
      <div className="font-body-bn text-sm font-semibold">{value}</div>
    </div>
  );
}

function RiskRow({ label, value, color }: { label: string; value: string; color: string }) {
  const colors: Record<string, string> = {
    danger: "text-[var(--state-danger)]",
    warning: "text-[var(--state-warning)]",
    success: "text-[var(--state-success)]",
  };
  return (
    <div className="flex items-center justify-between">
      <span className="font-body-bn text-xs text-[var(--fg-muted)]">{label}</span>
      <span className={cn("font-latin text-xs font-bold", colors[color])}>{value}</span>
    </div>
  );
}

function ActionBtn({ onClick, disabled, icon, label, variant }: { onClick: () => void; disabled: boolean; icon: React.ReactNode; label: string; variant: string }) {
  const variants: Record<string, string> = {
    success: "bg-[var(--state-success)]/10 border-[var(--state-success)] text-[var(--state-success)]",
    danger: "bg-[var(--state-danger)]/10 border-[var(--state-danger)] text-[var(--state-danger)]",
    muted: "bg-[var(--bg-muted-surface)] border-[var(--border-strong)] text-[var(--fg-muted)]",
  };
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={cn("flex items-center gap-1 border-2 px-2.5 py-1 font-body-bn text-xs font-bold disabled:opacity-40", variants[variant])}
    >
      {icon}
      {label}
    </button>
  );
}

// ---------------------------------------------------------------------------
// AUDIT LOG
// ---------------------------------------------------------------------------
function AdminAudit({ code }: { code: string }) {
  const { t, locale } = useLocale();
  const [events, setEvents] = React.useState<AuditEvent[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(false);

  React.useEffect(() => {
    (async () => {
      try {
        // Reuse the admin reports API to get all reports, then fetch their events
        // For simplicity, we fetch all reports and their moderation events
        const res = await fetch(`/api/admin/reports?status=all&limit=50&code=${encodeURIComponent(code)}`);
        if (!res.ok) throw new Error();
        // We don't have a dedicated audit endpoint, so we show the moderation status timeline
        // from the reports themselves
        const data = await res.json();
        // Transform reports into a chronological "latest action" view
        const auditEvents: AuditEvent[] = (data.reports ?? [])
          .filter((r: AdminReport) => r.moderatedAt)
          .map((r: AdminReport) => ({
            id: r.id,
            reportId: r.id,
            actorId: "admin",
            fromStatus: "pending",
            toStatus: r.moderationStatus,
            reasonCode: null,
            note: null,
            createdAt: r.submittedAt,
          }))
          .sort((a: AuditEvent, b: AuditEvent) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setEvents(auditEvents);
      } catch {
        setError(true);
      } finally {
        setLoading(false);
      }
    })();
  }, [code]);

  if (loading) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 6 }).map((_, i) => <SkeletonTableRow key={i} columns={4} />)}
      </div>
    );
  }

  if (error) {
    return (
      <div className="brutal-card-sm p-6 text-center">
        <p className="font-body-bn text-[var(--state-danger)]">{locale === "bn" ? "তথ্য লোড করা যায়নি।" : "Failed to load."}</p>
      </div>
    );
  }

  if (events.length === 0) {
    return (
      <div className="brutal-card-sm p-6 text-center">
        <p className="font-body-bn text-[var(--fg-muted)]">{locale === "bn" ? "কোনো অডিট ইভেন্ট নেই।" : "No audit events."}</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {events.map((e) => (
        <div key={e.id} className="brutal-card-sm flex items-center gap-3 p-3 text-sm">
          <div className="font-latin text-xs text-[var(--fg-muted)]">{relativeTime(e.createdAt, locale, t)}</div>
          <div className="font-body-bn flex-1">
            <span className="font-bold">{e.reportId.slice(-8)}</span>
            <span className="ml-2 text-[var(--fg-muted)]">{e.fromStatus} → {e.toStatus}</span>
          </div>
          <div className="font-body-bn text-xs text-[var(--fg-muted)]">{e.actorId}</div>
        </div>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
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
    <div className={cn("brutal-card-sm border-2 p-2", colors[color])}>
      <div className="font-body-bn text-[10px] font-semibold uppercase tracking-wide opacity-80">{label}</div>
      <div className="font-latin text-xl font-extrabold">{toBnDigits(value)}</div>
    </div>
  );
}
