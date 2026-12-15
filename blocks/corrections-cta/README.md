# Corrections CTA

| Corrections CTA |
| --- |
| |

No rows. Intended for a shared corrections fragment. Button reveals a page-specific form with correction text and optional public evidence URL. Submission is intentionally disabled while siteConfig.correctionEndpoint is empty. No invented backend, email collection, storage or library.

Activation is a separate approved server task: supply a same-origin HTTPS endpoint, rate limiting, request-size limits, schema validation, Origin checks, abuse protection, retention policy and server-side source URL validation. The proposed request uses application/json, omits credentials and contains page, details (max 3000 characters) and source (max 1000). Do not enable a cross-origin endpoint, auto-fetch submitted URLs, or show a success message without an accepted server response.