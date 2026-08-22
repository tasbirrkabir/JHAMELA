// JHAMELA — i18n dictionary (source: PRD §32 Product Copy Foundation + UI needs)
// Bengali default, English supported. Persisted via cookie.
// Architecture note: env constraint = only `/` route is user-visible, so we use a
// cookie + context provider instead of next-intl locale-segment routing. This keeps
// the product bilingual and persistent without violating the route constraint.

export type Locale = "bn" | "en";

export const DEFAULT_LOCALE: Locale = "bn";
export const LOCALE_COOKIE = "jh_locale";
export const LOCALES: Locale[] = ["bn", "en"];

// Shared ZHAMELA copy (kept identical across locales — brand strings)
export const BRAND = {
  nameBn: "ঝামেলা",
  nameEn: "JHAMELA",
  primaryCtaBn: "ঝামেলা জেনে নিন।",
  primaryCtaEn: "Know the hassle before you go.",
};

type Dict = Record<string, string>;

const bn: Dict = {
  // Brand / hero
  "brand.tagline": "ঝামেলা জেনে নিন।",
  "brand.subtagline": "কোনো কাজ করার আগে, অন্যদের বাস্তব অভিজ্ঞতা জেনে নিন।",
  "brand.promise": "আপনার পরিচয় নয়, আপনার অভিজ্ঞতা গুরুত্বপূর্ণ।",
  "brand.awareness": "কিছু কাজ এতটা কঠিন হওয়ার কথা না।",
  "brand.description":
    "ঝামেলা একটি বেনামি গণঅভিজ্ঞতা ভিত্তিক তথ্য প্ল্যাটফর্ম। কোনো সরকারি বা বেসরকারি প্রতিষ্ঠানের সাথে এর কোনো সম্পর্ক নেই। এখানে সব তথ্য সাধারণ মানুষের জমানো অভিজ্ঞতা থেকে তৈরি।",

  // Nav
  "nav.home": "হোম",
  "nav.report": "নিজের ঝামেলা জানান",
  "nav.browse": "সেবা খুঁজুন",
  "nav.about": "ঝামেলা কী",
  "nav.moderate": "মডারেশন",
  "nav.lang": "EN",

  // Hero CTA
  "cta.search": "সেবা খুঁজে দেখুন",
  "cta.report": "নিজের ঝামেলা জানান",
  "cta.search.placeholder": "যেমনঃ পাসপোর্ট, এনআইডি, জন্ম সনদ...",
  "cta.location.placeholder": "এলাকা নির্বাচন করুন (ঐচ্ছিক)",
  "cta.search.button": "খুঁজুন",
  "cta.allServices": "সব সেবা দেখুন",
  "cta.submitAnonymous": "বেনামি জানান",

  // Search / discovery
  "search.title": "কী করতে চান?",
  "search.subtitle": "সেবা লিখে খুঁজুন — বাংলা বা ইংরেজিতে।",
  "search.noResults": "কিছু পাওয়া যায়নি। অন্য নামে চেষ্টা করুন।",
  "search.popular": "জনপ্রিয় সেবা",
  "search.recent": "সাম্প্রতিক",
  "search.trending": "এই মুহূর্তে ট্রেন্ডিং",
  "search.trending.tooltip": "সাম্প্রতিক অনুমোদিত অভিজ্ঞতার প্রবাহ ও মোট তথ্যের ভিত্তিতে সাজানো।",
  "search.trending.surging": "দ্রুত বাড়ছে",
  "search.trending.trending": "ট্রেন্ডিং",
  "search.trending.popular": "জনপ্রিয়",
  "search.trending.sparse": "তথ্য এখনও কম",
  "search.trending.reportsThisWeek": "এই সপ্তাহে {n}টি রিপোর্ট",
  "search.trending.noData": "তথ্য এখনও জমেনি। প্রথম অভিজ্ঞতা জানান।",
  "search.results": "অনুসন্ধান ফলাফল",
  "search.reports": "টি অভিজ্ঞতা",
  "search.noDataYet": "এখনও তথ্য নেই",

  // Service intelligence page
  "service.communityReported": "সম্প্রদায়ের রিপোর্টকৃত",
  "service.officialInfo": "সরকারি তথ্য",
  "service.lastUpdated": "সর্বশেষ হালনাগাদ",
  "service.reportCount": "মোট অভিজ্ঞতা",
  "service.medianCost": "গড় খরচ",
  "service.medianTime": "গড় সময়",
  "service.medianVisits": "গড় ভিজিট",
  "service.intermediaryRate": "মধ্যস্থতাকারী নির্ভরতা",
  "service.hassleLevel": "ঝামেলার মাত্রা",
  "service.reports": "অভিজ্ঞতা সমূহ",
  "service.share": "শেয়ার করুন",
  "service.back": "ফিরে যান",
  "service.officialLink": "সরকারি ওয়েবসাইট",
  "service.selectLocation": "এলাকা নির্বাচন",
  "service.allLocations": "সব এলাকা",
  "service.noReportsTitle": "এই সেবার জন্য এখনও কোনো অভিজ্ঞতা নেই",
  "service.noReportsBody":
    "আপনি প্রথম হতে পারেন। আপনার অভিজ্ঞতা জানালে অন্যরা উপকৃত হবে। একটি মাত্র অভিজ্ঞতা একটি তথ্যবিন্দু — কোনো চূড়ান্ত সিদ্ধান্ত নয়।",
  "service.beFirst": "প্রথম অভিজ্ঞতা জানান",

  // Sufficiency
  "sufficiency.insufficient": "তথ্য অপ্রতুল",
  "sufficiency.emerging": "তথ্য জমছে",
  "sufficiency.meaningful": "যথেষ্ট তথ্য",
  "sufficiency.insufficient.desc": "এই সেবার জন্য পর্যাপ্ত অভিজ্ঞতা জমেনি। নিচের তথ্য সূচনামাত্র।",
  "sufficiency.emerging.desc": "তথ্য জমছে। আরও অভিজ্ঞতা হলে পরিসংখ্যান আরও নির্ভরযোগ্য হবে।",
  "sufficiency.meaningful.desc": "যথেষ্ট সংখ্যক অভিজ্ঞতা থেকে পরিসংখ্যান তৈরি।",

  // Hassle levels
  "hassle.low": "কম ঝামেলা",
  "hassle.medium": "মাঝারি ঝামেলা",
  "hassle.high": "বেশি ঝামেলা",
  "hassle.notEnoughData": "পর্যাপ্ত তথ্য নেই",

  // Intermediary / dalal
  "dalal.title": "দালাল / মধ্যস্থতাকারী",
  "dalal.question": "দালাল বা মধ্যস্থতাকারী লেগেছিল কি?",
  "dalal.yes": "হ্যাঁ, লেগেছিল",
  "dalal.no": "না, নিজেই করেছি",
  "dalal.assisted": "পরিচিত/অন্য কেউ সাহায্য করেছে",
  "dalal.preferNot": "বলতে চাই না",
  "dalal.fee": "মধ্যস্থতাকারীর ফি (ঐচ্ছিক)",
  "dalal.reason": "কেন মধ্যস্থতাকারী নিয়েছিলেন? (ঐচ্ছিক)",
  "dalal.selfService": "নিজে করা সম্ভব ছিল বলে মনে হয়েছিল?",
  "dalal.selfService.yes": "হ্যাঁ",
  "dalal.selfService.no": "না",
  "dalal.selfService.unsure": "বুঝতে পারিনি",
  "dalal.rate": "{percent} অভিজ্ঞতায় মধ্যস্থতাকারী ব্যবহারের কথা উল্লেখ করা হয়েছে",
  "dalal.rateOf": "{percent} (মোট {count} অভিজ্ঞতা থেকে)",
  "dalal.disclaimer":
    "এই তথ্য সম্প্রদায়ের অভিজ্ঞতা থেকে। ঝামেলা কোনো মধ্যস্থতাকারী সুপারিশ করে না বা নির্দিষ্ট কাউকে চিহ্নিত করে না।",

  // Report form
  "report.title": "আপনার অভিজ্ঞতা জানান",
  "report.subtitle": "বেনামি অভিজ্ঞতা — কোনো নাম, ফোন বা ইমেইল লাগবে না।",
  "report.step.service": "কী করতে গিয়েছিলেন?",
  "report.step.location": "কোথায়?",
  "report.step.cost": "কত খরচ হয়েছে? (টাকা)",
  "report.step.time": "কতদিন লেগেছে?",
  "report.step.visits": "কতবার যেতে হয়েছে?",
  "report.step.dalal": "দালাল/মধ্যস্থতাকারী লেগেছিল কি?",
  "report.step.hassle": "কতটা ঝামেলা হয়েছে?",
  "report.step.extra": "অতিরিক্ত খরচ (ঐচ্ছিক)",
  "report.step.experience": "অতিরিক্ত অভিজ্ঞতা (ঐচ্ছিক)",
  "report.step.evidence": "প্রমাণ যুক্ত করুন (ঐচ্ছিক)",
  "report.experience.placeholder": "যা ঘটেছিল তা সংক্ষেপে লিখুন। ব্যক্তিগত তথ্য বা কারো নাম দেবেন না।",
  "report.experience.warn":
    "দয়া করে কারো নাম, ফোন নম্বর, ঠিকানা বা ব্যক্তিগত তথ্য লিখবেন না। ঝামেলা ধরা পড়লে সেগুলো মুছে ফেলা হবে।",
  "report.evidence.warn":
    "সংবেদনশীল ব্যক্তিগত কাগজপত্র আপলোড করবেন না। শুধুমাত্র রসিদ, টোকেন বা ফি-স্লিপ জাতীয় কাগজ।",
  "report.hassle.1": "১ - খুব সহজ",
  "report.hassle.2": "২ - সহজ",
  "report.hassle.3": "৩ - মাঝারি",
  "report.hassle.4": "৪ - কঠিন",
  "report.hassle.5": "৫ - অত্যন্ত কঠিন",
  "report.cost.help": "মোট খরচ (অফিসিয়াল + অতিরিক্ত)। নিশ্চিত না হলে আনুমানিক দিন।",
  "report.review": "পর্যালোচনা",
  "report.submit": "বেনামি জমা দিন",
  "report.submitting": "জমা হচ্ছে...",
  "report.next": "পরবর্তী",
  "report.prev": "পূর্ববর্তী",
  "report.skip": "এড়িয়ে যান",
  "report.confirm": "অভিজ্ঞতা জমা দিন",
  "report.success.title": "ধন্যবাদ! আপনার অভিজ্ঞতা জমা হয়েছে।",
  "report.success.body":
    "আপনার অভিজ্ঞতা যাচাইয়ের পর সবার জন্য প্রকাশ করা হবে। একটি মাত্র অভিজ্ঞতা একটি তথ্যবিন্দু — একা এটি কোনো চূড়ান্ত সিদ্ধান্ত নয়।",
  "report.success.another": "আরেকটি জানান",
  "report.success.done": "সম্পন্ন",
  "report.error.title": "জমা দেওয়া যায়নি",
  "report.error.generic": "কিছু একটা সমস্যা হয়েছে। আবার চেষ্টা করুন।",
  "report.error.rateLimit": "খুব বেশি বার চেষ্টা করেছেন। কিছুক্ষণ পরে আবার চেষ্টা করুন।",
  "report.error.duplicate": "এই অভিজ্ঞতা আগেই জমা হয়েছে বলে মনে হচ্ছে।",
  "report.error.validation": "কিছু তথ্য ঠিক নয়। দয়া করে আবার দেখুন।",
  "report.error.bot": "বট যাচাই ব্যর্থ হয়েছে। আবার চেষ্টা করুন।",
  "report.selected": "নির্বাচিত",
  "report.selectService": "সেবা নির্বাচন করুন",
  "report.selectLocation": "এলাকা নির্বাচন করুন",
  "report.selectServiceSearch": "সেবা খুঁজুন...",
  "report.selectLocationSearch": "এলাকা খুঁজুন...",
  "report.costUnit": "৳",
  "report.daysUnit": "দিন",
  "report.visitsUnit": "বার",
  "report.other": "অন্যান্য",
  "report.service.other": "আমার সেবা এখানে নেই",
  "report.location.other": "আমার এলাকা এখানে নেই",
  "report.service.other.placeholder": "সেবার নাম লিখুন (যেমনঃ পাসপোর্টের হারানো বই পুনরুদ্ধার)",
  "report.location.other.placeholder": "এলাকা / অফিসের নাম লিখুন (যেমনঃ রাজশাহী পাসপোর্ট অফিস)",
  "report.service.other.help": "আপনার সেবা তালিকায় না থাকলে নাম লিখে দিন। ব্যক্তিগত তথ্য দেবেন না।",
  "report.location.other.help": "যেখানে অভিজ্ঞতা হয়েছে সেটি লিখুন। নির্দিষ্ট ব্যক্তির নাম দেবেন না।",
  "report.manual.text": "নিজের লিখে দিন",

  // Report card
  "card.evidence": "প্রমাণ যুক্ত",
  "card.communityReport": "সম্প্রদায়ের অভিজ্ঞতা",
  "card.relativeTime.days": "{n} দিন আগে",
  "card.relativeTime.weeks": "{n} সপ্তাহ আগে",
  "card.relativeTime.months": "{n} মাস আগে",
  "card.relativeTime.recent": "সম্প্রতি",
  "card.cost": "খরচ",
  "card.time": "সময়",
  "card.visits": "ভিজিট",
  "card.dalal": "মধ্যস্থতাকারী",

  // Self-service vs intermediary comparison
  "compare.title": "নিজে বনাম মধ্যস্থতাকারী",
  "compare.subtitle": "সম্প্রদায়ের অভিজ্ঞতা থেকে বর্ণনামূলক তুলনা। মধ্যস্থতাকারী ব্যবহারের সুপারিশ নয়।",
  "compare.self": "নিজে করেছি",
  "compare.intermediary": "মধ্যস্থতাকারী",
  "compare.notEnough": "তুলনার জন্য পর্যাপ্ত তথ্য নেই",

  // Categories
  "category.all": "সব বিভাগ",
  "category.title": "বিভাগ অনুযায়ী",

  // Share
  "share.title": "শেয়ার করুন",
  "share.copied": "কপি হয়েছে",
  "share.copy": "লিঙ্ক কপি",

  // Footer
  "footer.tagline": "ঝামেলা জেনে নিন।",
  "footer.about": "ঝামেলা সম্পর্কে",
  "footer.privacy": "গোপনীয়তা নীতি",
  "footer.terms": "ব্যবহারের শর্তাবলী",
  "footer.guidelines": "অভিজ্ঞতা জানানোর নিয়ম",
  "footer.moderation": "মডারেশন নীতি",
  "footer.disclaimer":
    "ঝামেলা একটি স্বাধীন, বেনামি গণঅভিজ্ঞতা প্ল্যাটফর্ম। কোনো সরকারি বা বেসরকারি প্রতিষ্ঠানের সাথে এর সম্পর্ক নেই। এখানকার তথ্য সম্প্রদায়ের অভিজ্ঞতা থেকে — নির্দিষ্ট ব্যক্তি বা প্রতিষ্ঠানের বিরুদ্ধে অভিযোগ হিসেবে বিবেচ্য নয়।",
  "footer.copyright": "© {year} ঝামেলা। বাংলাদেশের জন্য।",

  // Trust / moderation
  "mod.title": "মডারেশন ড্যাশবোর্ড",
  "mod.subtitle": "অভ্যন্তরীণ ব্যবহারের জন্য।",
  "mod.queue": "অপেক্ষমাণ অভিজ্ঞতা",
  "mod.approved": "অনুমোদিত",
  "mod.rejected": "প্রত্যাখ্যাত",
  "mod.hidden": "লুকানো",
  "mod.needsReview": "পর্যালোচনা প্রয়োজন",
  "mod.all": "সব",
  "mod.approve": "অনুমোদন",
  "mod.reject": "প্রত্যাখ্যান",
  "mod.hide": "লুকান",
  "mod.viewReport": "বিস্তারিত",
  "mod.riskFlags": "ঝুঁকি সংকেত",
  "mod.noReports": "এই অবস্থায় কোনো অভিজ্ঞতা নেই।",
  "mod.accessDenied": "প্রবেশাধিকার নেই",
  "mod.login": "মডারেটর লগইন",
  "mod.password": "অ্যাক্সেস কোড",
  "mod.enter": "প্রবেশ",
  "mod.stats.total": "মোট",
  "mod.stats.pending": "অপেক্ষমাণ",
  "mod.stats.approved": "অনুমোদিত",
  "mod.stats.today": "আজ",

  // Common
  "common.optional": "ঐচ্ছিক",
  "common.required": "প্রয়োজন",
  "common.loading": "লোড হচ্ছে...",
  "common.error": "ত্রুটি",
  "common.retry": "আবার চেষ্টা করুন",
  "common.close": "বন্ধ",
  "common.cancel": "বাতিল",
  "common.yes": "হ্যাঁ",
  "common.no": "না",
  "common.bdt": "৳",
  "common.notEnoughData": "পর্যাপ্ত তথ্য নেই",
  "common.dataPoint": "তথ্যবিন্দু",
  "common.ofReports": "{count} অভিজ্ঞতা থেকে",
  "common.singleReport": "১টি অভিজ্ঞতা",
  "common.viewMore": "আরও দেখুন",
  "common.viewAll": "সব দেখুন",

  // About section
  "about.title": "ঝামেলা কী?",
  "about.body1":
    "ঝামেলা একটি বেনামি গণঅভিজ্ঞতা ভিত্তিক তথ্য প্ল্যাটফর্ম। কোনো কাজ করতে যাওয়ার আগে অন্যরা কী অভিজ্ঞতা পেয়েছে তা জেনে নিন।",
  "about.body2":
    "খরচ, সময়, কতবার যেতে হয়েছে, কাগজপত্র, মধ্যস্থতাকারীর ওপর নির্ভরতা — সব এক জায়গায়, বেনামিভাবে।",
  "about.principle1": "বেনামি — কোনো অ্যাকাউন্ট বা পরিচয় লাগে না",
  "about.principle2": "সম্প্রদায়ের অভিজ্ঞতা — কোনো সরকারি সিদ্ধান্ত নয়",
  "about.principle3": "ধরা পড়া ব্যক্তিকে নয়, ধরা পড়া প্যাটার্ন জানায়",
  "about.principle4": "একটি অভিজ্ঞতা একটি তথ্যবিন্দু, কোনো চূড়ান্ত সিদ্ধান্ত নয়",

  // Legal / info pages
  "legal.privacy.title": "গোপনীয়তা নীতি",
  "legal.privacy.updated": "সর্বশেষ হালনাগাদ",
  "legal.terms.title": "ব্যবহারের শর্তাবলী",
  "legal.guidelines.title": "অভিজ্ঞতা জানানোর নিয়ম",
  "legal.moderation.title": "মডারেশন নীতি",
  "legal.back": "ফিরে যান",
  "legal.contact": "যোগাযোগ",
  "legal.toc": "বিষয়বস্তু",
  "legal.section": "ধারা",
};

