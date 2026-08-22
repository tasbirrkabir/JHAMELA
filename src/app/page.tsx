"use client";

import { Header } from "@/components/jhamela/header";
import { Footer } from "@/components/jhamela/footer";
import { HomeView } from "@/components/jhamela/home-view";
import { ServiceView } from "@/components/jhamela/service-view";
import { ReportView } from "@/components/jhamela/report-view";
import { AboutView } from "@/components/jhamela/about-view";
import { ModerationView } from "@/components/jhamela/moderation-view";
import { useApp } from "@/lib/app-store";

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
        {view === "moderation" && <ModerationView />}
      </main>
      <Footer />
    </>
  );
}
