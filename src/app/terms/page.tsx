import type { Metadata } from "next";
import { LegalView } from "@/components/jhamela/legal-view";
import { LEGAL_DOCS } from "@/lib/legal-content";

export const metadata: Metadata = {
  title: "ব্যবহারের শর্তাবলি — Terms of Service | JHAMELA",
  description: "ঝামেলা প্ল্যাটফর্ম ব্যবহারের সাধারণ নিয়ম ও শর্তাবলি।",
};

export default function TermsPage() {
  return (
    <div className="flex-1">
      <LegalView doc={LEGAL_DOCS.terms} />
    </div>
  );
}
