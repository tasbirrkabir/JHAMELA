# JHAMELA - Workplace Experiences: Product Requirements Document (PRD)

**Document ID:** PRD-WE-001  
**Status:** Discovery / Draft Specification (Pre-MVP)  
**Parent Platform:** JHAMELA (ঝামেলা)  
**Feature Name:** Workplace Experiences (কর্মক্ষেত্র অভিজ্ঞতা) / "Why I Quit" (কেন চাকরি ছেড়েছি)  
**Author:** Senior Product & Trust-and-Safety Team  
**Target Release:** JHAMELA v2.0  
**Languages:** Bengali (Primary / ডিফল্ট), English (Secondary)  

---

## 1. Product Summary & Vision

### 1.1 Summary
**Workplace Experiences** is a dedicated vertical module inside **JHAMELA** that allows former and current employees in Bangladesh to anonymously document and share the real-world operational, cultural, and contractual friction of organizations. 

Rooted in the hero experience **"Why I Quit" (কেন চাকরি ছেড়েছি)**, the feature transforms raw resignation experiences into structured, actionable intelligence-such as salary delay frequencies, unpaid overtime norms, unlawful bond requirements, and management harassment-helping prospective job seekers recognize organizational red flags *before* signing employment contracts or joining toxic workplaces.

### 1.2 Alignment with JHAMELA Core Vision
JHAMELA exists to democratize friction intelligence:
> **ঝামেলা জেনে নিন - Know the hassle before you go.**

Just as JHAMELA prevents citizens from wasting days and money at public service offices through community crowdsourcing, **Workplace Experiences** prevents professionals, fresh graduates, and workers from falling into predatory employment traps, unpaid wage cycles, or career-derailing bond agreements.

---

## 2. Problem Statement & Jobs to Be Done (JTBD)

