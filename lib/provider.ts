import { parseFootball, nflListings } from "./nfl-provider";
import { z } from "zod";
import { enrich, Game, Slate, expire } from "./guide";
import { listings, specialEvents } from "./listings";
const team = z.object({ abbreviation: z.string().min(2) });
const schema = z.object({
  data: z.array(
    z.object({
      id: z.number(),
      datetime: z.string().datetime({ offset: true }),
      status: z.string(),
      status_state: z.string().optional(),
      period: z.number(),
      time: z.string().nullable().optional(),
      home_team: team,
      visitor_team: team,
      home_team_score: z.number(),
      visitor_team_score: z.number(),
      postponed: z.boolean().optional(),
    }),
  ),
  meta: z.object({ next_cursor: z.number().nullish() }).optional(),
});
export function parse(input: unknown): Game[] {
  const { data, meta } = schema.parse(input);
  if (meta?.next_cursor) throw Error("Incomplete schedule");
  return data.map((x) => {
    const teams = [x.visitor_team.abbreviation, x.home_team.abbreviation];
    const state = x.status_state || x.status;
    const status =
      x.postponed || /postpon/i.test(state)
        ? "Postponed"
        : /cancel/i.test(state)
          ? "Canceled"
          : /delay|suspend/i.test(state)
            ? "Delayed"
            : /^final|completed/i.test(state) || /^final/i.test(x.status)
              ? "Final"
              : x.period > 0
                ? "Live"
                : "Scheduled";
    const item = listings.find(
      (g) =>
        g.teams.join() === teams.join() &&
        Date.parse(g.start) === Date.parse(x.datetime),
    );
    return enrich({
      id: String(x.id),
      start: x.datetime,
      teams,
      status,
      channels: item?.channels ?? [],
      source: item?.source,
      checked: item?.checked,
      highlight: item?.highlight,
      score: ["Live", "Final"].includes(status)
        ? [x.visitor_team_score, x.home_team_score]
        : undefined,
      period:
        status === "Live"
          ? [
              x.period > 4 ? "OT" + (x.period - 4) : "Q" + x.period,
              x.time,
            ].join(" ")
          : undefined,
    });
  });
}
const cache = new Map<string, Slate>(),
  pending = new Map<string, Promise<Slate>>();
let calls: number[] = [],
  pause = 0;
export const nbaTeamIds: Record<string, number> = {
  ATL: 1,
  BOS: 2,
  BKN: 3,
  CHA: 4,
  CHI: 5,
  CLE: 6,
  DAL: 7,
  DEN: 8,
  DET: 9,
  GSW: 10,
  HOU: 11,
  IND: 12,
  LAC: 13,
  LAL: 14,
  MEM: 15,
  MIA: 16,
  MIL: 17,
  MIN: 18,
  NOP: 19,
  NYK: 20,
  OKC: 21,
  ORL: 22,
  PHI: 23,
  PHX: 24,
  POR: 25,
  SAC: 26,
  SAS: 27,
  TOR: 28,
  UTA: 29,
  WAS: 30,
};
export async function schedule(
  date: string,
  week = false,
  football = false,
  teamCode = "",
): Promise<Slate> {
  const cacheKey = teamCode
    ? "team-" + teamCode
    : (football ? "NFL" : "NBA") + date + (week ? "-week" : "");
  const now = Date.now(),
    old = cache.get(cacheKey),
    key = process.env.BALLDONTLIE_API_KEY;
  const start = Date.parse(date);
  const inRange = (g: Game) =>
    teamCode
      ? g.teams.includes(teamCode)
      : Date.parse(g.start) >= start - 86400000 &&
        Date.parse(g.start) < start + (week ? 8 : 2) * 86400000;
  const fallback = {
    games: (football ? nflListings : [...listings, ...specialEvents]).filter(
      inRange,
    ),
    partial: true,
    updated: Date.parse("2026-12-12T20:55Z"),
    stale: false,
  };
  if (!key) return fallback;
  if (
    old &&
    now - old.updated <
      (teamCode ||
      (now >= start - 86400000 && now < start + (week ? 8 : 2) * 86400000)
        ? 55000
        : 3600000)
  )
    return old;
  // A recent NFL response already includes the following days. Reuse it
  // when jumping to the next game so one weekend doesn't exhaust the free tier.
  if (football && !week) {
    for (let back = 1; back <= 3; back++) {
      const earlier = cache.get(
        "NFL" + new Date(start - back * 86400000).toISOString().slice(0, 10),
      );
      if (
        earlier &&
        !earlier.partial &&
        now - earlier.updated < 55000 &&
        earlier.games.some(
          (g) => Math.abs(Date.parse(g.start) - start - 43200000) < 86400000,
        )
      )
        return earlier;
    }
  }
  const existing = pending.get(cacheKey);
  if (existing) return existing;
  const fail = () =>
    old ? expire({ ...old, stale: true }, now) : { ...fallback, stale: true };
  calls = calls.filter((t) => now - t < 61000);
  if (calls.length >= 5 || now < pause) return fail();
  calls.push(now);
  const url = new URL(
    football
      ? "https://api.balldontlie.io/nfl/v1/games"
      : "https://api.balldontlie.io/v1/games",
  );
  if (teamCode) {
    url.searchParams.set("team_ids[]", String(nbaTeamIds[teamCode]));
    url.searchParams.set("seasons[]", "2026");
  } else
    for (let n = -1; n <= (week || football ? 7 : 4); n++)
      url.searchParams.append(
        "dates[]",
        new Date(start + n * 86400000).toISOString().slice(0, 10),
      );
  url.searchParams.set("per_page", "100");
  const job = fetch(url, {
    headers: { Authorization: key },
    signal: AbortSignal.timeout(6000),
    cache: "no-store",
  })
    .then(async (r) => {
      if (r.status === 429) pause = Date.now() + 65000;
      if (!r.ok) throw Error("Provider unavailable");
      const games = (football ? parseFootball : parse)(await r.json());
      if (
        teamCode &&
        (!games.length || games.some((g) => !g.teams.includes(teamCode)))
      )
        return fail();
      const specials =
        football || teamCode ? [] : specialEvents.filter(inRange);
      games.push(...specials);
      const missing = teamCode
        ? games.length < 82
        : fallback.games.some(
            (g) =>
              Date.parse(g.start) >= start &&
              Date.parse(g.start) < start + (week ? 7 : 1) * 86400000 &&
              !games.some(
                (item) =>
                  item.teams.join() === g.teams.join() &&
                  Math.abs(Date.parse(item.start) - Date.parse(g.start)) <
                    43200000,
              ),
          );
      if (missing && old) return fail();
      if (missing && !games.length) return fail();
      if (!games.length && old?.games.length) return fail();
      if (
        old?.games.some((g) => !games.some((x) => x.id === g.id)) &&
        games.length < old.games.length
      )
        return fail();
      const result = {
        games,
        updated: Date.now(),
        partial: missing,
        stale: false,
      };
      if (cache.size >= 60) cache.delete(cache.keys().next().value!);
      cache.set(cacheKey, result);
      return result;
    })
    .catch(fail)
    .finally(() => pending.delete(cacheKey));
  pending.set(cacheKey, job);
  return job;
}
