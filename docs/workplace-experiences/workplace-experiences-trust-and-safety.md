# JHAMELA - Workplace Experiences: Trust, Safety, Privacy, & Legal Framework

**Document ID:** SEC-WE-001  
**Status:** Architecture & Safety Policy Standard  
**Author:** Senior Trust-and-Safety Specialist & Legal Policy Researcher  
**Applicability:** All Workplace Experience modules inside JHAMELA  
**Jurisdiction:** Bangladesh Law & International Best Practices  
**Date:** October 2026  

---

## 1. Executive Trust & Safety Philosophy

Workplace whistleblowing and experience-sharing are fraught with asymmetric power dynamics. In Bangladesh's private sector, employees who expose corporate abuse face immediate risks:
* **Professional Retaliation:** Industry blacklisting, withheld statutory release letters ([Section 31 BLA](file:///E:/JHAMELA/docs/workplace-experiences/workplace-experiences-research.md#41-bangladesh-labour-act-2006-bla--key-statutory-protections)), and forfeited final wage settlements.
* **Legal Harassment:** Baseless criminal defamation lawsuits under the Penal Code 1860 (Sections 499/500) or intimidation via police complaints.
* **Psychological Coercion:** Threats against family, social shame, and personal harassment.

Conversely, organizations face legitimate risks from:
* **Competitor Sabotage:** Rival agencies posting fabricated smear campaigns to steal talent or client contracts.
* **Personal Vendettas:** Individual employees using the platform to settle personal scores against specific managers or colleagues.
* **Extortion & Defamation:** Fabricated or uncorroborated allegations that destroy business goodwill without recourse.

**JHAMELA’s Foundational Doctrine:**
> **JHAMELA protects the anonymity of contributors through rigorous Data Minimization, while protecting organizations from defamation through Patterns Over Accusations and the Absolute Prohibition of Personal Names.**

---

## 2. Privacy & Anti-Re-Identification Architecture

### 2.1 The Principle of Zero-Account Data Minimization
Following the disastrous March 2024 privacy controversy where Glassdoor linked real names to user accounts following its Fishbowl integration ([Ars Technica, 2024](https://www.businessinsider.com/glassdoor-fishbowl-real-names-profiles-controversy-privacy-2024-3)), JHAMELA rejects the "Private Verified Account + Public Pseudonym" model.

```
+---------------------------------------------------------------------------------------------------+
| Glassdoor / Blind Model (VULNERABLE)         | JHAMELA Model (RESILIENT BY DESIGN)                |
+---------------------------------------------------------------------------------------------------+
| 1. Collects Corporate Email / Real Name      | 1. Collects ZERO Name, ZERO Email, ZERO Phone      |
| 2. Stores identity in backend database       | 2. No user accounts, passwords, or session cookies |
| 3. Vulnerable to Subpoena, Breaches, Leaks   | 3. Impossible to subpoena what does not exist      |
| 4. User identity exists to be uncovered      | 4. Data minimization is cryptographic defense      |
+---------------------------------------------------------------------------------------------------+
```

### 2.2 The Small-Team Re-Identification Hazard
In Dhaka’s software agency ecosystem, over 60% of companies employ fewer than 25 people. In a 12-person team, if an anonymous report states:
> *"I was the senior Flutter developer who resigned in July 2024 because the Managing Director refused to pay my maternity allowance."*

The author's identity is completely compromised within 5 seconds of the founder reading the post.

### 2.3 JHAMELA’s Multi-Tier De-Identification Gates

#### Gate 1: Mandatory Role Broadening (No Granular Job Titles)
* **Rule:** Users are strictly forbidden from typing custom job titles (e.g., *"Senior Lead DevOps Architect for Fintech Squad B"*).
* **Enforcement:** Contributors must select from **8 High-Level Functional Departments**:
  1. Engineering / Tech
  2. Design / Creative
  3. Marketing / Content
  4. Sales / Business Development
  5. Operations / Logistics
  6. Customer Support / Admin
  7. Finance / Legal / HR
  8. General / Other

#### Gate 2: Temporal Fuzzing (Tenure Brackets Only)
* **Rule:** Exact dates of joining, resignation, or specific incident days are strictly prohibited in structured fields.
* **Enforcement:** Submissions accept only broad tenure intervals:
  - `< 3 months`
  - `3 - 6 months`
  - `6 - 12 months`
  - `1 - 2 years`
  - `2+ years`
* Incident timeframe is generalized to: *This Year, Last Year, or Earlier*.

#### Gate 3: The k-Anonymity Threshold (Staging Rule)
* **Rule:** An individual narrative is never published in isolation for an organization.
* **Threshold:** Until an employer accumulates **at least 3 independent, approved submissions** (from distinct IP hashes and temporal windows), the individual story texts remain in **Private Moderation Staging**.
* **Public Display:** The public company page displays a preliminary aggregate counter only (*"২টি অভিজ্ঞতা জমা হয়েছে - ৩টি জমা হলে বিস্তারিত উন্মুক্ত হবে"*). This prevents a founder from identifying a single recent departure.

#### Gate 4: Stylometry and Identifying Detail Guidance
* During the submission flow, an interactive neo-brutalist alert warns the user:
  > **⚠️ আপনার সুরক্ষার জন্য:**
  > আপনার লেখার ধরন যেন আপনাকে প্রকাশ না করে। কোনো প্রজেক্টের নির্দিষ্ট নাম, ক্লায়েন্টের নাম, নির্দিষ্ট তারিখ বা ব্যক্তিগত রেফারেন্স এড়িয়ে চলুন। শুধু কাজের সাধারণ অভিজ্ঞতা বর্ণনা করুন।

---

## 3. Threat Modeling & Abuse Prevention Scenarios

```
+---------------------------+----------------------------------------------+------------------------------------------------+
| Threat Scenario           | Attack Vector                                | JHAMELA Mitigation Protocol                    |
+---------------------------+----------------------------------------------+------------------------------------------------+
| 1. Competitor Smear       | Rival agency submits 10 fake toxic reports   | • Rate limiting by salted IP hash              |
|    Campaign (Astroturfing)| to destroy a competitor's hiring pipeline    | • Burst clustering: duplicate text detection   |
|                           |                                              | • k-anonymity staging slows rapid attacks      |
|                           |                                              | • Human moderation in Telegram flags spikes    |
+---------------------------+----------------------------------------------+------------------------------------------------+
| 2. Defamatory Personal    | Disgruntled worker attacks a specific        | • Automated regex blocks all personal names,   |
|    Vendetta               | manager, HR officer, or founder by name      |   honorifics (জনাব, ভাই, আপু, স্যার), and titles|
|                           |                                              | • Telegram admin redaction rejects rants       |
+---------------------------+----------------------------------------------+------------------------------------------------+
| 3. Malicious Corporate    | Employer floods platform with 5-star fake    | • Platform does not support 1-5 star averages  |
|    Reputation Scrubbing   | reports claiming "Best company in Dhaka!"    | • Focus is on specific objective frictions     |
|                           |                                              | • Outlier positive PR bursts flagged by admin  |
+---------------------------+----------------------------------------------+------------------------------------------------+
| 4. Trade Secret / PII     | User uploads confidential source code,       | • Evidence upload is strictly optional         |
|    Leakage in Evidence    | client NDAs, or customer personal data       | • File size capped at 5MB; PDF/PNG only        |
|                           |                                              | • Private Cloudflare R2 bucket; zero public URL|
|                           |                                              | • Manual admin clearance before verification   |
+---------------------------+----------------------------------------------+------------------------------------------------+
| 5. Legal Takedown /       | Employer's law firm sends legal notice to    | • Transparent, structured Takedown Process     |
|    Defamation Lawsuit     | JHAMELA alleging criminal defamation         | • Absolute ban on individual names shields     |
|                           |                                              |   against Section 499 personal actions         |
|                           |                                              | • Right-of-Reply offered immediately           |
+---------------------------+----------------------------------------------+------------------------------------------------+
```

---

## 4. Content Integrity & Community Guidelines

Every workplace submission must adhere to the **JHAMELA Workplace Experience Guidelines**:

### 4.1 Permitted & Encouraged Content
* ✅ First-person accounts of working conditions, management culture, and contractual execution.
* ✅ Objective timelines of salary delays (e.g., *"বেতন নিয়মিত মাসের ২০-২৫ তারিখে পেত"*).
* ✅ Documentation of contractual bond practices, blank check demands, or original certificate withholding.
* ✅ Workload reality: expectations regarding overtime, weekend calls, and leave approvals.
* ✅ Constructive guidance for prospective applicants: *"ইন্টারভিউতে প্রজেক্টের বাজেট ও টিম সাইজ পরিষ্কারভাবে জেনে নিন।"*
* ✅ Positive, healthy aspects of the workplace to provide a truthful, balanced perspective.

### 4.2 Prohibited Content (Instant Rejection)
* ❌ **Naming ANY individual human being:** Whether founder, CEO, HR manager, team lead, or peer. Reports must refer only to *"ব্যবস্থাপনা কর্তৃপক্ষ (Management)"*, *"এইচআর ডিপার্টমেন্ট (HR)"*, or *"কোম্পানি (The Company)"*.
* ❌ **Allegations of non-workplace criminal offenses:** Uncorroborated criminal allegations unrelated to labor practices (e.g., financial money laundering, political affiliations) are rejected.
* ❌ **Hate speech, sexual harassment details, or vulgar profanity:** Reports describing sexual harassment must be framed around organizational failure to address formal complaints rather than explicit graphic descriptions that violate cyber regulations.
* ❌ **Confidential Proprietary Data:** Internal passwords, API keys, client lists, or non-public source code.

---

## 5. Employer Right-of-Reply Protocol

To ensure fairness, constitutional balance, and maintain high credibility, JHAMELA implements an official **Employer Right-of-Reply (কোম্পানির বক্তব্য)** mechanism:

```
Employer Notice / Inquiry
       │
       ▼
[Verification of Organization]
├── HR or Founder contacts JHAMELA via official corporate email (hr@company.com)
├── Submits Trade License / Incorporation Certificate
       │
       ▼
[Official Statement Submission]
├── Employer drafts statement (Max 1000 characters)
├── Explains policy reforms, context, or corrections
       │
       ▼
[Publication on JHAMELA Company Profile]
├── Statement pinned prominently under the Red-Flag Scorecard
├── Styled with distinct neo-brutalist badge: "অফিসিয়াল কোম্পানির বক্তব্য"
└── Community stories are NOT removed; both perspectives sit transparently side-by-side
```

**Non-Negotiable Policy:** Employers **cannot purchase the deletion** of legitimate, non-defamatory community reports. JHAMELA will never operate a paid reputation-scrubbing tier.

---

## 6. Moderation Pipeline & Telegram Admin Routing

Workplace experiences follow JHAMELA’s dual-layer moderation pipeline:

```
User Submission
      │
      ▼
[Layer 1: Automated Client/Server Pre-Flight]
├── Regex PII Filter (01XXXXXXXXX, *@*.com)
├── Blacklist check: "CEO", "Mr.", "Md.", "Sir", "ভাই", "আপু", specific executive names
├── IP Hash Rate-Limiting (Max 2 submissions per 24 hours per /24 subnet)
├── Length Check (Min 100 chars, Max 1500 chars)
      │
      ├─► (Fails Pre-Flight) ──► Rejection with specific remediation message to user
      │
      ▼ (Passes Pre-Flight)
[Layer 2: Telegram Admin Webhook Dispatch]
├── Dispatches formatted Markdown message to private JHAMELA Admin Telegram Group
├── Shows: Company Name, Category, Delay Metrics, Narrative Excerpt, Risk Score
├── Admin actions available via Telegram Inline Keyboard:
│     ├── [Approve ✅]
│     ├── [Mask PII & Approve ✏️]
│     ├── [Flag for Second Opinion ⚠️]
│     └── [Reject Defamation ❌]
      │
      ▼ (Admin Approves)
Database record updated to 'approved'
Trigger k-anonymity check (Unlocks public view if total approved reports ≥ 3)
```

---

## 7. Legal Analysis (Bangladesh Law)

### 7.1 Defamation under Penal Code, 1860 (Sections 499 & 500)
* **Risk:** In Bangladesh, defamation remains a criminal offense. A company director or manager who feels personally defamed can initiate a complaint under Section 500 before a Metropolitan Magistrate Court.
* **Shielding Strategy:**
  1. *Complete Anonymity of Corporate Entity vs. Individual:* Section 499 requires an imputation intended to harm the reputation of *any person*. By strictly censoring all human names and titles, JHAMELA ensures no *individual* can claim personal criminal defamation.
  2. *Statutory Exceptions (Section 499):*
     - *Exception 1 (Public Good):* Warning fresh graduates against predatory, unlawful bonds or unpaid wages directly serves the public interest.
     - *Exception 9 (Protection of Interests):* Community reports made in good faith to protect other job seekers from financial injury fall under this defense.

### 7.2 The Bangladesh Labour Act, 2006 (BLA)
* Community reports referencing violations of **Section 26** (Termination compensation), **Section 27** (Resignation notice), and **Section 31** (Mandatory service certificates) document violations of statutory obligations. Documenting non-compliance with the BLA carries high legal defense value in the public interest.

### 7.3 Cyber Protection Guidelines & Evidence Preservation
* Following the May 2025 gazette repeal of the controversial Cyber Security Act 2023, digital speech in Bangladesh operates under reformed frameworks prioritizing constitutional expression. However, platform operators can be served with court inquiries.
* **JHAMELA's Ultimate Legal Defense:** By maintaining a strict **Zero-Log, Zero-Account, Salted-IP-Only architecture**, JHAMELA possesses no user identity records to surrender. An uncompromised architecture is the only true legal shield.

### 7.4 Issues Requiring Qualified Local Counsel Review
Prior to launching the Workplace Experiences vertical in production, the following questions must be submitted to a practicing Supreme Court advocate in Dhaka:
1. *Does an employer have standing to sue for criminal defamation under Section 499 solely in the company's registered commercial name without naming an individual human being?*
2. *Under current Bangladesh interim cyber ordinances, does a platform host incur intermediary liability for user-generated labor commentary if a notice-and-takedown protocol is maintained?*
3. *What is the exact legal threshold required to honor an employer takedown notice without betraying user trust?*
