# JHAMELA — Product Requirements Document

**Product:** ঝামেলা / JHAMELA  
**Status:** Implementation-ready v1.1  
**Audience:** Bangladesh-first  
**Primary language:** বাংলা  
**Secondary language:** English  
**Core positioning:** Anonymous public-experience intelligence for real-world services and bureaucracy.

---

## 1. Executive Summary

JHAMELA is a Bangladesh-first, anonymous, crowd-sourced public-awareness platform that helps people understand the real-world difficulty of getting things done **before they go**.

A user searches for a task/service and location, then sees structured community intelligence around:

- Cost
- Time
- Number of visits
- Requirements / paperwork friction
- Intermediary / দালাল dependency
- Overall hassle
- Anonymous first-hand experiences

Users can anonymously submit their own experience. JHAMELA turns individual experiences into aggregate patterns for the public and, over time, can surface recurring service pain that may be useful to journalists, researchers, civil-society groups, and public-service improvement teams.

### Core promise

> **ঝামেলা জেনে নিন।**
>
> Know the hassle before you go.

### Product thesis

People often do not publicly describe uncomfortable or risky service experiences because they may fear exposure, retaliation, embarrassment, or unwanted attention. JHAMELA removes the public identity burden while turning individual experiences into structured, aggregate information.

---

## 2. What JHAMELA Is

JHAMELA is:

- A public-awareness platform
- An anonymous experience-reporting platform
- A structured community intelligence database
- A decision-support tool people can use before visiting a service/provider
- A way to surface aggregate patterns in cost, time, friction, and intermediary dependency

### What JHAMELA is NOT

- Not a government complaint portal
- Not a social network
- Not a conventional star-review website
- Not a dalal/intermediary marketplace
- Not a directory for individual dalals
- Not a platform for doxxing or targeting individual employees
- Not a platform that declares accusations as facts
- Not an anonymous rumor board
- Not a replacement for official government information

---

## 3. Vision

Build the most useful public, anonymous database of real-world service friction in Bangladesh.

Long-term behavior:

> **Before you go, check JHAMELA.**

The dataset should make recurring friction visible by service, location, time period, and common issue pattern.

---

## 4. Non-Negotiable Product Principles

### 4.1 Anonymous to the public

No public profile, visible name, or identity should be required to submit a report.

### 4.2 Data minimization

Anonymous does not mean "collect everything and hide the name." Collect only what is necessary for product functionality, abuse prevention, security, moderation, and carefully scoped analytics.

### 4.3 Patterns over accusations

Prefer structured aggregate statements such as:

> 71% of 286 reports mentioned using an intermediary.

Avoid turning a report into a factual accusation about a named individual.

### 4.4 User-reported information remains user-reported information

A community report is a data point, not automatically a verified fact.

### 4.5 Public usefulness before engagement

Optimize for helping people make better decisions, not for maximizing posting frequency.

### 4.6 Minimal surface, strong information hierarchy

The visual style can be expressive and neo-brutalist, but the UX must remain fast, understandable, and practical.

### 4.7 Government-readable, public-friendly

Aggregate outputs should be understandable to citizens and useful for institutional analysis without exposing individual reporters.

---

## 5. Target Users

### Primary — Service seeker

A person about to complete a task and wants to know what to expect.

### Secondary — Contributor

A person who has already completed a task and wants to anonymously share what happened.

### Tertiary — Research / media / public-interest user

Someone who wants to understand patterns across services or locations.

### Future — Institutional user

An organization interested in aggregate service-friction trends.

---

## 6. Initial Product Scope

### MVP focus

Bangladesh public-service and bureaucratic tasks.

Suggested starting categories:

- Passport services
- NID services
- Birth registration / certificate-related services
- Driving licence
- Trade licence
- Land-related services
- Government certificates / document services
- Selected high-volume public-office processes

### Explicitly out of initial scope

- Product price database
- Salary database
- Wedding-cost database
- General consumer reviews
- Marketplace services
- Individual ratings
- Dalal listings
- Appointment booking
- Payments
- Native mobile app

---

## 7. Core User Journey

### A. Find the hassle

1. Open JHAMELA.
2. Default language is বাংলা.
3. Search for a service/task.
4. Select a location.
5. Read the service intelligence page.
6. Review cost, time, visits, requirements, intermediary signals, and community experiences.
7. Share if useful.

### B. Report a hassle

