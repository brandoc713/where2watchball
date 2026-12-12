import { footballRules } from "./football";
export const teams: Record<string, string> = {
  ATL: "Atlanta Hawks",
  BOS: "Boston Celtics",
  BKN: "Brooklyn Nets",
  CHA: "Charlotte Hornets",
  CHI: "Chicago Bulls",
  CLE: "Cleveland Cavaliers",
  DAL: "Dallas Mavericks",
  DEN: "Denver Nuggets",
  DET: "Detroit Pistons",
  GSW: "Golden State Warriors",
  HOU: "Houston Rockets",
  IND: "Indiana Pacers",
  LAC: "LA Clippers",
  LAL: "Los Angeles Lakers",
  MEM: "Memphis Grizzlies",
  MIA: "Miami Heat",
  MIL: "Milwaukee Bucks",
  MIN: "Minnesota Timberwolves",
  NOP: "New Orleans Pelicans",
  NYK: "New York Knicks",
  OKC: "Oklahoma City Thunder",
  ORL: "Orlando Magic",
  PHI: "Philadelphia 76ers",
  PHX: "Phoenix Suns",
  POR: "Portland Trail Blazers",
  SAC: "Sacramento Kings",
  SAS: "San Antonio Spurs",
  TOR: "Toronto Raptors",
  UTA: "Utah Jazz",
  WAS: "Washington Wizards",
};
export const colors: Record<string, string> = {
  ATL: "bc222e",
  BOS: "007449",
  BKN: "222222",
  CHA: "006a81",
  CHI: "ba113b",
  CLE: "841639",
  DAL: "17568b",
  DEN: "153455",
  DET: "17499c",
  GSW: "2158a9",
  HOU: "b9163c",
  IND: "12355a",
  LAC: "22395b",
  LAL: "59298b",
  MEM: "354e81",
  MIA: "990834",
  MIL: "07543c",
  MIN: "163659",
  NOP: "132f4c",
  NYK: "1055ac",
  OKC: "02669c",
  ORL: "00679e",
  PHI: "095ab3",
  PHX: "482680",
  POR: "b92536",
  SAC: "563489",
  SAS: "323536",
  TOR: "ad142e",
  UTA: "412885",
  WAS: "ae1d3b",
};
export type Game = {
  league?: "NBA" | "NFL";
  id: string;
  start: string;
  teams: string[];
  title?: string;
  timeUnknown?: boolean;
  status: string;
  score?: number[];
  period?: string;
  channels: string[];
  source?: string;
  checked?: string;
  highlight?: string;
  subscriptions: string[];
};
export type Slate = {
  games: Game[];
  updated: number;
  partial: boolean;
  stale: boolean;
};
export const official = "https://www.nba.com/schedule";
export const pass = "https://www.nba.com/watch/league-pass-stream";
export const rules: Record<string, [string, string[], string]> = {
  ABC: [
    "Free with antenna where available",
    ["Live TV", "ESPN Unlimited"],
    "https://www.espn.com/watch/",
  ],
  NBC: [
    "Free with antenna or stream on Peacock",
    ["Peacock", "Live TV"],
    "https://www.peacocktv.com/sports/nba",
  ],
  ESPN: [
    "ESPN Unlimited or qualifying TV plan",
    ["ESPN Unlimited", "Live TV"],
    "https://www.espn.com/watch/",
  ],
  Peacock: [
    "Peacock sports plan required",
    ["Peacock"],
    "https://www.peacocktv.com/sports/nba",
  ],
  Telemundo: [
    "Check local affiliate coverage",
    ["Live TV"],
    "https://www.telemundo.com/deportes",
  ],
  NBCSN: ["TV plan with NBCSN", ["Live TV"], "https://www.nbcsports.com/"],
  "Prime Video": [
    "Amazon Prime or Prime Video",
    ["Prime Video"],
    "https://www.primevideo.com/",
  ],
  "NBA TV": [
    "TV plan with NBA TV",
    ["Live TV"],
    "https://www.nba.com/watch/nba-tv",
  ],
  "League Pass": ["Out of market only", ["League Pass"], pass],
  MNMT: [
    "Monumental Sports Network plan",
    ["MNMT"],
    "https://www.monumentalsportsnetwork.com/",
  ],
  "Jazz+": [
    "Regional Jazz+ subscription",
    ["Jazz+"],
    "https://www.nba.com/jazz/jazzplus",
  ],
  BlazerVision: [
    "Regional BlazerVision subscription",
    ["BlazerVision"],
    "https://www.nba.com/blazers/watch",
  ],
  "Suns Live": [
    "Regional Suns Live subscription",
    ["Suns Live"],
    "https://www.nba.com/suns/",
  ],
};
export const channelRules = (game: Pick<Game, "league">) =>
  game.league === "NFL" ? footballRules : rules;
export function enrich(g: Omit<Game, "subscriptions">): Game {
  return {
    ...g,
    subscriptions: [
      ...new Set(g.channels.flatMap((c) => channelRules(g)[c]?.[1] ?? [])),
    ],
  };
}
export function day(d: Date) {
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}
export function shift(d: Date, n: number) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12);
}
export function group(g: Game, now: number) {
  return g.status === "Final"
    ? "Finished"
    : g.status === "Live"
      ? "Live now"
      : g.status === "Scheduled" && (g.timeUnknown || Date.parse(g.start) > now)
        ? "Upcoming"
        : "Other games";
}
export function expire(s: Slate, now: number): Slate {
  if (now - s.updated < 120000) return s;
  return {
    ...s,
    games: s.games.map((g) =>
      g.status === "Live"
        ? {
            ...g,
            status: "Update unavailable",
            score: undefined,
            period: undefined,
          }
        : g,
    ),
  };
}
