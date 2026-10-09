// JHAMELA — Privacy-friendly Growth Funnel & Viral Analytics Tracker
// Client-side lightweight event logger (respects zero-PII and anonymity).

export type GrowthEventType =
  | "report_started"
  | "category_selected"
  | "extortion_category_selected"
  | "report_submitted"
  | "same_experience_clicked"
  | "same_experience_submitted"
  | "issue_cluster_viewed"
  | "map_location_viewed"
  | "weekly_report_viewed"
  | "guide_viewed"
  | "saved_item_clicked"
  | "share_clicked";

interface EventPayload {
  [key: string]: string | number | boolean | undefined;
}

export function trackGrowthEvent(eventName: GrowthEventType, payload: EventPayload = {}) {
  if (typeof window === "undefined") return;

  const eventData = {
    event: eventName,
    payload,
    timestamp: new Date().toISOString(),
  };

  // 1. Console in development
  if (process.env.NODE_ENV !== "production") {
    console.log(`[Growth Event] ${eventName}:`, payload);
  }

  // 2. Dispatch custom event on window for local subscribers
  try {
    const customEvent = new CustomEvent("jh_analytics", { detail: eventData });
    window.dispatchEvent(customEvent);
  } catch {
    // Ignore error
  }
}
