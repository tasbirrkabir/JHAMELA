"use client";

import { Header } from "@/components/jhamela/header";
import { Footer } from "@/components/jhamela/footer";
import { HomeView } from "@/components/jhamela/home-view";
import { ServiceView } from "@/components/jhamela/service-view";
import { ReportView } from "@/components/jhamela/report-view";
import { AboutView } from "@/components/jhamela/about-view";
import { LegalView } from "@/components/jhamela/legal-view";
import { ModerationView as AdminView } from "@/components/jhamela/moderation-view";
import { useApp } from "@/lib/app-store";
import { LEGAL_DOCS } from "@/lib/legal-content";

export default function Home() {
  const { view } = useApp();

  return (
    <>
      <Header />
      <main className="flex flex-1 flex-col">
        {view === "home" && <HomeView />}
        {view === "service" && <ServiceView />}
        {view === "report" && <ReportView />}
        {view === "about" && <AboutView />}
        {view === "privacy" && <LegalView doc={LEGAL_DOCS.privacy} />}
        {view === "terms" && <LegalView doc={LEGAL_DOCS.terms} />}
        {view === "guidelines" && <LegalView doc={LEGAL_DOCS.guidelines} />}
        {view === "moderation-policy" && <LegalView doc={LEGAL_DOCS.moderation} />}
        {/* Admin view — internal only, NOT surfaced in public navigation.
            Accessible programmatically via openAdmin() but no public link. */}
        {view === "admin" && <AdminView />}
      </main>
      <Footer />
    </>
  );
}
