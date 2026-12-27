    # Link Checker

    A small tool that accepts a list of URLs, checks whether they respond, and produces a report with a summary. Built with a React frontend and a Node.js/Express backend.

    ## How to run

    ### 1. Backend
    ```bash
    cd server
    npm install
    node index.js

## Decisions you need to make

**What counts as "working"?**
Working means an HTTP status code between 200 and 299. If a URL returns 404, 5xx, or fails due to a DNS/network error, it is marked as broken. If it returns 401 or 403, it is marked as restricted (requires login/access denied). If it doesn't respond within the timeout, it is marked as a timeout.

**How long to wait for a response?**
8 seconds. This is long enough for slow legitimate sites to respond but short enough to avoid hanging the tool indefinitely on dead or unresponsive hosts.

**How to handle a link that redirects or requires login?**
Redirects (3xx) are followed automatically by the HTTP client, and the final status is reported. Links requiring login (401/403) are categorized separately as "Restricted" rather than "Broken" so clients know the page exists but is private.

## Questions I would ask before starting
1. Should redirects count as "working" or should they be reported separately?
2. Should authenticated/private pages (401/403) be considered working or restricted?
3. What is the maximum acceptable timeout for slow sites?
4. Should duplicate URLs be reported in the summary or silently skipped?
5. Are only HTTP/HTTPS URLs in scope, or do we need to check mailto/ftp links too?

## What assumptions did you make?
- "Working" means an HTTP 2xx response.
- Only `http://` and `https://` protocols are valid.
- A single GET request is sufficient to determine link health.
- Duplicates are skipped after the first occurrence (and counted in the summary).
- 401/403 means "restricted", not "broken".
- Redirects are followed automatically.

## Which edge cases did you test?
- Malformed URLs (`not-a-valid-url`, missing protocol)
- Duplicate entries
- 404 Not Found
- 403 Forbidden / login required
- 5xx server errors
- Non-existent domains (DNS failure)
- Slow/unresponsive sites (timeout via `?sleep=15000`)
- Empty lines in input
- One failure not stopping the rest of the list

## Can a link fail in your tool but still work in someone's browser? Why?
Yes. Possible reasons:
- **Authentication/cookies:** A browser may have an active login session, while the tool does not.
- **Bot protection:** Sites like Cloudflare may block automated user agents while allowing browsers.
- **JavaScript-rendered pages:** The tool checks the HTTP response only, not the rendered DOM.
- **User-agent or regional blocking:** Browsers may be allowed while automated requests are rejected.
- **Rate limiting:** Repeated automated requests may be throttled.

## What would you improve with more time?
- Parallel checks with concurrency limits and rate limiting.
- HEAD-then-GET fallback for efficiency.
- SSL certificate and expiry checks.
- Detecting soft-404s by inspecting page content.
- Progress indicator during long checks.
- Exporting the report as CSV/JSON.

## AI disclosure
AI was used to help scaffold the React/Express boilerplate and review the timeout and error-handling approach. The architecture decisions, status classification, edge-case testing, and README reasoning were reviewed and verified manually.