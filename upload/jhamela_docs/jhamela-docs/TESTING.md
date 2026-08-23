# JHAMELA — Testing Strategy

## 1. Test Priorities

1. Privacy and authorization
2. Report integrity
3. Moderation/safety
4. Aggregation correctness
5. Search correctness
6. Core UX
7. Visual fidelity

## 2. Unit Tests

Cover:

- report validation
- cost/time/visit bounds
- intermediary state rules
- sample sufficiency
- aggregate calculations
- localization helpers
- slug/alias normalization
- moderation classifiers/rules

## 3. Integration Tests

Cover:

- anonymous report creation
- duplicate prevention
- rate-limit behavior
- evidence attachment authorization
- moderation state transitions
- aggregate refresh
- search indexing lifecycle

## 4. End-to-End Tests

Critical journeys:

### Discovery

Home → search → service → location → read metrics.

### Reporting

Start report → answer dalal question → submit anonymously → confirmation.

### Moderation

Suspicious report → moderation queue → decision → public visibility.

### Language

Bangla default → switch English → reload → language persists.

## 5. Security Tests

- unauthorized admin endpoint access
- IDOR on reports/evidence
- file upload abuse
- malformed payloads
- rate-limit bypass attempts
- XSS in free text
- CSRF where applicable
- sensitive field leakage in API responses

## 6. Aggregation Tests

Test:

- insufficient sample
- exact threshold boundaries
- outliers
- hidden/rejected reports excluded
- duplicate reports excluded
- time-window filtering
- calculation version changes

## 7. Visual QA

Check at least:

- 360px mobile
- 390px mobile
- tablet
- desktop
- Bengali-heavy content
- English-heavy content
- long service names
- long report text
- missing data
- error state
- loading state

## 8. Release Gate

Do not release when:

- a public endpoint exposes moderation-only fields
- evidence can be publicly fetched without authorization
- a single report is presented as a strong aggregate conclusion
- Bangla labels overflow or become unreadable on mobile
- admin authorization is client-only
