import type { Metadata } from "next";
import { ReportView } from "@/components/jhamela/report-view";

export const metadata: Metadata = {
  title: "নিজের ঝামেলা জানান — ১০০% বেনামি রিপোর্ট | JHAMELA",
  description: "কোনো সাইন আপ ছাড়াই ১০০% বেনামে যেকোনো সরকারি বা বেসরকারি সেবার ভোগান্তি, অতিরিক্ত খরচ ও দালালের অভিজ্ঞতা জানান।",
  openGraph: {
    title: "নিজের ঝামেলা জানান — ১০০% বেনামি | JHAMELA",
    description: "কোনো ব্যক্তিগত তথ্য ছাড়াই নাগরিক সেবার অভিজ্ঞতা শেয়ার করুন।",
    url: "https://jhamela-gules.vercel.app/share",
  },
};

export default function SharePage() {
  return (
    <div className="flex-1">
      <ReportView />
    </div>
  );
}
