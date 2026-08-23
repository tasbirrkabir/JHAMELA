# JHAMELA Engineering Documentation

This directory is the implementation source of truth for **ঝামেলা / JHAMELA**.

## Document map

- `JHAMELA_PRD.md` — product requirements and non-negotiable product behavior
- `ARCHITECTURE.md` — system architecture, boundaries, deployment, and data flow
- `AGENTS.md` — instructions for AI coding agents and autonomous implementation
- `DATA_MODEL.md` — database entities, relationships, invariants, and aggregation rules
- `API_CONTRACT.md` — API conventions, endpoints, validation, and error contracts
- `MODERATION.md` — anonymous-report trust, abuse prevention, moderation states, and review policy
- `SECURITY_PRIVACY.md` — privacy-by-design, security requirements, data minimization, and retention
- `DESIGN_SYSTEM.md` — JHAMELA visual/UX system and supplied brand assets
- `SEO.md` — search architecture, indexability, structured content, and organic growth rules
- `TESTING.md` — test strategy and release gates
- `IMPLEMENTATION_PLAN.md` — build order, milestones, and engineering sequencing
- `DECISIONS.md` — durable product and engineering decisions

## Authority order

When documents conflict, follow this order:

1. `JHAMELA_PRD.md`
2. `DECISIONS.md`
3. `ARCHITECTURE.md`
4. Other implementation documents
5. Inline assumptions in code

When a requirement is unclear, **do not silently invent behavior**. Record the ambiguity in `DECISIONS.md` or an implementation note and choose the safest reversible default.
