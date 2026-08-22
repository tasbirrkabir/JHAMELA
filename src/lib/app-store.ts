"use client";

// JHAMELA — single-page app navigation store (env constraint: only `/` is user-visible).
// Public views: home | service | report | about | privacy | terms | guidelines | moderation-policy
// Internal view: admin (NOT exposed in public navigation — accessed via dedicated entry)
// and the currently-selected service/location for the intelligence view.

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type View =
  | "home"
  | "service"
  | "report"
  | "about"
  | "privacy"
  | "terms"
  | "guidelines"
  | "moderation-policy"
  | "admin";

interface AppState {
  view: View;
  selectedServiceSlug: string | null;
  selectedLocationSlug: string | null; // null = all locations
  reportPrefillServiceSlug: string | null;

  goHome: () => void;
  openService: (serviceSlug: string, locationSlug?: string | null) => void;
  startReport: (serviceSlug?: string | null) => void;
  openAbout: () => void;
  openPrivacy: () => void;
  openTerms: () => void;
  openGuidelines: () => void;
  openModerationPolicy: () => void;
  // Internal admin entry — NOT surfaced in public nav. Programmatic only.
  openAdmin: () => void;
  setLocation: (locationSlug: string | null) => void;
}

export const useApp = create<AppState>()(
  persist(
    (set) => ({
      view: "home",
      selectedServiceSlug: null,
      selectedLocationSlug: null,
      reportPrefillServiceSlug: null,

      goHome: () => set({ view: "home", reportPrefillServiceSlug: null }),
      openService: (serviceSlug, locationSlug = null) =>
        set({ view: "service", selectedServiceSlug: serviceSlug, selectedLocationSlug: locationSlug }),
      startReport: (serviceSlug = null) =>
        set({ view: "report", reportPrefillServiceSlug: serviceSlug }),
      openAbout: () => set({ view: "about" }),
      openPrivacy: () => set({ view: "privacy" }),
      openTerms: () => set({ view: "terms" }),
      openGuidelines: () => set({ view: "guidelines" }),
      openModerationPolicy: () => set({ view: "moderation-policy" }),
      openAdmin: () => set({ view: "admin" }),
      setLocation: (locationSlug) => set({ selectedLocationSlug: locationSlug }),
    }),
    {
      name: "jh-app",
      partialize: (s) => ({
        selectedServiceSlug: s.selectedServiceSlug,
        selectedLocationSlug: s.selectedLocationSlug,
      }),
    }
  )
);
