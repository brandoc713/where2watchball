import { z } from "zod";
import assignments from "./nfl-tv.json";
import { enrich, Game } from "./guide";
const source =
  "https://media.nfl.com/content/dam/communications/football-communications/2026/news/05%2014%2026%20-%202026%20NFL%20Schedule%20-%20By%20Week.pdf";
const changes: Record<string, [string, string, number]> = {
  "LV SF": ["2026-11-08T21:25", "FOX", 9],
  "CHI GB": ["2026-10-11T17:00", "FOX", 5],
  "PIT PHI": ["2026-11-22T18:00", "CBS", 11],
  "JAX NYG": ["2026-11-22T21:25", "CBS", 11],
  "TEN JAX": ["2026-11-29T18:00", "FOX", 12],
  "NE LAC": ["2026-11-29T21:05", "CBS", 12],
  "LV CLE": ["2026-11-30T01:20", "NBC", 12],
  "KC CIN": ["2026-12-13T18:00", "FOX", 14],
};
export const nflListings = Object.entries(assignments).map(([key, network]) => {
  const [initial, ...teams] = key.split(" ");
  const change = changes[teams.join(" ")];
  const start = (change?.[0] ?? initial) + ":00Z";
  const channels = (change?.[1] ?? network).split("/");
  const time = new Date(start);
  if (
    ["CBS", "FOX"].includes(network) &&
    time.getUTCDay() === 0 &&
    time.getUTCHours() >= 17 &&
    time.getUTCHours() <= 21
  )
    channels.push("Sunday Ticket");
  if (network !== "Netflix" && network !== "NFL Network") channels.push("NFL+");
  return enrich({
    league: "NFL",
    id: "nfl-" + key,
    start,
    teams,
    status: "Scheduled",
    channels,
    source:
      change?.[2] === 9
        ? "https://foxsportspgh.iheart.com/content/2026-11-05-nfl-week-9-tv-schedule-live-streams/"
        : change
          ? "https://media.nfl.com/content/dam/communications/documents/2026/Week%20" +
            change[2] +
            "%20Schedule%20Change.pdf"
          : source,
    checked: "2026-12-12",
  });
});
const team = z.object({ abbreviation: z.string() });
const schema = z.object({
  data: z.array(
    z.object({
      id: z.number(),
      date: z.string().datetime({ offset: true }),
      status: z.string(),
      status_state: z.string().nullish(),
      visitor_team: team,
      home_team: team,
      visitor_team_score: z.number().nullable(),
      home_team_score: z.number().nullable(),
    }),
  ),
  meta: z.object({ next_cursor: z.number().nullish() }).optional(),
});
export function parseFootball(input: unknown): Game[] {
  const { data, meta } = schema.parse(input);
  if (meta?.next_cursor) throw Error("Incomplete NFL response");
  return data.map((x) => {
    const teams = [x.visitor_team.abbreviation, x.home_team.abbreviation];
    const unknown = x.status === "TBD";
    const item = unknown
      ? undefined
      : nflListings.find(
          (g) =>
            g.teams.join() === teams.join() &&
            Date.parse(g.start) === Date.parse(x.date),
        );
    const state = x.status_state + " " + x.status;
    const status = /postpon/i.test(state)
      ? "Postponed"
      : /cancel/i.test(state)
        ? "Canceled"
        : /suspend|delay/i.test(state)
          ? "Delayed"
          : /final|completed/i.test(state)
            ? "Final"
            : /live|in_progress|quarter|halftime|[1-4](st|nd|rd|th)|overtime/i.test(
                  state,
                )
              ? "Live"
              : "Scheduled";
    return enrich({
      league: "NFL",
      id: "nfl-" + x.id,
      teams,
      start: unknown ? x.date.slice(0, 10) + "T17:00:00Z" : x.date,
      timeUnknown: unknown,
      status,
      channels: item?.channels ?? [],
      source: item?.source,
      checked: item?.checked,
      period: status === "Live" ? x.status : undefined,
      score:
        ["Final", "Live"].includes(status) &&
        x.visitor_team_score !== null &&
        x.home_team_score !== null
          ? [x.visitor_team_score, x.home_team_score]
          : undefined,
    });
  });
}
