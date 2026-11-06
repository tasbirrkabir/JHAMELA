"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Building2,
  Briefcase,
  AlertTriangle,
  Clock,
  ShieldCheck,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  Info,
  HelpCircle,
} from "lucide-react";
import {
  WORKPLACE_DEPARTMENTS,
  WORKPLACE_TENURES,
  WORKPLACE_REASONS,
  detectPII,
} from "@/lib/workplace-validation";
import {
  formatDepartmentBn,
  formatReasonBn,
  formatTenureBn,
} from "@/lib/telegram-workplace";

interface CompanyOption {
  id: string;
  slug: string;
  nameBn: string;
  nameEn: string;
}

export default function WorkplaceSubmitPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successId, setSuccessId] = useState<string | null>(null);

  // Companies dropdown
  const [companies, setCompanies] = useState<CompanyOption[]>([]);
  const [companySearch, setCompanySearch] = useState("");
  const [showCompanyList, setShowCompanyList] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    companyId: "",
    companyName: "",
    employmentStatus: "former" as "former" | "current",
    department: "engineering",
    tenureRange: "6_to_12m",
    primaryReason: "salary_delay",
    salaryDelayed: true,
    salaryDelayDays: 30,
    forcedUnpaidOvertime: false,
    bondOrCheckRequired: false,
    releaseLetterDisputed: false,
    verbalAbuseOrHarassment: false,
    whatHappened: "",
    wishIKnew: "",
  });

  // Fetch initial companies
  useEffect(() => {
    fetch("/api/workplace/companies")
      .then((res) => res.json())
      .then((data) => {
        if (data?.ok && Array.isArray(data.companies)) {
          setCompanies(data.companies);
        }
      })
      .catch(() => {});
  }, []);

  // Filter companies by search
  const filteredCompanies = companies.filter(
    (c) =>
      c.nameBn.toLowerCase().includes(companySearch.toLowerCase()) ||
      c.nameEn.toLowerCase().includes(companySearch.toLowerCase())
  );

  // Live PII Check
  const piiCheck = detectPII(formData.whatHappened + " " + formData.wishIKnew);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const targetCompanyName = formData.companyName.trim() || companySearch.trim();
    if (!targetCompanyName) {
      setError("প্রতিষ্ঠানের নাম লিখুন");
      setStep(1);
      return;
    }

    if (piiCheck.hasPII) {
      setError(
        "আপনার বর্ণনায় কারো ব্যক্তিগত নাম বা ফোন নম্বর রয়েছে। অনুগ্রহ করে কারো নাম উল্লেখ না করে বিবরণটি সংশোধন করুন।"
      );
      setStep(4);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/workplace/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          companyId: formData.companyId || null,
          companyName: targetCompanyName,
          employmentStatus: formData.employmentStatus,
          department: formData.department,
          tenureRange: formData.tenureRange,
          primaryReason: formData.primaryReason,
          salaryDelayed: formData.salaryDelayed,
          salaryDelayDays: formData.salaryDelayed ? Number(formData.salaryDelayDays) : null,
          forcedUnpaidOvertime: formData.forcedUnpaidOvertime,
          bondOrCheckRequired: formData.bondOrCheckRequired,
          releaseLetterDisputed: formData.releaseLetterDisputed,
          verbalAbuseOrHarassment: formData.verbalAbuseOrHarassment,
          whatHappened: formData.whatHappened,
          wishIKnew: formData.wishIKnew || null,
        }),
      });

      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok) {
        setError(data?.error || "রিপোর্ট জমা দেওয়া সম্ভব হয়নি");
        return;
      }

      setSuccessId(data.reportId);
    } catch {
      setError("নেটওয়ার্ক সমস্যার কারণে সাবমিট হয়নি। আবার চেষ্টা করুন।");
    } finally {
      setLoading(false);
    }
  };

  // Success Confirmation Screen
  if (successId) {
    return (
      <div className="min-h-screen bg-[var(--bg-canvas)] py-12 px-4">
        <div className="max-w-xl mx-auto bg-[var(--bg-surface)] border-[3px] border-black p-8 rounded-lg shadow-[6px_6px_0px_#000] text-center space-y-6">
          <div className="w-16 h-16 bg-emerald-100 border-2 border-emerald-600 rounded-full flex items-center justify-center mx-auto text-emerald-700">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl sm:text-3xl font-black font-display-bn text-[var(--fg-primary)]">
              অভিজ্ঞতা সফলভাবে গৃহীত হয়েছে!
            </h1>
            <p className="text-sm font-semibold text-[var(--fg-muted)] font-body-bn">
              আপনার সৎ অভিজ্ঞতা অন্য একজন চাকরিপ্রার্থীকে সঠিক সিদ্ধান্ত নিতে সাহায্য করবে।
            </p>
          </div>

          <div className="bg-[var(--bg-canvas)] border-2 border-black p-4 rounded text-left space-y-1.5 font-mono text-xs">
            <div>
              <span className="text-[var(--fg-muted)]">রিপোর্ট আইডি:</span> <b>{successId}</b>
            </div>
            <div>
              <span className="text-[var(--fg-muted)]">কোম্পানি:</span> <b>{formData.companyName}</b>
            </div>
            <div>
              <span className="text-[var(--fg-muted)]">মডারেশন স্ট্যাটাস:</span>{" "}
              <span className="bg-amber-100 text-amber-900 px-2 py-0.5 rounded font-bold">
                পর্যালোচনাধীন (Pending Review)
              </span>
            </div>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href="/workplace"
              className="px-5 py-2.5 bg-[var(--brand-primary)] text-white font-bold font-body-bn text-sm border-2 border-black rounded shadow-[2px_2px_0px_#000]"
            >
              কর্মক্ষেত্র ডিরেক্টরিতে ফিরুন
            </Link>
            <button
              onClick={() => {
                setSuccessId(null);
                setStep(1);
                setFormData({
                  ...formData,
                  whatHappened: "",
                  wishIKnew: "",
                });
              }}
              className="px-5 py-2.5 bg-white hover:bg-zinc-100 text-black font-bold font-body-bn text-sm border-2 border-black rounded shadow-[2px_2px_0px_#000]"
            >
              অন্য অভিজ্ঞতা যুক্ত করুন
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] py-8 px-4 sm:px-6">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Header Title */}
        <div className="space-y-2 text-center sm:text-left">
          <Link
            href="/workplace"
            className="text-xs font-bold text-[var(--fg-muted)] hover:text-black flex items-center gap-1 font-body-bn inline-block mb-1"
          >
            ← কর্মক্ষেত্র ইনটেলিজেন্সে ফিরুন
          </Link>
          <h1 className="text-2xl sm:text-3xl font-black font-display-bn text-[var(--fg-primary)]">
            কেন চাকরি ছেড়েছেন? (Why I Quit)
          </h1>
          <p className="text-xs sm:text-sm font-semibold text-[var(--fg-muted)] font-body-bn">
            ১০০% বেনামী। কোনো অ্যাকাউন্ট বা ইমেইল লাগবে না। কারো ব্যক্তিগত নাম উল্লেখ না করে শুধুমাত্র সত্য কাজের অভিজ্ঞতা শেয়ার করুন।
          </p>
        </div>

        {/* Stepper Progress Indicator */}
        <div className="flex items-center justify-between border-2 border-black p-2 rounded bg-[var(--bg-surface)] shadow-[3px_3px_0px_#000]">
          {[1, 2, 3, 4, 5].map((s) => (
            <div key={s} className="flex items-center gap-1">
              <span
                className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold font-mono border ${
                  step === s
                    ? "bg-black text-white border-black"
                    : step > s
                    ? "bg-emerald-600 text-white border-emerald-600"
                    : "bg-zinc-100 text-zinc-500 border-zinc-300"
                }`}
              >
                {step > s ? "✓" : s}
              </span>
              <span className="hidden sm:inline text-[11px] font-bold font-body-bn">
                {s === 1
                  ? "কোম্পানি"
                  : s === 2
                  ? "পদ ও সময়"
                  : s === 3
                  ? "রেড-ফ্ল্যাগ"
                  : s === 4
                  ? "বিবরণ"
                  : "যাচাই"}
              </span>
            </div>
          ))}
        </div>

        {error && (
          <div className="bg-red-50 border-2 border-red-600 p-3.5 rounded text-red-950 text-xs sm:text-sm font-bold font-body-bn flex items-start gap-2 shadow-[2px_2px_0px_#000]">
            <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Wizard Card */}
        <div className="bg-[var(--bg-surface)] border-[3px] border-black p-6 rounded-lg shadow-[6px_6px_0px_#000] space-y-6">
          {/* STEP 1: Company & Department */}
          {step === 1 && (
            <div className="space-y-5">
              <h2 className="text-lg font-black font-display-bn flex items-center gap-2 border-b border-black/10 pb-2">
                <Building2 className="w-5 h-5 text-[var(--brand-primary)]" />
                <span>ধাপ ১: প্রতিষ্ঠান ও কাজের বিভাগ নির্বাচন করুন</span>
              </h2>

              {/* Company Input */}
              <div className="space-y-1.5 relative">
                <label className="text-xs font-bold font-body-bn">
                  প্রতিষ্ঠানের নাম <span className="text-red-600">*</span>
                </label>
                <input
                  type="text"
                  value={companySearch}
                  onFocus={() => setShowCompanyList(true)}
                  onChange={(e) => {
                    setCompanySearch(e.target.value);
                    setFormData((prev) => ({
                      ...prev,
                      companyName: e.target.value,
                      companyId: "",
                    }));
                    setShowCompanyList(true);
                  }}
                  placeholder="যেকোনো প্রতিষ্ঠানের নাম লিখুন (যেমন: পাঠাও, রবি, ব্রেন স্টেশন ২৩, ইত্যাদি)..."
                  className="w-full bg-[var(--bg-canvas)] border-2 border-black p-3 rounded font-bold font-body-bn text-sm focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]"
                />

                {showCompanyList && filteredCompanies.length > 0 && (
                  <div className="absolute left-0 right-0 top-full mt-1 bg-white border-2 border-black rounded shadow-[4px_4px_0px_#000] max-h-56 overflow-y-auto z-20 divide-y divide-black/10">
                    {filteredCompanies.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => {
                          setFormData({ ...formData, companyId: c.id, companyName: c.nameBn });
                          setCompanySearch(c.nameBn);
                          setShowCompanyList(false);
                        }}
                        className="w-full text-left p-2.5 hover:bg-zinc-100 flex items-center justify-between text-xs font-bold font-body-bn"
                      >
                        <span>{c.nameBn}</span>
                        <span className="text-[var(--fg-muted)] font-mono">{c.nameEn}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Department Broad Selection */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold font-body-bn">
                  কাজের বিভাগ (Department) <span className="text-red-600">*</span>
                </label>
                <p className="text-[11px] text-[var(--fg-muted)] font-body-bn">
                  গোপনীয়তা রক্ষার জন্য নির্দিষ্ট পদের নাম বাদ দিয়ে শুধু সাধারণ ক্যাটাগরি রাখা হয়েছে।
                </p>
                <div className="grid grid-cols-2 gap-2 pt-1">
                  {WORKPLACE_DEPARTMENTS.map((dept) => (
                    <button
                      key={dept}
                      type="button"
                      onClick={() => setFormData({ ...formData, department: dept })}
                      className={`p-2.5 border-2 border-black rounded text-xs font-bold font-body-bn text-left transition-all ${
                        formData.department === dept
                          ? "bg-black text-white shadow-[2px_2px_0px_#000]"
                          : "bg-white hover:bg-zinc-50 text-black"
                      }`}
                    >
                      {formatDepartmentBn(dept)}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Status & Tenure */}
          {step === 2 && (
            <div className="space-y-5">
              <h2 className="text-lg font-black font-display-bn flex items-center gap-2 border-b border-black/10 pb-2">
                <Briefcase className="w-5 h-5 text-[var(--brand-primary)]" />
                <span>ধাপ ২: চাকরির বর্তমান অবস্থা ও সময়কাল</span>
              </h2>

              <div className="space-y-2">
                <label className="text-xs font-bold font-body-bn">আপনার বর্তমান অবস্থা:</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, employmentStatus: "former" })}
                    className={`p-3 border-2 border-black rounded text-xs font-bold font-body-bn text-center ${
                      formData.employmentStatus === "former"
                        ? "bg-[var(--brand-primary)] text-white shadow-[2px_2px_0px_#000]"
                        : "bg-white text-black"
                    }`}
                  >
                    প্রাক্তন কর্মী (চাকরি ছেড়েছি)
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, employmentStatus: "current" })}
                    className={`p-3 border-2 border-black rounded text-xs font-bold font-body-bn text-center ${
                      formData.employmentStatus === "current"
                        ? "bg-[var(--brand-primary)] text-white shadow-[2px_2px_0px_#000]"
                        : "bg-white text-black"
                    }`}
                  >
                    বর্তমান কর্মী (চাকরি ছাড়ার কথা ভাবছি)
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold font-body-bn">কাজের আনুমানিক সময়কাল (Tenure):</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {WORKPLACE_TENURES.map((tenure) => (
                    <button
                      key={tenure}
                      type="button"
                      onClick={() => setFormData({ ...formData, tenureRange: tenure })}
                      className={`p-2.5 border-2 border-black rounded text-xs font-bold font-body-bn text-center ${
                        formData.tenureRange === tenure
                          ? "bg-black text-white shadow-[2px_2px_0px_#000]"
                          : "bg-white text-black"
                      }`}
                    >
                      {formatTenureBn(tenure)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold font-body-bn">চাকরি ছাড়ার মূল কারণ (Primary Reason):</label>
                <select
                  value={formData.primaryReason}
                  onChange={(e) => setFormData({ ...formData, primaryReason: e.target.value })}
                  className="w-full bg-[var(--bg-canvas)] border-2 border-black p-3 rounded font-bold font-body-bn text-sm"
                >
                  {WORKPLACE_REASONS.map((r) => (
                    <option key={r} value={r}>
                      {formatReasonBn(r)}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {/* STEP 3: Red-Flag Checklist */}
          {step === 3 && (
            <div className="space-y-5">
              <h2 className="text-lg font-black font-display-bn flex items-center gap-2 border-b border-black/10 pb-2">
                <AlertTriangle className="w-5 h-5 text-red-600" />
                <span>ধাপ ৩: রেড-ফ্ল্যাগ যাচাই চেকলিস্ট</span>
              </h2>

              <p className="text-xs text-[var(--fg-muted)] font-body-bn">
                এই তথ্যগুলো থেকে কোম্পানির ওভারঅল রেড-ফ্ল্যাগ স্কোরকার্ড তৈরি হবে। সত্য তথ্য নির্বাচন করুন।
              </p>

              <div className="space-y-3">
                {/* Salary Delay Toggle */}
                <div className="border-2 border-black p-3 rounded bg-[var(--bg-canvas)] space-y-2">
                  <label className="flex items-center justify-between cursor-pointer">
                    <span className="text-xs font-bold font-body-bn">
                      ১. প্রতি মাসে কি বেতন ১৫ দিনের বেশি বিলম্ব হতো?
                    </span>
                    <input
                      type="checkbox"
                      checked={formData.salaryDelayed}
                      onChange={(e) =>
                        setFormData({ ...formData, salaryDelayed: e.target.checked })
                      }
                      className="w-5 h-5 accent-red-600 rounded"
                    />
                  </label>
                  {formData.salaryDelayed && (
                    <div className="pl-1 pt-1 flex items-center gap-2">
                      <span className="text-xs font-body-bn">গড়ে কত দিন বিলম্ব হতো?</span>
                      <input
                        type="number"
                        min="5"
                        max="180"
                        value={formData.salaryDelayDays}
                        onChange={(e) =>
                          setFormData({ ...formData, salaryDelayDays: Number(e.target.value) })
                        }
                        className="w-20 bg-white border border-black p-1 text-center font-mono font-bold text-xs rounded"
                      />
                      <span className="text-xs font-body-bn font-semibold">দিন</span>
                    </div>
                  )}
                </div>

                {/* Bond / Check Trap */}
                <div className="border-2 border-black p-3 rounded bg-[var(--bg-canvas)]">
                  <label className="flex items-center justify-between cursor-pointer">
                    <span className="text-xs font-bold font-body-bn">
                      ২. চাকরির শুরুতে কি বন্ড, ব্ল্যাংক চেক বা মূল সার্টিফিকেট জমা নেওয়া হয়েছিল?
                    </span>
                    <input
                      type="checkbox"
                      checked={formData.bondOrCheckRequired}
                      onChange={(e) =>
                        setFormData({ ...formData, bondOrCheckRequired: e.target.checked })
                      }
                      className="w-5 h-5 accent-red-600 rounded"
                    />
                  </label>
                </div>

                {/* Overtime */}
                <div className="border-2 border-black p-3 rounded bg-[var(--bg-canvas)]">
                  <label className="flex items-center justify-between cursor-pointer">
                    <span className="text-xs font-bold font-body-bn">
                      ৩. রাত বা ছুটির দিনে অতিরিক্ত কাজের জন্য কি জোর করা হতো (বিনা পারিশ্রমিকে)?
                    </span>
                    <input
                      type="checkbox"
                      checked={formData.forcedUnpaidOvertime}
                      onChange={(e) =>
                        setFormData({ ...formData, forcedUnpaidOvertime: e.target.checked })
                      }
                      className="w-5 h-5 accent-red-600 rounded"
                    />
                  </label>
                </div>

                {/* Release Letter Dispute */}
                <div className="border-2 border-black p-3 rounded bg-[var(--bg-canvas)]">
                  <label className="flex items-center justify-between cursor-pointer">
                    <span className="text-xs font-bold font-body-bn">
                      ৪. চাকরি ছাড়ার পর সেকশন ৩১ রিলিজ/এক্সপেরিয়েন্স লেটার দিতে কি আপত্তি করেছিল?
                    </span>
                    <input
                      type="checkbox"
                      checked={formData.releaseLetterDisputed}
                      onChange={(e) =>
                        setFormData({ ...formData, releaseLetterDisputed: e.target.checked })
                      }
                      className="w-5 h-5 accent-red-600 rounded"
                    />
                  </label>
                </div>

                {/* Verbal Abuse */}
                <div className="border-2 border-black p-3 rounded bg-[var(--bg-canvas)]">
                  <label className="flex items-center justify-between cursor-pointer">
                    <span className="text-xs font-bold font-body-bn">
                      ৫. অফিসে মানসিক নির্যাতন, দুর্ব্যবহার বা অসম্মানজনক আচরণ ছিল কি?
                    </span>
                    <input
                      type="checkbox"
                      checked={formData.verbalAbuseOrHarassment}
                      onChange={(e) =>
                        setFormData({ ...formData, verbalAbuseOrHarassment: e.target.checked })
                      }
                      className="w-5 h-5 accent-red-600 rounded"
                    />
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: Narrative & Advice */}
          {step === 4 && (
            <div className="space-y-5">
              <h2 className="text-lg font-black font-display-bn flex items-center gap-2 border-b border-black/10 pb-2">
                <Clock className="w-5 h-5 text-[var(--brand-primary)]" />
                <span>ধাপ ৪: আপনার সত্য অভিজ্ঞতা ও পরামর্শ</span>
              </h2>

              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-xs font-bold font-body-bn">
                  <label>
                    কী ঘটেছিল? (অভিজ্ঞতার বিবরণ) <span className="text-red-600">*</span>
                  </label>
                  <span className={`font-mono ${formData.whatHappened.length < 100 ? "text-red-600" : "text-emerald-700"}`}>
                    {formData.whatHappened.length}/1500 অক্ষর (কমপক্ষে ১০০)
                  </span>
                </div>
                <textarea
                  rows={6}
                  value={formData.whatHappened}
                  onChange={(e) => setFormData({ ...formData, whatHappened: e.target.value })}
                  placeholder="আপনার অভিজ্ঞতা গঠনমূলকভাবে লিখুন। যেমন: বেতন কবে হতো, কাজের চাপ কেমন ছিল, পদত্যাগের কারণ কী ছিল..."
                  className="w-full bg-[var(--bg-canvas)] border-2 border-black p-3.5 rounded font-medium font-body-bn text-sm focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]"
                />
              </div>

              {/* Advice */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-xs font-bold font-body-bn">
                  <label>ভবিষ্যতে যারা আবেদন করবেন তাদের জন্য পরামর্শ (ঐচ্ছিক):</label>
                  <span className="font-mono text-[var(--fg-muted)]">
                    {formData.wishIKnew.length}/300
                  </span>
                </div>
                <input
                  type="text"
                  maxLength={300}
                  value={formData.wishIKnew}
                  onChange={(e) => setFormData({ ...formData, wishIKnew: e.target.value })}
                  placeholder="যেমন: ইন্টারভিউতেই বন্ড ও বেতন তারিখ নিশ্চিত হয়ে নিন..."
                  className="w-full bg-[var(--bg-canvas)] border-2 border-black p-3 rounded font-medium font-body-bn text-sm"
                />
              </div>

              {/* Live PII Warning Shield */}
              {piiCheck.hasPII && (
                <div className="bg-red-50 border-2 border-red-600 p-3 rounded text-red-950 text-xs font-body-bn space-y-1">
                  <div className="font-bold flex items-center gap-1.5 text-red-700">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    ব্যক্তিগত নাম বা যোগাযোগ তথ্য শনাক্ত হয়েছে:
                  </div>
                  <ul className="list-disc list-inside pl-1 text-[11px] font-mono">
                    {piiCheck.matches.map((m, idx) => (
                      <li key={idx}>
                        {m.type === "personal_name" ? "নাম বা পদবি" : m.type}: "{m.raw}"
                      </li>
                    ))}
                  </ul>
                  <p className="text-[11px] font-semibold text-red-800">
                    অনুগ্রহ করে কারো নাম বা ফোন নম্বর মুছে দিন।
                  </p>
                </div>
              )}
            </div>
          )}

          {/* STEP 5: Anti-Re-identification Preview & Submit */}
          {step === 5 && (
            <div className="space-y-5">
              <h2 className="text-lg font-black font-display-bn flex items-center gap-2 border-b border-black/10 pb-2">
                <ShieldCheck className="w-5 h-5 text-emerald-700" />
                <span>ধাপ ৫: চূড়ান্ত পর্যালোচনা ও গোপনীয়তা যাচাই</span>
              </h2>

              <div className="bg-emerald-50 border-2 border-emerald-700 p-4 rounded text-xs font-body-bn text-emerald-950 space-y-2">
                <div className="font-bold text-sm text-emerald-900 flex items-center gap-1.5">
                  <ShieldCheck className="w-5 h-5 text-emerald-700" />
                  ১০০% সুরক্ষা গ্যারান্টি:
                </div>
                <p>
                  আপনার নাম, আইপি ঠিকানা বা কোনো ব্যক্তিগত প্রোফাইল সংরক্ষণ করা হয় না। ক্ষুদ্র প্রতিষ্ঠানে কর্মীদের রক্ষার্থে কমপক্ষে ৩টি স্বাধীন অভিজ্ঞতা জমা না হওয়া পর্যন্ত এই বিবরণ প্রকাশ্যে প্রকাশ করা হবে না।
                </p>
              </div>

              {/* Summary Card */}
              <div className="border-2 border-black p-4 rounded bg-[var(--bg-canvas)] space-y-2 text-xs font-body-bn">
                <div>
                  <span className="text-[var(--fg-muted)]">কোম্পানি:</span>{" "}
                  <b>{formData.companyName || companySearch}</b>
                </div>
                <div>
                  <span className="text-[var(--fg-muted)]">কাজের বিভাগ:</span>{" "}
                  <b>{formatDepartmentBn(formData.department)}</b> ({formatTenureBn(formData.tenureRange)})
                </div>
                <div>
                  <span className="text-[var(--fg-muted)]">মূল কারণ:</span>{" "}
                  <b>{formatReasonBn(formData.primaryReason)}</b>
                </div>
                <div className="pt-2 border-t border-black/10">
                  <span className="text-[var(--fg-muted)]">বিবরণ প্রিভিউ:</span>
                  <p className="italic mt-1 bg-white p-2.5 rounded border border-black/20 text-xs">
                    "{formData.whatHappened}"
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Bottom Nav Buttons */}
          <div className="flex items-center justify-between pt-4 border-t-2 border-black/10">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => setStep((s) => s - 1)}
                className="px-4 py-2 bg-white text-black font-bold font-body-bn text-xs sm:text-sm border-2 border-black rounded shadow-[2px_2px_0px_#000] flex items-center gap-1"
              >
                <ChevronLeft className="w-4 h-4" /> আগের ধাপ
              </button>
            ) : (
              <div />
            )}

            {step < 5 ? (
              <button
                type="button"
                disabled={
                  (step === 1 && (!formData.companyId || !formData.department)) ||
                  (step === 4 && (formData.whatHappened.length < 100 || piiCheck.hasPII))
                }
                onClick={() => {
                  setError(null);
                  setStep((s) => s + 1);
                }}
                className="px-5 py-2.5 bg-black text-white disabled:bg-zinc-300 disabled:text-zinc-500 font-bold font-body-bn text-xs sm:text-sm border-2 border-black rounded shadow-[2px_2px_0px_#000] flex items-center gap-1"
              >
                পরবর্তী ধাপ <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                disabled={loading || piiCheck.hasPII}
                onClick={handleSubmit}
                className="px-6 py-2.5 bg-[var(--brand-primary)] text-white disabled:bg-zinc-300 font-black font-body-bn text-sm border-2 border-black rounded shadow-[3px_3px_0px_#000] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[1px_1px_0px_#000] transition-all flex items-center gap-1.5"
              >
                {loading ? "সাবমিট হচ্ছে..." : "বেনামে অভিজ্ঞতা প্রকাশ করুন"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
