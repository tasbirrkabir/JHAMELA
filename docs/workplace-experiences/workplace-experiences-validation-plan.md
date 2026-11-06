# JHAMELA - Workplace Experiences: Assumption Validation Plan

**Document ID:** VAL-WE-001  
**Status:** Pre-Development Discovery  
**Author:** Senior Product Strategist & UX Researcher  
**Target Execution Window:** Weeks 1-4 of Discovery Phase  
**Language:** English with Bengali Interview Artifacts  

---

## 1. Executive Intent & Methodology

Building software on unverified product assumptions wastes engineering capital and exposes platforms to acute legal and trust liabilities. 

The purpose of this **Validation Plan** is to systematically de-risk the proposed **Workplace Experiences ("Why I Quit")** feature inside JHAMELA before writing code. We define eight core hypotheses spanning user demand, willingness to contribute under fear of retaliation, content quality, and operational sustainability.

> [!IMPORTANT]
> **Guiding Principle:** All numerical thresholds listed below represent **initial internal decision criteria**, not universal industry benchmarks. If an assumption fails to meet its threshold, the product team must halt or pivot before proceeding to technical implementation.

---

## 2. Core Hypotheses & Experimentation Matrix

```
+----+----------------------------+-------------------------------------+------------------+---------------------+
| ID | Hypothesis Focus           | Core Risk / Assumption              | Confidence Level | Validation Priority |
+----+----------------------------+-------------------------------------+------------------+---------------------+
| H1 | Problem Existence          | People feel unserved by Glassdoor   | High (Evidence:  | P0 (Pre-condition)  |
|    |                            | and Reddit for BD workplaces        | Reddit/r/BDDevs) |                     |
+----+----------------------------+-------------------------------------+------------------+---------------------+
| H2 | Willingness to Contribute  | Former employees will share honest  | Medium-Low       | P0 (Critical Gate)  |
|    |                            | accounts without corporate email    |                  |                     |
+----+----------------------------+-------------------------------------+------------------+---------------------+
| H3 | Reader Demand              | Job seekers will use friction data  | High             | P1                  |
|    |                            | to evaluate employment offers       |                  |                     |
+----+----------------------------+-------------------------------------+------------------+---------------------+
| H4 | Differentiation            | "Why I Quit" structured exit data   | Medium           | P1                  |
|    |                            | beats generic 1-5 star reviews      |                  |                     |
+----+----------------------------+-------------------------------------+------------------+---------------------+
| H5 | Anonymity Trust            | Contributors will trust JHAMELA's   | Low              | P0 (Critical Gate)  |
|    |                            | zero-account promise over leaks     |                  |                     |
+----+----------------------------+-------------------------------------+------------------+---------------------+
| H6 | Content Quality & Abuse    | Submissions will be constructive    | Medium-Low       | P0 (Safety Gate)    |
|    |                            | rather than defamatory rants        |                  |                     |
+----+----------------------------+-------------------------------------+------------------+---------------------+
| H7 | Operational Sustainability | Moderation workload is sustainable  | Medium           | P1                  |
|    |                            | via Telegram volunteer admins       |                  |                     |
+----+----------------------------+-------------------------------------+------------------+---------------------+
| H8 | Brand & Market Alignment   | JHAMELA's audience welcomes private | High             | P2                  |
|    |                            | workplace data alongside public NID |                  |                     |
+----+----------------------------+-------------------------------------+------------------+---------------------+
```

---

## 3. Detailed Hypothesis Specifications

### 3.1 Hypothesis 1 (H1) - Problem Existence
* **Statement:** White-collar professionals and fresh graduates in urban Bangladesh face severe information asymmetry regarding workplace friction (delayed pay, bond traps, overtime) and feel unserved by existing platforms.
* **Why It Matters:** If job seekers do not feel a desperate need for authentic internal company transparency, traffic will remain stagnant.
* **Current Evidence:** High qualitative volume of salary dispute and toxic culture posts on `r/BDDevs`, `r/Dhaka`, and informal Facebook groups (e.g., Tech Jobs Bangladesh), contrasted with near-zero coverage of Bangladesh SMEs on Glassdoor.
* **Validation Method:** 15 in-depth user discovery interviews with professionals across Tech, Creative Agencies, Commercial Banks, and E-commerce.
* **Success Threshold:** ≥ 80% (≥ 12/15) of participants state they experienced an unpleasant workplace surprise (salary delay, unpaid overtime, culture shock) during their career that was completely invisible prior to joining.
* **Failure Threshold:** < 50% report information asymmetry as a significant career problem.
* **Decision:** If failed, kill the vertical. If validated, proceed to H2.

