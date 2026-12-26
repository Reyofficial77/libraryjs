---
title: "LibraryJS — API Specification"
description: "API endpoint contracts, request and response formats, validation, and error handling rules for LibraryJS."
version: "1.0.0"
status: "final"
product: "LibraryJS"
document_type: "technical"
slug: "api-specification"
language: "en"
last_updated: "2026-12-26"
tags:
  - "libraryjs"
  - "technical"
---

# LibraryJS — API Specification

**Version:** 1.0.0
**Base URL:** `/api`
**Format:** JSON

## 1. Conventions

- All endpoints use HTTPS in production.
- Requests and responses are JSON unless stated otherwise.
- All input is validated on the server.
- Pagination defaults to `page=1`, `limit=20`; maximum `limit=100`.
- Sort keys must come from an allowlist.
- Error responses are consistent.
- Private endpoints require a session.
- Admin endpoints require a server-side verified admin role.

## 2. Standard Response

Success:
```json
{
  "data": {},
  "meta": {}
}
```

Error:
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Request data is invalid",
    "details": []
  }
}
```

Do not send stack traces or database details to the client.

## 3. Public Libraries

### GET `/api/libraries`
Query:
- `q`: search term.
- `category`: category slug.
- `tag`: tag slug.
- `license`: license identifier.
- `sort`: relevance, name, recently_added, recently_updated, github_stars, npm_downloads.
- `page`: integer.
- `limit`: integer.

Only published libraries may appear.

Response data items include:
- id
- name
- slug
- shortDescription
- npmPackageName
- logoUrl
- categories
- latestVersion
- license
- selected metadata if available

### GET `/api/libraries/:slug`
Returns the detail of a published library, its categories, tags, links, external metadata, and related libraries.

### GET `/api/categories`
Returns active categories and the number of published libraries.

### GET `/api/categories/:slug`
Returns category details and associated published libraries.

## 4. Compare

### GET `/api/compare`
Query `ids` contains 2–4 library IDs.

The response contains the available comparison fields. Fields that are not available are returned as `null`, not misleading default numbers.

## 5. Authentication

Endpoints are adapted to the chosen auth library. Conceptual contract:
- POST `/api/auth/register`
- POST `/api/auth/login`
- POST `/api/auth/logout`
- GET `/api/auth/me`
- POST `/api/auth/forgot-password`
- POST `/api/auth/reset-password`
- POST `/api/auth/verify-email`

If the auth provider supplies its own routes and format, document the actual implementation and do not create duplicate endpoints.

Login and register must be protected by rate limiting. Responses must not reveal whether a given email is registered in the password reset flow.

## 6. Bookmarks

All endpoints require a session.

### GET `/api/bookmarks`
Returns the active user's bookmarks with pagination.

### POST `/api/bookmarks/:libraryId`
Adds a bookmark. Idempotent operation.

### DELETE `/api/bookmarks/:libraryId`
Removes a bookmark belonging to the active user.

The server takes the user ID from the session, not from the request body.

## 7. Submissions

### POST `/api/submissions`
Auth required.

Request:
```json
{
  "libraryName": "Example Library",
  "npmPackageName": "example-package",
  "description": "A concise description",
  "websiteUrl": "https://example.com",
  "repositoryUrl": "https://github.com/example/repo",
  "documentationUrl": "https://example.com/docs",
  "suggestedCategoryId": "uuid"
}
```

Initial response status: `pending`.

### GET `/api/submissions/mine`
Returns only the active user's own submissions.

## 8. Admin Libraries

Admin required.

- GET `/api/admin/libraries`
- POST `/api/admin/libraries`
- GET `/api/admin/libraries/:id`
- PATCH `/api/admin/libraries/:id`
- DELETE `/api/admin/libraries/:id`

Delete should use archive/soft delete in the normal flow. Hard delete requires a specific policy.

### Publish

PATCH `/api/admin/libraries/:id/status`

Request:
```json
{ "status": "published" }
```

Allowed statuses: draft, published, archived.

## 9. Admin Categories

Admin required.

- GET `/api/admin/categories`
- POST `/api/admin/categories`
- PATCH `/api/admin/categories/:id`
- DELETE `/api/admin/categories/:id`

Do not delete a category still in use without a reassignment process or validation.

## 10. Admin Submission Moderation

Admin required.

- GET `/api/admin/submissions`
- GET `/api/admin/submissions/:id`
- POST `/api/admin/submissions/:id/approve`
- POST `/api/admin/submissions/:id/reject`

Approval must be performed in a transaction: create/update the library, assign categories/tags, change the submission status, and write an audit log.

## 11. Synchronization

Admin required:
- POST `/api/admin/sync/npm`
- POST `/api/admin/sync/github`
- GET `/api/admin/sync/runs`
- GET `/api/admin/sync/runs/:id`

Sync endpoints must be rate-limit protected with lock/idempotency so duplicate processes do not run uncontrolled.

If Vercel Cron is used, the cron endpoint must verify the secret per the Vercel mechanism and must not be open to the public.

## 12. HTTP Status Codes

| Code | Meaning |
|---|---|
| 200 | Success |
| 201 | Created |
| 204 | Success without body |
| 400 | Invalid request |
| 401 | Not authenticated |
| 403 | Not authorized |
| 404 | Resource not found |
| 409 | Conflict |
| 422 | Semantic validation failure |
| 429 | Rate limited |
| 500 | Internal server error |
| 503 | External dependency unavailable |

## 13. Security Rules

- Validate params, query, and body.
- Check ownership on user resources.
- Check admin role on every admin request.
- Apply CSRF protections for cookie-authenticated mutations.
- Rate-limit auth and submission endpoints.
- Restrict request size.
- Validate URL schemes and host requirements.
- Never trust user-supplied role or user ID.
- Avoid leaking resource existence where it creates account enumeration risk.
- Log request IDs, not secrets.

## 14. API Acceptance Criteria

- Public endpoints return only published content.
- Private endpoints reject unauthenticated requests.
- Users cannot read or modify another user's bookmarks/submissions.
- Non-admin cannot call admin routes.
- Invalid filters and sort keys are rejected safely.
- Pagination is bounded.
- External API failure returns graceful partial data or a service error.
- Error payloads are consistent and do not expose internals.