### 2.1 The Problem
1. **Severe Information Asymmetry:** In Bangladesh's private sector (IT agencies, commercial offices, startups, clinics, schools), employers interview candidates rigorously, but candidates have virtually zero authentic data on internal working conditions, salary timeliness, or founder temperament.
2. **Normalized Labor Exploitation:** Issues like 2 to 3 months of delayed salaries, forced 14-hour workdays without overtime compensation, unlawful 2-year financial bonds, and withholding statutory release certificates (Section 31 BLA) are widespread but shielded by corporate silence.
3. **Chilling Effect & Retaliation Fears:** Bangladesh has small, close-knit professional networks (especially in Dhaka). Employees who complain publicly face blacklisting, legal threats, or withheld experience certificates. Existing review sites (Glassdoor, Indeed) either ignore Bangladesh SMEs entirely or compromise anonymity (e.g., Glassdoor's 2024 Fishbowl real-name cross-population).

### 2.2 Jobs to Be Done (JTBD)

* **JTBD 1 (Job Seeker / Applicant):**  
  *When* I receive a job offer or prepare for an interview with an unfamiliar employer in Bangladesh,  
  *I want to* see honest, aggregated friction data and verified exit reasons from people who actually worked there,  
  *So that* I can negotiate safe contract terms, identify hidden red flags, or decline a toxic trap before committing my career.

* **JTBD 2 (Resigned / Former Employee):**  
  *When* I leave a toxic, mismanaged, or exploitative company,  
  *I want to* safely and constructively document why I quit without fear of my identity being traced or my release certificate being blocked,  
  *So that* I can protect future job seekers and turn my painful experience into collective transparency.

* **JTBD 3 (Ethical Employer / HR Leader):**  
  *When* our organization observes recurring resignation patterns on JHAMELA,  
  *I want to* understand our systemic retention failure points and submit an official, transparent organizational response,  
  *So that* we can improve workplace practices and restore candidate trust.

---

## 3. Product Goals & Non-Goals

### 3.1 Product Goals
* **G1 - Actionable Intelligence:** Generate structured, searchable patterns (e.g., "% reporting salary delays", "Average overtime hours", "Bond requirement detected") rather than unstructured gossip.
* **G2 - Zero-Compromise Anonymity:** Protect contributor identities through strict data minimization-requiring zero accounts, collecting zero real names or phone numbers, and enforcing automated anti-re-identification filters.
* **G3 - Defamation & Abuse Resilience:** Ensure 100% of published content adheres to non-defamatory, constructive standards-strictly banning individual personal names and focusing exclusively on organizational practices.
* **G4 - High Signal-to-Noise Ratio:** Maintain a minimum 80% reader-reported usefulness rate on published exit stories.

### 3.2 Non-Goals (Out of Scope for MVP)
* **NG1 - Not a Corporate Social Network:** No personal follower graphs, no public user profiles, no DM/chat system.
* **NG2 - Not a Verified Whistleblower Investigation Service:** JHAMELA reports community-submitted data; it does not claim to conduct independent forensic audits or declare legal guilt.
* **NG3 - Not a Job Board or Salary Comparison Marketplace:** JHAMELA will not monetize by selling job ads, candidate CVs, or recruiting software (avoiding Glassdoor's fatal conflict of interest).
* **NG4 - Not a Direct Workplace Union / Legal Representation Portal:** JHAMELA provides educational references to the Bangladesh Labour Act, 2006, but does not provide direct legal counsel or file Labour Court lawsuits on behalf of users.

---

## 4. User Personas & Target Audiences

```
+--------------------------------------------------------------------------------------------------------------------------+
| Persona               | Background & Context                            | Primary Pain Point & Motivation                |
+--------------------------------------------------------------------------------------------------------------------------+
| Tanvir (23)           | Fresh CS graduate from a private university in  | Offered 25k BDT/mo at an agency; forced to sign|
| "The Vulnerable Entry"| Dhaka; first full-time software engineering job | a 2-year bond. Desperate to know if the company|
|                       |                                                 | actually pays on time before signing.          |
+--------------------------------------------------------------------------------------------------------------------------+
| Sumaiya (29)          | Mid-level digital marketer in Banani; recently  | Endured 4 months of erratic salary delays and  |
| "The Exiting Survivor"| resigned after 1.5 years of chronic burnout     | verbal abuse. Wants to warn peers without being|
|                       | and gaslighting.                                | blacklisted in Dhaka's small agency clique.    |
+--------------------------------------------------------------------------------------------------------------------------+
| Rafiq (35)            | Senior Operations Manager evaluating two offers | Needs to assess organizational turnover and    |
| "The Career Navigator"| in the consumer goods / e-commerce sector.      | leadership stability beyond polished LinkedIn  |
|                       |                                                 | PR before making a risky lateral jump.         |
+--------------------------------------------------------------------------------------------------------------------------+
```

---

## 5. Information Architecture & Navigation

Workplace Experiences lives cleanly inside the existing JHAMELA product hierarchy:

```
JHAMELA (jhamele.site)
│
├── / (Home - Public Services & Bureaucracy)
│
├── /workplace (কর্মক্ষেত্র হাব - Workplace Friction Hub)
│    ├── Trending Red Flags & Sectors (আইটি, ব্যাংক, এজেন্সি, এনজিও)
│    ├── Search Employer / Company Name (অর্গানাইজেশন সার্চ)
│    └── Direct CTA: "আপনার অভিজ্ঞতা জানান" (Share Your Experience)
│
├── /workplace/submit (অভিযোগ / অভিজ্ঞতা দাখিল - "Why I Quit" Wizard)
│    ├── Step 1: Employer & Broad Department Selection
│    ├── Step 2: Employment Status & Tenure Range
│    ├── Step 3: Structured Friction Taxonomy (Salary, Overtime, Bond, Culture)
│    ├── Step 4: First-Person Narrative ("কেন ছাড়লেন / What happened")
│    ├── Step 5: Advice & Anti-Re-identification Preview
│    └── Step 6: Confirmation & Telegram Moderation Dispatch
│
├── /workplace/company/[slug] (কোম্পানি প্রোফাইল ও প্যাটার্ন - Employer Overview)
│    ├── Aggregate Scorecard (% Salary Delays, Bond Trap, Overtime Index)
│    ├── "Why People Leave" Breakdown Chart
│    ├── Filterable Exit Stories & Advice Cards
│    └── Official Employer Response Pill (if submitted & verified)
│
└── /workplace/topics/[topic-slug] (টপিক অনুযায়ী রিপোর্ট - e.g., /salary-delay, /bond-trap)
```

---

## 6. Functional Requirements & Feature Prioritization

Requirements are categorized into **P0 (Must Have for MVP)**, **P1 (Important Post-MVP)**, and **P2 (Nice to Have / Future)**.

### 6.1 P0: MVP Requirements (Non-Negotiable)

#### [FR-001] Structured "Why I Quit" Submission Wizard
* **Priority:** P0  
* **Rationale:** Without a structured entry funnel, users submit unstructured rants that cannot be aggregated into pattern statistics.
* **Specification:**
  - **Company Selection:** Autocomplete against recognized Bangladesh registered entities, tech agencies, and schools + "Add New Organization" with location (City/Area).
  - **Broad Department Classification:** Mandatory selection from 8 broad categories: *Engineering / Tech, Design / Creative, Sales / Business Development, Marketing / Content, Operations / Logistics, Customer Support / Admin, Finance / HR, Other*. **Granular sub-teams are strictly prohibited** to prevent de-anonymization.
  - **Employment Relationship:** *Former Employee (প্রাক্তন কর্মী)* vs. *Current Employee (বর্তমান কর্মী)*.
  - **Tenure Duration Range:** Fuzzy brackets only: *< 3 months, 3-6 months, 6-12 months, 1-2 years, 2+ years*. (Exact hiring/resignation dates are banned).
  - **Primary Resignation Driver:** Single select from canonical drivers: *Salary Delay / Unpaid Wages, Toxic Leadership / Verbal Abuse, Crushing Workload / Unpaid Overtime, Unlawful Bond / Contract Trap, Lack of Growth / Career Stagnation, Relocation / Personal, Other*.
  - **Structured Friction Checklist (Yes / No / Unsure):**
    1. Were monthly salaries delayed by more than 15 days?
    2. Were you forced to work weekends or late nights without overtime pay?
    3. Did the company enforce a financial bond, certificate surrender, or check pledge?
    4. Did the company dispute or delay your Section 31 Release Letter / Experience Certificate?
    5. Was mental harassment or public verbal dressing-down prevalent?
  - **Constructive First-Person Narrative:** Minimum 100 characters, maximum 1500 characters. Prompted by: *"হোয়াট হ্যাপেন্ড? (কী ঘটেছিল?) এবং ভবিষ্যতে যারা আবেদন করবেন তাদের জন্য আপনার সৎ পরামর্শ কী?"*
  - **"What I Wish I Knew Before Joining" (যা আগে জানলে ভালো হতো):** Short advice field (max 300 characters).

#### [FR-002] Automated Anti-Re-Identification & PII Stripping Gate
* **Priority:** P0  
* **Rationale:** In small companies, even anonymous text can dox the author or defame individuals, triggering criminal defamation liability under Bangladesh Penal Code Section 499.
* **Specification:**
  - Automated client-side and server-side regex scans to block submission if it detects:
    - Phone numbers (`01XXXXXXXXX` formats).
    - Email addresses (`*@*.com`).
    - Personal names preceded by titles (*"Mr.", "Ms.", "Md.", "ভাই", "আপু", "স্যার", "CEO [Name]"*).
    - Specific monetary amounts down to exact decimals (must round to nearest thousand BDT).
  - Explicit inline warning banner: *"কারো ব্যক্তিগত নাম বা ফোন নম্বর উল্লেখ করবেন না। শুধুমাত্র কোম্পানির কার্যপদ্ধতি ও আপনার অভিজ্ঞতা তুলে ধরুন।"*

#### [FR-003] Small-Organization Visibility Threshold (The "k-Anonymity" Gate)
* **Priority:** P0  
* **Rationale:** Publishing a single detailed exit story for a 6-person agency allows the founder to identify the author immediately.
* **Specification:**
  - If an organization has only **1 or 2 total submissions**, individual story text is **held in a private preliminary staging state**.
  - The public company page displays a preliminary aggregate indicator: *"২টি প্রাথমিক অভিজ্ঞতা জমা পড়েছে। পর্যাপ্ত ডেটা (কমপক্ষে ৩টি স্বাধীন অভিজ্ঞতা) জমা হলে পূর্ণাঙ্গ অ্যানালাইসিস উন্মুক্ত হবে।"*
  - Once **3 distinct reports** (validated by distinct client IP hashes and timestamp separation) are approved, the company scorecard and anonymized stories are made public.

#### [FR-004] Dual-Channel Moderation Pipeline (Telegram Integration)
* **Priority:** P0  
* **Rationale:** Reuses JHAMELA's battle-tested Telegram Bot moderation workflow ([MODERATION.md](file:///E:/JHAMELA/upload/jhamela_docs/jhamela-docs/MODERATION.md)) for rapid, secure human-in-the-loop approvals.
* **Specification:**
  - High-risk or flagged submissions generate an encrypted webhook alert to the JHAMELA Admin Telegram channel.
  - Inline buttons: `[Approve ✅]`, `[Redact & Approve ✏️]`, `[Reject Defamatory ❌]`.
  - Admin audit trail logs all moderation actions with timestamps and anonymized reason codes.

#### [FR-005] Employer Intelligence Scorecard & Red-Flag Dashboard
* **Priority:** P0  
* **Rationale:** Job seekers need an instant, 5-second visual summary of company health before reading long-form narratives.
* **Specification:**
  - **Friction Metrics (Calculated dynamically across approved reports):**
    - 🕒 **Salary Timeliness Index:** % of contributors reporting delays > 15 days.
    - ⚠️ **Bond / Contract Trap Indicator:** Prominent warning pill if ≥ 1 approved report documents bond/check withholding.
    - ⏳ **Overtime Norm:** % reporting forced unpaid weekend/night work.
    - 📄 **Release Letter Compliance:** % reporting disputes over Section 31 Service Certificates.
  - **Exit Reason Distribution:** Horizontal bar chart showing top 3 reasons employees resigned.

#### [FR-006] Search & Discovery Engine
* **Priority:** P0  
* **Rationale:** Users must find their prospective employer instantly via desktop or mobile.
* **Specification:**
  - Fast, debounced search by company name, industry, and city (Dhaka, Chittagong, etc.).
  - Browse by high-friction sectors: *Software & Tech, Advertising & Media, Commercial Banks, E-Commerce Logistics*.

---

### 6.2 P1: Post-MVP Enhancements

#### [FR-007] "This Happened to Me Too" (আমিও এর শিকার) Corroboration Signal
* **Priority:** P1  
* **Rationale:** Allows reader validation without requiring a 10-minute long-form submission, increasing statistical weight.
* **Specification:** Rate-limited, IP-salted one-click reaction on specific verified red-flag cards (e.g., "Salary delayed > 30 days"). Increments an "Affirmation Counter".

#### [FR-008] Verified Employer Right-of-Reply (কোম্পানির বক্তব্য)
* **Priority:** P1  
* **Rationale:** Legal fairness and credibility require allowing employers to provide context, announce reforms, or clarify misunderstandings without deleting the employee's voice.
* **Specification:**
  - Employers submit verification via official corporate domain (`hr@company.com`) or trade license.
  - Response appears as a distinguished, pinned neo-brutalist callout card directly below the aggregate scorecard.
  - Employers **cannot delete, edit, or censor** community stories; they can only publish their official clarification.

#### [FR-009] Shareable Brutalist Red-Flag Image Cards
* **Priority:** P1  
* **Rationale:** Drives viral acquisition on LinkedIn, Facebook, and Twitter/X (reusing JHAMELA's 1:1 and 4:5 image export engine).
* **Specification:** Generates clean, high-contrast, text-only graphic cards summarizing: *"কেন ছাড়লেন কর্মীরা? - [Company Name]: বেতন বিলম্ব ৭২%, অতিরিক্ত কাজের চাপ ৮৫%"*.

---

### 6.3 P2: Long-Term Horizon

#### [FR-010] Stylometry & AI-Powered De-Identification Rewriter
* **Priority:** P2  
* **Rationale:** Protects contributors whose unique writing quirks or idiomatic vocabulary might expose them to former managers.
* **Specification:** Optional local or serverless LLM rephraser that converts idiosyncratic prose into neutral, standard Bengali or English while preserving 100% of factual assertions.

---

## 7. Non-Functional Requirements

### 7.1 Performance & Scalability
* **NFR-1 (Load Times):** Server-rendered company scorecards must achieve a Largest Contentful Paint (LCP) under **1.8 seconds** on standard 4G mobile networks in Bangladesh.
* **NFR-2 (Lightweight Footprint):** Zero heavy client-side tracking libraries; maintain JHAMELA's existing Next.js 16 + Turbopack architecture.

### 7.2 Security & Data Minimization
* **NFR-3 (Zero Account Footprint):** Submissions require no passwords, no OAuth logins, and no stored user sessions.
* **NFR-4 (Salted One-Way IP Hashing):** Client IP addresses are combined with a secret cryptographic salt (`IP_HASH_SALT`), hashed via SHA-256 for duplicate and spam detection, and never stored in plaintext.
* **NFR-5 (Private Evidence Storage):** Any voluntary supporting documentation (e.g., redacted appointment letters or resignation emails) is stored in private Cloudflare R2 object storage with encrypted random keys and is never exposed to public URLs.

### 7.3 Accessibility & Localization
* **NFR-6 (Bilingual Excellence):** Full typography compliance using JHAMELA's designated fonts: *Hind Siliguri* for Bengali body/UI, *Atma* for Bengali headers, and *Bricolage Grotesque* for English/data metrics.
* **NFR-7 (WCAG 2.1 AA Compliance):** High-contrast color ratios, fully navigable via keyboard, and touch targets ≥ 44×44px for mobile devices.

---

## 8. Moderation & Dispute Workflows

```
User Submits Experience
       │
       ▼
[Automated Pre-Flight Gate]
├── Check PII & Name Blacklist (Regex)
├── Rate Limit Check (IP Hash)
├── Spam & Text Length Validation
       │
       ├─► (Fails PII/Spam) ──► Rejection with Feedback to User
       │
       ▼ (Passes Pre-Flight)
[Staging Status: 'needs_review']
       │
       ▼
[Telegram Admin Notification Dispatched]
├── Displays: Company, Broad Role, Structured Checklist, Narrative Excerpt
├── Admin verifies no individual names are targeted
       │
       ├─► [Approve] ────────► Status: 'approved'
       ├─► [Redact PII] ─────► Admin masks unsafe words, then 'approved'
       └─► [Reject Defamatory]► Status: 'rejected'
       │
       ▼
[k-Anonymity Cluster Check]
├── Total approved reports for Company < 3 ──► Aggregate counts updated; Story text held in Private Staging
└── Total approved reports for Company ≥ 3 ──► Full Public Visibility Unlocked
```

---

## 9. Acceptance Criteria (MVP Gate)

| Requirement | Acceptance Criteria |
| :--- | :--- |
| **AC-001 (Submission Wizard)** | Given an anonymous user on mobile or desktop, when they complete Steps 1-5, then a new record is created in the database with status `needs_review` within 500ms. |
| **AC-002 (PII Shield)** | Given a submission containing a Bangladeshi phone number or the phrase "CEO [Name]", when the user clicks submit, then the wizard blocks submission and displays a clear Bengali warning to remove personal names. |
| **AC-003 (k-Anonymity Gate)** | Given a company with only 1 approved report, when a public user navigates to `/workplace/company/[slug]`, then the user sees the preliminary aggregate stats, but the individual story text is hidden until report count reaches 3. |
| **AC-004 (Telegram Review)** | Given a pending report, when an admin clicks `[Approve]` in Telegram, then the report status transitions to `approved` and is immediately reflected on the website within 60 seconds. |
| **AC-005 (Scorecard Accuracy)**| Given 10 approved reports where 7 report salary delays, when viewing the company scorecard, then the Salary Timeliness metric accurately displays `70%`. |
