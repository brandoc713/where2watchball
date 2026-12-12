# where2watchball

## Round 1 decisions

Build a lightweight, mobile-friendly US guide for casual fans and viewers deciding which subscriptions they need. A fan looking at a phone should know what to open on a smart TV without following a link.

- Lead with the channel or app and explain access in plain English. Keep tip-off, live status and live scores visible and secondary.
- Cover the NBA regular season, playoffs, Finals and All-Star events. NFL season coverage is a stretch goal outside the initial release.
- Allow continuous day-by-day browsing with a Today shortcut and viewer-local times.
- Show conditional regional warnings without requiring a location or account. Avoid claims about an individual viewer's eligibility.
- Prefer verified official event links, then official service links when available. Label the destination accurately. Keep instructions usable without a link.
- Plan for later subscription filtering. Keep the first release usable without configuration.

## Build checks

Use design-taste-frontend during the frontend build. Check layout, typography, spacing and interactions at 1440px, 768px and 390px.

## Round 2 decisions

- Use where2watchball as the working brand. Start with NBA coverage and keep events and broadcasts reusable across sports. Keep league-specific rules separate.
- Show a short access requirement on the card. Expand How to Watch for verified provider examples and restrictions. Make verified free antenna options prominent and explain reception requirements.
- Add team-specific warnings only with reliable evidence. Provide a keyboard- and touch-accessible question mark button labeled “What is a blackout?” beside the warning.
- Future filters match any selected subscription. Preserve conditional availability on matches. A match alone does not establish eligibility.
- Hide each final score until the viewer explicitly reveals it. Expanding viewing details must leave the score hidden. Offer official YouTube highlights when a matching video is verified.

## Round 3 decisions

- Group games under Live now, Upcoming and Finished, ordered by tip-off within each group. Omit empty groups and keep expanded cards stable while the viewer reads.
- Keep teams, logos, time or status, broadcast badges, short access requirements and applicable free labels visible. Expand How to Watch inline for options, provider examples, restrictions, blackout help and official links.
- Show live scores by default. Persist Hide scores locally while keeping game status and quarter visible. Open blackout help on tap or keyboard activation.
- Reset final score reveals on each fresh visit. Hide winner styling, result-bearing titles and thumbnails. Offer a neutral Watch highlights link independently of Reveal score.
- Distinguish unannounced broadcasts, incomplete local listings, unknown subscriptions and unavailable highlights. On a data failure, offer retry and a last update time if known. Never substitute fictional schedules in production. Label demos clearly.
- Only show a single no-games message for a confirmed empty day. Link to the next game day when verified.

## Round 4 decisions

- Combine a clean, easy-to-scan schedule with a sports identity. Use cyan (#7DF9FF) on neutral surfaces, dark text on cyan and deep teal for small accents on white, a lowercase where2watchball wordmark with a distinctive 2 and an original basketball mark. Show the schedule immediately.
- Follow the device light or dark preference with a manual override.
- Use one continuous fluid schedule. Align broadcasts alongside matchups on wide screens, compact the layout on tablets and stack viewing information below teams on phones. Test intermediate widths and long names.
- Prefer real team and broadcaster logos where usable, with readable names and text fallbacks. No monetization planned.
- Keep motion subtle and functional. Respect reduced motion.

## Round 5 decisions

- Keep recurring costs at $0. No automatic paid upgrades or billable overages. Prioritize reliability and accurate US national coverage. Add verified regional options and label incomplete coverage.
- Use Next.js, React, TypeScript, Tailwind, Zod, Lucide, Vitest and Playwright. No account system or application database in v1.

## Schedule views

Day remains the default. Week starts on the selected date and shows seven local dates in chronological order. Each heading opens that date in Day view. Today resets the starting date. The board scrolls horizontally on narrow screens. Both views share subscription filters, score preferences and expandable viewing details.

## NFL and NBA Team view

NFL is now supported in Day and Week. Preserve separate subscription choices by league. Clearly distinguish in-market affiliates, Sunday Ticket and mobile-only NFL+ live coverage. Flag tentative dates.

NBA Team shows a 2026–27 schedule for one team. Omit off days, display the local date on the left of each expandable row, and show all listed channels. Show upcoming games first, then past games in reverse order. Keep final scores hidden until revealed.
