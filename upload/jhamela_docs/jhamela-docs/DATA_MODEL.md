# JHAMELA — Data Model

## 1. Core Entities

### Service

Canonical task/service definition.

Fields:

- `id`
- `slug`
- `name_bn`
- `name_en`
- `category_id`
- `description_bn`
- `description_en`
- `active`
- `created_at`
- `updated_at`

### ServiceAlias

Search vocabulary.

- `id`
- `service_id`
- `locale`
- `alias`
- normalized alias/index fields

### Location

Hierarchical location.

- `id`
- `country_code`
- `division`
- `district`
- `city_area`
- `slug`
- `active`

A separate `ServiceLocation` mapping may be used when service coverage needs explicit control.

### Report

Canonical community experience.

Required:

- `id`
- `service_id`
- `location_id`
- `submitted_at`
- `total_cost`
- `time_taken_days`
- `visit_count`
- `intermediary_status`
- `hassle_rating`
- `moderation_status`

Optional:

- `extra_cost`
- `intermediary_fee`
- `intermediary_reason`
- `self_service_possible`
- `experience_text`
- `evidence_attached`
- `evidence_object_key`

Internal only:

- abuse/risk signals
- moderation metadata
- processing timestamps
- deduplication fingerprints

Do not store raw browser fingerprint data in the report record.

### AggregateSnapshot

Derived summary for fast reads.

- `service_id`
- `location_id`
- `report_count`
- `median_total_cost`
- `median_extra_cost`
- `median_time_days`
- `median_visit_count`
- `intermediary_rate`
- `median_hassle_rating`
- `sufficiency_state`
- `calculation_version`
- `calculated_at`

### ModerationEvent

Append-only event trail.

- `id`
- `report_id`
- `actor_id`
- `from_status`
- `to_status`
- `reason_code`
- `note`
- `created_at`

### Category

- `id`
- `slug`
- `name_bn`
- `name_en`
- `active`

## 2. Relationships

```text
Category 1---N Service
Service 1---N ServiceAlias
Service 1---N Report
Location 1---N Report
Service + Location 1---1..N AggregateSnapshot
Report 1---N ModerationEvent
```

## 3. Moderation States

Suggested:

- `pending`
- `approved`
- `rejected`
- `hidden`
- `needs_review`

A rejected report remains an internal moderation artifact unless retention policy requires deletion.

## 4. Intermediary Enum

Suggested values:

- `yes`
- `no`
- `assisted_by_known_person`
- `prefer_not_to_say`

Do not collapse all assistance into `yes` without preserving semantic meaning.

## 5. Data Invariants

- `time_taken_days >= 0`
- `visit_count >= 0`
- `hassle_rating` in `1..5`
- monetary amounts are non-negative
- intermediary fee is only meaningful when intermediary status supports it
- reports cannot become public unless moderation state allows it
- aggregates only include eligible reports

## 6. Aggregate Inclusion

Only include reports that are:

- approved/publishable
- not duplicate-suppressed
- not hidden
- within the chosen time window

Aggregate jobs must be deterministic and versioned.

## 7. Sample Sufficiency

Do not hard-code one universal sample threshold for every metric.

Use metric-specific sufficiency rules stored in code/config and exposed as a state:

- `insufficient`
- `emerging`
- `meaningful`

The public UI should use these states to decide how strongly to phrase conclusions.

## 8. Privacy

Reporter identity is intentionally absent from the public product model.

If abuse prevention requires technical metadata, keep it in a restricted security/risk store with a separate retention policy rather than attaching it to public report data.
