import { it, expect } from "vitest";
import { parseFootball, nflListings } from "../lib/nfl-provider";
import { filterGames, savedFilters } from "../lib/filters";
const game = {
  id: 11,
  date: "2026-12-13T18:00:00Z",
  visitor_team: { abbreviation: "KC" },
  home_team: { abbreviation: "CIN" },
  status: "scheduled",
  visitor_team_score: null,
  home_team_score: null,
};
it("uses updated kickoffs with regional and mobile options", () => {
  const [g] = parseFootball({ data: [game] });
  expect(g.channels).toEqual(["FOX", "Sunday Ticket", "NFL+"]);
  expect(filterGames([g], ["FOX One"])).toHaveLength(1);
  expect(filterGames([g], ["League Pass"])).toHaveLength(0);
  expect(savedFilters('["Sunday Ticket","League Pass"]', true)).toEqual([
    "Sunday Ticket",
  ]);
  expect(g.score).toBeUndefined();
  expect(
    nflListings
      .filter((g) => g.channels.includes("Sunday Ticket"))
      .every((g) => new Date(g.start).getUTCDay() === 0),
  ).toBe(true);
});
it("does not assign a TV channel to TBD or rescheduled games", () => {
  const [tbd, moved] = parseFootball({
    data: [
      { ...game, status: "TBD" },
      { ...game, date: "2026-12-13T21:00:00Z" },
    ],
  });
  expect(tbd.timeUnknown).toBe(true);
  expect(tbd.channels).toEqual([]);
  expect(moved.channels).toEqual([]);
});
