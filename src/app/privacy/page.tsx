import type { Metadata } from "next";
import { LegalView } from "@/components/jhamela/legal-view";
import { LEGAL_DOCS } from "@/lib/legal-content";

export const metadata: Metadata = {
  title: "গোপনীয়তা নীতি - Privacy Policy | JHAMELA",
  description: "ঝামেলা কীভাবে নাগরিকের সম্পূর্ণ পরিচয় গোপন রাখে এবং গোপনীয়তা রক্ষা করে।",
};

export default function PrivacyPage() {
  return (
    <div className="flex-1">
      <LegalView doc={LEGAL_DOCS.privacy} />
    </div>
  );
}
