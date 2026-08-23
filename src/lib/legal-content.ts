// JHAMELA — legal/info page content (bilingual).
// Real, substantive content per SECURITY_PRIVACY.md, MODERATION.md, PRD §27.
// Designed so the content blocks can later be moved to path-based routes unchanged.

export interface LegalSection {
  id: string;
  titleBn: string;
  titleEn: string;
  bodyBn: string[];
  bodyEn: string[];
}

export interface LegalDoc {
  key: "privacy" | "terms" | "guidelines" | "moderation";
  introBn: string;
  introEn: string;
  sections: LegalSection[];
}

const LAST_UPDATED = "২০২৬-০৮-২২"; // bn will format; en uses ISO

// ---------------------------------------------------------------------------
export const PRIVACY_DOC: LegalDoc = {
  key: "privacy",
  introBn:
    "ঝামেলা বেনামি গণঅভিজ্ঞতা ভিত্তিক একটি প্ল্যাটফর্ম। এই নীতি ব্যাখ্যা করে আমরা কী সংগ্রহ করি, কী সংগ্রহ করি না, এবং কীভাবে আপনার গোপনীয়তা রক্ষা করি।",
  introEn:
    "JHAMELA is an anonymous community-experience platform. This policy explains what we collect, what we do not collect, and how we protect your privacy.",
  sections: [
    {
      id: "anonymous",
      titleBn: "বেনামি রিপোর্টিং",
      titleEn: "Anonymous reporting",
      bodyBn: [
        "ঝামেলায় অভিজ্ঞতা জমা দিতে কোনো অ্যাকাউন্ট, নাম, ফোন নম্বর বা ইমেইল লাগে না।",
        "প্রকাশ্য পণ্যে রিপোর্টারের পরিচয় কখনো দৃশ্যমান হয় না।",
        "বেনামি মানেই অপরিমেয় নয় — সিস্টেমের প্রতারণা প্রতিরোধের জন্য সীমিত প্রযুক্তিগত সংকেত প্রক্রিয়া করা হয়, কিন্তু সেগুলো প্রকাশ্যে আসে না এবং নির্দিষ্ট সময় পরে মুছে ফেলা হয়।",
      ],
      bodyEn: [
        "Submitting an experience on JHAMELA requires no account, name, phone number, or email.",
        "Reporter identity is never visible in the public product.",
        "Anonymous does not mean unaccountable — limited technical signals are processed for abuse prevention, but they are never displayed publicly and are deleted after a defined retention window.",
      ],
    },
    {
      id: "collected",
      titleBn: "আমরা কী সংগ্রহ করি",
      titleEn: "What we collect",
      bodyBn: [
        "আপনার দেওয়া সেবা, এলাকা, খরচ, সময়, ভিজিট সংখ্যা, মধ্যস্থতাকারী অবস্থা, ঝামেলার মাত্রা এবং ঐচ্ছিক অভিজ্ঞতা টেক্সট।",
        "সমষ্টিগত পরিসংখ্যান (মধ্যম খরচ, সময়, মধ্যস্থতাকারী হার ইত্যাদি) — যা অনুমোদিত অভিজ্ঞতা থেকে গণনা করা হয়।",
        "প্রতারণা প্রতিরোধের জন্য হ্যাশকৃত প্রযুক্তিগত সংকেত (যেমন আইপি অ্যাড্রেসের হ্যাশ) — রেট লিমিট ও ডুপ্লিকেট শনাক্তকরণে ব্যবহৃত।",
      ],
      bodyEn: [
        "The structured data you provide: service, location, cost, time, visit count, intermediary status, hassle rating, and optional experience text.",
        "Aggregate statistics (median cost, time, intermediary rate, etc.) computed from approved reports.",
        "Hashed technical signals for abuse prevention (e.g. a one-way hash of your IP address) — used for rate limiting and duplicate detection.",
      ],
    },
    {
      id: "not-collected",
      titleBn: "আমরা কী সংগ্রহ করি না",
      titleEn: "What we do NOT collect",
      bodyBn: [
        "নাম, ফোন নম্বর, ইমেইল, জাতীয় পরিচয়পত্র নম্বর বা অন্য কোনো পরিচয়পত্র।",
        "অ্যাকাউন্ট বা পাসওয়ার্ড।",
        "ব্রাউজার ফিঙ্গারপ্রিন্ট বা ডিভাইস আইডেন্টিফায়ার আমরা সংরক্ষণ করি না।",
        "আপনার লোকেশন ট্র্যাকিং বা ক্যামেরা/মাইক্রোফোন অ্যাক্সেস করি না।",
      ],
      bodyEn: [
        "Name, phone number, email, national ID number, or any other identity document.",
        "Accounts or passwords.",
        "We do not store browser fingerprints or device identifiers.",
        "No location tracking, and no camera/microphone access.",
      ],
    },
    {
      id: "hashed-signals",
      titleBn: "হ্যাশকৃত প্রযুক্তিগত সংকেত",
      titleEn: "Hashed technical signals",
      bodyBn: [
        "প্রতারণা ও স্প্যাম প্রতিরোধে আমরা আপনার আইপি অ্যাড্রেসের একটি একমুখী (one-way) হ্যাশ ব্যবহার করি। এটি থেকে আসল আইপি পুনরুদ্ধার করা সম্ভব নয়।",
        "এই হ্যাশ শুধুমাত্র রেট লিমিট, ডুপ্লিকেট শনাক্তকরণ এবং সমন্বিত স্প্যাম প্যাটার্ন শনাক্ত করতে ব্যবহৃত হয়।",
        "এটি কখনো প্রকাশ্যে আসে না এবং নির্দিষ্ট সময় পরে স্বয়ংক্রিয়ভাবে মুছে যায়।",
      ],
      bodyEn: [
        "To prevent fraud and spam, we use a one-way hash of your IP address. The original IP cannot be recovered from it.",
        "This hash is used only for rate limiting, duplicate detection, and identifying coordinated spam patterns.",
        "It is never displayed publicly and is automatically deleted after a defined retention period.",
      ],
    },
    {
      id: "moderation",
      titleBn: "রিপোর্ট মডারেশন",
      titleEn: "Report moderation",
      bodyBn: [
        "প্রতিটি অভিজ্ঞতা জমা পড়ার পর স্বয়ংক্রিয় বিশ্বস্ততা যাচাই হয় — বট সুরক্ষা, রেট লিমিট, ডুপ্লিকেট শনাক্তকরণ ও ঝুঁকি মূল্যায়ন।",
        "ব্যক্তিগত তথ্য (ফোন, ইমেইল, ঠিকানা, নাম) থাকলে সেগুলো স্বয়ংক্রিয়ভাবে মুছে ফেলা হয়।",
        "মডারেটর অনুমোদনের পর অভিজ্ঞতা প্রকাশ্য হয়। প্রত্যাখ্যাত বা লুকানো অভিজ্ঞতা আভ্যন্তরীণ রেখে দেওয়া হয় অডিটের জন্য।",
      ],
      bodyEn: [
        "Every submitted report passes automated trust checks — bot protection, rate limiting, duplicate detection, and risk assessment.",
        "Personal information (phone, email, address, names) is automatically redacted server-side.",
        "Reports become public only after moderator approval. Rejected or hidden reports are retained internally for audit.",
      ],
    },
    {
      id: "aggregation",
      titleBn: "প্রকাশ্য সমষ্টি",
      titleEn: "Public aggregation",
      bodyBn: [
        "প্রকাশ্য পৃষ্ঠায় শুধু অনুমোদিত অভিজ্ঞতা থেকে গণনা করা সমষ্টিগত পরিসংখ্যান দেখানো হয়।",
        "একটি অভিজ্ঞতা কখনো চূড়ান্ত সিদ্ধান্ত হিসেবে উপস্থাপন করা হয় না।",
        "অপর্যাপ্ত নমুনা থাকলে তা স্পষ্টভাবে জানানো হয় — 'তথ্য অপ্রতুল', 'তথ্য জমছে', বা 'যথেষ্ট তথ্য'।",
      ],
      bodyEn: [
        "Public pages show only aggregate statistics computed from approved reports.",
        "A single report is never presented as a definitive verdict.",
        "When sample sizes are insufficient, this is shown explicitly — 'Insufficient data', 'Emerging data', or 'Meaningful data'.",
      ],
    },
    {
      id: "evidence",
      titleBn: "প্রমাণ হ্যান্ডলিং",
      titleEn: "Evidence handling",
      bodyBn: [
        "প্রমাণ আপলোড সম্পূর্ণ ঐচ্ছিক। বর্তমানে প্রমাণ আপলোড UI সক্রিয় নয়।",
        "ভবিষ্যতে প্রমাণ থাকলে তা ব্যক্তিগত স্টোরেজে থাকবে — প্রকাশ্যে শুধু 'প্রমাণ যুক্ত' লেবেল দেখানো হবে।",
        "সংবেদনশীল ব্যক্তিগত কাগজপত্র আপলোড করতে নিষেধ করা হয়।",
        "'ভেরিফায়েড' লেবেল শুধু তখনই ব্যবহৃত হবে যখন স্বাধীন যাচাই সত্যিই ঘটবে — যা MVP-তে নেই।",
      ],
      bodyEn: [
        "Evidence upload is entirely optional. The evidence upload UI is currently not active.",
        "When evidence is supported in the future, it will be stored in private storage — only an 'Evidence attached' label will be shown publicly.",
        "Uploading sensitive personal documents is prohibited.",
        "A 'Verified' label is used only when independent verification actually occurs — not in the MVP.",
      ],
    },
    {
      id: "retention",
      titleBn: "সংরক্ষণ নীতি",
      titleEn: "Retention principles",
      bodyBn: [
        "অনুমোদিত অভিজ্ঞতা প্রকাশ্য থাকে যতক্ষণ না সম্প্রদায়ের অনুরোধে বা নীতি লঙ্ঘনে মুছে ফেলা হয়।",
        "প্রত্যাখ্যাত/লুকানো অভিজ্ঞতা নির্দিষ্ট সময় পরে মুছে ফেলা হয়।",
        "মডারেশন ইভেন্ট অডিট রেকর্ড হিসেবে সংরক্ষিত থাকে।",
        "হ্যাশকৃত প্রযুক্তিগত সংকেত নির্দিষ্ট সময় পরে স্বয়ংক্রিয়ভাবে মুছে যায়।",
      ],
      bodyEn: [
        "Approved reports remain public unless removed by community request or policy violation.",
        "Rejected/hidden reports are deleted after a defined period.",
        "Moderation events are retained as audit records.",
        "Hashed technical signals are automatically purged after a defined period.",
      ],
    },
    {
      id: "rights",
      titleBn: "আপনার অধিকার",
      titleEn: "Your rights",
      bodyBn: [
        "আপনি অভিজ্ঞতা জমা দিতে বাধ্য নন — সব ক্ষেত্রে ঐচ্ছিক।",
        "আপনি চাইলে কোনো অভিজ্ঞতা জমা নাও দিতে পারেন এবং শুধু সমষ্টিগত তথ্য দেখতে পারেন।",
        "ভুল তথ্য সংশোধন বা অপসারণের অনুরোধ করতে পারেন (নিচের যোগাযোগ দেখুন)।",
      ],
      bodyEn: [
        "You are never required to submit a report — all submission is optional.",
        "You may choose not to report and only view aggregate information.",
        "You may request correction or removal of inaccurate information (see Contact below).",
      ],
    },
    {
      id: "contact",
      titleBn: "যোগাযোগ",
      titleEn: "Contact",
      bodyBn: [
        "গোপনীয়তা সংক্রান্ত প্রশ্ন বা সংশোধনের অনুরোধের জন্য যোগাযোগ করুন।",
        "এই নীতি পরিবর্তিত হলে এই পৃষ্ঠায় হালনাগাদ করা হবে।",
        `সর্বশেষ হালনাগাদ: ${LAST_UPDATED}`,
      ],
      bodyEn: [
        "For privacy questions or correction requests, please contact us.",
        "If this policy changes, this page will be updated.",
        `Last updated: 2026-08-22`,
      ],
    },
  ],
};

