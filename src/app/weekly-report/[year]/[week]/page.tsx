import type { Metadata } from "next";
import { WeeklyReportView } from "@/components/jhamela/weekly-report-view";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ year: string; week: string }>;
}): Promise<Metadata> {
  const { year, week } = await params;
  const weekNum = week.replace(/^week-/, "");
  return {
    title: `বাংলাদেশ ঝামেলা রিপোর্ট (${year} - সপ্তাহ ${weekNum})`,
    description: `${year} সালের ${weekNum}তম সপ্তাহের গণঅভিজ্ঞতা ও ভোগান্তির সাপ্তাহিক সারসংক্ষেপ।`,
    openGraph: {
      title: `সাপ্তাহিক ঝামেলা রিপোর্ট (${year} - সপ্তাহ ${weekNum})`,
      description: `${year} সালের ${weekNum}তম সপ্তাহের বাংলাদেশ ঝামেলা রিপোর্ট।`,
      url: `https://jhamela-gules.vercel.app/weekly-report/${year}/${week}`,
    },
  };
}

export default function HistoricalWeeklyReportPage() {
  return (
    <div className="flex-1">
      <WeeklyReportView />
    </div>
  );
}
