"use client";

import * as React from "react";
import { PlusCircle, Loader2, X, CheckCircle2, RefreshCw } from "lucide-react";
import { fetchBotToken } from "@/lib/pow-client";
import { toast } from "sonner";
import type { UpdateType } from "@/lib/types";

interface AddUpdateModalProps {
  reportId: string;
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export function AddUpdateModal({ reportId, isOpen, onClose, onSuccess }: AddUpdateModalProps) {
  const [updateType, setUpdateType] = React.useState<UpdateType>("new_info");
  const [updateText, setUpdateText] = React.useState("");
  const [additionalCost, setAdditionalCost] = React.useState("");
  const [additionalDays, setAdditionalDays] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const [honeypot, setHoneypot] = React.useState("");
  const [submitted, setSubmitted] = React.useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!updateText.trim()) {
      toast.error("আপডেটের বিবরণ লিখুন");
      return;
    }

    setSubmitting(true);
    try {
      const botToken = await fetchBotToken();

      const payload = {
        updateType,
        updateText: updateText.trim(),
        additionalCost: additionalCost ? parseInt(additionalCost, 10) : undefined,
        additionalDays: additionalDays ? parseInt(additionalDays, 10) : undefined,
        botToken,
        honeypot,
      };

      const res = await fetch(`/api/reports/${reportId}/updates`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (res.ok) {
        setSubmitted(true);
        toast.success("আপডেটটি সফলভাবে জমা হয়েছে");
        onSuccess?.();
      } else {
        toast.error(json.error?.message || "আপডেট জমা দিতে সমস্যা হয়েছে");
      }
    } catch {
      toast.error("সার্ভারের সাথে সংযোগ ব্যর্থ হয়েছে");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="brutal-card w-full max-w-lg bg-[var(--bg-surface)] border-brutal shadow-hard-lg p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-[var(--border-strong)]/20 pb-3">
          <div className="flex items-center gap-2">
            <RefreshCw className="h-4 w-4 text-[var(--brand-accent)]" />
            <h3 className="font-display-bn text-lg font-bold text-[var(--fg-primary)]">
              এই অভিজ্ঞতায় আপডেট যোগ করুন
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 hover:bg-[var(--bg-muted-surface)] rounded text-[var(--fg-muted)] hover:text-[var(--fg-primary)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {submitted ? (
          <div className="p-6 text-center space-y-3 font-body-bn">
            <CheckCircle2 className="h-10 w-10 text-[var(--state-success)] mx-auto" />
            <h4 className="font-display-bn text-xl font-bold text-[var(--fg-primary)]">
              আপডেট পর্যালোচনার জন্য জমা হয়েছে
            </h4>
            <p className="text-xs text-[var(--fg-muted)]">
              আপনার দেওয়া নতুন তথ্যটি পর্যালোচনার পর এই রিপোর্টের টাইমলাইনে যুক্ত করা হবে।
            </p>
            <button
              type="button"
              onClick={onClose}
              className="brutal-btn px-4 py-2 text-xs font-bold bg-[var(--brand-accent)] text-white"
            >
              বন্ধ করুন
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 font-body-bn text-xs">
            <p className="text-[var(--fg-muted)]">
              পরিস্থিতি পরিবর্তন, কাজ সম্পন্ন হওয়া বা অতিরিক্ত খরচ/সময়ের তথ্য যোগ করুন। মূল রিপোর্ট অপরিবর্তিত রেখে এটি নিচে টাইমলাইন আকারে যুক্ত হবে।
            </p>

            {/* Honeypot */}
            <input
              type="text"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
              className="hidden"
              tabIndex={-1}
              autoComplete="off"
            />

            {/* Update Type selection */}
            <div className="space-y-1.5">
              <label className="font-bold text-[var(--fg-primary)] block">
                আপডেটের ধরন
              </label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: "resolved", label: "সমস্যা সমাধান হয়েছে" },
                  { id: "additional_visit", label: "অতিরিক্ত খরচ/সময় লেগেছে" },
                  { id: "new_info", label: "নতুন প্রাসঙ্গিক তথ্য" },
                  { id: "status_change", label: "পরিস্থিতি পরিবর্তন" },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setUpdateType(opt.id as UpdateType)}
                    className={`p-2.5 rounded border text-left font-bold transition-colors ${
                      updateType === opt.id
                        ? "bg-[var(--brand-primary)] text-white border-[var(--brand-primary)]"
                        : "bg-[var(--bg-canvas)] text-[var(--fg-primary)] border-[var(--border-strong)] hover:bg-[var(--bg-muted-surface)]"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Narrative */}
            <div className="space-y-1">
              <label className="font-bold text-[var(--fg-primary)] block">
                আপডেটের বিস্তারিত বিবরণ *
              </label>
              <textarea
                value={updateText}
                onChange={(e) => setUpdateText(e.target.value)}
                placeholder="পরে কী ঘটল? সমস্যার সমাধান কীভাবে হলো বা নতুন কী বিষয় সামনে এলো লিখুন..."
                rows={3}
                maxLength={1000}
                required
                className="w-full p-2.5 bg-[var(--bg-canvas)] border-2 border-[var(--border-strong)] rounded focus:outline-none focus:ring-2 focus:ring-[var(--brand-accent)]"
              />
              <span className="text-[10px] text-[var(--fg-muted)] block text-right">
                {updateText.length}/১০০০ অক্ষর
              </span>
            </div>

            {/* Optional numeric fields */}
            <div className="grid grid-cols-2 gap-3 pt-1">
              <div>
                <label className="font-bold text-[var(--fg-primary)] block mb-1">
                  অতিরিক্ত খরচ (টাকা - ঐচ্ছিক)
                </label>
                <input
                  type="number"
                  value={additionalCost}
                  onChange={(e) => setAdditionalCost(e.target.value)}
                  placeholder="যেমনঃ ১৫০০"
                  className="w-full p-2 bg-[var(--bg-canvas)] border-2 border-[var(--border-strong)] rounded"
                />
              </div>
              <div>
                <label className="font-bold text-[var(--fg-primary)] block mb-1">
                  অতিরিক্ত সময় (দিন - ঐচ্ছিক)
                </label>
                <input
                  type="number"
                  value={additionalDays}
                  onChange={(e) => setAdditionalDays(e.target.value)}
                  placeholder="যেমনঃ ১০"
                  className="w-full p-2 bg-[var(--bg-canvas)] border-2 border-[var(--border-strong)] rounded"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-[var(--border-strong)]/20">
              <button
                type="button"
                onClick={onClose}
                disabled={submitting}
                className="brutal-btn px-4 py-2 bg-[var(--bg-canvas)] font-bold text-[var(--fg-primary)]"
              >
                বাতিল
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="brutal-btn px-5 py-2 bg-[var(--brand-accent)] text-white font-bold flex items-center gap-1.5"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>জমা হচ্ছে...</span>
                  </>
                ) : (
                  <>
                    <PlusCircle className="h-3.5 w-3.5" />
                    <span>আপডেট জমা দিন</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