// ---------------------------------------------------------------------------
export const TERMS_DOC: LegalDoc = {
  key: "terms",
  introBn:
    "ঝামেলা ব্যবহার করে আপনি নিচের শর্তাবলীতে সম্মত হন। অনুগ্রহ করে মনোযোগ দিয়ে পড়ুন।",
  introEn: "By using JHAMELA you agree to the following terms. Please read carefully.",
  sections: [
    {
      id: "what-jhamela-is",
      titleBn: "ঝামেলা কী",
      titleEn: "What JHAMELA is",
      bodyBn: [
        "ঝামেলা একটি স্বাধীন, বেনামি গণঅভিজ্ঞতা ভিত্তিক তথ্য প্ল্যাটফর্ম। এটি কোনো সরকারি বা বেসরকারি প্রতিষ্ঠানের সাথে সংযুক্ত নয়।",
        "এখানকার তথ্য সম্প্রদায়ের অভিজ্ঞতা থেকে — সরকারি সিদ্ধান্ত বা নির্দেশ নয়।",
      ],
      bodyEn: [
        "JHAMELA is an independent, anonymous community-experience information platform. It is not affiliated with any government or private institution.",
        "Data here comes from community experience — not official government determinations.",
      ],
    },
    {
      id: "user-responsibility",
      titleBn: "ব্যবহারকারীর দায়িত্ব",
      titleEn: "User responsibility",
      bodyBn: [
        "আপনি নিজের অভিজ্ঞতা সত্যিকারের ও যথাযথভাবে জমা দেওয়ার জন্য দায়ী।",
        "কাল্পনিক, বানানো বা প্রতারণামূলক অভিজ্ঞতা জমা দেওয়া নিষিদ্ধ।",
        "একই অভিজ্ঞতা বারবার জমা দেওয়া বা সমন্বিত স্প্যাম করা নিষিদ্ধ।",
      ],
      bodyEn: [
        "You are responsible for submitting experiences that are truthful and accurate.",
        "Fabricated, invented, or fraudulent reports are prohibited.",
        "Repeated submission of the same report or coordinated spam is prohibited.",
      ],
    },
    {
      id: "prohibited",
      titleBn: "নিষিদ্ধ বিষয়বস্তু",
      titleEn: "Prohibited content",
      bodyBn: [
        "নির্দিষ্ট ব্যক্তি বা কর্মচারীকে নাম ধরে অভিযোগ করা।",
        "ব্যক্তিগত ফোন নম্বর, ইমেইল, ঠিকানা বা জাতীয় পরিচয়পত্র প্রকাশ করা।",
        "হুমকি, ঘৃষ্ণি বা গালাগালি ভাষা ব্যবহার করা।",
        "কাউকে হয়রানি বা টার্গেট করা।",
        "অবৈধ কাজের নির্দেশনা দেওয়া।",
        "এই ধরনের বিষয়বস্তু স্বয়ংক্রিয়ভাবে মুছে ফেলা হবে এবং রিপোর্ট প্রত্যাখ্যাত হতে পারে।",
      ],
      bodyEn: [
        "Naming and accusing specific individuals or employees.",
        "Publishing personal phone numbers, emails, addresses, or national ID numbers.",
        "Using threatening, hateful, or abusive language.",
        "Harassing or targeting anyone.",
        "Providing instructions for illegal activity.",
        "Such content will be automatically removed and the report may be rejected.",
      ],
    },
    {
      id: "false-reports",
      titleBn: "মিথ্যা/ক্ষতিকারক অভিজ্ঞতা",
      titleEn: "False/malicious submissions",
      bodyBn: [
        "জেনেশুনে মিথ্যা অভিজ্ঞতা জমা দেওয়া সম্প্রদায়ের বিশ্বাস নষ্ট করে।",
        "সমন্বিত বা স্প্যাম প্যাটার্ন শনাক্ত হলে সমষ্টিগত তথ্য থেকে দমন করা হবে।",
        "বারবার নিয়ম লঙ্ঘন করলে প্রযুক্তিগত সংকেত ভিত্তিক ব্লক প্রয়োগ করা হতে পারে।",
      ],
      bodyEn: [
        "Knowingly submitting false reports damages community trust.",
        "Coordinated or spam patterns will be suppressed from aggregate data.",
        "Repeated policy violations may result in technical-signal-based blocking.",
      ],
    },
    {
      id: "moderation-rights",
      titleBn: "মডারেশন অধিকার",
      titleEn: "Moderation rights",
      bodyBn: [
        "ঝামেলা যেকোনো অভিজ্ঞতা পর্যালোচনা, সম্পাদনা (ব্যক্তিগত তথ্য মুছে ফেলা), লুকানো বা অপসারণ করার অধিকার রাখে।",
        "মডারেশন সিদ্ধান্ত অডিট রেকর্ড হিসেবে সংরক্ষিত থাকে।",
      ],
      bodyEn: [
        "JHAMELA reserves the right to review, edit (remove personal info), hide, or remove any report.",
        "Moderation decisions are recorded as audit events.",
      ],
    },
    {
      id: "disclaimer",
      titleBn: "দাবিত্যাগ",
      titleEn: "Disclaimer",
      bodyBn: [
        "সম্প্রদায়ের অভিজ্ঞতা সরকারি নির্ধারণ নয়। এগুলো ব্যক্তিগত অভিযোগ হিসেবেও বিবেচ্য নয়।",
        "ঝামেলা কোনো অভিজ্ঞতা স্বাধীনভাবে যাচাই করে না — 'প্রমাণ যুক্ত' মানেই 'যাচাইকৃত' নয়।",
        "সিদ্ধান্ত নেওয়ার আগে অন্যান্য সূত্র যাচাই করুন।",
      ],
      bodyEn: [
        "Community reports are not government determinations. They are also not personal accusations.",
        "JHAMELA does not independently verify any report — 'Evidence attached' does not mean 'Verified'.",
        "Verify other sources before making decisions.",
      ],
    },
  ],
};

