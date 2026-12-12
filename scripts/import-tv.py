"""Read the two NBA press schedule PDFs supplied as arguments. Requires pdftotext."""
import json, re, subprocess, sys
from datetime import datetime
from zoneinfo import ZoneInfo

cities = 'Atlanta|Boston|Brooklyn|Charlotte|Chicago|Cleveland|Dallas|Denver|Detroit|Golden State|Houston|Indiana|LA Clippers|LA Lakers|Memphis|Miami|Milwaukee|Minnesota|New Orleans|New York|Oklahoma City|Orlando|Philadelphia|Phoenix|Portland|Sacramento|San Antonio|Toronto|Utah|Washington'.split('|')
codes = dict(zip(cities, 'ATL BOS BKN CHA CHI CLE DAL DEN DET GSW HOU IND LAC LAL MEM MIA MIL MIN NOP NYK OKC ORL PHI PHX POR SAC SAS TOR UTA WAS'.split()))
rows = {}
for path in sys.argv[1:]:
    raw = subprocess.check_output(['pdftotext','-layout',path,'-'],text=True)
    for line in raw.splitlines():
        if not re.search(r'\d+/\d+/\d+',line):
            continue
        line = ' '.join(line.split())
        match = re.search(r'(\d+/\d+/\d+) (.+?) (?:at|vs) (.+?) \d+:\d+ [AP]M (\d+:\d+ [AP]M) (NBA TV|\S+)',line)
        if not match:
            raise ValueError(line)
        date,away,home,time,net = match.groups()
        tip = datetime.strptime(date+' '+time,'%m/%d/%y %I:%M %p').replace(tzinfo=ZoneInfo('America/New_York'))
        key = tip.astimezone(ZoneInfo('UTC')).strftime('%Y-%m-%dT%H:%M')+' '+codes[away]+' '+codes[home]
        rows[key] = net.replace('PCK','Peacock').replace('Prime','Prime Video').replace('TELE','Telemundo')
assert len(rows)>280, 'Check for incomplete input before replacing the season'
with open('lib/national.json','w') as output:
    json.dump(rows,output,sort_keys=True,indent=2)
