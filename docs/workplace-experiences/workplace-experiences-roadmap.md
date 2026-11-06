# JHAMELA - Workplace Experiences: Staged Product Roadmap

**Document ID:** RDM-WE-001  
**Status:** Strategic Planning  
**Author:** Senior Product Strategist  
**Target Architecture:** Phased, Evidence-Gated Execution  
**Date:** October 2026  

---

## 1. Roadmap Philosophy: Evidence-Gated Progress

JHAMELA follows a strict **Evidence-Gated Delivery Model**. A product phase cannot begin simply because a calendar date arrives; it begins only when the preceding phase satisfies its explicit **Exit Criteria** and de-risks critical product assumptions.

```
┌─────────────────┐       ┌─────────────────┐       ┌─────────────────┐       ┌─────────────────┐       ┌─────────────────┐
│     Stage 0     │       │     Stage 1     │       │     Stage 2     │       │     Stage 3     │       │     Stage 4     │
│    Research     │  ──►  │ Concept Valid.  │  ──►  │ Controlled MVP  │  ──►  │ Learn & Improve │  ──►  │ Evidence-Led Exp│
│  & Legal Audit  │       │ & Manual Pilot  │       │   (Soft Launch) │       │   & Hardening   │       │   & Ecosystem   │
└─────────────────┘       └─────────────────┘       └─────────────────┘       └─────────────────┘       └─────────────────┘
```

---

## 2. Stage Breakdown

### Stage 0: Research, Legal Audit, & Foundational Discovery
* **Objective:** Ground the feature in primary competitor lessons, Bangladesh labor realities, and criminal defamation boundaries.
* **Duration:** Weeks 1-2 of Discovery
* **Deliverables:**
  - `workplace-experiences-research.md` (Competitor analysis, Glassdoor/Blind failure audits, BD labor market).
  - `workplace-experiences-trust-and-safety.md` (Anti-re-identification protocols, PII blacklist, defamation shields).
  - Supreme Court Advocate legal opinion on Bangladesh Penal Code Section 499 corporate defamation boundaries.
* **Dependencies:** Access to local legal counsel and developer/agency networks in Dhaka.
* **Entry Criteria:** Approval of Task Brief by Product Owner.
* **Success Metrics:**
  - 100% of required research deliverables documented and peer-reviewed.
  - Written confirmation from local counsel regarding corporate naming vs. personal defamation.
* **Key Risks:** Ambiguity in post-2025 cyber protection ordinance in Bangladesh.
* **Exit Criteria:** Clear legal greenlight on "Company-Level Patterns Only + Zero Personal Names" policy.
* **Required Decision:** *Do we proceed with testing in the Bangladesh market or defer?*

---

### Stage 1: Concept Validation & The 14-Day Manual Pilot
* **Objective:** Validate user willingness to contribute (H2) and reader demand (H3) using a zero-code manual experiment before investing engineering resources.
* **Duration:** Weeks 3-5
* **Deliverables:**
  - 15 qualitative user discovery interviews (Former employees, job seekers, HR heads).
  - Encrypted, account-free pilot submission form (Tally/Typeform mirror with JHAMELA brutalist styling).
  - Pilot report evaluation report detailing submission volume, completion rates, and PII hazards.
  - Validated MVP input schema and canonical friction taxonomy.
