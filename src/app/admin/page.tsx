"use client";

import * as React from "react";
import { ModerationView } from "@/components/jhamela/moderation-view";

export default function AdminPage() {
  return (
    <div className="flex-1">
      <React.Suspense fallback={<div className="flex-1 p-8 text-center">Loading Admin Panel...</div>}>
        <ModerationView />
      </React.Suspense>
    </div>
  );
}
