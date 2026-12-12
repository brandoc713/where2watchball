import { Check, Plus, ArrowRight } from "lucide-react";
import { options, nflOptions, matchesPlan } from "../lib/filters";
import { channelRules } from "../lib/guide";

type PlanId = (typeof options | typeof nflOptions)[number][0];
const descriptions: Record<PlanId, string> = {
  "League Pass":
    "Watch eligible games outside your local team’s market in the NBA app. Local and nationally televised games are blacked out live in the US.",
  "Prime Video":
    "Watch games marked Prime Video with Amazon Prime or a Prime Video subscription.",
  Peacock:
    "Stream games in the Peacock app with Premium or Premium Plus. Peacock Select excludes live sports.",
  "ESPN Unlimited":
    "Watch ESPN and ESPN on ABC in the ESPN app. Disney+ also works with linked Unlimited access. ESPN Select alone doesn’t include the full live lineup.",
  "Live TV":
    "A cable, satellite or streaming package such as YouTube TV or Hulu + Live TV. Check your ZIP code and package for the listed channels. Some require an add-on.",
  "NBA TV":
    "A dedicated basketball channel. Select this if your TV package includes NBA TV. It only matches games listed on that channel.",
  Antenna:
    "Pick up local broadcast stations with a TV antenna. No monthly fee. Your local station must carry the game and be within range.",
  "Sunday Ticket":
    "Watch out-of-market Sunday afternoon games on YouTube or YouTube TV. Local games, primetime and playoffs are excluded. A standard YouTube TV plan alone doesn’t include Sunday Ticket.",
  "NFL+":
    "Watch live local and primetime games on a phone or tablet. Those streams can’t be cast to a TV. NFL Network is also available on supported connected TVs.",
  "Paramount+":
    "Stream the game airing on your local CBS station in the Paramount+ app. You can’t choose a different market’s game.",
  "FOX One":
    "Stream the game your local FOX station carries in the FOX One app. Availability depends on your market.",
  Netflix:
    "Watch designated NFL events in the Netflix app with a Netflix membership. Only games labeled Netflix are included.",
};

export default function Plans({
  nfl,
  filters,
  update,
  back,
}: {
  nfl: boolean;
  filters: string[];
  update: (ids: string[]) => void;
  back: () => void;
}) {
  const league = nfl ? "NFL" : "NBA";
  const channels = Object.keys(channelRules({ league }));
  const entries = nfl ? nflOptions : options;
  return (
    <section className="plans">
      <h1>Plans &amp; channels</h1>
      <p>
        Choose the services you have to see {league} games matching any of them.
        Local restrictions still apply.
      </p>
      <div className="planActions">
        <span role="status">{filters.length} selected</span>
        {filters.length > 0 && (
          <button className="textButton" onClick={() => update([])}>
            Clear all
          </button>
        )}
        <button
          className="seeGames"
          onClick={() => {
            back();
            window.scrollTo(0, 0);
          }}
        >
          View schedule <ArrowRight />
        </button>
      </div>
      <div className="planList">
        {entries.map(([id, label]) => {
          const active = filters.includes(id);
          return (
            <article className="planRow" key={id}>
              <div>
                <h2>{label}</h2>
                <div className="planNetworks" aria-label="Matching listings">
                  {channels
                    .filter((c) => matchesPlan(id, c, league))
                    .map((c) => (
                      <span key={c} className="network">
                        {c}
                      </span>
                    ))}
                </div>
              </div>
              <p>
                {descriptions[id]}
                {id === "Prime Video" &&
                  !nfl &&
                  " League Pass on Prime Video is a separate purchase."}
              </p>
              <button
                aria-label={label}
                aria-pressed={active}
                onClick={() =>
                  update(
                    active ? filters.filter((x) => x !== id) : [...filters, id],
                  )
                }
              >
                {active ? <Check /> : <Plus />}
                {active ? "Selected" : "Add"}
              </button>
            </article>
          );
        })}
      </div>
    </section>
  );
}
