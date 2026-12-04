"""Bake the Video Music Cube reel into docs/index.html.

Reads `videos` from docs/viz_data.json, writes each clip's fact bubbles from the
same data, and replaces the JSON between the vmc-reel markers in index.html so
the video screen can start without loading viz_data.json first.
Run after editing `videos`: python3 scripts/build_reel.py
"""
import json, pathlib

root = pathlib.Path(__file__).resolve().parent.parent / "docs"
d = json.loads((root / "viz_data.json").read_text())

def fmt(n): return f"{n:,}"
def q(s): return f"“{s}”"

def year_facts(y, item):
    out = []
    total = d.get("yearTotals", {}).get(y)
    if total:
        out.append(f"{fmt(total)} plays logged in {y}{' so far' if y == '2026' else ''}.")
    top = d["yearGenres"][y]["artists"][0]
    if top["n"] != item["artist"]:
        out.append(f"No. 1 artist of {y}: {top['n']}, {top['p']} plays.")
    song = (d["tracks"].get(y) or [None])[0]
    if song and song["name"] != item.get("song"):
        out.append(f"Most-played song of {y}: \u201c{song['name']},\u201d {song['plays']} times.")
    gems = [g for g in d.get("obscureGems", []) if int(y) in g["years"]]
    if gems:
        out.append(f"{gems[0]['name']} made my top 15 with {fmt(gems[0]['listeners'])} listeners worldwide.")
    return out

def artist_facts(y, item):
    out = []
    songs = [t["name"] for t in d["tracks"].get(y, [])]
    if item["kind"] == "song" and item.get("song") in songs:
        n = songs.index(item["song"]) + 1
        label = "my most-played song" if n == 1 else f"No. {n} on my most-played songs list"
        out.append(f"{q(item['song'])} is {label} of {y}.")
    names = [a["n"] for a in d["yearGenres"][y]["artists"]]
    if item["artist"] in names:
        a = d["yearGenres"][y]["artists"][names.index(item["artist"])]
        out.append(f"No. {names.index(item['artist']) + 1} in my {y} top 15 with {a['p']} plays.")
        if 100 <= a["l"] < 150000:
            out.append(f"{item['artist']} has {fmt(a['l'])} listeners on all of Last.fm.")
    my = d.get("multiYear", {}).get(item["artist"])
    if my and len(my["y"]) > 1:
        out.append(f"{item['artist']} made my top 15 in {len(my['y'])} different years.")
    if item["kind"] == "artist" and item.get("vt"):
        out.append(f"On screen: {q(item['vt'])}.")
    return out

reel, seen_year = [], set()
for v in sorted(d["videos"], key=lambda v: v["year"]):
    first = v["year"] not in seen_year
    seen_year.add(v["year"])
    facts = (year_facts(v["year"], v) + artist_facts(v["year"], v)) if first else artist_facts(v["year"], v)
    uniq = []
    for f in facts:
        if f not in uniq: uniq.append(f)
    reel.append({**v, "facts": uniq[:3]})

blob = json.dumps(reel, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
html = (root / "index.html").read_text()
start = '<script type="application/json" id="vmc-reel">'
a = html.index(start) + len(start)
b = html.index("</script>", a)
(root / "index.html").write_text(html[:a] + blob + html[b:])
print(len(reel), "clips;", sum(1 for r in reel if r["year"] == "2026"), "from 2026")
