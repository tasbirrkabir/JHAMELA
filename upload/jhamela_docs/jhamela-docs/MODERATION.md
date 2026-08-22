# JHAMELA — Moderation & Trust System

## 1. Goal

Preserve anonymous public contribution while preventing JHAMELA from becoming a spam, rumor, or targeted-defamation platform.

## 2. Moderation Pipeline

```text
Submission
  -> Validation
  -> Bot check
  -> Rate limit
  -> Duplicate signals
  -> Risk rules
  -> Automatic decision
       |-> publishable
       |-> needs_review
       |-> reject
  -> Aggregate eligibility
```

## 3. Automatic Checks

Flag or suppress when there is:

- excessive submission frequency
- repeated identical text
- suspiciously identical amounts across many locations
- obviously malformed values
- suspicious burst patterns
- personal contact information
- highly targeted allegations

Automatic heuristics should assist moderation, not silently declare a human claim true or false.

## 4. Free-Text Policy

Prefer structured fields. Free text is optional.

Moderate or redact content containing:

- phone numbers
- emails
- addresses
- personal IDs
- direct personal accusations
- threats
- hate or targeted harassment

Prefer transforming unsafe specific claims into structured, non-identifying facts when possible.

## 5. Sampling and Manipulation

A coordinated group may submit many identical reports.

Mitigations:

- rate limits
- duplicate clustering
- burst detection
- similarity scoring
- cooling periods where necessary
- aggregate suppression when a cluster appears coordinated

Do not automatically ban all reports from one network because households, campuses, offices, and mobile carriers can share infrastructure.

## 6. Moderator Actions

Possible actions:

- approve
- reject
- hide
- request internal review
- mark as suspicious cluster

Every action should be logged.

## 7. Public Language

Use:

> "54% of submitted reports mentioned..."

Avoid:

> "The office requires..."

unless supported by an official source.

## 8. Correction and Takedown

Provide a visible process for:

- factual correction requests
- privacy complaints
- unlawful content reports
- evidence concerns
- impersonation / malicious submissions

The policy should define when content is edited, hidden, or removed.

## 9. Moderator Privacy

Moderators should see only the minimum technical/security information required to perform the task.

## 10. Audit

All moderation state changes are recorded in `ModerationEvent`.
