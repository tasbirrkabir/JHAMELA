import type { Metadata } from "next";
import { AboutView } from "@/components/jhamela/about-view";

export const metadata: Metadata = {
  title: "সম্পর্কে — ঝামেলা JHAMELA",
  description: "ঝামেলা কী, কেন এবং কীভাবে কাজ করে। শতভাগ বেনামি, স্বচ্ছ এবং নাগরিক-চালিত অভিজ্ঞতা ও ইনটেলিজেন্স প্ল্যাটফর্ম।",
  openGraph: {
    title: "সম্পর্কে | About JHAMELA",
    description: "ঝামেলা একটি বেনামি গণঅভিজ্ঞতা ভিত্তিক তথ্য প্ল্যাটফর্ম।",
    url: "https://jhamela-gules.vercel.app/about",
  },
};

export default function AboutPage() {
  return (
    <div className="flex-1">
      <AboutView />
    </div>
  );
}