1. Click **নিজের ঝামেলা জানান**.
2. Select service/task.
3. Select location.
4. Answer short structured questions.
5. Answer the prominent **দালাল / মধ্যস্থতাকারী লেগেছিল কি?** question.
6. Optionally add free text.
7. Optionally attach evidence.
8. Pass bot/spam protection.
9. Submission enters automated trust checks.
10. Accepted reports join the aggregate dataset.

### C. Explore patterns

1. Open a service page.
2. Read summary metrics.
3. Browse reports.
4. Filter where enough data exists.
5. Compare self-service vs intermediary outcomes descriptively where sample sizes permit.

---

## 8. Homepage Requirements

The homepage must communicate in seconds:

1. What is JHAMELA?
2. Why should I care?
3. Where do I start?

### Primary message

> **ঝামেলা জেনে নিন।**

Supporting line:

> কোনো কাজ করার আগে অন্যদের বাস্তব অভিজ্ঞতা দেখে নিন।

### Primary CTA

**Search / discover a service**

### Secondary CTA

**নিজের ঝামেলা জানান**

The homepage must feel like an information utility, not a complaint portal.

---

## 9. Search and Discovery

Search must handle:

- Bengali
- English
- Mixed Bengali/English
- Common aliases
- Location names

Examples:

- পাসপোর্ট
- Passport
- পাসপোর্ট রিনিউ
- Passport renewal
- এনআইডি
- NID correction

Search results should expose:

- Service name
- Relevant location
- Report count
- Data sufficiency state
- Aggregated summary when statistically meaningful

### SEO rule

Do not auto-index thousands of empty/thin service-location pages. Index only pages with meaningful unique community content.

---

## 10. Service Intelligence Page

Every populated page should be scan-first.

### Header

- Service name
- Location
- Report count
- Last updated

### Core intelligence

- Official cost, where known, clearly marked as official
- Reported total cost
- Reported additional/extra cost when sufficiently sampled
- Reported time range / median when meaningful
- Reported visits
- Common paperwork friction
- Intermediary/dependency rate
- Community experiences

### Community report card

May show:

- Relative date
- Location
- Total reported cost
- Time taken
- Number of visits
- Intermediary status
- Hassle rating
- Optional experience text
- Evidence-attached indicator

No public identity.

---

## 11. Dalal / Intermediary Signal

This is a signature feature, **not the entire product**.

Primary question:

> **দালাল / মধ্যস্থতাকারী লেগেছিল কি?**

Options:

- হ্যাঁ, লেগেছিল
- না, নিজেই করেছি
- পরিচিত/অন্য কেউ সাহায্য করেছে
- বলতে চাই না

If "হ্যাঁ":

- Reported intermediary fee
- Reason for using intermediary
- Whether self-service seemed possible
- Optional context

Public aggregate example:

> **মধ্যস্থতাকারী নির্ভরতা**  
> 54% of 1,284 submitted reports mentioned using an intermediary.

JHAMELA must not claim that intermediary use is always necessary and must not identify or accuse a particular person.

---

## 12. Anonymous Report Submission

### Required

1. Service/task
2. Location
3. Approximate total cost
4. Approximate time taken
5. Number of visits
6. Intermediary status
7. Overall hassle rating

### Optional

- Additional/extra cost
- Reason intermediary was used
- Self-service possibility
- Free-text experience
- Evidence attachment

### Trust copy

> **আপনার পরিচয় নয়, আপনার অভিজ্ঞতা গুরুত্বপূর্ণ।**

The public interface must not request a profile, phone number, or email simply to submit a report.

---

## 13. Trust, Fake Reports, and Abuse

Anonymous reporting cannot make fake information impossible. The goal is to make abuse difficult, detectable, and containable.

Required controls:

- Rate limiting
- Bot protection
- Duplicate / near-duplicate detection
- Anomaly scoring
- Moderation queue
- Sample-size thresholds
- Public distinction between community-reported and official information

Core rule:

> **A single anonymous report is a data point, not a verdict.**

---

## 14. Evidence

Evidence may be attached voluntarily.

Examples:

- Receipt
- Fee slip
- Token/ticket
- Official process document

Public label:

> **Evidence attached**

Do not use **Verified** unless independent verification actually occurred.

Users must be warned not to upload unnecessary personally identifying information.

---

## 15. Moderation and Safety

Disallow or moderate:

