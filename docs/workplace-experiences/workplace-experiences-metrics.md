# JHAMELA - Workplace Experiences: Measurement & Analytics Specification

**Document ID:** MET-WE-001  
**Status:** Product Analytics Standard  
**Author:** Product Strategist & Trust Metrics Analyst  
**Scope:** Telemetry, Performance Indicators, and Abuse Guardrails  
**Date:** October 2026  

---

## 1. Measurement Philosophy: Value Over Sensationalism

Traditional workplace forums (e.g., Reddit drama threads, Twitter outrage cycles) optimize for **raw engagement, virality, and sensationalism**. The more dramatic and toxic an allegation is, the more views and clicks it attracts.

**JHAMELA categorically rejects this model.**
Optimizing for outrage creates severe legal hazard in Bangladesh, encourages fabricated workplace horror stories, and destroys constructive utility for job seekers.

Our measurement framework prioritizes:
1. **Decision Utility:** Did this information help a job seeker evaluate an offer?
2. **Data Integrity:** Are reports constructive, non-defamatory, and un-gamed?
3. **Contributor Safety:** Are zero contributors re-identified or retaliated against?
4. **Operational Efficiency:** Can volunteer/community admins maintain rapid review without burnout?

---

## 2. Core Metrics Catalog

```
+-----------------------------------+------------------------------------+-----------------------+---------------------+
| Metric Name                       | Strategic Intent                   | Measurement Frequency | Target Benchmark    |
+-----------------------------------+------------------------------------+-----------------------+---------------------+
| 1. Submission Completion Rate     | Funnel health & form friction      | Weekly rolling        | ≥ 65%               |
+-----------------------------------+------------------------------------+-----------------------+---------------------+
| 2. Step Abandonment Rate          | Identify cognitive drop-off points | Weekly by step        | < 15% on Step 3 & 4 |
+-----------------------------------+------------------------------------+-----------------------+---------------------+
| 3. Moderation Acceptance Rate     | Quality and guideline compliance   | Monthly rolling       | 70% - 85%           |
+-----------------------------------+------------------------------------+-----------------------+---------------------+
| 4. Moderation Turnaround Time     | Operational responsiveness         | Daily average         | ≤ 4 hours (Median)  |
+-----------------------------------+------------------------------------+-----------------------+---------------------+
| 5. Reader Usefulness Ratio (RUR)  | Perceived utility for job seekers  | Monthly rolling       | ≥ 80% positive      |
+-----------------------------------+------------------------------------+-----------------------+---------------------+
| 6. Search-to-Friction Ratio (SFR) | Content density & discovery        | Weekly rolling        | ≥ 60%               |
+-----------------------------------+------------------------------------+-----------------------+---------------------+
| 7. Corroboration Affirmation Rate | "This happened to me too" signal   | Monthly rolling       | ≥ 2.5 per report    |
+-----------------------------------+------------------------------------+-----------------------+---------------------+
| 8. Safety & PII Incident Rate     | Critical zero-tolerance guardrail  | Continuous audit      | EXACTLY 0%          |
+-----------------------------------+------------------------------------+-----------------------+---------------------+
| 9. Dispute & Takedown Rate        | Legal challenge & employer friction| Quarterly rolling     | < 5% of companies   |
+-----------------------------------+------------------------------------+-----------------------+---------------------+
| 10. Cost per Published Story      | Infrastructure sustainability      | Monthly financial     | < 0.15 USD / story  |
+-----------------------------------+------------------------------------+-----------------------+---------------------+
```

---

## 3. Mathematical Definitions & Formulas

### 3.1 Metric 1: Submission Completion Rate (SCR)
* **Intent:** Measures how many users who initiate a "Why I Quit" report successfully complete the flow.
* **Formula:**
  $$\text{SCR} = \left( \frac{\text{Count of Submissions reaching 'Submit Confirmation' (Step 5)}}{\text{Count of Users interacting with Step 1 (Company/Role Input)}} \right) \times 100$$
* **Measurement Window:** 7-day rolling window.
* **Known Limitations & Gaming:** If the form is made trivially short, SCR increases but data quality plummets. Must be balanced against Metric 3.

---

### 3.2 Metric 2: Step Abandonment Rate (SAR)
* **Intent:** Pinpoints exact points of cognitive friction or fear.
* **Formula for Step $n$:**
  $$\text{SAR}_n = \left( \frac{\text{Sessions viewing Step } n - \text{Sessions proceeding to Step } n+1}{\text{Sessions viewing Step } n} \right) \times 100$$
* **Critical Focus:** If Step 4 (First-person narrative) shows high abandonment, it indicates users struggle with writing or fear de-anonymization.

---

