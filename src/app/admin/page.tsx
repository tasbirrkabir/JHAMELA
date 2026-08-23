"use client";

import * as React from "react";
import { Header } from "@/components/jhamela/header";
import { Footer } from "@/components/jhamela/footer";
import { ModerationView } from "@/components/jhamela/moderation-view";

export default function AdminPage() {
  return (
    <>
      <Header />
      <main className="flex flex-1 flex-col">
        <React.Suspense fallback={<div className="flex-1 p-8 text-center">Loading Admin Panel...</div>}>
          <ModerationView />
        </React.Suspense>
      </main>
      <Footer />
    </>
  );
}
