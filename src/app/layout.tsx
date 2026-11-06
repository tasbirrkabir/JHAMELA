import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { LocaleProvider } from "@/components/locale-provider";
import { ThemeProvider } from "@/components/theme-provider";
import { SmoothScrollProvider } from "@/components/jhamela/smooth-scroll-provider";
import { JsonLd } from "@/components/jhamela/json-ld";
import { getHomepageJsonLd } from "@/lib/geo-metadata";
import { Toaster } from "@/components/ui/toaster";
import { Header } from "@/components/jhamela/header";
import { Footer } from "@/components/jhamela/footer";
import { SupportPopup } from "@/components/jhamela/support-popup";

const atma = localFont({
  src: [
    { path: "./fonts/atma/Atma-Regular.ttf", weight: "400", style: "normal" },
    { path: "./fonts/atma/Atma-SemiBold.ttf", weight: "600", style: "normal" },
    { path: "./fonts/atma/Atma-Bold.ttf", weight: "700", style: "normal" },
  ],
  variable: "--font-atma",
  display: "swap",
});

const hindSiliguri = localFont({
  src: [
    { path: "./fonts/hind-siliguri/HindSiliguri-Regular.ttf", weight: "400", style: "normal" },
    { path: "./fonts/hind-siliguri/HindSiliguri-Medium.ttf", weight: "500", style: "normal" },
    { path: "./fonts/hind-siliguri/HindSiliguri-SemiBold.ttf", weight: "600", style: "normal" },
    { path: "./fonts/hind-siliguri/HindSiliguri-Bold.ttf", weight: "700", style: "normal" },
  ],
  variable: "--font-hind-siliguri",
  display: "swap",
});

const bricolage = localFont({
  src: [
    { path: "./fonts/bricolage/BricolageGrotesque-Regular.ttf", weight: "400", style: "normal" },
    { path: "./fonts/bricolage/BricolageGrotesque-Medium.ttf", weight: "500", style: "normal" },
    { path: "./fonts/bricolage/BricolageGrotesque-SemiBold.ttf", weight: "600", style: "normal" },
    { path: "./fonts/bricolage/BricolageGrotesque-Bold.ttf", weight: "700", style: "normal" },
  ],
  variable: "--font-bricolage",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://jhamela-gules.vercel.app"),
  title: {
    default: "ঝামেলা - ঝামেলা জেনে নিন। | JHAMELA",
    template: "%s | ঝামেলা JHAMELA",
  },
  description:
    "ঝামেলা একটি বেনামি গণঅভিজ্ঞতা ভিত্তিক তথ্য প্ল্যাটফর্ম। কোনো কাজ করতে যাওয়ার আগে খরচ, সময়, ভিজিট ও মধ্যস্থতাকারী নির্ভরতা জেনে নিন। Anonymous public-experience intelligence for Bangladesh.",
  keywords: [
    "ঝামেলা",
    "JHAMELA",
    "Bangladesh",
    "passport",
    "NID",
    "birth certificate",
    "driving licence",
    "পাসপোর্ট",
    "জাতীয় পরিচয়পত্র",
    "জন্ম নিবন্ধন",
    "ড্রাইভিং লাইসেন্স",
    "public service",
    "anonymous",
    "dalal",
  ],
  authors: [{ name: "JHAMELA" }],
  icons: {
    icon: [{ url: "/brand/jhamela-mark.svg", type: "image/svg+xml" }],
    apple: [{ url: "/brand/jhamela-mark.svg" }],
    shortcut: [{ url: "/brand/jhamela-mark.svg" }],
  },
  openGraph: {
    title: "ঝামেলা - ঝামেলা জেনে নিন।",
    description: "বাংলাদেশের জন্য বেনামি গণঅভিজ্ঞতা ভিত্তিক তথ্য প্ল্যাটফর্ম।",
    type: "website",
    locale: "bn_BD",
    alternateLocale: "en_US",
    images: [{ url: "/brand/og-default.svg", width: 1200, height: 630, alt: "ঝামেলা - JHAMELA" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "ঝামেলা - JHAMELA",
    description: "Know the hassle before you go. Anonymous public-experience intelligence for Bangladesh.",
    images: ["/brand/og-default.svg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="bn" suppressHydrationWarning>
      <head>
        <JsonLd data={getHomepageJsonLd()} />
      </head>
      <body
        className={`${atma.variable} ${hindSiliguri.variable} ${bricolage.variable} antialiased`}
      >
        <ThemeProvider>
          <LocaleProvider>
            <SmoothScrollProvider>
              <div className="flex min-h-screen flex-col bg-[var(--bg-canvas)] text-[var(--fg-primary)]">
                <Header />
                <main className="flex flex-1 flex-col">
                  {children}
                </main>
                <Footer />
                <SupportPopup />
              </div>
              <Toaster />
            </SmoothScrollProvider>
          </LocaleProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
