# JHAMELA — Security & Privacy

## 1. Privacy Promise

JHAMELA is anonymous to the public by design.

The strongest form of this promise is **data minimization**, not merely hiding a user name.

## 2. Data Classification

### Public

- service names
- location at approved granularity
- moderated community report fields
- aggregate statistics
- evidence-attached indicator

### Restricted

- moderation notes
- risk signals
- audit logs
- internal taxonomy metadata
- security events

### Highly restricted

- any technical anti-abuse identifiers
- private object storage keys
- administrative credentials

## 3. Identity Policy

No public account is required for contribution.

Do not ask for name, phone, or email unless a future feature has a documented safety justification.

## 4. Abuse Prevention vs Anonymity

The system may process limited technical metadata for abuse prevention, but:

- it must not be displayed publicly
- it must be access-controlled
- it must have a retention window
- it must have a documented purpose

Do not keep indefinite fingerprints "just in case."

## 5. Evidence Privacy

Evidence is private by default.

Before upload:

- warn users not to upload sensitive personal documents
- enforce file size/type limits
- use malware scanning where available
- store in private object storage

Never place raw evidence URLs in public HTML.

## 6. Application Security

Required:

- strict server-side validation
- parameterized queries/ORM
- CSRF protection where applicable
- secure HTTP headers
- least-privilege service credentials
- secret management through deployment platform
- dependency updates
- structured error handling without secret leakage

## 7. Database Security

- production credentials are never committed
- admin tables use explicit authorization
- migration history is in source control
- backups are encrypted where provider-supported
- local development uses synthetic data only

## 8. Logging

Logs must not contain:

- full report text unless necessary for moderation debugging
- private evidence contents
- authentication secrets
- raw anti-abuse identifiers in normal application logs

Use redacted identifiers and structured event types.

## 9. Retention

Define retention for:

- published reports
- rejected reports
- moderation events
- security/risk metadata
- deleted evidence

Do not invent indefinite retention. Choose a documented, reviewable policy before production.

## 10. Privacy Reviews

Any new feature that introduces identity, messaging, uploads, location precision, or richer analytics requires a privacy review before implementation.
