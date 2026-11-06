import type { Metadata } from "next";
import { LegalView } from "@/components/jhamela/legal-view";
import { LEGAL_DOCS } from "@/lib/legal-content";

export const metadata: Metadata = {
  title: "মডারেশন পলিসি - Moderation Policy | JHAMELA",
  description: "ঝামেলায় জমা হওয়া রিপোর্ট যাচাই ও অনুমোদন প্রক্রিয়া এবং নিরপেক্ষতার নিশ্চয়তা।",
};

export default function ModerationPolicyPage() {
  return (
    <div className="flex-1">
      <LegalView doc={LEGAL_DOCS.moderation} />
    </div>
  );
}