// ---------------------------------------------------------------------------
export const GUIDELINES_DOC: LegalDoc = {
  key: "guidelines",
  introBn:
    "এই নিয়মগুলো মেনে চললে আপনার অভিজ্ঞতা দ্রুত প্রকাশ পাবে এবং সম্প্রদায়ের উপকারে আসবে।",
  introEn: "Following these guidelines helps your report get published quickly and benefits the community.",
  sections: [
    {
      id: "describe-factually",
      titleBn: "ঘটনা বস্তুনিষ্ঠভাবে লিখুন",
      titleEn: "Describe experience factually",
      bodyBn: [
        "কী ঘটেছিল, কত খরচ হয়েছে, কতদিন লেগেছে, কতবার যেতে হয়েছে — সংক্ষেপে ও সত্যিকারের লিখুন।",
        "মতামত বা অনুমান নয়, বাস্তব ঘটনা লিখুন।",
      ],
      bodyEn: [
        "Briefly and truthfully write what happened, what was paid, how long it took, how many visits.",
        "Write real events, not opinions or speculation.",
      ],
    },
    {
      id: "no-targeting",
      titleBn: "ব্যক্তিকে টার্গেট করবেন না",
      titleEn: "Do not target individuals",
      bodyBn: [
        "নির্দিষ্ট কর্মচারী, অফিসার বা ব্যক্তির নাম লিখবেন না।",
        "ঝামেলা প্যাটার্ন জানায়, ব্যক্তিকে ধরে দেয় না।",
        "এই ধরনের লেখা স্বয়ংক্রিয়ভাবে মুছে ফেলা হবে।",
      ],
      bodyEn: [
        "Do not name specific employees, officers, or individuals.",
        "JHAMELA reports patterns, not targets.",
        "Such writing will be automatically removed.",
      ],
    },
    {
      id: "no-personal-info",
      titleBn: "ব্যক্তিগত তথ্য দেবেন না",
      titleEn: "Do not publish personal info",
      bodyBn: [
        "ফোন নম্বর লিখবেন না — এটি স্বয়ংক্রিয়ভাবে মুছে ফেলা হবে।",
        "জাতীয় পরিচয়পত্র বা অন্য পরিচয়পত্র নম্বর লিখবেন না।",
        "ব্যক্তিগত ঠিকানা লিখবেন না।",
        "ইমেইল ঠিকানা লিখবেন না।",
      ],
      bodyEn: [
        "Do not write phone numbers — they will be automatically removed.",
        "Do not write national ID or other identity document numbers.",
        "Do not write personal addresses.",
        "Do not write email addresses.",
      ],
    },
    {
      id: "no-threats",
      titleBn: "হুমকি বা হয়রানি নয়",
      titleEn: "No threats or harassment",
      bodyBn: [
        "কারো প্রতি হুমকি বা আক্রমণাত্মক ভাষা ব্যবহার করবেন না।",
        "জাতি, ধর্ম, লিঙ্গ বা পেশার ভিত্তিতে বৈষম্যমূলক ভাষা নিষিদ্ধ।",
      ],
      bodyEn: [
        "Do not use threatening or attacking language toward anyone.",
        "Discriminatory language based on race, religion, gender, or profession is prohibited.",
      ],
    },
    {
      id: "anonymous-not-unlimited",
      titleBn: "বেনামি মানেই সীমাহীন নয়",
      titleEn: "Anonymous does not mean unlimited abuse",
      bodyBn: [
        "বেনামি অভিজ্ঞতা জমা দেওয়ার সুবিধা সম্প্রদায়ের জন্য — অপব্যবহারের অধিকার নয়।",
        "রেট লিমিট, ডুপ্লিকেট যাচাই ও ঝুঁকি মূল্যায়ন প্রতিটি জমায় প্রযোজ্য।",
        "সমন্বিত স্প্যাম প্যাটার্ন শনাক্ত হলে সমষ্টি থেকে দমন করা হবে।",
      ],
      bodyEn: [
        "The anonymous reporting facility is for the community — not a right to abuse.",
        "Rate limiting, duplicate checks, and risk assessment apply to every submission.",
        "Coordinated spam patterns will be suppressed from aggregates.",
      ],
    },
    {
      id: "good-report",
      titleBn: "ভালো অভিজ্ঞতার উদাহরণ",
      titleEn: "Example of a good report",
      bodyBn: [
        "উদাহরণ: 'নাম সংশোধনের আবেদন করতে গিয়ে ৩ বার যেতে হয়েছে। মোট ৫০০ টাকা খরচ হয়েছে। ৩০ দিন লেগেছে। দালাল লেগেছিল, ৮০০ টাকা ফি দিয়েছি।'",
      ],
      bodyEn: [
        "Example: 'Applied for a name correction. Had to visit 3 times. Total cost 500 taka. Took 30 days. Used an intermediary, paid 800 taka fee.'",
      ],
    },
  ],
};

