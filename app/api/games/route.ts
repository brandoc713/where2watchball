import { schedule, nbaTeamIds } from "../../../lib/provider";
export async function GET(req: Request) {
  const params = new URL(req.url).searchParams;
  const date = params.get("date") || "";
  if (!/^\d{4}-\d\d-\d\d$/.test(date) || !Number.isFinite(Date.parse(date)))
    return Response.json({}, { status: 400 });
  const team = params.get("team") || "";
  if (
    team &&
    (!Object.hasOwn(nbaTeamIds, team) || params.get("league") === "NFL")
  )
    return Response.json({}, { status: 400 });
  return Response.json(
    await schedule(
      date,
      params.get("view") === "week",
      params.get("league") === "NFL",
      team,
    ),
    {
      headers: { "Cache-Control": "no-store" },
    },
  );
}
