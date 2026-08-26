"use client";

import * as React from "react";
import { Header } from "@/components/jhamela/header";
import { Footer } from "@/components/jhamela/footer";
import { SupportPopup } from "@/components/jhamela/support-popup";
import { HomeView } from "@/components/jhamela/home-view";
import { ServiceView } from "@/components/jhamela/service-view";
import { ReportView } from "@/components/jhamela/report-view";
import { AboutView } from "@/components/jhamela/about-view";
import { BangladeshMapView } from "@/components/jhamela/bangladesh-map-view";
import { IssueClusterView } from "@/components/jhamela/issue-cluster-view";
import { WeeklyReportView } from "@/components/jhamela/weekly-report-view";
import { LegalView } from "@/components/jhamela/legal-view";
import { ModerationView as AdminView } from "@/components/jhamela/moderation-view";
import { ViewTransition } from "@/components/jhamela/view-transition";
import { useApp } from "@/lib/app-store";
import { LEGAL_DOCS } from "@/lib/legal-content";

export default function Home() {
  const {
    view,
    openAdmin,
    startReport,
    openService,
    openAbout,
    openMap,
    openCluster,
    openWeekly,
    openPrivacy,
    openTerms,
    openGuidelines,
    openModerationPolicy,
  } = useApp();

  // Synchronize view on initial load if query params are present
  React.useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const viewParam = params.get("view");
    const reportId = params.get("reportId");

    if (viewParam === "admin" || reportId) {
      openAdmin();
    } else if (viewParam === "report") {
      startReport(params.get("service"));
    } else if (viewParam === "service" && params.get("slug")) {
      openService(params.get("slug")!, params.get("location"));
    } else if (viewParam === "map") {
      openMap(params.get("location"));
    } else if (viewParam === "cluster" && params.get("slug")) {
      openCluster(params.get("slug")!);
    } else if (viewParam === "weekly") {
      openWeekly();
    } else if (viewParam === "about") {
      openAbout();
    } else if (viewParam === "privacy") {
      openPrivacy();
    } else if (viewParam === "terms") {
      openTerms();
    } else if (viewParam === "guidelines") {
      openGuidelines();
    } else if (viewParam === "moderation-policy") {
      openModerationPolicy();
    }
  }, [
    openAdmin,
    startReport,
    openService,
    openMap,
    openCluster,
    openWeekly,
    openAbout,
    openPrivacy,
    openTerms,
    openGuidelines,
    openModerationPolicy,
  ]);

  // Render the active view. ViewTransition wraps the content and animates
  // exit/enter on `view` change. Header + Footer are OUTSIDE the transition.
  const renderView = () => {
    switch (view) {
      case "home":
        return <HomeView />;
      case "service":
        return <ServiceView />;
      case "report":
        return <ReportView />;
      case "map":
        return <BangladeshMapView />;
      case "cluster":
        return <IssueClusterView />;
      case "weekly":
        return <WeeklyReportView />;
      case "about":
        return <AboutView />;
      case "privacy":
        return <LegalView doc={LEGAL_DOCS.privacy} />;
      case "terms":
        return <LegalView doc={LEGAL_DOCS.terms} />;
      case "guidelines":
        return <LegalView doc={LEGAL_DOCS.guidelines} />;
      case "moderation-policy":
        return <LegalView doc={LEGAL_DOCS.moderation} />;
      case "admin":
        return <AdminView />;
      default:
        return <HomeView />;
    }
  };

  return (
    <>
      <Header />
      <main className="flex flex-1 flex-col">
        <ViewTransition viewKey={view}>
          {renderView()}
        </ViewTransition>
      </main>
      <Footer />
      <SupportPopup />
    </>
  );
}
