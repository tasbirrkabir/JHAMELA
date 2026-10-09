"use client";

import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { MapRealityCard } from "@/components/jhamela/map-reality-card";
import type { MapLocationSummaryDTO } from "@/lib/types";
import { X, Sparkles, MapPin, Globe } from "lucide-react";

interface MapExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedDivision?: MapLocationSummaryDTO | null;
  allDivisions?: MapLocationSummaryDTO[];
  districts?: MapLocationSummaryDTO[];
  period?: "all" | "30d" | "7d";
}

export function MapExportModal({
  isOpen,
  onClose,
  selectedDivision,
  allDivisions = [],
  districts = [],
  period = "all",
}: MapExportModalProps) {
  const [activeTab, setActiveTab] = React.useState<"division" | "national">(
    selectedDivision ? "division" : "national"
  );

  React.useEffect(() => {
    if (selectedDivision) {
      setActiveTab("division");
    }
  }, [selectedDivision]);

  return (
    <DialogPrimitive.Root open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <DialogPrimitive.Content className="fixed left-[50%] top-[50%] z-50 w-full max-w-3xl translate-x-[-50%] translate-y-[-50%] max-h-[90vh] overflow-y-auto rounded-xl border-[3px] border-[var(--border-strong)] bg-[var(--bg-canvas)] p-4 sm:p-6 shadow-hard data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%]">
          
          {/* Modal Header */}
          <div className="flex items-center justify-between border-b-2 border-[var(--border-strong)]/20 pb-3 mb-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold font-body-bn text-[var(--brand-accent)] uppercase">
                <Sparkles className="h-3.5 w-3.5" />
                <span>ম্যাপ কার্ড এক্সপোর্ট ও শেয়ার</span>
              </div>
              <DialogPrimitive.Title className="font-display-bn text-xl sm:text-2xl font-bold text-[var(--fg-primary)]">
                শেয়ারেবল ভৌগোলিক ইনটেলিজেন্স কার্ড
              </DialogPrimitive.Title>
            </div>

            <DialogPrimitive.Close asChild>
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] hover:bg-[var(--state-danger)]/10 hover:text-[var(--state-danger)] transition-colors"
                aria-label="বন্ধ করুন"
              >
                <X className="h-5 w-5" />
              </button>
            </DialogPrimitive.Close>
          </div>

          {/* Mode Switcher Tabs */}
          <div className="flex items-center gap-2 mb-4">
            {selectedDivision && (
              <button
                onClick={() => setActiveTab("division")}
                className={`brutal-btn px-3.5 py-1.5 text-xs font-bold font-body-bn flex items-center gap-1.5 transition-all ${
                  activeTab === "division"
                    ? "bg-[var(--brand-primary)] text-white shadow-hard-sm"
                    : "bg-[var(--bg-surface)] text-[var(--fg-muted)] hover:text-[var(--fg-primary)]"
                }`}
              >
                <MapPin className="h-3.5 w-3.5" />
                <span>{selectedDivision.nameBn} বিভাগীয় কার্ড</span>
              </button>
            )}

            <button
              onClick={() => setActiveTab("national")}
              className={`brutal-btn px-3.5 py-1.5 text-xs font-bold font-body-bn flex items-center gap-1.5 transition-all ${
                activeTab === "national"
                  ? "bg-[var(--brand-primary)] text-white shadow-hard-sm"
                  : "bg-[var(--bg-surface)] text-[var(--fg-muted)] hover:text-[var(--fg-primary)]"
              }`}
            >
              <Globe className="h-3.5 w-3.5" />
              <span>সমগ্র বাংলাদেশ ম্যাপ কার্ড</span>
            </button>
          </div>

          {/* Render Card Preview */}
          <div className="mt-2">
            <MapRealityCard
              division={activeTab === "division" ? selectedDivision : null}
              allDivisions={allDivisions}
              districts={activeTab === "division" ? districts : []}
              period={period}
              showActions={true}
            />
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