---

### 3.2 Hypothesis 2 (H2) - Willingness to Contribute
* **Statement:** Former employees who have experienced workplace friction are willing to invest 5-10 minutes to submit a structured "Why I Quit" report if guaranteed absolute public anonymity and zero account creation.
* **Why It Matters:** JHAMELA relies on crowdsourced contributions. If fear of employer blacklisting prevents submissions, the feature will suffer from terminal data sparsity.
* **Current Evidence:** Unverified. People vent anonymously on Reddit, but structured submission forms have higher cognitive friction.
* **Validation Method:** "Wizard of Oz" / Prototype-free Manual Pilot. Distribute an anonymous form (hosted on an encrypted, account-free Google Form / Typeform mirror) to targeted tech and agency alumni groups.
* **Observed Metric:** Submission Completion Rate (% of users who start the form and complete all steps) + Raw volume over 14 days.
* **Success Threshold:** ≥ 35 completed high-quality exit stories submitted within 14 days with a form completion rate ≥ 60%.
* **Failure Threshold:** < 15 submissions or completion rate < 30%.
* **Decision:** If failed, investigate whether the form is too intimidating, cognitive load is too high, or fear of de-anonymization is insurmountable.

---

### 3.3 Hypothesis 3 (H3) - Reader Demand
* **Statement:** Job seekers actively evaluating prospective employers will value structured friction metrics and exit narratives over generic company marketing.
* **Why It Matters:** Validates the consumption side of the two-sided marketplace.
* **Validation Method:** Unlinked concept testing with 15 active job seekers presented with three company profile variations: (A) Traditional LinkedIn/Website profile, (B) Glassdoor-style 3.8-star review snippet, (C) JHAMELA Neo-Brutalist Red-Flag Scorecard (% salary delays, bond alert, top exit drivers).
* **Observed Metric:** Preference share & perceived decision-making utility score (1 to 5).
* **Success Threshold:** ≥ 75% of participants rank Variation C (JHAMELA Scorecard) as the most influential in deciding whether to accept an offer.
* **Failure Threshold:** < 50% preference for structured exit data.

---

### 3.4 Hypothesis 4 (H4) - Product Differentiation
* **Statement:** Exit stories organized specifically around "Why I Left" provide fundamentally more predictive hiring intelligence than general tenure reviews.
* **Why It Matters:** Prevents JHAMELA from being perceived as a cheap Glassdoor clone.
* **Validation Method:** Qualitative comparison tests during reader interviews.
* **Success Threshold:** ≥ 70% of readers state that knowing *the exact reasons employees quit* tells them more about workplace risk than an overall star rating.

---

### 3.5 Hypothesis 5 (H5) - Anonymity Trust
* **Statement:** Users will trust JHAMELA's "No Account / No Phone / Zero PII" architecture sufficiently to share sensitive workplace realities without fear of retribution.
* **Why It Matters:** Following the 2024 Glassdoor/Fishbowl de-anonymization debacle, user cynicism regarding anonymous platforms is at an all-time high.
* **Validation Method:** Post-submission survey & trust probe during interviews: *"What specific technical or design details made you feel safe (or unsafe) submitting this?"*
* **Success Threshold:** ≥ 85% of pilot contributors confirm that the absence of account login and email verification was the single decisive factor that enabled them to submit.
* **Failure Threshold:** > 30% express suspicion that their IP address or employer will identify them.
* **Decision:** If failed, implement stricter client-side de-identification previews and stylometry obfuscation before launch.

---

