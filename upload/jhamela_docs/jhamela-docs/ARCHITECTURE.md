# JHAMELA — System Architecture

**Status:** Implementation baseline  
**Scope:** Web MVP + scalable foundation

## 1. Architecture Goals

Priorities, in order:

1. Privacy
2. Data integrity
3. Abuse resistance
4. Searchability
5. Performance
6. Operability
7. Scale

The architecture must preserve the product principle that reporters are anonymous to the public while still allowing the system to defend itself against automated abuse and coordinated manipulation.

## 2. Recommended Stack

The implementation should use a boring, well-supported web stack:

- **Next.js + TypeScript** — application and server routes
- **PostgreSQL** — canonical relational data store
- **Supabase** — managed Postgres/Auth-like infrastructure only where needed; reporter accounts are not required for public submission
- **Object storage** — private bucket for evidence uploads
- **Vercel** — web deployment if compatible with the chosen runtime
- **Redis-compatible rate-limit store** — optional but recommended when app-level rate limiting cannot rely on durable storage alone
- **Turnstile/CAPTCHA** — bot protection
- **Background worker / scheduled jobs** — aggregation, moderation signals, anomaly detection, search indexing

These are implementation defaults, not product requirements. Equivalent services are acceptable if they preserve the same behavior.

## 3. High-Level Components

```text
Browser
  |
  v
Next.js Web App
  |
  +--> Search / Discovery
  +--> Service Pages
  +--> Anonymous Report Flow
  +--> Share / SEO Pages
  +--> Admin UI (protected)
  |
  v
API / Server Actions
  |
  +--> Validation
  +--> Rate Limits
  +--> Abuse Checks
  +--> Moderation Rules
  |
  +------------------+
  |                  |
  v                  v
PostgreSQL       Object Storage
  |
  +--> Reports
  +--> Services
  +--> Locations
  +--> Aggregates
  +--> Moderation Events
  +--> Taxonomy
  |
  v
Background Jobs
  |
  +--> Aggregate rebuilds
  +--> Anomaly signals
  +--> Search indexing
  +--> Freshness updates
```

## 4. Trust Boundaries

### Public browser

Never trust browser-provided values for:

- cost
- time
- report state
- moderation status
- user role
- aggregate values
- internal IDs not protected by authorization

All business-critical validation must run server-side.

### Public API

Treat every anonymous submission as untrusted input.

### Admin boundary

All moderation/admin actions require authenticated and authorized staff access.

### Storage boundary

Evidence files are private by default. Public pages may expose only a derived boolean such as `evidenceAttached` until a specific privacy-safe preview system is designed.

## 5. Data Flow — Anonymous Report

```text
User
 -> Report form
 -> server validation
 -> bot verification
 -> rate limit
 -> duplicate/idempotency check
 -> content safety checks
 -> moderation decision
 -> persist report
 -> enqueue aggregate refresh
 -> public page reflects aggregate after processing
```

The system should not write directly to public aggregate tables before the report has passed minimum trust checks.

## 6. Synchronous vs Asynchronous Work

### Synchronous

- Form validation
- Bot verification
- Basic abuse checks
- Report persistence
- User-visible submission status

### Asynchronous

- Full-text similarity / duplicate detection
- Aggregate recomputation for large scopes
- Search indexing
- Trend calculations
- Anomaly clustering
- Notification to moderators

## 7. Aggregation Strategy

Do not compute expensive aggregates on every page request.

Use a combination of:

- materialized aggregate rows for hot service/location pages
- incremental refresh for small updates
- periodic full rebuild for correctness checks

Every aggregate must retain:

- source report count
- calculation timestamp
- sufficiency state
- optional calculation version

This allows methodology changes without losing the ability to recompute history.

## 8. Search Strategy

Start simple:

1. Canonical service table
2. Search aliases table
3. PostgreSQL full-text/trigram search or equivalent
4. Location aliases
5. Bilingual normalized search terms

Only introduce a dedicated search engine when actual query volume or ranking complexity justifies it.

## 9. Internationalization

Use a server/client i18n system that does not duplicate business logic.

Business entities should carry bilingual canonical names where appropriate.

Avoid storing translated copies of dynamic community report content.

## 10. Evidence Upload Flow

```text
Browser
 -> request upload permission
 -> validate type/size
 -> private object upload
 -> scan / validate
 -> attach reference to report
```

Never accept arbitrary public URLs as evidence storage.

## 11. Admin Architecture

Admin UI should be a separate route group with:

- authentication
- role-based authorization
- audit log
- moderation queue
- taxonomy management

Moderator actions should be append-only in an audit log even if the report record itself changes state.

## 12. Deployment Environments

Minimum:

- Local
- Preview/Staging
- Production

Production data must never be copied into local development environments without explicit anonymization procedures.

## 13. Reliability

Required:

- database migrations in source control
- health endpoint
- structured server logging
- error tracking
- backup strategy
- restore test
- rate-limit fallback behavior

## 14. Performance Targets

Initial targets:

- Fast first contentful render on mobile
- Cached/static service pages where safe
- Search response targeted under ~500 ms for normal queries
- Public pages should degrade gracefully if analytics/secondary services fail

Never block core page rendering on a nonessential analytics call.

## 15. Architecture Rules

1. PostgreSQL is the source of truth.
2. Aggregates are derived data.
3. Search index is derived data.
4. Moderation state is authoritative server state.
5. Evidence files are private.
6. Public pages must never rely on client-side authorization for sensitive data.
7. Do not add a new infrastructure dependency without a measured reason.
