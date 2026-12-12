import { Game, channelRules } from "./guide";

export const options = [
  ["League Pass", "NBA League Pass"],
  ["Prime Video", "Prime Video"],
  ["Peacock", "Peacock"],
  ["ESPN Unlimited", "ESPN Unlimited"],
  ["Live TV", "Cable/Live TV Streaming"],
  ["NBA TV", "NBA TV"],
  ["Antenna", "Free with antenna"],
] as const;

export const nflOptions = [
  ["Sunday Ticket", "NFL Sunday Ticket"],
  ["NFL+", "NFL+"],
  ["Paramount+", "Paramount+"],
  ["FOX One", "FOX One"],
  ["Netflix", "Netflix"],
  ...options.filter(([id]) => id !== "League Pass" && id !== "NBA TV"),
] as const;
export function savedFilters(value: string | null, football = false): string[] {
  try {
    const ids = JSON.parse(value || "[]");
    const choices: readonly (readonly [string, string])[] = football
      ? nflOptions
      : options;
    return choices
      .map(([id]) => id)
      .filter((id) => Array.isArray(ids) && ids.includes(id));
  } catch {
    return [];
  }
}

export function matchesPlan(
  id: string,
  channel: string,
  league: Game["league"],
) {
  if (id === "Antenna") return ["ABC", "NBC", "CBS", "FOX"].includes(channel);
  if (id === "NBA TV") return channel === "NBA TV";
  return channelRules({ league })[channel]?.[1].includes(id) ?? false;
}

// Return matching routes first so a regional feed cannot hide a League Pass warning.
export function filterGames(games: Game[], selected: string[]) {
  if (!selected.length) return games;
  return games.flatMap((game) => {
    const matches = (channel: string) =>
      selected.some((id) => matchesPlan(id, channel, game.league));
    const matching = game.channels.filter(matches);
    if (!matching.length) return [];
    return [
      {
        ...game,
        channels: [...matching, ...game.channels.filter((c) => !matches(c))],
      },
    ];
  });
}
