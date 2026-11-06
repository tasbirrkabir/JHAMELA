import type { Metadata } from "next";
import { LegalView } from "@/components/jhamela/legal-view";
import { LEGAL_DOCS } from "@/lib/legal-content";

export const metadata: Metadata = {
  title: "কমিউনিটি নীতিমালা - Community Guidelines | JHAMELA",
  description: "ঝামেলায় অভিজ্ঞতা শেয়ারের সময় ব্যক্তি আক্রমণ পরিহার এবং সত্যনিষ্ঠ তথ্য প্রকাশের নিয়মাবলি।",
};

export default function GuidelinesPage() {
  return (
    <div className="flex-1">
      <LegalView doc={LEGAL_DOCS.guidelines} />
    </div>
  );
}
