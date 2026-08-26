import type { Metadata } from "next";
import { BangladeshMapView } from "@/components/jhamela/bangladesh-map-view";

export const metadata: Metadata = {
  title: "বাংলাদেশ ঝামেলা ম্যাপ — জেলাভিত্তিক পাবলিক ইনটেলিজেন্স",
  description: "বাংলাদেশের ৮টি বিভাগ ও ৬৪টি জেলার বাস্তব ভোগান্তি, হয়রানি এবং গড় খরচের ইন্টারেক্টিভ ম্যাপ। Interactive public experience and friction map of Bangladesh.",
  openGraph: {
    title: "বাংলাদেশ ঝামেলা ম্যাপ | JHAMELA Map",
    description: "বাংলাদেশের ৮টি বিভাগ ও ৬৪টি জেলার নাগরিক অভিজ্ঞতা ও ঝামেলা স্কোর ম্যাপ।",
    url: "https://jhamela-gules.vercel.app/map",
  },
};

export default function MapPage() {
  return (
    <div className="flex-1">
      <BangladeshMapView />
    </div>
  );
}