// ---------------------------------------------------------------------------
export const MODERATION_DOC: LegalDoc = {
  key: "moderation",
  introBn:
    "ঝামেলা কীভাবে অভিজ্ঞতা পর্যালোচনা ও সিদ্ধান্ত নেয় তার স্বচ্ছ বিবরণ। এটি প্রশাসনিক নীতি — অভিজ্ঞতা জানানোর সীমাহীন অধিকার নয়।",
  introEn:
    "A transparent description of how JHAMELA reviews reports and makes decisions. This is an administrative policy — not a right to unlimited reporting.",
  sections: [
    {
      id: "pipeline",
      titleBn: "মডারেশন পাইপলাইন",
      titleEn: "Moderation pipeline",
      bodyBn: [
        "প্রতিটি জমা প্রথমে স্বয়ংক্রিয় যাচাইয়া যায়: ভ্যালিডেশন → বট যাচাই → রেট লিমিট → ডুপ্লিকেট শনাক্তকরণ → ঝুঁকি মূল্যায়ন।",
        "ঝুঁকিপূর্ণ বা ডুপ্লিকেট হলে স্বয়ংক্রিয়ভাবে 'পর্যালোচনা প্রয়োজন' স্টেটে যায়।",
        "নিরাপদ অভিজ্ঞতা 'অপেক্ষমাণ' অবস্থায় মডারেটরের অনুমোদনের জন্য অপেক্ষা করে।",
      ],
      bodyEn: [
        "Every submission passes automated checks: validation → bot verification → rate limit → duplicate detection → risk assessment.",
        "Risky or duplicate reports are automatically moved to 'needs review' state.",
        "Safe reports stay 'pending' awaiting moderator approval.",
      ],
    },
    {
      id: "auto-checks",
      titleBn: "স্বয়ংক্রিয় যাচাই",
      titleEn: "Automatic checks",
      bodyBn: [
        "অতিরিক্ত জমার ফ্রিকোয়েন্সি (রেট লিমিট)।",
        "একই বা প্রায় একই টেক্সট বারবার (ডুপ্লিকেট শনাক্তকরণ)।",
        "অনেক এলাকায় অভিন্ন পরিমাণ (সমন্বিত স্প্যাম সংকেত)।",
        "ব্যক্তিগত যোগাযোগের তথ্য (ফোন, ইমেইল, ঠিকানা)।",
        "ব্যক্তিকে নাম ধরে অভিযোগ।",
      ],
      bodyEn: [
        "Excessive submission frequency (rate limit).",
        "Repeated identical or near-identical text (duplicate detection).",
        "Identical amounts across many locations (coordinated spam signal).",
        "Personal contact information (phone, email, address).",
        "Named accusations against individuals.",
      ],
    },
    {
      id: "states",
      titleBn: "মডারেশন অবস্থা",
      titleEn: "Moderation states",
      bodyBn: [
        "অপেক্ষমাণ (pending) — স্বয়ংক্রিয় যাচাই পার হয়ে অনুমোদনের জন্য অপেক্ষমাণ।",
        "পর্যালোচনা প্রয়োজন (needs_review) — ঝুঁকি সংকেত পাওয়া গেছে, মডারেটর দেখবেন।",
        "অনুমোদিত (approved) — প্রকাশ্য।",
        "প্রত্যাখ্যাত (rejected) — প্রকাশ্য নয়, অডিটে থাকে।",
        "লুকানো (hidden) — প্রকাশ্য নয়, সম্প্রদায়ের অনুরোধে লুকানো।",
      ],
      bodyEn: [
        "Pending — passed automated checks, awaiting approval.",
        "Needs review — risk signal detected, moderator will review.",
        "Approved — public.",
        "Rejected — not public, retained for audit.",
        "Hidden — not public, hidden by community request.",
      ],
    },
    {
      id: "actions",
      titleBn: "মডারেটর অ্যাকশন",
      titleEn: "Moderator actions",
      bodyBn: [
        "মডারেটর অনুমোদন, প্রত্যাখ্যান, লুকানো বা পর্যালোচনা চাহিবার সিদ্ধান্ত নিতে পারেন।",
        "প্রতিটি সিদ্ধান্ত অডিট ইভেন্ট হিসেবে সংরক্ষিত হয়।",
        "মডারেটর ন্যূনতম প্রযুক্তিগত তথ্যই দেখেন — রিপোর্টারের পরিচয় প্রকাশ্য নয়।",
      ],
      bodyEn: [
        "Moderators may approve, reject, hide, or request further review.",
        "Every decision is recorded as an audit event.",
        "Moderators see only minimal technical info — reporter identity is never public.",
      ],
    },
    {
      id: "correction",
      titleBn: "সংশোধন ও অপসারণ",
      titleEn: "Correction and takedown",
      bodyBn: [
        "ভুল তথ্যের সংশোধনের অনুরোধ করা যায়।",
        "গোপনীয়তা সংক্রান্ত অভিযোগের ভিত্তিতে অভিজ্ঞতা লুকানো যেতে পারে।",
        "অবৈধ বিষয়বস্তু অপসারিত হয়।",
      ],
      bodyEn: [
        "Correction requests for inaccurate information can be made.",
        "Reports may be hidden based on privacy complaints.",
        "Illegal content is removed.",
      ],
    },
  ],
};

export const LEGAL_DOCS: Record<LegalDoc["key"], LegalDoc> = {
  privacy: PRIVACY_DOC,
  terms: TERMS_DOC,
  guidelines: GUIDELINES_DOC,
  moderation: MODERATION_DOC,
};
