# JHAMELA — AI Agent Engineering Rules

This file is for coding agents working on the repository.

## 1. Mission

Build JHAMELA as a **radically simple, trustworthy, anonymous public-information product**.

Do not turn it into a social network, complaint portal, marketplace, or generic SaaS dashboard.

## 2. Source of Truth

Read these before changing architecture or product behavior:

1. `JHAMELA_PRD.md`
2. `DECISIONS.md`
3. `ARCHITECTURE.md`
4. Relevant domain document

## 3. Hard Product Constraints

- Bengali is default.
- English is supported.
- Public reporter identity does not exist.
- Dalal/intermediary is a first-class report dimension.
- Individual employee targeting is prohibited.
- Community data must be labeled as community-reported.
- Small samples must not be represented as robust conclusions.
- Evidence is optional.
- Evidence does not equal independent verification.
- Public pages are discovery-first.
- Numeric JHAMELA Score is not an MVP requirement.
- No individual dalal directory or booking.

## 4. Privacy Rules

Never:

- add a public account/profile requirement for reporting
- expose IP/device fingerprints to the client
- expose moderation metadata publicly
- store unnecessary PII
- render raw uploaded evidence on public pages by default

When a feature needs identity, first ask whether it can be designed without identity.

## 5. Anonymous Does Not Mean Unprotected

Anonymous reports must still go through:

- server validation
- rate limiting
- bot protection
- abuse checks
- moderation

Never bypass these because the UI is "simple."

## 6. API Rules

- Validate every request server-side.
- Enforce authorization server-side.
- Use explicit schemas.
- Use idempotency for report submission where practical.
- Never trust aggregate numbers sent by the browser.
- Return structured errors.

## 7. Database Rules

- Use migrations.
- Preserve referential integrity.
- Use enums/check constraints where useful.
- Do not delete reports as the first response to moderation; prefer state changes and audit events where legally/product-wise appropriate.
- Keep aggregate data derived and recomputable.

## 8. UI Rules

- Neo-brutalist visual language, JHAMELA-specific UX.
- Do not copy supplied references literally.
- Mobile-first.
- Avoid decorative interactions that increase reporting friction.
- Keep primary actions obvious.
- Use the supplied typography system.
- Never rely on color alone for meaning.

## 9. Typography Rules

- Atma: expressive Bengali display.
- Hind Siliguri: Bengali UI/body/readability.
- Bricolage Grotesque: Latin/English/large numerals.

Do not use Atma for dense paragraph text.

## 10. Report Safety Rules

Free text is untrusted content.

Before publishing a report, detect or moderate:

- personal names + accusations
- phone numbers
- email addresses
- addresses
- threats
- slurs
- personal targeting
- instructions for wrongdoing

Prefer structured values over unrestricted prose.

## 11. Aggregation Rules

Any aggregate presented publicly must carry a sufficiency rule.

Do not show:

> "Typical cost: ৳5,000"

when only one person submitted ৳5,000.

Prefer:

> "1 report — ৳5,000"

or:

> "Not enough data"

## 12. Coding Style

- TypeScript strict mode.
- Small modules.
- No duplicated business logic between API and UI.
- Shared validation schemas.
- Explicit domain naming.
- Prefer readable code over clever abstractions.
- Add tests for domain logic and safety rules.

## 13. Dependency Discipline

Before adding a package:

1. Check whether existing platform APIs solve the problem.
2. Check bundle/runtime impact.
3. Check maintenance health.
4. Prefer one well-understood dependency over multiple overlapping libraries.

## 14. Completion Checklist

Before claiming a task is done:

- typecheck passes
- lint passes
- relevant tests pass
- database migration is included if schema changed
- loading/error/empty states exist
- mobile behavior checked
- Bangla/English labels are present
- accessibility basics checked
- privacy implications reviewed
- docs updated if architecture or behavior changed

## 15. Never Do

- Do not silently change product scope.
- Do not invent a moderation policy.
- Do not expose sensitive data for debugging.
- Do not seed fake community reports into production.
- Do not claim a report is verified without a real verification process.
- Do not create a dalal marketplace.
- Do not ship a social feed before the core information loop is strong.
