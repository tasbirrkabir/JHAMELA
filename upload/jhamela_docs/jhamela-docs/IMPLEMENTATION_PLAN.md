# JHAMELA — Implementation Plan

## Phase 0 — Repository Setup

- initialize Next.js/TypeScript app
- configure lint/typecheck/test tooling
- establish docs folder
- configure environment variables
- set up database migrations
- add fonts and brand asset pipeline

## Phase 1 — Design System + Shell

Build:

- global layout
- header
- footer
- typography tokens
- color token placeholders
- buttons
- cards
- pills
- form controls
- responsive container system
- Bangla/English i18n

Do not polish every page before the core interaction is working.

## Phase 2 — Taxonomy + Database

Build:

- category
- service
- service alias
- location
- service-location support
- report
- moderation event
- aggregate snapshot

Seed only canonical taxonomy. Do not seed fake community reports.

## Phase 3 — Search + Service Pages

Build:

- bilingual search
- service autocomplete
- location selection
- service intelligence page
- metric cards
- report listing
- data sufficiency states
- official vs community labeling

## Phase 4 — Anonymous Reporting

Build:

- short report flow
- dalal/intermediary modal/question
- structured fields
- optional experience text
- bot protection
- server validation
- submission confirmation

## Phase 5 — Trust Layer

Build:

- rate limit
- duplicate detection
- moderation queue
- risk signals
- evidence upload
- privacy warnings
- report audit events

## Phase 6 — SEO + Sharing

Build:

- metadata
- sitemap
- canonical strategy
- service/location indexing rules
- share cards
- open graph images
- recent report freshness signals

## Phase 7 — Admin

Build:

- protected admin route
- moderation inbox
- taxonomy management
- aggregate diagnostics
- audit log viewer

## Phase 8 — Launch Hardening

- load tests on read-heavy pages
- security review
- backup/restore test
- accessibility pass
- Bengali content QA
- mobile QA
- privacy policy / terms
- production monitoring

## Explicitly Delay

- numeric JHAMELA score
- social profiles
- comments
- messaging
- dalal marketplace
- mobile apps
- payments
- AI assistant

These are post-MVP until usage data justifies them.