* **Dependencies:** Completion of Stage 0.
* **Entry Criteria:** Legal clearance and finalized interview protocols ([VAL-WE-001](file:///E:/JHAMELA/docs/workplace-experiences/workplace-experiences-validation-plan.md)).
* **Success Metrics:**
  - ≥ 35 completed high-quality exit reports submitted within 14 days.
  - ≥ 60% submission form completion rate.
  - ≥ 75% of submissions evaluated as constructive rather than defamatory.
  - ≥ 80% reader utility score during concept testing.
* **Key Risks:** Fear of employer blacklisting causes pilot submissions to stall below 15.
* **Exit Criteria:** Hypotheses H1, H2, H3, H5, and H6 satisfy their designated success thresholds.
* **Required Decision:** *Did former employees contribute real, constructive data, or was the volume dominated by fear or defamation?*

---

### Stage 2: Controlled MVP Build & Soft Launch
* **Objective:** Build the smallest safe, high-utility version of Workplace Experiences inside JHAMELA and launch in a closed beta / soft launch mode focused on Dhaka's tech and creative agency sectors.
* **Duration:** Sprints 1-3 (Weeks 6-9)
* **Deliverables:**
  - `/workplace` landing hub with neo-brutalist employer search and trending sector pills.
  - 5-step structured "Why I Quit" submission wizard with automated PII regex gates.
  - Telegram Admin moderation bot webhook integration with inline action buttons.
  - Employer Profile Scorecard with k-anonymity gate (staged until ≥ 3 reports).
  - End-to-end automated unit tests (reusing JHAMELA Bun test suite).
* **Dependencies:** Exit from Stage 1 with affirmative "GO" decision.
* **Entry Criteria:** Finalized PRD ([PRD-WE-001](file:///E:/JHAMELA/docs/workplace-experiences/workplace-experiences-prd.md)) and UI component specifications.
* **Success Metrics:**
  - 100% test pass rate across all new routes and moderation hooks.
  - Zero PII leaks into public DOM or logs during QA audit.
  - Minimum 50 approved company reports seeded across at least 15 recognized employers.
* **Key Risks:** Serverless connection spikes or malicious bot attacks attempting to overwhelm Telegram webhook.
* **Exit Criteria:** Soft launch live on `jhamela.site/workplace` with initial seed cohort; zero legal or security incidents in first 14 days.
* **Required Decision:** *Is the software stable and safe to announce publicly on LinkedIn and developer communities?*

---

### Stage 3: Learning, Moderation Hardening, & Public Release
* **Objective:** Open the vertical to the general public, monitor real-world moderation economics, assess abandonment funnels, and protect platform integrity.
* **Duration:** Weeks 10-14
* **Deliverables:**
  - Public release campaign across Bangladesh tech and university communities.
  - Enhanced moderation dashboard with duplicate clustering and IP-burst throttling.
  - Drop-off analytics instrumentation to identify abandonment points in the submission wizard.
  - First Quarterly Workplace Friction Intelligence Brief (PDF export for public interest).
* **Dependencies:** Successful Stage 2 soft launch.
* **Entry Criteria:** 50 approved reports and zero unresolved moderation backlogs.
* **Success Metrics:**
  - Average moderation decision latency ≤ 4 hours.
  - Submission abandonment rate ≤ 35%.
  - ≥ 80% reader utility score (measured via "Was this helpful?" feedback button).
  - Zero corporate defamation lawsuits filed.
* **Key Risks:** Spike in employer takedown demands or attempts by HR teams to post fake positive reviews.
* **Exit Criteria:** Sustained weekly organic submission rate (≥ 20 approved stories/week) with manageable volunteer moderation cost.
* **Required Decision:** *Are employers demanding a voice? Should we unlock verified Right-of-Reply?*

---

### Stage 4: Evidence-Led Expansion & Institutional Features
* **Objective:** Introduce ecosystem-level features that drive accountability, expand to healthcare and banking sectors, and empower constructive employer dialogue.
* **Duration:** Weeks 15+
* **Deliverables:**
  - Verified Employer Right-of-Reply (কোম্পানির বক্তব্য) portal.
  - Brutalist Social Card Generator (1:1 and 4:5 image exports for viral LinkedIn/Facebook distribution).
  - Cross-company pattern clustering (e.g., identifying city-wide salary delay trends in agency sectors).
  - Expansion to Commercial Banking, Garments/Apparel Merchandising, and Private Education.
* **Dependencies:** Stage 3 stability and legal defense validation.
* **Entry Criteria:** ≥ 500 approved workplace reports in database.
* **Success Metrics:**
  - ≥ 15 verified employers publish official constructive responses.
  - > 20% of traffic driven by organic social image card shares.
* **Key Risks:** Over-commercialization or pressure to monetize employer branding.
* **Exit Criteria:** JHAMELA established as Bangladesh's recognized benchmark for workplace friction transparency.

---

## 3. Summary Roadmap Schedule & Gating Summary

```
+---------+-----------------------------------------+--------------------+-------------------------------------------+
| Stage   | Focus Area                              | Primary Output     | Decisive Exit Gate                        |
+---------+-----------------------------------------+--------------------+-------------------------------------------+
| Stage 0 | Market, Competitor, & Legal Research    | Docs DOC-WE-001..8 | Legal counsel approves anti-defamation    |
+---------+-----------------------------------------+--------------------+-------------------------------------------+
| Stage 1 | 14-Day Manual Pilot & User Interviews   | 35+ Pilot Stories  | H2 (Willingness) & H6 (Quality) confirmed |
+---------+-----------------------------------------+--------------------+-------------------------------------------+
| Stage 2 | Controlled MVP Build (Tech & Agency BD) | JHAMELA v2.0 Soft  | 50 live stories; zero PII leaks           |
+---------+-----------------------------------------+--------------------+-------------------------------------------+
| Stage 3 | Public Launch & Moderation Hardening    | Public Vertical    | < 4hr moderation time; 80% usefulness     |
+---------+-----------------------------------------+--------------------+-------------------------------------------+
| Stage 4 | Right-of-Reply & Sector Expansion       | Employer Portal    | Verified HR engagement; ecosystem trust   |
+---------+-----------------------------------------+--------------------+-------------------------------------------+
```