- Doxxing
- Personal phone numbers
- Personal addresses
- Individual employee targeting
- Unverified personal accusations
- Threats
- Hate/abusive content
- Defamation-like claims presented as facts
- Instructions for illegal activity
- Malicious spam

Preferred report content:

- What happened
- What was paid
- How long it took
- Number of visits
- Whether an intermediary was used
- What process friction occurred

> **JHAMELA reports patterns, not targets.**

---

## 16. Official vs Community Data

Never visually conflate:

### Official information

Sourced from official/public institutional documentation.

### Community-reported information

Anonymous structured user reports.

### Evidence attached

A community report with an optional supporting artifact.

---

## 17. JHAMELA Score

Numeric scoring is **not required for MVP**.

Before enough reports exist:

> **Not enough data**

With sufficient data, start with qualitative labels such as:

- Low Jhamela
- Medium Jhamela
- High Jhamela

Numeric 0–100 scoring should only ship after its methodology, minimum sample sizes, weighting, and limitations are documented.

---

## 18. Self-Service vs Intermediary

If sample sizes are sufficient, the UI may show descriptive comparisons.

Example:

| | নিজে | মধ্যস্থতাকারী |
|---|---:|---:|
| Reported cost | ৳800 | ৳2,000 |
| Reported time | 12 days | 4 days |
| Visits | 3 | 1 |

This is descriptive, not an endorsement of intermediary use.

---

## 19. Language / i18n

### Default

**বাংলা**

### Supported

- বাংলা
- English

### Typography policy

#### Bengali display / brand

**Atma** — preferred display font for expressive Bangla headlines and major UI statements.

#### Bengali UI/body

**Hind Siliguri** — preferred readability font for report text, labels, supporting copy, dense UI, and longer Bengali content.

#### Latin / English

**Bricolage Grotesque** — headings, numbers, labels, English UI, and Latin display text.

### Composition rule

Do not force everything into a single font. The system intentionally uses expressive display typography + readable body typography.

The supplied font archives are reference assets for implementation; use local project font files or a licensed web distribution in the actual app.

---

## 20. Brand / Visual Direction

### Core style

**Neo-brutalism + editorial civic design + Bangladeshi personality.**

Take visual inspiration from supplied references only at the level of design language:

- Thick borders
- Hard shadows
- Oversized type
- Strong contrast
- Editorial composition
- Bold cards
- High-signal buttons/pills
- Controlled imperfection

Do not copy another site's layout, illustrations, or exact styling.

### Logo direction

The supplied primary concept is a **Bangladesh silhouette formed by a crowd of red human figures on a deep green field**.

Symbolism:

- Many people → collective experience
- Bangladesh silhouette → Bangladesh-first public context
- Red → attention / urgency
- Deep green → grounded national context

This concept is the primary brand direction. Engineering must treat the detailed artwork as a large/hero mark and plan a simplified derivative for favicon, small navigation, and compact UI contexts.

### Brand system principle

Visual design can be loud. UX must remain calm.

---

## 21. Accessibility

- Strong contrast
- Keyboard accessibility
- Clear focus states
- Large touch targets
- Readable Bengali type at mobile sizes
- Never communicate meaning by color alone
- Explicit form labels and errors
- Mobile-first behavior

---

## 22. Responsive Requirements

Mobile is the primary experience.

A user should be able to search, understand the summary, inspect the intermediary signal, and submit a report without horizontal scrolling.

Desktop may use wider editorial compositions and richer comparisons.

---

## 23. Admin / Moderation MVP

A private moderation interface must support:

- View/filter reports
- Review suspicious reports
- Approve / reject / hide
- View abuse signals
- Manage service taxonomy
- Manage location taxonomy
- View aggregate trends

Moderators should not be given unnecessary reporter identity data because the public product is intentionally anonymous.

---

## 24. Analytics

Track product behavior without undermining anonymity.

Core events:

- Search performed
- Service opened
- Location selected
- Report started
- Report submitted
- Report rejected
- Report viewed
- Evidence attached
- Language switched
- Share clicked

Primary product KPIs:

- Useful reports added
- Service pages with meaningful data
- Search-to-service-view rate
- Report completion rate
- Return usage

---

## 25. SEO

SEO should come from useful community data, not thin auto-generated pages.

Indexable page examples:

- `/services/passport-renewal`
- `/services/nid-correction`
- Location-aware variants when sufficiently populated

