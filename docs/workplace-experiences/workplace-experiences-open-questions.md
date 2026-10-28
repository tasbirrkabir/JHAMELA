# JHAMELA — Workplace Experiences: Unresolved Decisions, Gaps, & Open Questions

**Document ID:** QNA-WE-001  
**Status:** Living Discovery Document  
**Author:** Senior Product Strategist & Trust-and-Safety Specialist  
**Last Updated:** October 2026  

---

## 1. Executive Context

A rigorous product-discovery process does not conceal uncertainty behind fabricated confidence. This document enumerates the **critical unresolved questions, unverified assumptions, conflicting product trade-offs, and legal ambiguities** that must be answered during the Discovery & Pilot stages before committing to production software development.

---

## 2. Unresolved Strategic Product Decisions

### Decision 1: The "Why I Quit" Name vs. Balanced Workplace Reputation
* **The Conflict:** Naming the hero experience **"Why I Quit" (কেন চাকরি ছেড়েছি)** creates high emotional resonance and virality, attracting employees who endured severe friction. However, it risks cementing a strong **negativity bias**, leading employers and casual observers to dismiss JHAMELA as an angry "complaints board" rather than an objective intelligence database.
* **Option A:** Retain "Why I Quit" as the prominent hero entry CTA, with "Workplace Experiences" as the overarching vertical.
* **Option B:** Rebrand the entry point to a more neutral phrase: *"চাকরির অভিজ্ঞতা ও প্রস্থান বিবরণী (Workplace Experience & Exit Record)"*.
* **Status:** Unresolved. Needs A/B headline testing during the 14-day manual pilot.

---

### Decision 2: The Small-Company Privacy Threshold ($k$-Anonymity)
* **The Conflict:** If a software house has only 7 employees, publishing *any* exit story (even with role broadening to "Engineering") allows the founder to identify the author.
* **Option A (Conservative Gate):** Require a minimum of **5 approved independent reports** before publishing any individual text narrative; only display aggregate numbers below 5.
* **Option B (Moderate Gate — Recommended):** Set the threshold at **3 approved reports**, provided they arrive from distinct IP subnets with at least 14 days separating the timestamps.
* **Option C (Hard Team Size Gate):** Forbid listing any company with fewer than 15 total permanent staff.
* **Status:** Unresolved. Needs testing in Cohort A interviews: *"Would you submit a report about a 10-person agency if you knew the text would only be visible after 2 other peers submitted?"*

---

### Decision 3: Handling Current Employees (Whistleblowing vs. Exit)
* **The Conflict:** Former employees have less to lose; current employees who submit reports face immediate termination if discovered.
* **Option A:** Allow submissions strictly from **Former Employees** (who have already separated from the company).
* **Option B:** Allow **Current Employees** to submit, but apply extreme de-identification (mandatory text fuzzing, delayed publication by 30 days to decouple submission time from recent office events).
* **Status:** Open. Current recommendation for MVP is to focus exclusively on **Former Employees** (exit stories) to minimize ongoing employment retaliation risks.

---

## 3. Empirical Research Gaps & Missing Evidence

```
+----+-----------------------------------------------------+-------------------------------------------------------+
| ID | Empirical Gap                                       | Next Recommended Action                               |
+----+-----------------------------------------------------+-------------------------------------------------------+
| G1 | Pilot Submission Conversion Rate in Bangladesh      | Run the 14-day manual pilot with 3 university alumni  |
|    | (Will people actually fill out a 5-step form?)      | networks to observe true organic completion rates.    |
+----+-----------------------------------------------------+-------------------------------------------------------+
| G2 | Corporate Response Willingness                      | Interview 5 local HR heads and founders (Cohort C)    |
|    | (Will Bangladeshi employers use a Right-of-Reply?)  | to evaluate if they would submit an official statement|
|    |                                                     | or simply send threatening legal notices.             |
+----+-----------------------------------------------------+-------------------------------------------------------+
| G3 | Rate of Competitor Sabotage / Malicious Brigading   | Test duplicate clustering and IP-salted throttling    |
|    | (How frequently will rival agencies game the site?) | in a staging environment under simulated bot attacks. |
+----+-----------------------------------------------------+-------------------------------------------------------+
| G4 | Stylometry Identification Feasibility              | Test whether 5 founders can identify their former     |
|    | (Can founders guess who wrote anonymized text?)     | employees from 5 sanitized narrative snippets.        |
+----+-----------------------------------------------------+-------------------------------------------------------+
```

---

## 4. Legal Inquiries Requiring Supreme Court Advocate Sign-Off

Before publishing company-level friction scorecards, the following formal brief must be reviewed by qualified legal counsel in Dhaka:

1. **Corporate Standing under Penal Code Section 499:**
   * *Question:* Can an incorporated private limited company (or proprietary firm) maintain a criminal defamation proceeding under Section 500 of the Penal Code 1860 in the absence of any named individual victim (e.g., if the post refers solely to "XYZ Software Ltd" and never names a director)?
2. **Intermediary Safe Harbor under Bangladesh Cyber Law:**
   * *Question:* Under the post-2025 reformed Cyber Protection Ordinances, does JHAMELA enjoy statutory intermediary immunity from third-party content liability if it operates an objective, documented notice-and-takedown protocol?
3. **Legality of Exposing Unlawful Bonds:**
   * *Question:* When an employee reports that an employer forced them to sign a 300,000 BDT promissory check or bond upon joining, does the employer have any civil or criminal remedy against the platform for publishing this factual policy under the "Public Good" exception of Section 499?

---

## 5. Next Immediate Steps (Action Plan)

1. **Step 1 (Week 1):** Deploy the neutral pilot form (Tally/Typeform mirror) for the 14-day zero-code validation experiment.
2. **Step 2 (Week 2):** Complete 15 discovery interviews with Cohort A (Former Employees) and Cohort B (Job Seekers) using the scripts in [VAL-WE-001](file:///E:/JHAMELA/docs/workplace-experiences/workplace-experiences-validation-plan.md).
3. **Step 3 (Week 3):** Receive formal legal opinion letter from Dhaka counsel addressing the three Section 499 inquiries.
4. **Step 4 (Week 4):** Convene the Product Discovery Review to make the **Go / Pivot / No-Go Decision** based on the empirical pilot data.
