"use client";

// JHAMELA — single-page app navigation store (env constraint: only `/` is user-visible).
// Manages view state: "home" | "service" | "report" | "moderation"
// and the currently-selected service/location for the intelligence view.

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type View = "home" | "service" | "report" | "moderation" | "about";

interface AppState {
  view: View;
  selectedServiceSlug: string | null;
  selectedLocationSlug: string | null; // null = all locations
  reportPrefillServiceSlug: string | null;

  goHome: () => void;
  openService: (serviceSlug: string, locationSlug?: string | null) => void;
  startReport: (serviceSlug?: string | null) => void;
  openModeration: () => void;
  openAbout: () => void;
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
      openModeration: () => set({ view: "moderation" }),
      openAbout: () => set({ view: "about" }),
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
