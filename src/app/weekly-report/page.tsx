import type { Metadata } from "next";
import { WeeklyReportView } from "@/components/jhamela/weekly-report-view";

export const metadata: Metadata = {
  title: "বাংলাদেশ ঝামেলা সাপ্তাহিক রিপোর্ট - Weekly Intelligence",
  description: "গত ৭ দিনের গণঅভিজ্ঞতা, শীর্ষ সমস্যা, হয়রানির ধরন এবং সর্বোচ্চ ভোগান্তির জেলার তথ্য-ভিত্তিক সারসংক্ষেপ।",
  openGraph: {
    title: "বাংলাদেশ ঝামেলা সাপ্তাহিক রিপোর্ট | Weekly Jhamela Report",
    description: "গত ৭ দিনের নাগরিক ভোগান্তির তথ্য-ভিত্তিক সাপ্তাহিক ইনটেলিজেন্স।",
    url: "https://jhamela-gules.vercel.app/weekly-report",
  },
};

export default function WeeklyReportPage() {
  return (
    <div className="flex-1">
      <WeeklyReportView />
    </div>
  );
}
