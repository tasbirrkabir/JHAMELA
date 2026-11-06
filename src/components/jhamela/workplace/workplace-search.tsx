"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Search, Building2, ChevronRight, Briefcase, Filter } from "lucide-react";
import { useLocale } from "@/components/locale-provider";

interface CompanyItem {
  id: string;
  slug: string;
  nameBn: string;
  nameEn: string;
  industry: string;
  city: string;
  approvedReportCount: number;
}

const INDUSTRIES = [
  { id: "all", labelBn: "সকল প্রতিষ্ঠান", labelEn: "All" },
  { id: "tech", labelBn: "সফটওয়্যার ও আইটি", labelEn: "Tech & IT" },
  { id: "agency", labelBn: "অ্যাড ও মিডিয়া এজেন্সি", labelEn: "Agencies" },
  { id: "ecommerce", labelBn: "ই-কমার্স ও ডেলিভারি", labelEn: "E-Commerce" },
  { id: "bank", labelBn: "ব্যাংক ও আর্থিক প্রতিষ্ঠান", labelEn: "Banks" },
];

export function WorkplaceSearch() {
  const { locale } = useLocale();
  const isEn = locale === "en";
  const [query, setQuery] = useState("");
  const [industry, setIndustry] = useState("all");
  const [companies, setCompanies] = useState<CompanyItem[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchCompanies = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (query) params.set("q", query);
        if (industry && industry !== "all") params.set("industry", industry);

        const res = await fetch(`/api/workplace/companies?${params.toString()}`);
        const data = await res.json().catch(() => null);
        if (data?.ok && Array.isArray(data.companies)) {
          setCompanies(data.companies);
        }
      } catch (err) {
        console.error("Failed to fetch companies:", err);
      } finally {
        setLoading(false);
      }
    };

    const timer = setTimeout(fetchCompanies, 250);
    return () => clearTimeout(timer);
  }, [query, industry]);

  return (
    <div className="space-y-6">
      {/* Search Bar & Filter Controls */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-black" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              isEn
                ? "Enter organization name (e.g. Brain Station, Pathao, Grey, BRAC Bank)..."
                : "কোম্পানির নাম লিখুন (যেমন: Brain Station, Pathao, Grey, ব্র্যাক ব্যাংক)..."
            }
            className="w-full bg-[var(--bg-surface)] border-[3px] border-black pl-12 pr-4 py-3.5 text-base sm:text-lg font-bold font-body-bn rounded-lg shadow-[4px_4px_0px_#000] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]"
          />
        </div>

        {/* Industry Filter Pills */}
        <div className="flex flex-wrap gap-2 pt-1">
          {INDUSTRIES.map((ind) => (
            <button
              key={ind.id}
              type="button"
              onClick={() => setIndustry(ind.id)}
              className={`px-3 py-1.5 rounded text-xs font-bold font-body-bn border-2 border-black transition-all shadow-[2px_2px_0px_#000] active:translate-y-0.5 ${
                industry === ind.id
                  ? "bg-[var(--brand-primary)] text-white"
                  : "bg-white hover:bg-zinc-100 text-black"
              }`}
            >
              {isEn ? ind.labelEn : ind.labelBn}
            </button>
          ))}
        </div>
      </div>

      {/* Results Listing */}
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs font-bold text-[var(--fg-muted)] font-body-bn border-b border-black/10 pb-2">
          <span>
            {loading
              ? isEn
                ? "Searching..."
                : "অনুসন্ধান চলছে..."
              : isEn
              ? `Found ${companies.length} organization${companies.length === 1 ? "" : "s"}`
              : `মোট ${companies.length}টি প্রতিষ্ঠান পাওয়া গেছে`}
          </span>
          <span className="font-mono">Workplace Directory</span>
        </div>

        {companies.length === 0 && !loading && (
          <div className="bg-[var(--bg-surface)] border-[2.5px] border-black p-8 rounded-lg text-center space-y-3 shadow-[4px_4px_0px_#000]">
            <Building2 className="w-10 h-10 text-[var(--fg-muted)] mx-auto" />
            <p className="font-bold font-body-bn text-base text-[var(--fg-primary)]">
              {query
                ? isEn
                  ? `No organization found for "${query}"`
                  : `"${query}" নামে কোনো প্রতিষ্ঠান পাওয়া যায়নি`
                : isEn
                ? "No workplace reports added yet"
                : "এখনও কোনো প্রতিষ্ঠানের রিপোর্ট যোগ করা হয়নি"}
            </p>
            <p className="text-xs text-[var(--fg-muted)] font-body-bn">
              {isEn
                ? "JHAMELA does not pre-list organizations. As soon as you share an experience, the company is automatically listed."
                : "ঝামেলায় কোনো প্রতিষ্ঠান আগে থেকে লিস্ট করা হয় না। আপনার অভিজ্ঞতা শেয়ার করার সাথে সাথেই প্রতিষ্ঠানটি স্বয়ংক্রিয়ভাবে তালিকাভুক্ত হবে।"}
            </p>
            <Link
              href="/workplace/submit"
              className="inline-block px-4 py-2 bg-[var(--brand-accent)] text-white font-bold font-body-bn text-sm border-2 border-black rounded shadow-[2px_2px_0px_#000]"
            >
              {isEn ? "Share First Experience ↗" : "প্রথম অভিজ্ঞতা জানান ↗"}
            </Link>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {companies.map((c) => (
            <Link
              key={c.id}
              href={`/workplace/company/${c.slug}`}
              className="group bg-[var(--bg-surface)] border-[2.5px] border-black p-4 rounded-lg shadow-[3px_3px_0px_#000] hover:shadow-[5px_5px_0px_#000] hover:-translate-y-0.5 transition-all flex items-center justify-between gap-3"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold uppercase font-mono px-2 py-0.2 bg-black text-white rounded">
                    {c.industry}
                  </span>
                  <span className="text-xs font-semibold text-[var(--fg-muted)] font-body-bn">
                    📍 {c.city}
                  </span>
                </div>
                <h3 className="font-black font-display-bn text-lg text-[var(--fg-primary)] group-hover:text-[var(--brand-primary)] transition-colors">
                  {isEn ? (c.nameEn || c.nameBn) : c.nameBn}
                </h3>
                <p className="text-xs font-semibold text-[var(--fg-muted)] font-mono">
                  {isEn ? (c.nameBn !== c.nameEn ? c.nameBn : "") : c.nameEn}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <div className="text-right">
                  <span className="text-xs font-black font-body-bn block text-[var(--brand-accent)]">
                    {isEn
                      ? `${c.approvedReportCount} Report${c.approvedReportCount === 1 ? "" : "s"}`
                      : `${c.approvedReportCount}টি রিপোর্ট`}
                  </span>
                  <span className="text-[10px] text-[var(--fg-muted)] font-body-bn">
                    {c.approvedReportCount >= 3
                      ? isEn
                        ? "Analysis ready"
                        : "বিশ্লেষণ প্রস্তুত"
                      : isEn
                      ? "Initial data"
                      : "প্রাথমিক ডেটা"}
                  </span>
                </div>
                <ChevronRight className="w-5 h-5 text-black group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
