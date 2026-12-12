import { enrich, Game } from "./guide";
const weekly =
  "https://www.creators.com/read/creators-sports/12/26/creators-sports-feed-for-december-12-19";
// UTC, away then home. Include League Pass only after checking national coverage.
const entries: [string, string, string, string?, number[]?][] = [
  [
    "12T01:00",
    "SAS BOS",
    "Prime Video",
    "https://www.primevideo.com/detail/B0HTG3J2XJ",
    [84, 94],
  ],
  ["12T22:00", "MIL MEM", "NBA TV|MyMi|Bucks App"],
  ["13T00:00", "CHA WAS", "MNMT|League Pass"],
  ["13T00:30", "ORL PHI", "League Pass"],
  ["13T01:00", "GSW CLE", "League Pass"],
  ["13T01:30", "NYK MIA", "ABC"],
  [
    "13T02:00",
    "MIN PHX",
    "Suns Live|Arizona’s Family 3TV|DAZN MIN|League Pass",
  ],
  ["13T02:30", "DEN UTA", "Jazz+|KJZZ-TV|League Pass"],
  ["13T03:00", "ATL POR", "BlazerVision|KUNP 16|League Pass"],
  ...[
    "13T20:00 BOS BKN",
    "13T20:30 TOR OKC",
    "13T22:00 DET IND",
    "13T23:00 HOU CHI",
    "14T00:00 LAC SAS",
    "14T02:00 NOP SAC",
  ].map(
    (x) =>
      [
        x.slice(0, 8),
        x.slice(9),
        "League Pass",
        "https://sportsschedule.tv/nba/2026-12-13",
      ] as [string, string, string, string],
  ),
  ["15T00:00", "TOR CHA", ""],
  ["15T00:00", "BKN DET", "YES"],
  ["15T00:00", "PHI ORL", "NBCSN|Peacock"],
  ["15T00:30", "WAS BOS", "MNMT"],
  ["15T01:00", "MIA CHI", ""],
  ["15T01:00", "MIL DAL", "KFAA-TV|MavsTV|MyMi|Bucks App"],
  ["15T01:00", "GSW MEM", "DAZN MEM"],
  ["15T01:30", "NYK HOU", ""],
  ["15T02:00", "ATL PHX", "Suns Live"],
  ["15T02:00", "MIN UTA", "Jazz+|KJZZ-TV"],
  ["15T03:00", "NOP LAL", "NBA TV|Spectrum SportsNet|GCSEN"],
];
export const listings: Game[] = entries.map(([time, pair, tv, source, score]) =>
  enrich({
    id: time + pair,
    start: "2026-12-" + time + ":00Z",
    teams: pair.split(" "),
    channels: tv ? tv.split("|") : [],
    source: source || weekly,
    checked: "2026-12-12",
    status: score ? "Final" : "Scheduled",
    score,
  }),
);

import national from "./national.json";
const nationalSource =
  "https://ak-static.cms.nba.com/wp-content/uploads/sites/46/2026/08/2026-27-NBA-Regular-Season-National-TV-Schedule.pdf";
const tvSource =
  "https://ak-static.cms.nba.com/wp-content/uploads/sites/46/2026/09/2026-27-NBA-on-NBA-TV-Schedule-9-3-26.pdf";
listings[0].highlight = "https://www.youtube.com/watch?v=Z_S-ZyedNdc";
for (const [key, value] of Object.entries(national)) {
  const [time, ...teams] = key.split(" ");
  const start = time + ":00Z";
  const existing = listings.find(
    (g) => g.start === start && g.teams.join() === teams.join(),
  );
  if (existing) continue;
  listings.push(
    enrich({
      id: key,
      teams,
      start,
      status: "Scheduled",
      channels: value.split("/"),
      checked: "2026-12-12",
      source: value === "NBA TV" ? tvSource : nationalSource,
    }),
  );
}
export const specialEvents = [
  ["19", "Rising Stars"],
  ["19", "All-Star Celebrity Game"],
  ["20", "All-Star Saturday Night"],
  ["20", "NBA HBCU Classic"],
  ["21", "NBA All-Star Game"],
].map(([date, title]) =>
  enrich({
    title,
    id: title,
    teams: [],
    start: "2027-02-" + date + "T19:00:00Z",
    timeUnknown: true,
    status: "Scheduled",
    channels: [],
    source: "https://nbaevents.nba.com/allstar2027/faqs",
    checked: "2026-12-12",
  }),
);
