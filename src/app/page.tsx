"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { HomeView } from "@/components/jhamela/home-view";

export default function HomePage() {
  const router = useRouter();

  // Backward compatibility: redirect legacy query parameter URLs to their new canonical routes
  React.useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const view = params.get("view");
    const slug = params.get("slug");
    const reportId = params.get("reportId");

    if (view === "admin") {
      router.replace(reportId ? `/admin?reportId=${reportId}` : "/admin");
    } else if (reportId && !view) {
      router.replace(`/reports/${reportId}`);
    } else if (view === "report") {
      router.replace(params.get("service") ? `/share?service=${params.get("service")}` : "/share");
    } else if (view === "service" && slug) {
      router.replace(`/services/${slug}`);
    } else if (view === "map") {
      const loc = params.get("location");
      router.replace(loc ? `/map?location=${loc}` : "/map");
    } else if (view === "cluster" && slug) {
      router.replace(`/issues/${slug}`);
    } else if (view === "weekly") {
      router.replace("/weekly-report");
    } else if (view === "about") {
      router.replace("/about");
    } else if (view === "privacy") {
      router.replace("/privacy");
    } else if (view === "terms") {
      router.replace("/terms");
    } else if (view === "guidelines") {
      router.replace("/guidelines");
    } else if (view === "moderation-policy") {
      router.replace("/moderation-policy");
    }
  }, [router]);

  return <HomeView />;
}