### 3.6 Hypothesis 6 (H6) - Content Quality & Defamation Shield
* **Statement:** Submissions can be guided toward constructive, first-person operational facts rather than defamatory personal vendettas or fake corporate sabotage.
* **Why It Matters:** Criminal defamation under Bangladesh Penal Code Section 499 poses severe legal risk if individual managers are targeted.
* **Validation Method:** Audit of all submissions collected during the 14-day manual pilot against a strict legal & trust rubric.
* **Observed Metric:** Proportion of pilot submissions publishable without legal hazard (either clean upon arrival or publishable after minor standard PII redaction).
* **Success Threshold:** ≥ 75% of submissions qualify as constructive first-person experiences; < 10% represent pure targeted defamation naming individuals.
* **Failure Threshold:** > 40% of submissions consist of unpublishable, defamatory personal attacks or obvious competitor sabotage.
* **Decision:** If failed, enforce mandatory multiple-choice constraints and drastically shorten free-text fields.

---

### 3.7 Hypothesis 7 (H7) - Operational Sustainability
* **Statement:** Volunteer or part-time administrators can review, sanitize, and moderate incoming workplace stories within an average of 4 hours via Telegram Bot alerts.
* **Why It Matters:** Slow moderation kills contributor momentum; expensive moderation kills bootstrap economics.
* **Validation Method:** Timed simulation of pilot report processing using JHAMELA's Telegram moderation pipeline.
* **Success Threshold:** Average human review time ≤ 90 seconds per submission; 95% of submissions resolved within 6 hours.
* **Failure Threshold:** Average review time > 5 minutes per submission or severe reviewer burnout.

---

### 3.8 Hypothesis 8 (H8) - Brand & Audience Suitability
* **Statement:** JHAMELA's existing user base (focused on public bureaucracy like passports and NID) perceives private sector workplace friction as a natural and welcome expansion of the "ঝামেলা জেনে নিন" brand.
* **Why It Matters:** Protects brand coherence and SEO equity.
* **Validation Method:** 5-second brand comprehension test with 20 existing JHAMELA website visitors.
* **Success Threshold:** ≥ 80% agree that "Office / Job Hassles" fits logically under JHAMELA.

---

## 4. Primary Research Protocols & Interview Scripts

### 4.1 Participant Recruiting & Screening Criteria

```
+---------------------+----------------------------------------------------+--------------------------+
| Cohort              | Screening Requirements                             | Sample Size Target       |
+---------------------+----------------------------------------------------+--------------------------+
| Cohort A:           | Has resigned from a job in Bangladesh within the   | 10 participants          |
| Former Employees    | past 24 months due to workplace friction.          | (Tech, Agency, Banking)  |
+---------------------+----------------------------------------------------+--------------------------+
| Cohort B:           | Actively interviewing or evaluating job offers in  | 10 participants          |
| Active Job Seekers  | Dhaka / Chittagong / Remote BD.                    | (Fresh grads to seniors) |
+---------------------+----------------------------------------------------+--------------------------+
| Cohort C:           | Founders, Managing Directors, or HR Heads of       | 5 participants           |
| Employers / HR      | Bangladeshi companies (15 to 200 employees).       | (To test right-of-reply) |
+---------------------+----------------------------------------------------+--------------------------+
```

---

### 4.2 Interview Script: Cohort A (Former Employees / "Why I Quit")
*Format: 30-minute 1-on-1 qualitative interview via Google Meet (video optional to maximize psychological comfort).*

#### Part 1: Warm-up & General Context (5 mins)
1. "Tell me a little about your professional background and the industry you work in without naming specific companies."
2. "When you think about the word 'ঝামেলা' (hassle) in your professional life in Bangladesh, what immediately comes to mind?"

#### Part 2: The Resignation Journey (15 mins)
3. "Think back to the last time you decided to quit a job in Bangladesh. What was the tipping point that made you realize, *'I cannot stay here anymore'*?"
4. "Was the issue sudden, or was it a chronic reality that was hidden when you first accepted the job offer?"
5. "Did you experience any of the following: delayed salary payments, unpaid overtime expectations, bond restrictions, or disputes over your release/experience certificate (Section 31)?"
6. "How did management handle your departure? Was there any fear of professional retaliation, blacklisting, or withheld benefits?"