const en: Dict = {
  "brand.tagline": "Know the hassle before you go.",
  "brand.subtagline": "See what others experienced, before you go to get it done.",
  "brand.promise": "Your experience matters, not your identity.",
  "brand.awareness": "Some tasks should not be this hard.",
  "brand.description":
    "JHAMELA is an anonymous, community-experience intelligence platform. It is not affiliated with any government or private institution. All data here is aggregated from ordinary people's experiences.",

  "nav.home": "Home",
  "nav.report": "Share your hassle",
  "nav.browse": "Find a service",
  "nav.about": "About JHAMELA",
  "nav.moderate": "Moderation",
  "nav.lang": "বাংলা",

  "cta.search": "Find a service",
  "cta.report": "Share your hassle",
  "cta.search.placeholder": "e.g. Passport, NID, Birth certificate...",
  "cta.location.placeholder": "Select location (optional)",
  "cta.search.button": "Search",
  "cta.allServices": "Browse all services",
  "cta.submitAnonymous": "Submit anonymously",

  "search.title": "What are you trying to get done?",
  "search.subtitle": "Type a service — in Bangla or English.",
  "search.noResults": "Nothing found. Try another name.",
  "search.popular": "Popular services",
  "search.recent": "Recent",
  "search.trending": "Trending now",
  "search.trending.tooltip": "Ranked by recent approved reports and overall data volume.",
  "search.trending.surging": "Surging",
  "search.trending.trending": "Trending",
  "search.trending.popular": "Popular",
  "search.trending.sparse": "Limited data",
  "search.trending.reportsThisWeek": "{n} reports this week",
  "search.trending.noData": "No data yet. Be the first to share.",
  "search.results": "Search results",
  "search.reports": "reports",
  "search.noDataYet": "No data yet",

  "service.communityReported": "Community-reported",
  "service.officialInfo": "Official info",
  "service.lastUpdated": "Last updated",
  "service.reportCount": "Total reports",
  "service.medianCost": "Median cost",
  "service.medianTime": "Median time",
  "service.medianVisits": "Median visits",
  "service.intermediaryRate": "Intermediary dependency",
  "service.hassleLevel": "Hassle level",
  "service.reports": "Experiences",
  "service.share": "Share",
  "service.back": "Back",
  "service.officialLink": "Official website",
  "service.selectLocation": "Select location",
  "service.allLocations": "All locations",
  "service.noReportsTitle": "No reports for this service yet",
  "service.noReportsBody":
    "You could be the first. Your experience will help others. A single report is a data point, not a verdict.",
  "service.beFirst": "Be the first to report",

  "sufficiency.insufficient": "Insufficient data",
  "sufficiency.emerging": "Emerging data",
  "sufficiency.meaningful": "Meaningful data",
  "sufficiency.insufficient.desc": "Not enough reports for this service. Figures below are indicative only.",
  "sufficiency.emerging.desc": "Data is growing. Statistics will become more reliable as more reports come in.",
  "sufficiency.meaningful.desc": "Statistics derived from a sufficient number of reports.",

  "hassle.low": "Low hassle",
  "hassle.medium": "Medium hassle",
  "hassle.high": "High hassle",
  "hassle.notEnoughData": "Not enough data",

  "dalal.title": "Intermediary / dalal",
  "dalal.question": "Did you use an intermediary (dalal)?",
  "dalal.yes": "Yes, I used one",
  "dalal.no": "No, I did it myself",
  "dalal.assisted": "A known person / someone else helped",
  "dalal.preferNot": "Prefer not to say",
  "dalal.fee": "Intermediary fee (optional)",
  "dalal.reason": "Why did you use an intermediary? (optional)",
  "dalal.selfService": "Did self-service seem possible?",
  "dalal.selfService.yes": "Yes",
  "dalal.selfService.no": "No",
  "dalal.selfService.unsure": "Unsure",
  "dalal.rate": "{percent} of reports mentioned using an intermediary",
  "dalal.rateOf": "{percent} (of {count} reports)",
  "dalal.disclaimer":
    "This is from community experience. JHAMELA does not recommend intermediaries or target specific individuals.",

  "report.title": "Share your experience",
  "report.subtitle": "Anonymous report — no name, phone, or email required.",
  "report.step.service": "What were you trying to get done?",
  "report.step.location": "Where?",
  "report.step.cost": "How much did it cost? (Taka)",
  "report.step.time": "How many days did it take?",
  "report.step.visits": "How many visits?",
  "report.step.dalal": "Did you use an intermediary (dalal)?",
  "report.step.hassle": "How much hassle?",
  "report.step.extra": "Extra cost (optional)",
  "report.step.experience": "Additional experience (optional)",
  "report.step.evidence": "Attach evidence (optional)",
  "report.experience.placeholder": "Briefly describe what happened. Do not include personal info or names.",
  "report.experience.warn":
    "Please do not include anyone's name, phone number, address, or personal info. Such content will be removed.",
  "report.evidence.warn":
    "Do not upload sensitive personal documents. Only receipts, tokens, or fee slips.",
  "report.hassle.1": "1 - Very easy",
  "report.hassle.2": "2 - Easy",
  "report.hassle.3": "3 - Moderate",
  "report.hassle.4": "4 - Hard",
  "report.hassle.5": "5 - Extremely hard",
  "report.cost.help": "Total cost (official + extra). Approximate if unsure.",
  "report.review": "Review",
  "report.submit": "Submit anonymously",
  "report.submitting": "Submitting...",
  "report.next": "Next",
  "report.prev": "Back",
  "report.skip": "Skip",
  "report.confirm": "Submit report",
  "report.success.title": "Thank you! Your report was submitted.",
  "report.success.body":
    "Your report will be published for everyone after review. A single report is a data point, not a verdict.",
  "report.success.another": "Submit another",
  "report.success.done": "Done",
  "report.error.title": "Submission failed",
  "report.error.generic": "Something went wrong. Please try again.",
  "report.error.rateLimit": "Too many attempts. Please try again later.",
  "report.error.duplicate": "This report looks like a duplicate of an earlier one.",
  "report.error.validation": "Some fields are invalid. Please check again.",
  "report.error.bot": "Bot verification failed. Please try again.",
  "report.selected": "Selected",
  "report.selectService": "Select a service",
  "report.selectLocation": "Select a location",
  "report.selectServiceSearch": "Search services...",
  "report.selectLocationSearch": "Search locations...",
  "report.costUnit": "৳",
  "report.daysUnit": "days",
  "report.visitsUnit": "visits",
  "report.other": "Other",
  "report.service.other": "My service isn't listed",
  "report.location.other": "My location isn't listed",
  "report.service.other.placeholder": "Type the service name (e.g. Lost passport book recovery)",
  "report.location.other.placeholder": "Type the area / office (e.g. Rajshahi passport office)",
  "report.service.other.help": "If your service isn't in the list, type it here. No personal info.",
  "report.location.other.help": "Type where the experience happened. Don't name specific individuals.",
  "report.manual.text": "Type your own",

  "card.evidence": "Evidence attached",
  "card.communityReport": "Community report",
  "card.relativeTime.days": "{n}d ago",
  "card.relativeTime.weeks": "{n}w ago",
  "card.relativeTime.months": "{n}mo ago",
  "card.relativeTime.recent": "Recently",
  "card.cost": "Cost",
  "card.time": "Time",
  "card.visits": "Visits",
  "card.dalal": "Intermediary",

  "compare.title": "Self-service vs intermediary",
  "compare.subtitle": "Descriptive comparison from community experience. Not an endorsement of intermediaries.",
  "compare.self": "Did it myself",
  "compare.intermediary": "Used intermediary",
  "compare.notEnough": "Not enough data to compare",

  "category.all": "All categories",
  "category.title": "By category",

  "share.title": "Share",
  "share.copied": "Copied",
  "share.copy": "Copy link",

  "footer.tagline": "Know the hassle before you go.",
  "footer.about": "About JHAMELA",
  "footer.privacy": "Privacy policy",
  "footer.terms": "Terms of use",
  "footer.guidelines": "Reporting guidelines",
  "footer.moderation": "Moderation policy",
  "footer.disclaimer":
    "JHAMELA is an independent, anonymous community-experience platform. It is not affiliated with any government or private institution. Data here comes from community experience and should not be treated as an accusation against any specific person or institution.",
  "footer.copyright": "© {year} JHAMELA. Made for Bangladesh.",

  "mod.title": "Moderation dashboard",
  "mod.subtitle": "Internal use only.",
  "mod.queue": "Pending reports",
  "mod.approved": "Approved",
  "mod.rejected": "Rejected",
  "mod.hidden": "Hidden",
  "mod.needsReview": "Needs review",
  "mod.all": "All",
  "mod.approve": "Approve",
  "mod.reject": "Reject",
  "mod.hide": "Hide",
  "mod.viewReport": "Details",
  "mod.riskFlags": "Risk signals",
  "mod.noReports": "No reports in this state.",
  "mod.accessDenied": "Access denied",
  "mod.login": "Moderator login",
  "mod.password": "Access code",
  "mod.enter": "Enter",
  "mod.stats.total": "Total",
  "mod.stats.pending": "Pending",
  "mod.stats.approved": "Approved",
  "mod.stats.today": "Today",

  "common.optional": "optional",
  "common.required": "required",
  "common.loading": "Loading...",
  "common.error": "Error",
  "common.retry": "Try again",
  "common.close": "Close",
  "common.cancel": "Cancel",
  "common.yes": "Yes",
  "common.no": "No",
  "common.bdt": "৳",
  "common.notEnoughData": "Not enough data",
  "common.dataPoint": "data point",
  "common.ofReports": "of {count} reports",
  "common.singleReport": "1 report",
  "common.viewMore": "View more",
  "common.viewAll": "View all",

  "about.title": "What is JHAMELA?",
  "about.body1":
    "JHAMELA is an anonymous, community-experience intelligence platform. Before you go to get something done, see what others experienced.",
  "about.body2":
    "Cost, time, number of visits, paperwork, intermediary dependency — all in one place, anonymously.",
  "about.principle1": "Anonymous — no account or identity required",
  "about.principle2": "Community experience — not a government verdict",
  "about.principle3": "Reports patterns, not targeted individuals",
  "about.principle4": "A single report is a data point, not a verdict",

  // Legal / info pages
  "legal.privacy.title": "Privacy Policy",
  "legal.privacy.updated": "Last updated",
  "legal.terms.title": "Terms of Use",
  "legal.guidelines.title": "Reporting Guidelines",
  "legal.moderation.title": "Moderation Policy",
  "legal.back": "Back",
  "legal.contact": "Contact",
  "legal.toc": "Contents",
  "legal.section": "Section",
};

export const dictionaries: Record<Locale, Dict> = { bn, en };

export function translate(locale: Locale, key: string, params?: Record<string, string | number>): string {
  const dict = dictionaries[locale] ?? bn;
  let str = dict[key] ?? bn[key] ?? key;
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      str = str.replaceAll(`{${k}}`, String(v));
    }
  }
  return str;
}
