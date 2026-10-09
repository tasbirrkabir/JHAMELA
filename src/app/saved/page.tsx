"use client";

import * as React from "react";
import Link from "next/link";
import { useSavedItems } from "@/lib/use-saved-items";
import { Bookmark, FileText, BookOpen, Trash2, ArrowRight, ShieldCheck } from "lucide-react";

export default function SavedPage() {
  const { savedItems, removeItem, isLoaded } = useSavedItems();
  const [tab, setTab] = React.useState<"all" | "reports" | "guides">("all");

  const filteredItems = React.useMemo(() => {
    if (tab === "reports") return savedItems.filter((i) => i.type === "report");
    if (tab === "guides") return savedItems.filter((i) => i.type === "guide");
    return savedItems;
  }, [savedItems, tab]);

  const reportCount = savedItems.filter((i) => i.type === "report").length;
  const guideCount = savedItems.filter((i) => i.type === "guide").length;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 space-y-6">
      {/* Header */}
      <div className="brutal-card p-6 bg-[var(--bg-surface)] border-brutal shadow-hard space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 border-2 border-[var(--border-strong)] rounded-full bg-[var(--bg-canvas)] text-xs font-bold font-body-bn">
          <Bookmark className="h-3.5 w-3.5 text-[var(--brand-accent)]" />
          <span>অফলাইন ও লোকাল বুকমার্ক</span>
        </div>
        <h1 className="font-display-bn text-3xl md:text-4xl font-black text-[var(--fg-primary)]">
          সংরক্ষিত রিপোর্ট ও গাইড
        </h1>
        <p className="font-body-bn text-sm text-[var(--fg-muted)] max-w-2xl">
          আপনার পরবর্তীতে পড়ার জন্য রাখা অভিজ্ঞতা ও সেবা গাইডসমূহ। এগুলো আপনার ডিভাইসের ব্রাউজারে সংরক্ষিত থাকে।
        </p>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b-2 border-[var(--border-strong)] pb-2 font-body-bn text-xs font-bold">
        <button
          type="button"
          onClick={() => setTab("all")}
          className={`px-3 py-1.5 rounded transition-colors ${
            tab === "all"
              ? "bg-[var(--brand-primary)] text-white"
              : "bg-[var(--bg-surface)] text-[var(--fg-muted)] hover:text-[var(--fg-primary)]"
          }`}
        >
          সবগুলো ({savedItems.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("reports")}
          className={`px-3 py-1.5 rounded transition-colors flex items-center gap-1.5 ${
            tab === "reports"
              ? "bg-[var(--brand-primary)] text-white"
              : "bg-[var(--bg-surface)] text-[var(--fg-muted)] hover:text-[var(--fg-primary)]"
          }`}
        >
          <FileText className="h-3.5 w-3.5" />
          <span>রিপোর্ট ({reportCount})</span>
        </button>
        <button
          type="button"
          onClick={() => setTab("guides")}
          className={`px-3 py-1.5 rounded transition-colors flex items-center gap-1.5 ${
            tab === "guides"
              ? "bg-[var(--brand-primary)] text-white"
              : "bg-[var(--bg-surface)] text-[var(--fg-muted)] hover:text-[var(--fg-primary)]"
          }`}
        >
          <BookOpen className="h-3.5 w-3.5" />
          <span>সেবা গাইড ({guideCount})</span>
        </button>
      </div>

      {/* List */}
      {!isLoaded ? (
        <div className="brutal-card p-8 text-center text-xs font-body-bn text-[var(--fg-muted)]">
          লোড হচ্ছে...
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="brutal-card p-10 bg-[var(--bg-surface)] border-brutal text-center space-y-3">
          <Bookmark className="h-8 w-8 text-[var(--brand-accent)] mx-auto opacity-50" />
          <h2 className="font-display-bn text-xl font-bold text-[var(--fg-primary)]">
            এখনও কোনো আইটেম সংরক্ষণ করা হয়নি
          </h2>
          <p className="font-body-bn text-xs text-[var(--fg-muted)] max-w-md mx-auto">
            যেকোনো রিপোর্ট বা সেবা গাইডের পাশে থাকা বুকমার্ক বোতামে ক্লিক করে এখানে পরবর্তীতে দেখার জন্য রেখে দিতে পারেন।
          </p>
          <div className="pt-2 flex justify-center gap-3">
            <Link
              href="/reports"
              className="brutal-btn bg-[var(--brand-accent)] px-4 py-2 text-xs font-bold font-body-bn text-white inline-flex items-center gap-1.5"
            >
              <span>রিপোর্ট দেখুন</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/services"
              className="brutal-btn bg-[var(--bg-canvas)] px-4 py-2 text-xs font-bold font-body-bn text-[var(--fg-primary)] inline-flex items-center gap-1.5"
            >
              <span>সেবা ব্রাউজ করুন</span>
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {filteredItems.map((item) => (
            <div
              key={`${item.type}-${item.id}`}
              className="brutal-card p-4 bg-[var(--bg-surface)] border-brutal shadow-hard-sm flex flex-col justify-between space-y-3"
            >
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px] font-bold font-body-bn text-[var(--fg-muted)]">
                  <span className="inline-flex items-center gap-1">
                    {item.type === "report" ? (
                      <>
                        <FileText className="h-3 w-3 text-[var(--brand-accent)]" />
                        <span>নাগরিক রিপোর্ট</span>
                      </>
                    ) : (
                      <>
                        <BookOpen className="h-3 w-3 text-[var(--state-success)]" />
                        <span>সেবা গাইড</span>
                      </>
                    )}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeItem(item.type, item.id)}
                    className="hover:text-[var(--state-danger)] p-1 transition-colors"
                    title="মুছে ফেলুন"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>

                <h3 className="font-display-bn text-base font-bold text-[var(--fg-primary)] line-clamp-1">
                  {item.titleBn}
                </h3>
                {item.subtitleBn && (
                  <p className="font-body-bn text-xs text-[var(--fg-muted)] line-clamp-2">
                    {item.subtitleBn}
                  </p>
                )}
              </div>

              <div className="pt-2 border-t border-[var(--border-strong)]/20 flex items-center justify-between">
                <span className="font-latin text-[10px] text-[var(--fg-muted)]">
                  {new Date(item.savedAt).toLocaleDateString("bn-BD", { month: "short", day: "numeric" })}
                </span>
                <Link
                  href={item.url}
                  className="font-body-bn text-xs font-bold text-[var(--brand-accent)] hover:underline inline-flex items-center gap-1"
                >
                  <span>দেখুন</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
