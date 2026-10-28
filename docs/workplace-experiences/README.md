# JHAMELA — Workplace Experiences Documentation Suite

**Vertical Module:** Workplace Experiences (কর্মক্ষেত্র অভিজ্ঞতা) / "Why I Quit" (কেন চাকরি ছেড়েছি)  
**Parent Platform:** [JHAMELA (ঝামেলা)](file:///E:/JHAMELA/upload/jhamela_docs/jhamela-docs/README.md)  
**Status:** Completed Discovery, Research, & Product Specification  
**Version:** 1.0 (Pre-MVP Architecture)  
**Date:** October 2026  

---

## Overview

This directory contains the comprehensive, evidence-based product research, requirements, validation architecture, and trust-and-safety frameworks for introducing **Workplace Experiences** into JHAMELA.

The feature extends JHAMELA's core public-service intelligence mission (**"ঝামেলা জেনে নিন — Know the hassle before you go"**) into the private employment sector in Bangladesh, allowing former employees to safely and constructively document why they resigned, and helping prospective job seekers recognize organizational red flags before signing contracts.

---

## Document Map & Index

The documentation suite is structured into eight interdependent, source-backed documents:

```
docs/workplace-experiences/
│
├── README.md                                 ◄ (You are here: Navigation & Executive Overview)
│
├── workplace-experiences-research.md         ◄ (DOC-WE-001: Market Research & Competitor Analysis)
│   ├── Competitor teardowns (Glassdoor March 2024 controversy, Blind leaks, Reddit)
│   ├── Bangladesh labor realities (Tech startups, agencies, commercial banks)
│   └── Statutory legal baselines (Labour Act 2006, Penal Code 499 defamation)
│
├── workplace-experiences-prd.md              ◄ (PRD-WE-001: Product Requirements Document)
│   ├── Jobs to Be Done (JTBD) & Personas
│   ├── Information Architecture inside JHAMELA (/workplace, /workplace/company/[slug])
│   ├── P0, P1, P2 Functional specifications & Acceptance Criteria
│   └── Structured friction taxonomy (Salary delays, bond traps, overtime)
│
├── workplace-experiences-validation-plan.md  ◄ (VAL-WE-001: Assumption Validation Plan)
│   ├── 8 prioritized hypotheses (H1 to H8) with numerical decision thresholds
│   ├── Qualitative interview scripts for former employees, job seekers, and HR
│   ├── Controlled 14-day zero-code manual pilot experiment protocol
│   └── Go / Pivot / No-Go decision framework
│
├── workplace-experiences-trust-and-safety.md ◄ (SEC-WE-001: Trust, Safety, & Legal Architecture)
│   ├── Zero-account data minimization principles
│   ├── Multi-tier anti-re-identification gates (k-anonymity, broad roles, fuzzy dates)
│   ├── Abuse threat modeling (Competitor smear attacks, astroturfing, vendettas)
│   ├── Dual-layer moderation pipeline with Telegram Bot integration
│   └── Verified Employer Right-of-Reply (কোম্পানির বক্তব্য) mechanism
│
├── workplace-experiences-roadmap.md          ◄ (RDM-WE-001: Phased Product Delivery Roadmap)
│   ├── Evidence-gated phased progression (Stage 0 to Stage 4)
│   └── Dependencies, entry criteria, exit criteria, and required decisions
│
├── workplace-experiences-metrics.md          ◄ (MET-WE-001: Measurement & Analytics Specification)
│   ├── Value-over-sensationalism measurement philosophy
│   ├── Explicit mathematical formulas (SCR, SAR, MAR, MTL, RUR, SFR, CPS)
│   └── Anti-outrage and anti-brigading metric guardrails
│
├── workplace-experiences-research-log.md     ◄ (LOG-WE-001: Evidence & Source Register)
│   ├── Tier 1 (Statutory/Official), Tier 2 (Journalism), Tier 3 (Community) sources
│   └── Provenance tracking linking findings directly to architectural choices
│
└── workplace-experiences-open-questions.md   ◄ (QNA-WE-001: Gaps, Decisions, & Legal Checklist)
    ├── Unresolved product trade-offs (Name framing, small team thresholds)
    ├── Empirical research gaps to test in pilot
    └── Specific inquiries for Dhaka Supreme Court legal counsel
```

---

## Authority & Principles Alignment

This documentation strictly complies with JHAMELA's existing core engineering principles defined in [`upload/jhamela_docs/jhamela-docs/AGENTS.md`](file:///E:/JHAMELA/upload/jhamela_docs/jhamela-docs/AGENTS.md) and [`DECISIONS.md`](file:///E:/JHAMELA/upload/jhamela_docs/jhamela-docs/DECISIONS.md):
1. **Anonymous to the public:** No public accounts, zero stored personal names, zero phone numbers.
2. **Patterns over individual accusations:** Reports focus on organizational compliance and working conditions, never on named individuals.
3. **Data minimization:** Cryptographic defense through salted IP hashes and zero-log practices.
4. **Bilingual:** Native Bengali primary interface with full English secondary support.
