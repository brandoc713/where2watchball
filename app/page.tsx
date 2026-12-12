"use client";
import Plans from "./plans";
import {
  filterGames,
  options as nbaOptions,
  nflOptions,
  savedFilters,
} from "../lib/filters";
import { useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Sun,
  Moon,
  Eye,
  EyeOff,
  CalendarDays,
  CircleHelp,
  ExternalLink,
  Clock3,
  Radio,
  CheckCircle2,
  MonitorPlay,
  RefreshCw,
  SlidersHorizontal,
  Check,
} from "lucide-react";
import {
  day,
  shift,
  Game,
  Slate,
  group,
  teams,
  colors,
  expire,
  channelRules,
  official as nbaOfficial,
  pass,
} from "../lib/guide";

import { footballTeams, footballColors, nflOfficial } from "../lib/football";
function read(key: string) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
function save(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {}
}
function clock(value: string | number) {
  return new Date(value).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}
function Watch({ g }: { g: Game }) {
  const nfl = g.league === "NFL";
  const official = nfl ? nflOfficial : nbaOfficial;
  const [help, setHelp] = useState(false);
  const [plans, setPlans] = useState(false);
  return (
    <section className="details">
      {g.channels.map((c) => {
        const rule = channelRules(g)[c];
        return (
          <div className="option" key={c}>
            <div>
              <strong>{c}</strong>
              <p>
                {c === "ABC"
                  ? "Free with a local antenna signal. Stream on ESPN or Disney+ with ESPN Unlimited."
                  : c === "ESPN"
                    ? "Watch in the ESPN or Disney+ app with ESPN Unlimited, or through a qualifying TV plan."
                    : rule?.[0] ||
                      "Regional coverage. Check your local provider for access."}
                {c === "NBC" && " Requires reception of your local affiliate."}
                {c === "League Pass" &&
                  " Local blackouts may apply in the " +
                    g.teams.map((t) => teams[t] || t).join(" and ") +
                    " markets."}
              </p>
            </div>
            {rule && (
              <a href={rule[2]} target="_blank" rel="noreferrer">
                {c === "ABC" ? "ESPN app" : c === "NBC" ? "Peacock" : c}{" "}
                <ExternalLink />
              </a>
            )}
          </div>
        );
      })}
      {g.channels.some((c) => c === "ABC" || c === "ESPN") && (
        <>
          <button
            className="textButton"
            aria-expanded={plans}
            onClick={() => setPlans(!plans)}
          >
            <CircleHelp /> ESPN Select vs. Unlimited
          </button>
          {plans && (
            <p className="help">
              Select includes ESPN+ but doesn’t guarantee live ESPN or ABC
              games. Unlimited includes ESPN and ESPN on ABC. To watch in
              Disney+, use a bundle with Unlimited or sign in to both
              subscriptions with the same email.{" "}
              <a
                href="https://help.disneyplus.com/article/sr-sra61wj000005gpkziai"
                target="_blank"
                rel="noreferrer"
              >
                Disney+ help <ExternalLink />
              </a>
            </p>
          )}
        </>
      )}
      {!g.channels.length && (
        <p>
          We haven’t verified a channel for this event. Check the official
          schedule before the game.
        </p>
      )}
      <div className="flex flex-wrap items-center justify-between gap-x-4">
        <button
          className="textButton"
          aria-expanded={help}
          onClick={() => setHelp(!help)}
        >
          <CircleHelp />
          {nfl ? "How do local games work?" : "What’s a blackout?"}
        </button>
        <a href={official} target="_blank" rel="noreferrer">
          {nfl ? "NFL" : "NBA"} schedule <ExternalLink />
        </a>
      </div>
      {help && nfl && (
        <p className="help">
          Your local CBS and FOX stations choose which games air in your area.
          Sunday Ticket covers out-of-market Sunday afternoon games. NFL+ live
          local and primetime streams are for phones and tablets.{" "}
          <a
            href="https://www.nfl.com/ways-to-watch/"
            target="_blank"
            rel="noreferrer"
          >
            Check coverage <ExternalLink />
          </a>
        </p>
      )}
      {help && !nfl && (
        <p className="help">
          A blackout means a service can’t show a game in your area. US League
          Pass excludes local and nationally televised games. Check your
          regional network or national broadcaster.{" "}
          <a href={pass} target="_blank" rel="noreferrer">
            Check your ZIP code <ExternalLink />
          </a>
        </p>
      )}
      {g.source && (
        <small>
          Listings checked {g.checked} ·{" "}
          <a href={g.source} target="_blank" rel="noreferrer">
            Source <ExternalLink />
          </a>
        </small>
      )}
    </section>
  );
}
function Card({
  g,
  hide,
  now,
  pin,
  allChannels = false,
}: {
  g: Game;
  hide: boolean;
  now: number;
  pin: (open: boolean) => void;
  allChannels?: boolean;
}) {
  const [open, toggle] = useState(false),
    [show, reveal] = useState(false);
  const final = g.status === "Final",
    live = g.status === "Live",
    channel = g.channels[0],
    score = final ? show : live && !hide;
  const tip = clock(g.start);
  const nfl = g.league === "NFL";
  const names = nfl ? footballTeams : teams;
  const palette = nfl ? footballColors : colors;
  return (
    <article>
      <div className="row">
        <div className="time">
          {final ? (
            "Final"
          ) : live ? (
            <span className="live">Live · {g.period}</span>
          ) : g.status === "Scheduled" ? (
            g.timeUnknown ? (
              nfl ? (
                "Date & time TBD"
              ) : (
                "Time TBA"
              )
            ) : (
              tip
            )
          ) : (
            g.status
          )}
          {g.status === "Scheduled" &&
            !g.timeUnknown &&
            Date.parse(g.start) < now && <small>Status unavailable</small>}
          {final && g.score && (
            <button className="textButton" onClick={() => reveal(!show)}>
              {show ? "Hide score" : "Reveal score"}
            </button>
          )}
        </div>
        <div className="match">
          {g.title ||
            g.teams.map((id, i) => (
              <div className="team" key={id}>
                <span
                  aria-hidden
                  style={{ background: "#" + (palette[id] || "344567") }}
                >
                  {id}
                </span>
                <span>{names[id] || id}</span>
                {score && <b>{g.score?.[i]}</b>}
              </div>
            ))}
        </div>
        <div className="access">
          {final ? (
            <>
              {g.highlight ? (
                <a href={g.highlight} target="_blank" rel="noreferrer">
                  <MonitorPlay />
                  Watch highlights
                </a>
              ) : (
                <span>Highlights unavailable</span>
              )}
              <small>{g.channels.join(" · ")}</small>
            </>
          ) : (
            <>
              <div className="flex flex-wrap items-center gap-2">
                {(allChannels ? g.channels : g.channels.slice(0, 2)).map(
                  (c) => (
                    <span className="network" key={c}>
                      {c}
                    </span>
                  ),
                )}
                {!allChannels && g.channels.length > 2 && (
                  <small>+{g.channels.length - 2}</small>
                )}
                {!channel && <span>Broadcast unconfirmed</span>}
              </div>
              <p
                className={
                  ["ABC", "NBC", "CBS", "FOX"].includes(channel) ? "free" : ""
                }
              >
                {channelRules(g)[channel]?.[0] ||
                  (channel
                    ? "Check your regional TV plan"
                    : "Check official listings")}
              </p>
            </>
          )}
        </div>
        <button
          className="watch"
          aria-expanded={open}
          onClick={() => {
            pin(!open);
            toggle(!open);
          }}
        >
          {final ? "Details" : "How to watch"} <ChevronDown />
        </button>
      </div>
      {open && <Watch g={g} />}
    </article>
  );
}
export default function Home() {
  const [plansOpen, openPlans] = useState(false);
  const [teamView, showTeam] = useState(false);
  const [club, selectClub] = useState("");
  const [nfl, setNFL] = useState(false);
  const options = nfl ? nflOptions : nbaOptions;
  const official = nfl ? nflOfficial : nbaOfficial;
  function switchLeague(football: boolean) {
    if (football === nfl) return;
    showTeam(false);
    setNFL(football);
    save("league", football ? "NFL" : "NBA");
    selectFilters(
      savedFilters(
        read(football ? "nfl-subscriptions" : "subscriptions"),
        football,
      ),
    );
    expand(false);
  }
  const [filters, selectFilters] = useState<string[]>([]);
  const [expanded, expand] = useState(false);
  function updateFilters(ids: string[]) {
    selectFilters(ids);
    save(nfl ? "nfl-subscriptions" : "subscriptions", JSON.stringify(ids));
    setPins({});
  }
  const [week, setWeek] = useState(false);
  const [loadedDate, setLoadedDate] = useState("");
  const [pins, setPins] = useState<Record<string, string>>({});
  const [now, tick] = useState(0),
    [chosen, choose] = useState(""),
    [dark, theme] = useState(false),
    [hide, hiding] = useState(false),
    [data, set] = useState<Slate>(),
    [retry, bump] = useState(0),
    [busy, loading] = useState(true);
  const today = day(new Date(now)),
    date = chosen || today,
    requestDate = teamView
      ? today + "&team=" + club
      : date + (week ? "&view=week" : "") + (nfl ? "&league=NFL" : "");
  useEffect(() => {
    const media = matchMedia("(prefers-color-scheme: dark)");
    function sync() {
      theme(read("theme") ? read("theme") === "dark" : media.matches);
    }
    sync();
    const savedClub = read("nba-team");
    if (savedClub && Object.hasOwn(teams, savedClub)) selectClub(savedClub);
    const football = read("league") === "NFL";
    setNFL(football);
    selectFilters(
      savedFilters(
        read(football ? "nfl-subscriptions" : "subscriptions"),
        football,
      ),
    );
    hiding(read("hide") === "1");
    tick(Date.now());
    media.addEventListener("change", sync);
    const timer = setInterval(() => tick(Date.now()), 15000);
    return () => {
      clearInterval(timer);
      media.removeEventListener("change", sync);
    };
  }, []);
  useEffect(() => {
    if (!now || (teamView && !club)) return;
    let active = true,
      running = false;
    let saved: Slate | undefined;
    const key = "schedule-v2-" + requestDate;
    try {
      saved = JSON.parse(read(key) || "null") || undefined;
    } catch {}
    setLoadedDate(requestDate);
    set(saved ? { ...saved, stale: true } : undefined);
    setPins({});
    async function load() {
      if (running || document.hidden) return;
      running = true;
      loading(true);
      try {
        const res = await fetch("/api/games?date=" + requestDate, {
          signal: AbortSignal.timeout(8500),
        });
        if (!res.ok) throw Error();
        const result: Slate = await res.json();
        if (!active) return;
        if (saved && !saved.partial && result.partial) {
          set({ ...saved, stale: true });
          return;
        }
        saved = result;
        set(result);
        save(key, JSON.stringify(result));
      } catch {
        if (active)
          set(
            saved
              ? { ...saved, stale: true }
              : { updated: 0, partial: true, stale: true, games: [] },
          );
      } finally {
        running = false;
        if (active) {
          loading(false);
          tick(Date.now());
        }
      }
    }
    load();
    const timer = setInterval(
      load,
      teamView ||
        (Date.now() >= Date.parse(date) - 86400000 &&
          Date.now() < Date.parse(date) + (week ? 8 : 2) * 86400000)
        ? 60000
        : 900000,
    );
    document.addEventListener("visibilitychange", load);
    return () => {
      active = false;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", load);
    };
  }, [requestDate, today, retry]);
  if (!now) return <main className="loading">Loading schedule…</main>;
  const selected = new Date(date + "T12:00:00");
  function move(n: number) {
    if (!n) return;
    const next = day(shift(selected, n));
    choose(next === today ? "" : next);
  }
  const dates = Array.from({ length: week ? 7 : 1 }, (_, i) =>
    shift(selected, i),
  );
  const keys = dates.map(day);
  const games = data
    ? expire(data, now)
        .games.filter((g) =>
          teamView
            ? g.teams.includes(club)
            : keys.includes(day(new Date(g.start))),
        )
        .sort((a, b) => Date.parse(a.start) - Date.parse(b.start))
    : [];
  const visible = filterGames(games, filters);
  const next = data?.games
    .map((g) => day(new Date(g.start)))
    .filter((d) => d > date)
    .sort()[0];
  return (
    <div
      className="shell"
      data-week={week}
      data-theme={dark ? "dark" : "light"}
    >
      <header>
        <div className="wrap flex items-center justify-between">
          <div className="brand">
            <img src="/icon.svg" width="34" height="34" alt="" />
            where<span>2</span>watchball
          </div>
          <div className="pageTabs" role="group" aria-label="Main view">
            <button aria-pressed={!plansOpen} onClick={() => openPlans(false)}>
              Schedule
            </button>
            <button aria-pressed={plansOpen} onClick={() => openPlans(true)}>
              Plans
            </button>
          </div>
          <div className="controls flex items-center">
            <button
              aria-pressed={hide}
              onClick={() => {
                hiding(!hide);
                save("hide", hide ? "0" : "1");
              }}
            >
              {hide ? <EyeOff /> : <Eye />}
              <span>{hide ? "Show" : "Hide"} scores</span>
            </button>
            <button
              aria-label={dark ? "Light mode" : "Dark mode"}
              onClick={() => {
                theme(!dark);
                save("theme", dark ? "light" : "dark");
              }}
            >
              {dark ? <Sun /> : <Moon />}
            </button>
          </div>
        </div>
      </header>
      <main className="wrap">
        <div className="title flex items-center justify-between">
          <div className="leagueTabs" role="group" aria-label="League">
            <button aria-pressed={!nfl} onClick={() => switchLeague(false)}>
              NBA
            </button>
            <button aria-pressed={nfl} onClick={() => switchLeague(true)}>
              NFL
            </button>
          </div>
          {!plansOpen && (
            <>
              <h1 className="sr-only">{nfl ? "NFL" : "NBA"} schedule</h1>
              <button
                className="today"
                data-away={teamView || date !== today}
                onClick={() => {
                  tick(Date.now());
                  showTeam(false);
                  choose("");
                  document.querySelector(".board")?.scrollTo({ left: 0 });
                }}
              >
                <CalendarDays />
                Today
              </button>
            </>
          )}
        </div>
        {plansOpen && (
          <Plans
            nfl={nfl}
            filters={filters}
            update={updateFilters}
            back={() => openPlans(false)}
          />
        )}
        <div hidden={plansOpen}>
          <div className="viewbar">
            <div className="month">
              {teamView
                ? "2026–27 season"
                : week
                  ? new Intl.DateTimeFormat("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    }).formatRange(selected, dates[6])
                  : selected.toLocaleDateString("en-US", {
                      weekday: "long",
                      month: "long",
                      day: "numeric",
                      year: "numeric",
                    })}
            </div>
            <div className="switcher" role="group" aria-label="Schedule view">
              <button
                aria-pressed={!week && !teamView}
                onClick={() => {
                  showTeam(false);
                  setWeek(false);
                }}
              >
                Day
              </button>
              <button
                aria-pressed={week}
                onClick={() => {
                  showTeam(false);
                  setWeek(true);
                }}
              >
                Week
              </button>
              {!nfl && (
                <button
                  aria-pressed={teamView}
                  onClick={() => {
                    setWeek(false);
                    showTeam(true);
                  }}
                >
                  Team
                </button>
              )}
            </div>
          </div>
          {teamView ? (
            <label className="teamPicker">
              NBA team
              <select
                value={club}
                onChange={(e) => {
                  selectClub(e.target.value);
                  save("nba-team", e.target.value);
                }}
              >
                <option value="">Choose a team</option>
                {Object.entries(teams)
                  .sort((a, b) => a[1].localeCompare(b[1]))
                  .map(([code, name]) => (
                    <option key={code} value={code}>
                      {name}
                    </option>
                  ))}
              </select>
            </label>
          ) : week ? (
            <div className="weeknav">
              <button onClick={() => move(-7)}>
                <ChevronLeft />
                Previous week
              </button>
              <button onClick={() => move(7)}>
                Next week
                <ChevronRight />
              </button>
            </div>
          ) : (
            <nav aria-label="Game dates">
              <button aria-label="Previous day" onClick={() => move(-1)}>
                <ChevronLeft />
              </button>
              {[-3, -2, -1, 0, 1, 2, 3].map((n) => {
                const d = shift(selected, n);
                return (
                  <button
                    key={n}
                    aria-current={!n ? "date" : undefined}
                    aria-label={d.toDateString()}
                    className={"date d" + Math.abs(n)}
                    onClick={() => move(n)}
                  >
                    <span>
                      {day(d) === today
                        ? "Today"
                        : d.toLocaleDateString("en-US", { weekday: "short" })}
                    </span>
                    <strong>{d.getDate()}</strong>
                  </button>
                );
              })}
              <button aria-label="Next day" onClick={() => move(1)}>
                <ChevronRight />
              </button>
            </nav>
          )}
          <div className="filters">
            <div className="filterBar">
              <button
                className="filterTrigger"
                aria-expanded={expanded}
                aria-controls="subscriptions"
                onClick={() => expand(!expanded)}
              >
                <SlidersHorizontal /> My subscriptions{" "}
                {filters.length > 0 && <b>{filters.length}</b>} <ChevronDown />
              </button>
              {filters.length > 0 && (
                <button
                  className="textButton"
                  onClick={() => updateFilters([])}
                >
                  Clear all
                </button>
              )}
            </div>
            <div id="subscriptions" hidden={!expanded}>
              <p>
                Choose any services you have. Cable/Live TV Streaming includes
                plans like YouTube TV and Hulu + Live TV. Check that your plan
                carries the game’s channel. Local blackouts may apply.{" "}
                <button
                  className="textButton"
                  onClick={() => {
                    openPlans(true);
                    window.scrollTo(0, 0);
                  }}
                >
                  Compare plans
                </button>
              </p>
              <div className="chips" role="group" aria-label="Viewing options">
                {options.map(([id, label]) => {
                  const active = filters.includes(id);
                  return (
                    <button
                      key={id}
                      aria-pressed={active}
                      onClick={() =>
                        updateFilters(
                          active
                            ? filters.filter((v) => v !== id)
                            : [...filters, id],
                        )
                      }
                    >
                      {active && <Check />}
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>
            {filters.length > 0 &&
              data &&
              loadedDate === requestDate &&
              games.length > 0 && (
                <p role="status">
                  {visible.length} of {games.length} matched ·{" "}
                  {options
                    .filter(([id]) => filters.includes(id))
                    .map(([, label]) => label)
                    .join(", ")}
                </p>
              )}
          </div>
          {teamView && !club ? (
            <div className="empty">
              <CalendarDays />
              <h2>Choose an NBA team</h2>
              <p>See upcoming games and past broadcasts in one list.</p>
            </div>
          ) : !data || loadedDate !== requestDate ? (
            <div className="empty">Loading schedule…</div>
          ) : (
            <>
              {(data.stale || data.partial) && games.length > 0 && (
                <p role="status">
                  {data.stale
                    ? "Updates unavailable. Showing saved listings."
                    : "Partial schedule. Some games or scores may be missing."}{" "}
                  <button
                    className="textButton"
                    onClick={() => bump(retry + 1)}
                  >
                    Retry
                  </button>
                </p>
              )}
              {teamView ? (
                <div className="teamSchedule">
                  {["Upcoming games", "Past games"].map((title, index) => {
                    const rows = visible.filter(
                      (g) =>
                        Number(
                          g.status === "Final" ||
                            (day(new Date(g.start)) < today &&
                              g.status !== "Live"),
                        ) === index,
                    );
                    if (!rows.length) return null;
                    if (index) rows.reverse();
                    return (
                      <section key={title}>
                        <div className="groupTitle">
                          <h2>
                            {title}
                            <span>{rows.length}</span>
                          </h2>
                          <small>Local times</small>
                        </div>
                        {rows.map((g) => (
                          <div key={g.id} className="datedRow">
                            <time dateTime={g.start}>
                              <strong>
                                {new Date(g.start).toLocaleDateString("en-US", {
                                  month: "short",
                                  day: "numeric",
                                })}
                              </strong>
                              {new Date(g.start).toLocaleDateString("en-US", {
                                weekday: "short",
                              })}
                            </time>
                            <Card
                              allChannels
                              g={g}
                              now={now}
                              hide={hide}
                              pin={() => {}}
                            />
                          </div>
                        ))}
                      </section>
                    );
                  })}
                </div>
              ) : week ? (
                <div
                  className="board"
                  key={date}
                  tabIndex={0}
                  role="region"
                  aria-label="Weekly schedule"
                >
                  {dates.map((d, i) => {
                    const rows = visible.filter(
                      (g) => day(new Date(g.start)) === keys[i],
                    );
                    const hasGames = games.some(
                      (g) => day(new Date(g.start)) === keys[i],
                    );
                    return (
                      <section className="lane" key={keys[i]}>
                        <button
                          className="laneHead"
                          aria-label={"Open " + d.toDateString()}
                          aria-current={keys[i] === today ? "date" : undefined}
                          onClick={() => {
                            move(i);
                            setWeek(false);
                          }}
                        >
                          {keys[i] === today
                            ? "Today"
                            : d.toLocaleDateString("en-US", {
                                weekday: "short",
                              })}{" "}
                          {d.getDate()}
                          <span>{rows.length}</span>
                        </button>
                        {rows.map((g) => (
                          <Card
                            key={g.id}
                            g={g}
                            now={now}
                            hide={hide}
                            pin={() => {}}
                          />
                        ))}
                        {!rows.length && (
                          <p>
                            {hasGames
                              ? "No matches"
                              : data.stale || data.partial
                                ? "Listings unavailable"
                                : "No games"}
                          </p>
                        )}
                      </section>
                    );
                  })}
                </div>
              ) : (
                ["Live now", "Upcoming", "Other games", "Finished"].map(
                  (label) => {
                    const rows = visible.filter(
                      (g) => (pins[g.id] || group(g, now)) === label,
                    );
                    return rows.length ? (
                      <section key={label}>
                        <div className="groupTitle">
                          <h2>
                            {label === "Live now" ? (
                              <Radio />
                            ) : label === "Finished" ? (
                              <CheckCircle2 />
                            ) : (
                              <Clock3 />
                            )}
                            {label}
                            <span>{rows.length}</span>
                          </h2>
                          <small>
                            Times in{" "}
                            {selected
                              .toLocaleTimeString("en-US", {
                                timeZoneName: "short",
                              })
                              .split(" ")
                              .pop()}
                          </small>
                        </div>
                        {rows.map((g) => (
                          <Card
                            key={g.id}
                            g={g}
                            hide={hide}
                            now={now}
                            pin={(open) =>
                              setPins((p) => ({
                                ...p,
                                [g.id]: open ? label : "",
                              }))
                            }
                          />
                        ))}
                      </section>
                    ) : null;
                  },
                )
              )}
              {games.length > 0 && !visible.length && (
                <div className="empty">
                  <SlidersHorizontal />
                  <h2>No matching games</h2>
                  <p>Some broadcasts may still be unconfirmed.</p>
                  <button
                    className="textButton"
                    onClick={() => updateFilters([])}
                  >
                    Show all games
                  </button>
                </div>
              )}
              {!games.length && (!week || data.partial || data.stale) && (
                <div className="empty">
                  <CalendarDays />
                  <h2>
                    {data.partial || data.stale
                      ? "Schedule unavailable"
                      : "No games scheduled"}
                  </h2>
                  {data.partial || data.stale ? (
                    <>
                      <p>We couldn’t confirm the schedule.</p>
                      <button
                        className="textButton"
                        disabled={busy}
                        onClick={() => bump(retry + 1)}
                      >
                        <RefreshCw />
                        {busy ? "Checking…" : "Retry"}
                      </button>
                    </>
                  ) : (
                    next && (
                      <button
                        className="textButton"
                        onClick={() => choose(next)}
                      >
                        Next game day ·{" "}
                        {new Date(next + "T12:00:00").toLocaleDateString(
                          "en-US",
                          { month: "short", day: "numeric" },
                        )}{" "}
                        <ChevronRight />
                      </button>
                    )
                  )}
                  <a href={official}>
                    {nfl ? "NFL" : "NBA"} schedule <ExternalLink />
                  </a>
                </div>
              )}
              <footer>
                {data.partial
                  ? "Curated listings · Coverage may be incomplete. Check official listings."
                  : "US listings · Regional coverage may vary."}{" "}
                {data.updated > 0 && (
                  <span>
                    Updated{" "}
                    {new Date(data.updated).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    })}{" "}
                    at {clock(data.updated)}
                  </span>
                )}
                <br />
                <a href={official}>
                  Official {nfl ? "NFL" : "NBA"} schedule <ExternalLink />
                </a>
              </footer>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
