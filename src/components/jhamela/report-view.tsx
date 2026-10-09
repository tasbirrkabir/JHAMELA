"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import { useLocale } from "@/components/locale-provider";
import { useApp } from "@/lib/app-store";
import { fetchBotToken } from "@/lib/pow-client";
import { trackGrowthEvent } from "@/lib/analytics";
import type { ProblemType, ApproxDate, IntermediaryStatus, ReportType, ExtortionCategory } from "@/lib/types";
import {
  ArrowLeft, ArrowRight, Check, Loader2, ShieldCheck, Activity, Share2, Copy, AlertTriangle,
  DollarSign, MessageSquare, AlertCircle, PlusCircle, CheckCircle2, Lock, Banknote, ShieldAlert,
  Paperclip, Upload, X, Shield, Info, HelpCircle
} from "lucide-react";
import { toast } from "sonner";

interface ServiceOption { id: string; slug: string; nameBn: string; nameEn: string; }

export function ReportView() {
  return (
    <React.Suspense fallback={<div className="p-8 text-center font-body-bn text-sm text-[var(--fg-muted)]">লোড হচ্ছে...</div>}>
      <ReportFormContent />
    </React.Suspense>
  );
}

function ReportFormContent() {
  const { t, locale } = useLocale();
  const { goHome, reportPrefillServiceSlug } = useApp();
  const searchParams = useSearchParams();

  // Top level mode: standard service report vs dedicated extortion report
  const initialType = (searchParams.get("type") === "extortion" ? "extortion" : "service") as ReportType;
  const [reportType, setReportType] = React.useState<ReportType>(initialType);

  const [step, setStep] = React.useState(1); // 1 to 5
  const [submitting, setSubmitting] = React.useState(false);
  const [success, setSuccess] = React.useState(false);
  const [copied, setCopied] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  // 5-Step Form State
  const [problemType, setProblemType] = React.useState<ProblemType>("money");
  const [extortionCategory, setExtortionCategory] = React.useState<ExtortionCategory>(
    (searchParams.get("extortionCategory") as ExtortionCategory) || "bribe_demand"
  );
  const [approxDate, setApproxDate] = React.useState<ApproxDate>("this_week");

  // Service selection
  const [services, setServices] = React.useState<ServiceOption[]>([]);
  const [serviceId, setServiceId] = React.useState<string | null>(null);
  const [serviceType, setServiceType] = React.useState<"canonical" | "other">("canonical");
  const [serviceText, setServiceText] = React.useState<string>("");

  // Location selection (Division -> District -> Upazila)
  const [divisions, setDivisions] = React.useState<any[]>([]);
  const [districts, setDistricts] = React.useState<any[]>([]);
  const [upazilas, setUpazilas] = React.useState<any[]>([]);
  const [divisionId, setDivisionId] = React.useState<string | null>(null);
  const [districtId, setDistrictId] = React.useState<string | null>(null);
  const [upazilaId, setUpazilaId] = React.useState<string | null>(null);
  const [locationType, setLocationType] = React.useState<"canonical" | "other">("canonical");
  const [locationText, setLocationText] = React.useState<string>("");

  // Details
  const [experienceText, setExperienceText] = React.useState<string>("");
  const [totalCost, setTotalCost] = React.useState<string>("");
  const [timeDays, setTimeDays] = React.useState<string>("");
  const [amountDemanded, setAmountDemanded] = React.useState<string>("");
  const [amountPaid, setAmountPaid] = React.useState<string>("");
  const [intermediary, setIntermediary] = React.useState<IntermediaryStatus>("no");
  const [hassle, setHassle] = React.useState<number>(4);
  const [honeypot, setHoneypot] = React.useState<string>("");

  // Telegram Media Vault Evidence Storage
  const [evidenceFileId, setEvidenceFileId] = React.useState<string | null>(null);
  const [evidenceFileName, setEvidenceFileName] = React.useState<string | null>(null);
  const [isUploadingEvidence, setIsUploadingEvidence] = React.useState<boolean>(false);
  const [evidenceUploadError, setEvidenceUploadError] = React.useState<string | null>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setEvidenceUploadError("ফাইলের আকার ৫ MB এর কম হতে হবে");
      return;
    }

    setIsUploadingEvidence(true);
    setEvidenceUploadError(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "আপলোড ব্যর্থ হয়েছে");
      }

      setEvidenceFileId(data.fileId);
      setEvidenceFileName(file.name);
    } catch (err: any) {
      setEvidenceUploadError(err.message || "ছবি আপলোড করতে সমস্যা হয়েছে");
    } finally {
      setIsUploadingEvidence(false);
    }
  };

  const removeEvidence = () => {
    setEvidenceFileId(null);
    setEvidenceFileName(null);
    setEvidenceUploadError(null);
  };

  // Track start of report funnel
  React.useEffect(() => {
    trackGrowthEvent("report_started", { reportType });
  }, [reportType]);

  // Read URL query params on initial mount (Feature 4 pre-filling)
  const serviceQueryParam = searchParams.get("service") || reportPrefillServiceSlug;
  const divisionQueryParam = searchParams.get("division");
  const districtQueryParam = searchParams.get("district");
  const upazilaQueryParam = searchParams.get("upazila");

  // Load services & divisions
  React.useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [catRes, divRes] = await Promise.all([
          fetch("/api/categories?withServices=true"),
          fetch("/api/locations/divisions"),
        ]);
        if (catRes.ok) {
          const data = await catRes.json();
          if (active && data.categories) {
            const all = (data.categories ?? []).flatMap((c: any) => c.services ?? []);
            setServices(all);
            if (serviceQueryParam) {
              const match = all.find((s: any) => s.slug === serviceQueryParam || s.id === serviceQueryParam);
              if (match) setServiceId(match.id);
            }
          }
        }
        if (divRes.ok) {
          const data = await divRes.json();
          if (active && data.divisions) {
            setDivisions(data.divisions);
            if (divisionQueryParam) {
              const matchDiv = data.divisions.find((d: any) => d.slug === divisionQueryParam || d.id === divisionQueryParam);
              if (matchDiv) setDivisionId(matchDiv.id);
            }
          }
        }
      } catch (err) {
        console.error("Failed to load taxonomy:", err);
      }
    })();
    return () => { active = false; };
  }, [serviceQueryParam, divisionQueryParam]);

  // Load districts when division selected
  React.useEffect(() => {
    if (!divisionId) {
      setDistricts([]);
      setDistrictId(null);
      setUpazilas([]);
      setUpazilaId(null);
      return;
    }
    fetch(`/api/locations/districts?divisionId=${divisionId}`)
      .then((res) => res.json())
      .then((d) => {
        const dists = d.districts || [];
        setDistricts(dists);
        if (districtQueryParam) {
          const matchDist = dists.find((dist: any) => dist.slug === districtQueryParam || dist.id === districtQueryParam);
          if (matchDist) setDistrictId(matchDist.id);
        }
      })
      .catch(() => {});
  }, [divisionId, districtQueryParam]);

  // Load upazilas when district selected
  React.useEffect(() => {
    if (!districtId) {
      setUpazilas([]);
      setUpazilaId(null);
      return;
    }
    fetch(`/api/locations/upazilas?districtId=${districtId}`)
      .then((res) => res.json())
      .then((d) => {
        const upas = d.upazilas || [];
        setUpazilas(upas);
        if (upazilaQueryParam) {
          const matchUpa = upas.find((u: any) => u.slug === upazilaQueryParam || u.id === upazilaQueryParam);
          if (matchUpa) setUpazilaId(matchUpa.id);
        }
      })
      .catch(() => {});
  }, [districtId, upazilaQueryParam]);

  const handleSelectProblemType = (type: ProblemType) => {
    setProblemType(type);
    trackGrowthEvent("category_selected", { problemType: type, reportType });
    setStep(2);
  };

  const handleSelectExtortionCategory = (cat: ExtortionCategory) => {
    setExtortionCategory(cat);
    trackGrowthEvent("extortion_category_selected", { category: cat });
    setStep(2);
  };

  const handleSubmit = async () => {
    if (submitting) return;
    setSubmitting(true);
    setErrorMsg(null);

    try {
      // 1. Solve Proof-of-Work
      const botToken = await fetchBotToken();

      // 2. Submit report payload
      const payload = {
        reportType,
        extortionCategory: reportType === "extortion" ? extortionCategory : undefined,
        serviceType: reportType === "service" ? serviceType : undefined,
        serviceId: reportType === "service" && serviceType === "canonical" ? serviceId : undefined,
        serviceText: reportType === "service" && serviceType === "other" ? serviceText : undefined,
        locationType,
        divisionId: locationType === "canonical" ? divisionId : undefined,
        districtId: locationType === "canonical" ? districtId : undefined,
        upazilaId: locationType === "canonical" ? upazilaId : undefined,
        locationText: locationType === "other" ? locationText : undefined,
        problemType,
        approxDate,
        totalCost: totalCost ? parseInt(totalCost, 10) : undefined,
        timeTakenDays: timeDays ? parseInt(timeDays, 10) : undefined,
        amountDemanded: amountDemanded ? parseInt(amountDemanded, 10) : undefined,
        amountPaid: amountPaid ? parseInt(amountPaid, 10) : undefined,
        visitCount: 2,
        intermediaryStatus: intermediary,
        hassleRating: hassle,
        experienceText: experienceText.trim() || undefined,
        evidenceObjectKey: evidenceFileId || undefined,
        evidenceAttached: !!evidenceFileId,
        botToken,
        honeypot,
        idempotencyKey: `jh_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
      };

      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (res.ok) {
        trackGrowthEvent("report_submitted", { reportType, problemType, hasText: !!experienceText });
        setSuccess(true);
      } else {
        setErrorMsg(json.error?.message || "রিপোর্ট জমা দিতে সমস্যা হয়েছে। আবার চেষ্টা করুন।");
      }
    } catch {
      setErrorMsg("সার্ভারে সংযোগ করা যায়নি। দয়া করে আবার চেষ্টা করুন।");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyShareLink = () => {
    trackGrowthEvent("share_clicked", { type: "report_success", format: "copy_link" });
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.origin);
      setCopied(true);
      toast.success("লিঙ্ক কপি করা হয়েছে!");
      setTimeout(() => setCopied(false), 2500);
    }
  };

  // SUCCESS SCREEN
  if (success) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12">
        <div className="brutal-card p-6 md:p-8 bg-[var(--bg-surface)] text-[var(--fg-primary)] border-brutal shadow-hard text-center space-y-5">
          <div className="inline-flex items-center justify-center h-14 w-14 rounded-full bg-[var(--state-success)] text-white mx-auto shadow-hard">
            <CheckCircle2 className="h-8 w-8" />
          </div>

          <h1 className="font-display-bn text-2xl md:text-3xl font-bold text-[var(--fg-primary)]">
            {t("stepForm.success.title")}
          </h1>

          <p className="font-body-bn text-sm sm:text-base text-[var(--fg-muted)] max-w-md mx-auto leading-relaxed">
            {reportType === "extortion"
              ? "আপনার জমা দেওয়া চাঁদাবাজি / জোরপূর্বক অর্থ আদায়ের তথ্যটি শতভাগ বেনামে মডারেশন কিউতে নেওয়া হয়েছে। সংবেদনশীল ও ব্যক্তিগত নাম স্বয়ংক্রিয়ভাবে ফিল্টার করে তথ্য যাচাই করা হবে।"
              : t("stepForm.success.anonymous")}
          </p>

          <div className="p-4 bg-[var(--bg-canvas)] border-2 border-[var(--border-strong)] rounded-lg text-xs font-body-bn text-[var(--brand-primary)] max-w-md mx-auto flex items-center justify-center gap-1.5">
            <Activity className="h-4 w-4 text-[var(--brand-accent)] shrink-0" />
            <span>{t("stepForm.success.clusterCheck")}</span>
          </div>

          {/* Social Sharing CTA */}
          <div className="pt-4 border-t-2 border-[var(--border-strong)]/20 space-y-3">
            <h3 className="font-display-bn text-base font-bold text-[var(--fg-primary)]">
              আপনার পরিচিতদেরও কি এমন অভিজ্ঞতা হয়েছে?
            </h3>

            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                onClick={() => {
                  trackGrowthEvent("share_clicked", { type: "report_success", format: "whatsapp" });
                  const text = encodeURIComponent(`সরকারি সেবা বা কোনো কাজের বাস্তব চিত্র ও অভিজ্ঞতা জেনে নিন JHAMELA-তে: ${window.location.origin}`);
                  window.open(`https://api.whatsapp.com/send?text=${text}`, "_blank");
                }}
                className="brutal-btn px-4 py-2 bg-[#25D366] text-white text-xs font-bold font-body-bn flex items-center gap-1.5"
              >
                <Share2 className="h-3.5 w-3.5" />
                <span>WhatsApp-এ শেয়ার</span>
              </button>

              <button
                onClick={handleCopyShareLink}
                className="brutal-btn px-4 py-2 bg-[var(--bg-muted-surface)] text-[var(--fg-primary)] text-xs font-bold font-body-bn flex items-center gap-1.5"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-[var(--state-success)]" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? "কপি হয়েছে" : "লিঙ্ক কপি করুন"}</span>
              </button>
            </div>
          </div>

          <div className="pt-2">
            <button
              onClick={goHome}
              className="brutal-btn bg-[var(--brand-primary)] px-6 py-2.5 text-xs font-bold font-body-bn text-white"
            >
              হোম পেজে ফিরে যান
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      {/* Top Report Type Mode Selector (Feature 2) */}
      <div className="mb-6 grid grid-cols-2 gap-2 border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] p-1 rounded-lg">
        <button
          type="button"
          onClick={() => { setReportType("service"); setStep(1); }}
          className={`py-2 px-3 text-xs font-bold font-body-bn rounded flex items-center justify-center gap-1.5 transition-all ${
            reportType === "service"
              ? "bg-[var(--brand-primary)] text-white shadow-hard-sm"
              : "text-[var(--fg-muted)] hover:text-[var(--fg-primary)]"
          }`}
        >
          <Shield className="h-3.5 w-3.5" />
          <span>নাগরিক সেবা রিপোর্ট</span>
        </button>

        <button
          type="button"
          onClick={() => { setReportType("extortion"); setStep(1); }}
          className={`py-2 px-3 text-xs font-bold font-body-bn rounded flex items-center justify-center gap-1.5 transition-all ${
            reportType === "extortion"
              ? "bg-[var(--state-danger)] text-white shadow-hard-sm"
              : "text-[var(--fg-muted)] hover:text-[var(--fg-primary)]"
          }`}
        >
          <AlertCircle className="h-3.5 w-3.5" />
          <span>চাঁদাবাজি / জোরপূর্বক অর্থ আদায়</span>
        </button>
      </div>

      {/* Progress Bar & Header */}
      <div className="mb-6 space-y-2">
        <div className="flex items-center justify-between text-xs font-bold font-body-bn text-[var(--fg-muted)]">
          <button
            onClick={() => (step > 1 ? setStep(step - 1) : goHome())}
            className="inline-flex items-center gap-1 hover:text-[var(--fg-primary)]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{step > 1 ? "পেছনে" : "হোম"}</span>
          </button>
          <span>ধাপ {step} / ৫</span>
        </div>

        {/* 5-step bar */}
        <div className="grid grid-cols-5 gap-1.5">
          {[1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className={`h-2 border border-[var(--border-strong)] rounded-full transition-all ${
                i <= step ? "bg-[var(--brand-accent)]" : "bg-[var(--bg-muted-surface)]"
              }`}
            />
          ))}
        </div>
      </div>

      {/* STEP 1: CATEGORY SELECTION */}
      {step === 1 && (
        <div className="brutal-card p-6 bg-[var(--bg-surface)] border-brutal shadow-hard space-y-6">
          <div>
            <h1 className="font-display-bn text-2xl sm:text-3xl font-bold text-[var(--fg-primary)]">
              {reportType === "extortion" ? "কী ধরনের চাঁদাবাজি বা জোরপূর্বক অর্থ দাবি?" : t("stepForm.step1.title")}
            </h1>
            <p className="font-body-bn text-sm text-[var(--fg-muted)] mt-1">
              {reportType === "extortion"
                ? "ঘটনার সঠিক ধরন নির্বাচন করুন। এটি ১০০% বেনামি থাকবে।"
                : t("stepForm.step1.subtitle")}
            </p>
          </div>

          {reportType === "service" ? (
            <div className="grid sm:grid-cols-2 gap-3.5">
              <button
                onClick={() => handleSelectProblemType("money")}
                className="brutal-card-sm p-4 text-left bg-[var(--bg-canvas)] hover:border-[var(--brand-accent)] hover:shadow-hard-accent transition-all group"
              >
                <div className="h-9 w-9 rounded-full bg-[var(--brand-accent)]/15 text-[var(--brand-accent)] flex items-center justify-center font-bold mb-2">
                  <DollarSign className="h-5 w-5" />
                </div>
                <h3 className="font-display-bn text-lg font-bold text-[var(--fg-primary)] group-hover:text-[var(--brand-accent)]">
                  {t("stepForm.type.money")}
                </h3>
                <p className="font-body-bn text-xs text-[var(--fg-muted)] mt-1">
                  {t("stepForm.type.moneyDesc")}
                </p>
              </button>

              <button
                onClick={() => handleSelectProblemType("harassment")}
                className="brutal-card-sm p-4 text-left bg-[var(--bg-canvas)] hover:border-[var(--brand-accent)] hover:shadow-hard-accent transition-all group"
              >
                <div className="h-9 w-9 rounded-full bg-[var(--brand-accent)]/15 text-[var(--brand-accent)] flex items-center justify-center font-bold mb-2">
                  <AlertCircle className="h-5 w-5" />
                </div>
                <h3 className="font-display-bn text-lg font-bold text-[var(--fg-primary)] group-hover:text-[var(--brand-accent)]">
                  {t("stepForm.type.harassment")}
                </h3>
                <p className="font-body-bn text-xs text-[var(--fg-muted)] mt-1">
                  {t("stepForm.type.harassmentDesc")}
                </p>
              </button>

              <button
                onClick={() => handleSelectProblemType("fraud")}
                className="brutal-card-sm p-4 text-left bg-[var(--bg-canvas)] hover:border-[var(--brand-accent)] hover:shadow-hard-accent transition-all group"
              >
                <div className="h-9 w-9 rounded-full bg-[var(--brand-accent)]/15 text-[var(--brand-accent)] flex items-center justify-center font-bold mb-2">
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <h3 className="font-display-bn text-lg font-bold text-[var(--fg-primary)] group-hover:text-[var(--brand-accent)]">
                  {t("stepForm.type.fraud")}
                </h3>
                <p className="font-body-bn text-xs text-[var(--fg-muted)] mt-1">
                  {t("stepForm.type.fraudDesc")}
                </p>
              </button>

              <button
                onClick={() => handleSelectProblemType("other")}
                className="brutal-card-sm p-4 text-left bg-[var(--bg-canvas)] hover:border-[var(--brand-accent)] hover:shadow-hard-accent transition-all group"
              >
                <div className="h-9 w-9 rounded-full bg-[var(--bg-muted-surface)] text-[var(--fg-primary)] flex items-center justify-center font-bold mb-2">
                  <PlusCircle className="h-5 w-5" />
                </div>
                <h3 className="font-display-bn text-lg font-bold text-[var(--fg-primary)] group-hover:text-[var(--brand-primary)]">
                  {t("stepForm.type.other")}
                </h3>
                <p className="font-body-bn text-xs text-[var(--fg-muted)] mt-1">
                  {t("stepForm.type.otherDesc")}
                </p>
              </button>
            </div>
          ) : (
            /* Extortion specific categories */
            <div className="grid sm:grid-cols-2 gap-3.5">
              {[
                { id: "bribe_demand", title: "ঘুষ / স্পিড মানি দাবি", desc: "কোনো কাজ করতে গিয়ে বাধ্যতামূলক অনানুষ্ঠানিক টাকা চাওয়া" },
                { id: "transport_extortion", title: "সড়ক ও পরিবহনে চাঁদাবাজি", desc: "বাস, ট্রাক, সিএনজি বা পণ্য পরিবহনে জোরপূর্বক চাঁদা আদায়" },
                { id: "tender_syndicate", title: "টেন্ডার ও কাজের পার্সেন্টেজ", desc: "সরকারি বা বেসরকারি ঠিকাদারি কাজে সিন্ডিকেট ও কমিশন দাবি" },
                { id: "political_coercion", title: "রাজনৈতিক / প্রভাবশালী মহলের চাঁদা", desc: "দলীয় বা স্থানীয় প্রভাবশালীদের নামে চাঁদা দাবি" },
                { id: "local_muscle_threat", title: "মাস্তানি / দখলদারিত্বের চাঁদা", desc: "ব্যবসা প্রতিষ্ঠান, দোকানপাট বা নির্মাণ কাজে মাস্তানি" },
                { id: "police_harassment", title: "আইনশৃঙ্খলা বাহিনীর নামে ভয়ভীতি", desc: "মামলা বা হয়রানির ভয় দেখিয়ে অনানুষ্ঠানিক অর্থ দাবি" },
                { id: "other", title: "অন্যান্য জোরপূর্বক অর্থ দাবি", desc: "অন্য কোনো জোরপূর্বক অর্থ আদায়ের ঘটনা" },
              ].map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => handleSelectExtortionCategory(cat.id as ExtortionCategory)}
                  className="brutal-card-sm p-4 text-left bg-[var(--bg-canvas)] hover:border-[var(--state-danger)] hover:shadow-hard transition-all group"
                >
                  <div className="h-8 w-8 rounded-full bg-[var(--state-danger)]/15 text-[var(--state-danger)] flex items-center justify-center font-bold mb-2">
                    <Banknote className="h-4 w-4" />
                  </div>
                  <h3 className="font-display-bn text-base font-bold text-[var(--fg-primary)] group-hover:text-[var(--state-danger)]">
                    {cat.title}
                  </h3>
                  <p className="font-body-bn text-xs text-[var(--fg-muted)] mt-1">
                    {cat.desc}
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* STEP 2: LOCATION & SERVICE */}
      {step === 2 && (
        <div className="brutal-card p-6 bg-[var(--bg-surface)] border-brutal shadow-hard space-y-5">
          <div>
            <h2 className="font-display-bn text-2xl font-bold text-[var(--fg-primary)]">
              {reportType === "extortion" ? "কোথায় ঘটনাটি ঘটেছে?" : t("stepForm.step2.title")}
            </h2>
            <p className="font-body-bn text-sm text-[var(--fg-muted)] mt-1">
              {reportType === "extortion"
                ? "বিভাগ ও জেলা নির্বাচন করুন। সুনির্দিষ্ট এলাকা উল্লেখ করতে পারেন।"
                : t("stepForm.step2.subtitle")}
            </p>
          </div>

          <div className="space-y-4 font-body-bn">
            {/* Service Search (Only for standard service report) */}
            {reportType === "service" && (
              <div>
                <label className="block text-xs font-bold mb-1">
                  সেবা বা প্রতিষ্ঠান <span className="text-[var(--brand-accent)]">*</span>
                </label>
                {serviceType === "canonical" ? (
                  <div className="space-y-1.5">
                    <select
                      value={serviceId || ""}
                      onChange={(e) => {
                        if (e.target.value === "other") {
                          setServiceType("other");
                          setServiceId(null);
                        } else {
                          setServiceId(e.target.value);
                        }
                      }}
                      className="w-full p-2.5 text-xs bg-[var(--bg-canvas)] border-2 border-[var(--border-strong)] rounded focus:outline-none"
                    >
                      <option value="">সেবা নির্বাচন করুন...</option>
                      {services.map((s) => (
                        <option key={s.id} value={s.id}>{s.nameBn}</option>
                      ))}
                      <option value="other">+ তালিকায় নেই (নিজে লিখুন)</option>
                    </select>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <input
                      type="text"
                      value={serviceText}
                      onChange={(e) => setServiceText(e.target.value)}
                      placeholder="সেবা বা প্রতিষ্ঠানের নাম লিখুন..."
                      className="w-full p-2.5 text-xs bg-[var(--bg-canvas)] border-2 border-[var(--border-strong)] rounded focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => { setServiceType("canonical"); setServiceText(""); }}
                      className="text-[11px] text-[var(--brand-primary)] underline font-semibold"
                    >
                      ← তালিকা থেকে নির্বাচন করুন
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Location Hierarchy */}
            <div>
              <label className="block text-xs font-bold mb-1">
                এলাকা / জেলা <span className="text-[var(--brand-accent)]">*</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <select
                  value={divisionId || ""}
                  onChange={(e) => setDivisionId(e.target.value || null)}
                  className="p-2 text-xs bg-[var(--bg-canvas)] border-2 border-[var(--border-strong)] rounded focus:outline-none"
                >
                  <option value="">বিভাগ নির্বাচন করুন...</option>
                  {divisions.map((d) => (
                    <option key={d.id} value={d.id}>{d.nameBn}</option>
                  ))}
                </select>

                <select
                  value={districtId || ""}
                  onChange={(e) => setDistrictId(e.target.value || null)}
                  disabled={!divisionId}
                  className="p-2 text-xs bg-[var(--bg-canvas)] border-2 border-[var(--border-strong)] rounded focus:outline-none disabled:opacity-50"
                >
                  <option value="">জেলা নির্বাচন করুন...</option>
                  {districts.map((d) => (
                    <option key={d.id} value={d.id}>{d.nameBn}</option>
                  ))}
                </select>
              </div>

              {upazilas.length > 0 && (
                <div className="mt-2">
                  <select
                    value={upazilaId || ""}
                    onChange={(e) => setUpazilaId(e.target.value || null)}
                    className="w-full p-2 text-xs bg-[var(--bg-canvas)] border-2 border-[var(--border-strong)] rounded focus:outline-none"
                  >
                    <option value="">উপজেলা / থানা (ঐচ্ছিক)...</option>
                    {upazilas.map((u) => (
                      <option key={u.id} value={u.id}>{u.nameBn}</option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-between pt-3 border-t-2 border-[var(--border-strong)]/20">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="brutal-btn px-4 py-2 text-xs font-bold font-body-bn bg-[var(--bg-canvas)]"
            >
              পেছনে
            </button>
            <button
              type="button"
              disabled={reportType === "service" ? (!serviceId && !serviceText) || (!districtId && !locationText) : !districtId}
              onClick={() => setStep(3)}
              className="brutal-btn px-5 py-2 text-xs font-bold font-body-bn bg-[var(--brand-accent)] text-white disabled:opacity-50"
            >
              পরবর্তী ধাপ →
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: NARRATIVE & FINANCIAL AMOUNTS */}
      {step === 3 && (
        <div className="brutal-card p-6 bg-[var(--bg-surface)] border-brutal shadow-hard space-y-5">
          <div>
            <h2 className="font-display-bn text-2xl font-bold text-[var(--fg-primary)]">
              {reportType === "extortion" ? "কীভাবে ঘটনাটি ঘটেছিল?" : t("stepForm.step3.title")}
            </h2>
            <p className="font-body-bn text-sm text-[var(--fg-muted)] mt-1">
              {reportType === "extortion"
                ? "কোনো ব্যক্তির ব্যক্তিগত নাম লিখবেন না। শুধুমাত্র ঘটনার প্রক্রিয়া ও দাবিকৃত অর্থের বিবরণ দিন।"
                : t("stepForm.step3.subtitle")}
            </p>
          </div>

          {/* Anonymity Alert */}
          <div className="p-3 bg-[var(--brand-primary)]/10 border-l-4 border-[var(--brand-primary)] text-xs font-body-bn space-y-1">
            <div className="flex items-center gap-1.5 font-bold text-[var(--brand-primary)]">
              <ShieldCheck className="h-4 w-4" />
              <span>১০০% সুরক্ষিত ও বেনামি</span>
            </div>
            <p className="text-[11px] text-[var(--fg-muted)]">
              ব্যক্তিগত নাম, মোবাইল নম্বর বা সুনির্দিষ্ট ব্যক্তিগত তথ্য লিখবেন না। নাম স্বয়ংক্রিয়ভাবে ফিল্টার করা হবে।
            </p>
          </div>

          <div className="space-y-4 font-body-bn">
            <div>
              <textarea
                value={experienceText}
                onChange={(e) => setExperienceText(e.target.value)}
                placeholder={
                  reportType === "extortion"
                    ? "ঘটনার বিবরণ লিখুন (যেমনঃ কোন এলাকায়, কী কারণে চাঁদা চাওয়া হয়েছিল, কী বলা হয়েছিল)..."
                    : t("stepForm.step3.placeholder")
                }
                rows={4}
                maxLength={1500}
                className="w-full p-3 text-xs bg-[var(--bg-canvas)] border-2 border-[var(--border-strong)] rounded focus:outline-none focus:ring-2 focus:ring-[var(--brand-accent)]"
              />
              <span className="text-[10px] text-[var(--fg-muted)] block text-right mt-1">
                {experienceText.length}/১৫০০ অক্ষর
              </span>
            </div>

            {/* Financial Details */}
            {reportType === "extortion" ? (
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block text-xs font-bold mb-1">দাবিকৃত চাঁদা / অর্থ (টাকা)</label>
                  <input
                    type="number"
                    value={amountDemanded}
                    onChange={(e) => setAmountDemanded(e.target.value)}
                    placeholder="যেমনঃ ৫০০০০"
                    className="w-full p-2 text-xs bg-[var(--bg-canvas)] border-2 border-[var(--border-strong)] rounded"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold mb-1">প্রদত্ত অর্থ (যদি দিয়ে থাকেন)</label>
                  <input
                    type="number"
                    value={amountPaid}
                    onChange={(e) => setAmountPaid(e.target.value)}
                    placeholder="যেমনঃ ২০০০০"
                    className="w-full p-2 text-xs bg-[var(--bg-canvas)] border-2 border-[var(--border-strong)] rounded"
                  />
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block text-xs font-bold mb-1">মোট খরচ (টাকা - ঐচ্ছিক)</label>
                  <input
                    type="number"
                    value={totalCost}
                    onChange={(e) => setTotalCost(e.target.value)}
                    placeholder="যেমনঃ ৪০০০"
                    className="w-full p-2 text-xs bg-[var(--bg-canvas)] border-2 border-[var(--border-strong)] rounded"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold mb-1">মোট সময় (দিন - ঐচ্ছিক)</label>
                  <input
                    type="number"
                    value={timeDays}
                    onChange={(e) => setTimeDays(e.target.value)}
                    placeholder="যেমনঃ ১৫"
                    className="w-full p-2 text-xs bg-[var(--bg-canvas)] border-2 border-[var(--border-strong)] rounded"
                  />
                </div>
              </div>
            )}

            {/* Evidence / Media Vault Upload */}
            <div className="pt-2 border-t border-[var(--border-strong)]/20">
              <label className="block text-xs font-bold mb-1 flex items-center justify-between">
                <span className="flex items-center gap-1">
                  <Paperclip className="h-3.5 w-3.5 text-[var(--brand-accent)]" />
                  <span>রসিদ / অডিও / ছবি / প্রমাণপত্র যুক্ত করুন (ঐচ্ছিক)</span>
                </span>
                <span className="text-[10px] font-normal text-[var(--fg-muted)]">সর্বোচ্চ ৫ MB</span>
              </label>

              {!evidenceFileId ? (
                <div>
                  <label className="brutal-card-sm p-3 bg-[var(--bg-canvas)] border-dashed border-2 border-[var(--border-strong)] hover:bg-[var(--bg-muted-surface)] cursor-pointer flex items-center justify-center gap-2 text-xs font-bold text-[var(--fg-primary)] transition-colors">
                    {isUploadingEvidence ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin text-[var(--brand-accent)]" />
                        <span>আপলোড হচ্ছে...</span>
                      </>
                    ) : (
                      <>
                        <Upload className="h-4 w-4 text-[var(--brand-accent)]" />
                        <span>ফাইল সিলেক্ট করুন (JPG, PNG, PDF, Audio)</span>
                      </>
                    )}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,application/pdf,audio/*"
                      onChange={handleFileUpload}
                      disabled={isUploadingEvidence}
                      className="hidden"
                    />
                  </label>
                  {evidenceUploadError && (
                    <p className="text-[11px] text-[var(--state-danger)] mt-1 font-bold">
                      {evidenceUploadError}
                    </p>
                  )}
                </div>
              ) : (
                <div className="flex items-center justify-between p-2.5 bg-[var(--state-success)]/10 border-2 border-[var(--state-success)] rounded text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <CheckCircle2 className="h-4 w-4 text-[var(--state-success)] shrink-0" />
                    <span className="font-bold truncate text-[var(--state-success)]">
                      {evidenceFileName || "প্রমাণপত্র সংযুক্ত হয়েছে"}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={removeEvidence}
                    className="p-1 hover:bg-[var(--state-success)]/20 rounded text-[var(--fg-muted)] hover:text-[var(--state-danger)] transition-colors shrink-0"
                    title="মুছে ফেলুন"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-between pt-3 border-t-2 border-[var(--border-strong)]/20">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="brutal-btn px-4 py-2 text-xs font-bold font-body-bn bg-[var(--bg-canvas)]"
            >
              পেছনে
            </button>
            <button
              type="button"
              onClick={() => setStep(4)}
              className="brutal-btn px-5 py-2 text-xs font-bold font-body-bn bg-[var(--brand-accent)] text-white"
            >
              পরবর্তী ধাপ →
            </button>
          </div>
        </div>
      )}

      {/* STEP 4: APPROX DATE */}
      {step === 4 && (
        <div className="brutal-card p-6 bg-[var(--bg-surface)] border-brutal shadow-hard space-y-5">
          <div>
            <h2 className="font-display-bn text-2xl font-bold text-[var(--fg-primary)]">
              {t("stepForm.step4.title")}
            </h2>
            <p className="font-body-bn text-sm text-[var(--fg-muted)] mt-1">
              {t("stepForm.step4.subtitle")}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 font-body-bn">
            {[
              { id: "today", label: t("stepForm.date.today"), desc: "আজকে ঘটেছে" },
              { id: "this_week", label: t("stepForm.date.this_week"), desc: "গত ৭ দিনের মধ্যে" },
              { id: "this_month", label: t("stepForm.date.this_month"), desc: "চলতি মাসে" },
              { id: "earlier", label: t("stepForm.date.earlier"), desc: "১ মাস বা তার আগে" },
            ].map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => setApproxDate(d.id as ApproxDate)}
                className={`p-3.5 text-left border-2 rounded-md transition-all ${
                  approxDate === d.id
                    ? "bg-[var(--brand-primary)] text-white border-[var(--border-strong)] shadow-hard-sm"
                    : "bg-[var(--bg-canvas)] text-[var(--fg-primary)] border-[var(--border-strong)]/30"
                }`}
              >
                <div className="text-sm font-bold">{d.label}</div>
                <div className={`text-[11px] mt-0.5 ${approxDate === d.id ? "text-white/80" : "text-[var(--fg-muted)]"}`}>
                  {d.desc}
                </div>
              </button>
            ))}
          </div>

          <div className="flex justify-between pt-3 border-t-2 border-[var(--border-strong)]/20">
            <button
              type="button"
              onClick={() => setStep(3)}
              className="brutal-btn px-4 py-2 text-xs font-bold font-body-bn bg-[var(--bg-canvas)]"
            >
              পেছনে
            </button>
            <button
              type="button"
              onClick={() => setStep(5)}
              className="brutal-btn px-5 py-2 text-xs font-bold font-body-bn bg-[var(--brand-accent)] text-white"
            >
              চূড়ান্ত ধাপ →
            </button>
          </div>
        </div>
      )}

      {/* STEP 5: REVIEW & ANONYMOUS SUBMIT */}
      {step === 5 && (
        <div className="brutal-card p-6 bg-[var(--bg-surface)] border-brutal shadow-hard space-y-5">
          <div>
            <h2 className="font-display-bn text-2xl font-bold text-[var(--fg-primary)]">
              চূড়ান্ত পর্যালোচনা ও জমা দিন
            </h2>
            <p className="font-body-bn text-xs text-[var(--fg-muted)] mt-1 flex items-center gap-1">
              <Lock className="h-3.5 w-3.5 text-[var(--state-success)]" />
              <span>আপনার কোনো ব্যক্তিগত তথ্য বা পরিচয় সংরক্ষণ করা হবে না।</span>
            </p>
          </div>

          {errorMsg && (
            <div className="p-3 bg-[var(--state-danger)]/15 border-2 border-[var(--state-danger)] rounded text-xs font-body-bn text-[var(--state-danger)]">
              {errorMsg}
            </div>
          )}

          {/* Review Summary */}
          <div className="p-4 bg-[var(--bg-canvas)] border-2 border-[var(--border-strong)] rounded-lg space-y-2 font-body-bn text-xs">
            <div className="flex justify-between">
              <span className="font-semibold text-[var(--fg-muted)]">রিপোর্টের ধরন:</span>
              <span className="font-bold text-[var(--brand-accent)]">
                {reportType === "extortion" ? "চাঁদাবাজি / জোরপূর্বক অর্থ আদায়" : "নাগরিক সেবা রিপোর্ট"}
              </span>
            </div>

            {reportType === "extortion" && amountDemanded && (
              <div className="flex justify-between">
                <span className="font-semibold text-[var(--fg-muted)]">দাবিকৃত অর্থ:</span>
                <span className="font-latin font-bold text-[var(--state-danger)]">৳{amountDemanded}</span>
              </div>
            )}

            {reportType === "service" && totalCost && (
              <div className="flex justify-between">
                <span className="font-semibold text-[var(--fg-muted)]">মোট খরচ:</span>
                <span className="font-latin font-bold">৳{totalCost}</span>
              </div>
            )}

            <div className="flex justify-between">
              <span className="font-semibold text-[var(--fg-muted)]">সময়কাল:</span>
              <span className="font-bold">
                {approxDate === "today" ? "আজ" : approxDate === "this_week" ? "এই সপ্তাহে" : approxDate === "this_month" ? "এই মাসে" : "আগে"}
              </span>
            </div>

            {experienceText && (
              <div className="pt-2 border-t border-[var(--border-strong)]/20">
                <span className="font-semibold text-[var(--fg-muted)] block mb-1">বিবরণ:</span>
                <p className="text-[11px] italic bg-[var(--bg-muted-surface)] p-2 rounded">
                  {experienceText}
                </p>
              </div>
            )}
          </div>

          <div className="flex justify-between pt-3 border-t-2 border-[var(--border-strong)]/20">
            <button
              type="button"
              onClick={() => setStep(4)}
              disabled={submitting}
              className="brutal-btn px-4 py-2 text-xs font-bold font-body-bn bg-[var(--bg-canvas)]"
            >
              পেছনে
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={submitting}
              className="brutal-btn px-6 py-2.5 text-sm font-bold font-body-bn bg-[var(--brand-accent)] text-white flex items-center gap-2 shadow-hard-sm"
            >
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
              <span>{t("stepForm.step5.submit")}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