### 3.3 Metric 3: Moderation Acceptance Rate (MAR)
* **Intent:** Validates that incoming submissions represent genuine, constructive experiences rather than spam or defamatory rants.
* **Formula:**
  $$\text{MAR} = \left( \frac{\text{Submissions marked 'Approved' (with or without minor PII redaction)}}{\text{Total Submissions Evaluated by Moderators}} \right) \times 100$$
* **Benchmark Range:**
  - **Healthy:** 70% - 85%
  - **Warning (< 50%):** Community guidelines are unclear; users are submitting abusive mudslinging.
  - **Warning (> 95%):** Moderation may be too lax or automated filters are failing.

---

### 3.4 Metric 4: Moderation Turnaround Latency (MTL)
* **Intent:** Ensures timely processing so contributors see their report live without frustrating delays.
* **Formula:**
  $$\text{MTL} = \text{Median}\left( T_{\text{Moderation Decision}} - T_{\text{User Submission}} \right) \quad \text{across all evaluated submissions}$$
* **Measurement Window:** Daily and weekly median.
* **Target:** Median $\le 4 \text{ hours}$; 95th percentile $\le 12 \text{ hours}$.

---

### 3.5 Metric 5: Reader Usefulness Ratio (RUR)
* **Intent:** Evaluates whether readers find the exit story informative and actionable before an interview or contract signing.
* **Formula:**
  $$\text{RUR} = \left( \frac{\text{Helpful Votes ('উপকারী')}}{\text{Helpful Votes ('উপকারী')} + \text{Unhelpful Votes ('উপকারী নয়')}} \right) \times 100$$
* **Target:** $\ge 80\%$.
* **Gaming Mitigation:** Rate-limited by hashed client IP salt; maximum 1 vote per report per 24 hours to prevent bot rigging.

---

### 3.6 Metric 6: Search-to-Friction Ratio (SFR)
* **Intent:** Measures how often a user searching for an employer finds actionable data rather than an empty "No Reports Yet" dead end.
* **Formula:**
  $$\text{SFR} = \left( \frac{\text{Unique Company Searches returning } \ge 1 \text{ Approved Report}}{\text{Total Unique Company Search Queries Executed}} \right) \times 100$$
* **Target:** $\ge 60\%$ within target sectors (Dhaka Tech & Agency).

---

### 3.7 Metric 7: Safety & PII Leakage Rate (Zero-Tolerance Guardrail)
* **Intent:** The paramount trust metric. Tracks if any personal telephone number, personal email, or named individual executive escapes into the public DOM.
* **Formula:**
  $$\text{SPLR} = \left( \frac{\text{Publicly Published Reports containing Verified PII or Personal Names}}{\text{Total Publicly Published Reports}} \right) \times 100$$
* **Target:** **EXACTLY 0.00%**. Any value $> 0$ constitutes a Critical Severity 1 operational incident triggering an immediate post-mortem.

---

### 3.8 Metric 8: Operational Cost Per Published Story (CPS)
* **Intent:** Guarantees economic sustainability on low-cost serverless architecture.
* **Formula:**
  $$\text{CPS} = \frac{\text{Total Monthly Cloud Infrastructure (Vercel + Supabase + Cloudflare R2) Allocable to Workplace}}{\text{Total Monthly Approved Workplace Reports}}$$
* **Target:** $< 0.15 \text{ USD}$ per published report.

---

## 4. Guardrails Against Perverse Incentives

To preserve ethical integrity, JHAMELA implements three strict metric guardrails:

```
+--------------------------------------+--------------------------------------+--------------------------------------+
| Dangerous Perverse Incentive         | Potential Harm                       | JHAMELA Algorithmic Guardrail        |
+--------------------------------------+--------------------------------------+--------------------------------------+
| "Clickbait Outrage Farming"          | Rewarding the most vulgar, abusive   | JHAMELA has NO "Trending Controversies"|
| (Ranking by highest drama)           | stories with top homepage placement  | algorithm. Listings are ranked       |
|                                      |                                      | purely by recency, sector, and volume.|
+--------------------------------------+--------------------------------------+--------------------------------------+
| "Fake Positive Review Astroturfing"  | Companies submit 50 fake 5-star      | JHAMELA does not calculate overall   |
| (Diluting red flags with PR)         | reviews to suppress salary delay data| 1-5 star ratings. Specific friction  |
|                                      |                                      | metrics (% salary delay) are reported|
|                                      |                                      | transparently regardless of praises. |
+--------------------------------------+--------------------------------------+--------------------------------------+
| "Competitor Review Brigading"        | Competitors flood rivals with 10     | Submissions from identical IP subnets|
| (Coordinated smear attacks)          | identical complaints in 1 hour       | within 48 hours are automatically    |
|                                      |                                      | grouped into a single cluster and    |
|                                      |                                      | held for manual admin scrutiny.      |
+--------------------------------------+--------------------------------------+--------------------------------------+
```