Content should include:

- Service overview
- Official links where available
- Aggregate community data
- Report count
- Time/cost patterns
- Intermediary statistics
- Recent anonymized experiences
- Last updated

Rule:

> **No meaningful data, no indexable landing page.**

---

## 26. Sharing

Every populated service page should have a compact shareable summary.

Example:

> **PASSPORT RENEWAL — SYLHET**  
> 184 reports  
> 11 days median  
> 54% intermediary reported  
> 2.7 visits median  
> **ঝামেলা জেনে নিন।**

Share output must be informative, not clickbait.

---

## 27. Privacy / Legal Product Position

JHAMELA is a community-reported information platform, not a fact-finding authority or legal adjudicator.

Before production launch, the project must have:

- Privacy policy
- Terms of use
- Community/reporting guidelines
- Moderation policy
- Abuse report flow
- Retention policy
- Evidence handling policy
- Correction/takedown mechanism

---

## 28. Monetization

MVP should prioritize trust and data density.

Possible future models:

- Institutional analytics
- Research/data access
- Public-interest dashboards
- Clearly separated sponsored information
- Organizational intelligence

No commercial actor should be able to buy favorable community outcomes or suppress legitimate data.

---

## 29. MVP Build Order

### Phase 1 — Foundation

- App shell
- i18n
- Neo-brutalist design system
- Service/location taxonomy
- Database
- Search

### Phase 2 — Core intelligence

- Service pages
- Aggregate metrics
- Report cards
- Dalal/intermediary analytics
- Anonymous report flow

### Phase 3 — Trust layer

- Rate limiting
- Bot protection
- Duplicate/anomaly detection
- Moderation queue
- Content controls
- Evidence attachment

### Phase 4 — Growth

- SEO pages
- Share cards
- Trending services
- Search aliases
- Freshness signals

### Phase 5 — Advanced intelligence

- JHAMELA score methodology
- Trend analysis
- Public dashboards
- Institutional analytics

---

## 30. MVP Success Criteria

A successful MVP lets a new user:

1. Understand JHAMELA within seconds.
2. Find a relevant service quickly.
3. Read useful community intelligence without an account.
4. Submit an anonymous report quickly.
5. Avoid obvious spam/fake-report abuse.
6. See the dataset improve as people contribute.
7. Discover useful populated pages through search.
8. Share service intelligence with others.

---

## 31. Definition of Done — MVP

- [ ] বাংলা is default and English persists as an alternate locale.
- [ ] Search works with Bengali/English/mixed aliases.
- [ ] Service + location pages show meaningful aggregates when sufficient data exists.
- [ ] Dalal/intermediary is a first-class structured field.
- [ ] Users can submit anonymously.
- [ ] Rate limiting and bot protection exist.
- [ ] Suspicious reports can be moderated.
- [ ] Public pages do not expose reporter identity.
- [ ] Free-text reports have moderation safeguards.
- [ ] Evidence can be attached with privacy warnings.
- [ ] Small samples are visibly treated as insufficient.
- [ ] Individual employee targeting is not supported.
- [ ] Shareable service summaries exist.
- [ ] Meaningful SEO pages are indexable.
- [ ] Admin can moderate and manage taxonomy.
- [ ] Production privacy/terms/reporting policies exist.

---

## 32. Product Copy Foundation

### Primary

> **ঝামেলা জেনে নিন।**

### Supporting

> **কোনো কাজ করার আগে, অন্যদের বাস্তব অভিজ্ঞতা জেনে নিন।**

### Contribution CTA

> **নিজের ঝামেলা জানান**

### Anonymous promise

> **আপনার পরিচয় নয়, আপনার অভিজ্ঞতা গুরুত্বপূর্ণ।**

### Dalal prompt

> **দালাল / মধ্যস্থতাকারী লেগেছিল কি?**

### Awareness line

> **কিছু কাজ এতটা কঠিন হওয়ার কথা না।**

---

## 33. Final Product Definition

> **JHAMELA is a Bangladesh-first anonymous public-experience intelligence platform. It turns individual real-world service experiences into structured community data so people can understand cost, time, friction, and intermediary dependency before they go — while making recurring service pain visible at an aggregate level.**

The product advantage is the combination of:

**Anonymity + structured reporting + local context + aggregate intelligence + public usefulness + a growing dataset.**

The surface must remain radically simple.

---

**End of PRD**
