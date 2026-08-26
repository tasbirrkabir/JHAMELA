"use client";

// JHAMELA — single-page app navigation store
// Public views: home | service | report | about | map | cluster | weekly | privacy | terms | guidelines | moderation-policy
// Internal view: admin

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type View =
  | "home"
  | "service"
  | "report"
  | "map"
  | "cluster"
  | "weekly"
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
  selectedClusterSlug: string | null;
  reportPrefillServiceSlug: string | null;

  goHome: () => void;
  openService: (serviceSlug: string, locationSlug?: string | null) => void;
  startReport: (serviceSlug?: string | null) => void;
  openMap: (locationSlug?: string | null) => void;
  openCluster: (clusterSlug: string) => void;
  openWeekly: () => void;
  openAbout: () => void;
  openPrivacy: () => void;
  openTerms: () => void;
  openGuidelines: () => void;
  openModerationPolicy: () => void;
  openAdmin: () => void;
  setLocation: (locationSlug: string | null) => void;
}

export const useApp = create<AppState>()(
  persist(
    (set) => ({
      view: "home",
      selectedServiceSlug: null,
      selectedLocationSlug: null,
      selectedClusterSlug: null,
      reportPrefillServiceSlug: null,

      goHome: () => set({ view: "home", reportPrefillServiceSlug: null }),
      openService: (serviceSlug, locationSlug = null) =>
        set({ view: "service", selectedServiceSlug: serviceSlug, selectedLocationSlug: locationSlug }),
      startReport: (serviceSlug = null) =>
        set({ view: "report", reportPrefillServiceSlug: serviceSlug }),
      openMap: (locationSlug = null) =>
        set({ view: "map", selectedLocationSlug: locationSlug }),
      openCluster: (clusterSlug) =>
        set({ view: "cluster", selectedClusterSlug: clusterSlug }),
      openWeekly: () =>
        set({ view: "weekly" }),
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
        selectedClusterSlug: s.selectedClusterSlug,
      }),
    }
  )
);