#### Part 3: Sharing & Anonymity Barriers (10 mins)
7. "Have you ever shared this experience publicly on LinkedIn, Facebook, or Glassdoor? If not, what held you back?"
8. "If there were an anonymous platform in Bangladesh where you could document why you quit-without creating an account, without entering your email, and without revealing your name-would you share your story?"
9. "What would make you hesitate or feel unsafe even if the site said 'anonymous'?"
10. "What advice would you have wanted to give your younger self before taking that job?"

---

### 4.3 Interview Script: Cohort B (Job Seekers / "Before You Sign")
*Format: 30-minute qualitative evaluation.*

1. "When you are interviewing with a company in Bangladesh that isn't a massive multinational, how do you find out what it's really like to work there?"
2. "Have you ever tried using Glassdoor or Reddit for local companies? What was your experience?"
3. *(Show Mockup Card of JHAMELA Red-Flag Scorecard)*: "Look at this summary for a software agency showing: *'74% report salary delayed > 15 days, Bond required: Yes, Overtime culture: Severe'*. How would seeing this change your interview preparation or offer decision?"
4. "What specific information would give you the most confidence that these reports are genuine rather than disgruntled slander?"

---

### 4.4 Interview Script: Cohort C (HR Leaders & Employers)
*Format: 25-minute exploratory interview.*

1. "How does your organization currently monitor employer reputation online in Bangladesh?"
2. "If former employees post anonymous feedback online, what is your biggest concern (e.g., false allegations, competitor attacks, one-sided narratives)?"
3. "If a platform offered your company a verified, official **'Right-of-Reply'** directly beside community feedback-allowing you to state what changes have been made-would you utilize it?"

---

## 5. Controlled Manual Pilot Protocol (The 14-Day Experiment)

To validate H2 (Willingness), H5 (Trust), and H6 (Content Quality) without writing production code:

1. **Tooling:** Set up an encrypted, zero-cookie, account-free submission form on Tally.so or self-hosted form, styled with JHAMELA neo-brutalist typography and clear data-minimization notices.
2. **Distribution:** Privately seed the form link into 3 closed, trusted communities:
   - Alumni slack/discord channels of 2 major Bangladeshi engineering universities (BUET, NSU, BRAC).
   - A curated group of verified senior developers and agency professionals.
3. **Guardrails:** Explicit instruction: *"Do not name individual managers or founders. Only describe organizational processes, contractual compliance, and personal experiences."*
4. **Analysis Phase (Day 15):**
   - Count total submissions, completion rates, and average narrative length.
   - Run legal and trust evaluation: How many stories require redaction? Are claims actionable?
   - Conduct 5 follow-up debriefs with anonymous submitters who opted into an encrypted follow-up link.

---

## 6. Go / No-Go Decision Framework

At the conclusion of the 4-week discovery and pilot period, the product team will convene to evaluate the evidence against the following explicit gates:

```
+------------------------------------+------------------------------------+------------------------------------+
| Decision Outcome                   | Evidence Thresholds Met            | Prescribed Action                  |
+------------------------------------+------------------------------------+------------------------------------+
| 🟢 GO: Proceed to MVP Specification| • H1, H2, H5, H6 pass success gates| Author technical architecture and  |
|                                    | • ≥ 35 pilot submissions collected | begin engineering Sprint 1.        |
|                                    | • Legal counsel confirms Penal Code|                                    |
|                                    |   defamation risk is manageable.   |                                    |
+------------------------------------+------------------------------------+------------------------------------+
| 🟡 PIVOT: Revise Positioning /     | • High reader interest (H3), but   | Pivot feature to purely structured |
|          Constraint Model          |   fear blocks free-text (H2/H5).   | multiple-choice compliance checklist|
|                                    | • Defamation attempts exceed 25%.  | Eliminate free-text narratives.    |
+------------------------------------+------------------------------------+------------------------------------+
| 🔴 NO-GO: Terminate Feature        | • < 15 pilot submissions collected | Kill feature. Retain JHAMELA's     |
|                                    | • Persistent participant fear of   | focus strictly on public           |
|                                    |   identification by small employers| bureaucratic services.             |
+------------------------------------+------------------------------------+------------------------------------+
```
