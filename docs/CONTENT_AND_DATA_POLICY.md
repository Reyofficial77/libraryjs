---
title: "LibraryJS — Content & Data Policy"
description: "LibraryJS catalog curation, data sources, quality, attribution, moderation, and data update policy."
version: "1.0.0"
status: "final"
product: "LibraryJS"
document_type: "policy"
slug: "content-and-data-policy"
language: "en"
last_updated: "2026-12-26"
tags:
  - "libraryjs"
  - "policy"
---

# LibraryJS — Content & Data Policy

**Version:** 1.0.0

## 1. Purpose

Keep LibraryJS catalog information accurate, transparent, traceable, and not misleading.

## 2. Data Sources

Potential sources:
- npm Registry API.
- GitHub API.
- Official project website.
- Official documentation.
- Maintainer-submitted information.
- Admin-curated information.

Prioritize official sources. Do not treat third-party blogs as authoritative sources for version, license, or maintenance status.

## 3. Curated vs External Data

### Curated fields
- Display name.
- Short description.
- Long description.
- Categories.
- Tags.
- Featured status.
- Publication status.
- Official links after review.

### External metadata
- Latest package version.
- npm download counts.
- Repository stars/forks/issues.
- Release timestamps.
- Repository activity.

Store provenance and synchronization time for external metadata.

## 4. Data Freshness

- Display the synchronization timestamp for metadata that changes frequently.
- Determine the sync schedule according to API limits and product needs.
- If data is too old, mark it as stale or display the update date.
- Do not call data "real-time" unless it is truly updated in real time.
- If sync fails, retain the last valid data.

## 5. Accuracy Rules

- Null means data is unavailable.
- Zero means the source states a zero value.
- Do not fill in estimated numbers.
- Do not declare a package maintained/unmaintained without measurable criteria.
- Do not infer package security from star count.
- Do not create ratings or rankings without a transparent methodology.
- Installation commands must match the verified package identifier.

## 6. Library Submission

Community submissions enter pending status.

Admin checks:
- Whether the library actually exists.
- Package name and repository match.
- Links are not harmful or misleading.
- Description is sufficiently accurate.
- Category is appropriate.
- Not a duplicate.
- Information does not infringe third-party rights.

Submissions can be rejected if spam, duplicate, malicious, or irrelevant.

## 7. External API Use

- Comply with provider terms and rate limits.
- Cache metadata.
- Do not scrape aggressively when official APIs are available.
- Store tokens on the server only.
- Apply retry/backoff.
- Record the source and sync time.
- Do not make external APIs a required dependency on every page view.

## 8. Logos, Trademarks & Copyright

- Use logos according to brand guidelines and applicable permission.
- Do not claim affiliation with package maintainers.
- Provide attribution where required.
- Do not copy full documentation to LibraryJS without permission.
- Use short descriptions written in-house or lawfully supplied.
- Provide a correction or removal mechanism for valid requests.

## 9. Security Review for Links

- Only allow safe URL schemes such as HTTPS (HTTP only with a valid reason).
- Reject `javascript:`, `data:`, and other dangerous schemes.
- Validate and normalize URLs.
- If the server fetches a URL for preview/metadata, mitigate SSRF: block private IPs, localhost, link-local, dangerous redirects, and limit response size/time.
- External links open with safe `rel` attributes.

## 10. Admin Governance

- Only admins can publish.
- Important changes are recorded in the audit log.
- Admin notes are not displayed publicly.
- Admin access is reviewed periodically.
- Do not put credentials or personal data in audit metadata.

## 11. Correction & Removal

Provide a path to report:
- Incorrect information.
- Broken links.
- Unofficial packages.
- Copyright or trademark infringement.
- Hazardous or impersonating packages.

Every report is reviewed by admins and the action is recorded.

## 12. User Privacy

Collect the minimum data necessary.
- Do not ask for irrelevant personal data.
- Do not put secrets in logs.
- Provide a privacy policy that covers accounts, bookmarks, submissions, analytics, retention, and deletion.
- Define account export/delete procedures before production.
