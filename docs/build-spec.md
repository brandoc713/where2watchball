# where2watchball v1 build specification

Approved for implementation. The [product brief](product-brief.md) defines the experience and the [glossary](../GLOSSARY.md) defines the terms.

## 1. Prove the data path first

Test permitted free sources against actual published matchups on a busy day, a quiet day and a changed schedule. Record missing events, channel discrepancies, update delays and quota limits. Verify public-use rights before selecting a production feed. Check that live scores actually update. Report unresolved gaps before launch.

Keep a versioned list of verified national assignments with source URLs, checked times and event IDs. Use it to fill feed gaps and support outages. Recheck changed games and conflicts against official listings. Flag obsolete or conflicting assignments for review. Manual entries require ongoing review if no automated source qualifies. Never infer a network from weekday or League Pass eligibility from missing listings.

Reference sources
- [NBA viewing guide](https://www.nba.com/news/how-to-watch-games-2026-27-season)
- [League Pass blackout guide](https://support.watch.nba.com/hc/en-us/articles/115002481154-League-Pass-Blackout-Guide)
- [TheSportsDB terms](https://api.thesportsdb.com/docs_terms_of_use.php) and [API](https://www.thesportsdb.com/docs_api_guide) for testing
- [BALLDONTLIE NBA API](https://nba.balldontlie.io/) for schedule and score evaluation

## 2. Normalize and cache

Next.js server adapters validate responses with Zod. Keep credentials server-side. Normalize stable event ID, league, type, UTC start, status, teams array, optional score and period, broadcasts, viewing options, subscriptions array, links, provenance and timestamps. Allow non-game All-Star events without two teams. Derive unique subscription IDs from options for later match-any filtering. Preserve restrictions per option and model free antenna access separately.

Centralize channel aliases and access rules for ABC, NBC, ESPN, Peacock, NBCSN, Prime Video, NBA TV, regional services and League Pass. Apply event-specific exceptions. Distinguish alternate plans from required add-ons. Never assume a provider carries every local affiliate.

Share requests across viewers. Target 60-second live refresh within free quotas, less frequent updates for other days, bounded retries and backoff on throttling. Pause hidden tabs and refresh on return. Limit requests globally and stop at free limits. Choose hosting without paid overages.

Keep the last validated schedule by date separately from live scores. A timeout, malformed payload or suspicious empty response must not overwrite it. Show last update time and retry. Remove live indicators and suppress stale scores after two missed refresh intervals. With no saved data, show unavailable and link to the [official schedule](https://www.nba.com/schedule). Label partial schedules. A failed request never implies an empty day.

## 3. Build the schedule

Follow the product brief and design-taste-frontend. Group events by viewer-local calendar date across midnight and daylight-saving changes. Handle delayed, postponed and canceled events explicitly. Keep unknown tip-offs distinct from midnight. Preserve expanded details during refresh. Hide the score immediately on transition to final. Keep hidden results out of accessible labels, notifications and link previews.

## 4. Acceptance checks

- Vitest covers normalization, missing and conflicting broadcasts, national exclusivity, regional warnings, subscription deduplication, dates, stale data and score visibility.
- Playwright covers navigation, keyboard and touch controls, themes, spoiler preferences, independent reveals, blackout help, verified links and recovery after outages.
- Inspect 1440, 1024, 820, 768, 390 and 320 px layouts in both themes with long names and busy schedules. Check contrast, focus, reduced motion, wrapping and horizontal overflow.
- Simulate timeouts, quota exhaustion and malformed responses. Confirm no production mock fallback, no false empty day and no stale score labeled live.
- Verify production build, source permissions, real national coverage and zero-cost limits before recommending launch. Document unresolved gaps and the update procedure.
