# where2watchball

A US NBA and NFL guide built with Next.js, TypeScript and Tailwind. See the [product brief](docs/product-brief.md) and [build specification](docs/build-spec.md).

## Run locally

Use Node 22.24 or newer and npm. Run `npm ci` and `npm run dev`, then open http://localhost:3000. Set BALLDONTLIE_API_KEY in the ignored .env.local file to enable schedules and scores. Never prefix the key with NEXT_PUBLIC_. Without a key the server returns partial reviewed listings only.

- `npm test` runs the data and failure tests.
- `npx playwright install chromium` installs the browser for `npm run check`. Start the app first. BASE_URL overrides localhost:3000. Browser checks use a fixed Chicago date and save screenshots under /tmp.
- `npm run build` and `npm start` build and serve production.

## Keeping coverage current

[BALLDONTLIE Games](https://nba.balldontlie.io/) supplies matchups and scores. It does not supply TV assignments. The server shares requests within one process, limits calls to five per 61 seconds and backs off after throttling. Browser storage retains the last successful date response. While the site is open, near-term pages refresh each minute. Live indicators expire after two minutes without a successful update. This cannot detect upstream delays when the provider keeps returning unchanged scores.

The 2026–27 national index contains 297 announced assignments from the NBA’s [national schedule](https://ak-static.cms.nba.com/wp-content/uploads/sites/46/2026/08/2026-27-NBA-Regular-Season-National-TV-Schedule.pdf) and [NBA TV supplement](https://ak-static.cms.nba.com/wp-content/uploads/sites/46/2026/09/2026-27-NBA-on-NBA-TV-Schedule-9-3-26.pdf). These publications are subject to change. Refresh with reviewed PDFs using `python3 scripts/import-tv.py national.pdf nbatv.pdf` and Poppler's pdftotext. Review the diff, source URLs and checked dates in lib/listings.ts, then run the tests. An assignment requires matching team order and UTC tip. Inspect changed or missing games against the [league schedule](https://www.nba.com/schedule) before adding replacements. Edit the dated entries in lib/listings.ts for confirmed overrides, regional listings and official YouTube highlights. Update lib/guide.ts for plan changes. Check flex games, playoffs and the next season separately. Do not infer local eligibility from missing channels.

## Release limits

No deployment or paid services are configured. For a personal launch, keep a single server process on a free plan with hard caps and supply the key as a server environment variable. Multiple instances do not share the request budget. Recheck [provider terms](https://www.balldontlie.io/terms), logo permissions and hosting limits before publishing. Regional coverage and highlights are manually reviewed and incomplete. The neutral team abbreviations and network names avoid relying on third-party artwork.

## NFL and NBA team schedules

Both leagues use the same server credential. Day and Week share spoiler preferences. Each league saves its subscription filters separately. NFL uses [the 2026 NFL schedule](https://media.nfl.com/content/dam/communications/football-communications/2026/news/05%2014%2026%20-%202026%20NFL%20Schedule%20-%20By%20Week.pdf) plus reviewed changes in lib/nfl-provider.ts. Refresh the index with `python3 scripts/import-nfl.py schedule.pdf`. Keep revised assignments separate from the baseline. Check new flex announcements against the league schedule. Games without a verified kickoff and network have no inferred channel. NFL+ and Sunday Ticket are conditional viewing options.

NBA Team view queries a selected team's 2026–27 season using the provider's numeric ID. The first 100 games fit one request for the regular season. A paginated response falls back to saved or partial listings. Update the season parameter and label together when rolling over. Team selection is saved locally.

Start the app and run `npm run check:leagues` for NFL and NBA Team or `npm run check:week` for the board. If the free API is throttled, the app may be in partial coverage mode during testing.
