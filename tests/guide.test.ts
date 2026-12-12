import { expect, it, vi, afterEach } from "vitest";
import { parse, schedule } from "../lib/provider";
import { shift, day, expire, group, enrich } from "../lib/guide";
import { listings } from "../lib/listings";
const game = {
  id: 10,
  datetime: "2026-12-13T01:30:00Z",
  visitor_team: { abbreviation: "NYK" },
  home_team: { abbreviation: "MIA" },
  period: 2,
  time: "03:20",
  status: "2nd Qtr",
  visitor_team_score: 32,
  home_team_score: 41,
};
const live = parse({ data: [game] })[0];
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});
it("uses a verified assignment only at its listed tip time", () => {
  expect(live.channels).toEqual(["ABC"]);
  expect(
    parse({ data: [{ ...game, datetime: "2026-12-13T02:30:00Z" }] })[0]
      .channels,
  ).toEqual([]);
  expect(live.subscriptions).not.toContain("League Pass");
  expect(enrich({ ...live, channels: ["ABC", "ESPN"] }).subscriptions).toEqual([
    "Live TV",
    "ESPN Unlimited",
  ]);
});
it("removes stale live scores", () => {
  const s = expire(
    { games: [live], updated: 0, partial: false, stale: true },
    120001,
  );
  expect(s.games[0].score).toBeUndefined();
  expect(group(s.games[0], 120001)).not.toBe("Live now");
});
it("handles delayed and final games", () => {
  expect(
    parse({ data: [{ ...game, status: "Delayed" }] })[0].score,
  ).toBeUndefined();
  expect(group(parse({ data: [{ ...game, status: "Final/OT" }] })[0], 0)).toBe(
    "Finished",
  );
});
it("navigates calendar days across year boundaries", () => {
  expect(day(shift(new Date(2026, 11, 31), 1))).toBe("2027-01-01");
});
it("keeps the season free of duplicate assignments", () => {
  expect(new Set(listings.map((x) => x.start + x.teams.join())).size).toBe(
    listings.length,
  );
  expect(
    listings.filter(
      (x) => x.start >= "2026-12-25T12" && x.start < "2026-12-26T06",
    ),
  ).toHaveLength(5);
});
it("rejects partial and malformed responses", () => {
  expect(() => parse({ data: [game], meta: { next_cursor: 2 } })).toThrow();
  expect(() => parse({ data: [{}] })).toThrow();
});
it("shares requests and preserves last good data through errors and throttling", async () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-12-12T23:00Z"));
  vi.stubEnv("BALLDONTLIE_API_KEY", "fixture");
  const request = vi
    .fn()
    .mockResolvedValueOnce(Response.json({ data: [game] }))
    .mockRejectedValueOnce(Error("timeout"))
    .mockResolvedValueOnce(Response.json({ data: [] }))
    .mockResolvedValueOnce(new Response(null, { status: 429 }));
  vi.stubGlobal("fetch", request);
  const load = () => schedule("2026-12-13");
  await Promise.all([load(), load()]);
  expect(request).toHaveBeenCalledTimes(1);
  for (let i = 0; i < 3; i++) {
    vi.advanceTimersByTime(61000);
    const s = await load();
    expect(s.stale).toBe(true);
    expect(s.games[0].teams).toEqual(["NYK", "MIA"]);
  }
  await load();
  expect(request).toHaveBeenCalledTimes(4);
});

import { filterGames, savedFilters } from "../lib/filters";
it("matches any selected option and keeps alternate broadcasts", () => {
  const local = enrich({ ...live, channels: ["MNMT", "League Pass"] });
  const unknown = enrich({ ...live, channels: [] });
  const games = [live, local, unknown];
  expect(filterGames(games, [])).toEqual(games);
  expect(
    filterGames(games, ["Antenna", "League Pass"]).map((g) => g.channels),
  ).toEqual([["ABC"], ["League Pass", "MNMT"]]);
  expect(filterGames(games, ["Prime Video"])).toHaveLength(0);
  expect(local.channels[0]).toBe("MNMT");
  expect(savedFilters('["Peacock","old"]')).toEqual(["Peacock"]);
});

it("drops retired regional filters from saved preferences", () => {
  expect(
    savedFilters('["MNMT","Jazz+","BlazerVision","Suns Live","Live TV"]'),
  ).toEqual(["Live TV"]);
});
