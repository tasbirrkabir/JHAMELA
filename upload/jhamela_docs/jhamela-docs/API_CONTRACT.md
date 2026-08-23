# JHAMELA — API Contract

## 1. Conventions

- JSON over HTTPS
- UTF-8
- Version APIs before public compatibility is required
- Validate every request with shared schemas
- Never trust client aggregates or moderation status

## 2. Public Read Endpoints

### `GET /api/services/search`

Query:

- `q`
- `locale`
- optional `location`
- optional `limit`

Returns ranked service/location matches with report counts and sufficiency state.

### `GET /api/services/:slug`

Returns canonical service metadata and eligible aggregate data.

### `GET /api/services/:slug/reports`

Returns moderated, public report summaries only.

Supported filters should be narrow and index-backed.

## 3. Report Submission

### `POST /api/reports`

Accepts the structured report payload.

Server steps:

1. Parse schema.
2. Validate service/location existence.
3. Validate monetary/time bounds.
4. Verify bot challenge.
5. Apply rate limit.
6. Run duplicate/abuse heuristics.
7. Determine initial moderation state.
8. Persist report.
9. Queue aggregate refresh.
10. Return submission status.

The client never chooses `moderation_status`.

## 4. Evidence Upload

Preferred flow:

### `POST /api/evidence/upload-intent`

Creates a short-lived private upload intent after report eligibility checks.

### `POST /api/reports/:id/evidence/complete`

Attaches the object only after server-side file checks.

Do not create a public upload endpoint.

## 5. Admin Endpoints

Protected namespace, e.g. `/api/admin/*`.

Examples:

- `GET /api/admin/reports`
- `POST /api/admin/reports/:id/approve`
- `POST /api/admin/reports/:id/reject`
- `POST /api/admin/reports/:id/hide`
- `GET /api/admin/moderation/stats`
- taxonomy management endpoints

All admin mutations create an audit event.

## 6. Error Contract

Example:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Please check the highlighted fields.",
    "fields": {
      "time_taken_days": "Must be a non-negative number."
    }
  }
}
```

Do not expose internal moderation/risk explanations to anonymous clients.

## 7. Idempotency

Report submission should support an idempotency key or equivalent client retry protection so mobile/network retries do not create duplicate reports.

## 8. Pagination

Use cursor pagination for public report feeds where practical.

Never expose database offsets as a security boundary.
