"use client";

import { Header } from "@/components/jhamela/header";
import { Footer } from "@/components/jhamela/footer";
import { HomeView } from "@/components/jhamela/home-view";
import { ServiceView } from "@/components/jhamela/service-view";
import { ReportView } from "@/components/jhamela/report-view";
import { AboutView } from "@/components/jhamela/about-view";
import { LegalView } from "@/components/jhamela/legal-view";
import { ModerationView as AdminView } from "@/components/jhamela/moderation-view";
import { ViewTransition } from "@/components/jhamela/view-transition";
import { useApp } from "@/lib/app-store";
import { LEGAL_DOCS } from "@/lib/legal-content";

export default function Home() {
  const { view } = useApp();

  // Render the active view. ViewTransition wraps the content and animates
  // exit/enter on `view` change. Header + Footer are OUTSIDE the transition
  // so persistent chrome stays stable (no jump, no flash).
  const renderView = () => {
    switch (view) {
      case "home": return <HomeView />;
      case "service": return <ServiceView />;
      case "report": return <ReportView />;
      case "about": return <AboutView />;
      case "privacy": return <LegalView doc={LEGAL_DOCS.privacy} />;
      case "terms": return <LegalView doc={LEGAL_DOCS.terms} />;
      case "guidelines": return <LegalView doc={LEGAL_DOCS.guidelines} />;
      case "moderation-policy": return <LegalView doc={LEGAL_DOCS.moderation} />;
      // Admin view — internal only, NOT surfaced in public navigation.
      case "admin": return <AdminView />;
      default: return <HomeView />;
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
    </>
  );
}
