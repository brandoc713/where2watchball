"""Import the NFL Communications 2026 by-week PDF. Requires pdftotext."""
import json, re, subprocess, sys
from datetime import datetime
from zoneinfo import ZoneInfo

names = json.load(open("lib/nfl-teams.json"))
codes = {name: code for code, name in names.items()}
rows = {}
for line in subprocess.check_output(["pdftotext", "-layout", sys.argv[1], "-"],text=True).splitlines():
    line = " ".join(line.split())
    heading = re.fullmatch(r"\w+day, (\w+ \d+, 20\d\d)",line)
    if heading:
        date = heading[1]
    if not re.search(" (at|vs) ",line) or "TBD" in line:
        continue
    away, home = re.split(" (?:at|vs) ", re.split(r" \(| \d+:\d+",line)[0])
    time, network = line.rstrip("*").split()[-2:]
    kickoff = datetime.strptime(date+" "+time+"m","%B %d, %Y %I:%M%p").replace(tzinfo=ZoneInfo("America/New_York"))
    if date=="December 13, 2026" and codes[away]=="KC":
        kickoff=kickoff.replace(hour=13,minute=0)
    key=kickoff.astimezone(ZoneInfo("UTC")).strftime("%Y-%m-%dT%H:%M")+" "+codes[away]+" "+codes[home]
    rows[key]={"AMZ":"Prime Video","NFLN":"NFL Network","NETFLIX":"Netflix"}.get(network,network)
assert len(rows)==248
with open("lib/nfl-tv.json","w") as out:
    json.dump(rows,out,sort_keys=True,indent=2)
