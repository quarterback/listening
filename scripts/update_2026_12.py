"""Refresh docs/viz_data.json with Last.fm figures pulled Dec. 3, 2026.

Values come from the Last.fm API (user.getinfo, user.getrecenttracks totals by
calendar year, user.getweeklyartistchart / weeklytrackchart for 2026,
user.gettopartists / gettoptracks / gettopalbums overall, artist.getinfo).
"""
import json, pathlib

p = pathlib.Path(__file__).resolve().parent.parent / "docs" / "viz_data.json"
d = json.loads(p.read_text())

d["profile"] = {
    "scrobbles": 485555, "artists": 47609, "tracks": 180266, "albums": 102017,
    "loved": 2369, "since": "2005-10-18", "asOf": "2026-12-03",
}
d["yearTotals"] = {"2005": 2209, "2006": 19766, "2007": 9534, "2008": 9277, "2009": 8396,
    "2010": 10378, "2011": 18557, "2012": 25503, "2013": 20450, "2014": 18404,
    "2015": 13493, "2016": 26418, "2017": 25082, "2018": 22278, "2019": 32842,
    "2020": 22373, "2021": 16688, "2022": 34797, "2023": 49094, "2024": 36561,
    "2025": 39889, "2026": 23566}
d["allTime"] = {
    "artists": [["Deftones", 1562], ["The National", 1472], ["Circa Survive", 1467],
                ["Wye Oak", 1462], ["Fiona Apple", 1442], ["Beach House", 1377],
                ["Beach Fossils", 1226], ["Ryan Adams", 1217], ["Kendrick Lamar", 1124],
                ["Interpol", 1096], ["Real Estate", 1036], ["Laura Veirs", 1010],
                ["Lower Dens", 1004], ["Neko Case", 933], ["Aloha", 928]],
    "tracks": [["Aloha", "You've Escaped", 133], ["Incubus", "Southern Girl", 89],
               ["Wye Oak", "Civilian", 89], ["The KVB", "Always Then", 85],
               ["The National", "Conversation 16", 85]],
    "albums": [["Mach-Hommy", "Pray for Haiti", 544], ["Kamasi Washington", "The Epic", 542],
               ["Wye Oak", "Civilian", 507], ["Lower Dens", "Escape from Evil", 485],
               ["Beach Fossils", "Clash the Truth", 432]],
}

old = {a["n"]: a for y in d["yearGenres"].values() for a in y["artists"]}
def A(n, p, f=None, t=None, l=None, owns=None):
    o = old.get(n, {})
    return {"n": n, "p": p, "f": f or o["f"], "t": t or o["t"], "l": l if l is not None else o["l"],
            "owns": owns if owns is not None else o.get("owns", False)}

y26 = [
    A("Ulrika Spacek", 133, l=106517), A("Dry Cleaning", 68, l=271714),
    A("Beach Fossils", 66, l=1157961), A("Water From Your Eyes", 62, l=228802),
    A("French Police", 57, l=302874),
    A("RANCŒUR", 56, ["post-punk / darkwave", "punk / garage"], ["punk", "cold oi", "french"], 2142),
    A("Tha God Fahim", 56, ["hip-hop / rap"], ["rap", "hip-hop", "alternative rap"], 67971),
    A("Westside Cowboy", 55, ["indie rock", "folk / singer-songwriter"], ["indie rock", "alt-country", "americana"], 136792),
    A("A$AP Rocky", 52, l=3661736), A("Sault", 49, l=653381),
    A("Jansug Kakhidze & Grand Symphony Orchestra of All-Union National Radio Service and Central Television Networks",
      48, ["other"], ["classical"], 9),
    A("Syndrome 81", 47, l=11735),
    A("Peel Dream Magazine", 46, ["indie rock", "shoegaze / dream pop"], ["indie pop", "dream pop", "shoegaze"], 164709),
    A("Bar Italia", 45, l=285762, owns=True), A("Cola", 44, l=181658),
]
for a in d["yearGenres"]["2025"]["artists"]:
    if a["n"] == "Bar Italia":
        a["owns"] = True
g = {}
for a in y26:
    for f in a["f"]:
        g[f] = g.get(f, 0) + a["p"]
d["yearGenres"]["2026"] = {"genres": g, "artists": y26}

d["tracks"]["2026"] = [{"artist": a, "name": n, "plays": c} for a, n, c in [
    ("Katie Tupper", "Disappear", 16), ("Ulrika Spacek", "Picto", 14),
    ("Doechii", "girl, get up. (Feat. SZA)", 13), ("Dove Ellis", "Heaven Has No Wings", 13),
    ("A$AP Rocky", "Punk Rocky", 12), ("Geologist", "Government Job", 12),
    ("Katie Alice Greer", "Expo '70", 12), ("Pullman", "Kabul", 12),
    ("Wesley Joseph", "Peace Of Mind", 12), ("Djo", "Grime Of The World", 11)]]

# multiYear: every artist in two or more yearly top 15s
my = {}
for y, yd in sorted(d["yearGenres"].items()):
    for a in yd["artists"]:
        my.setdefault(a["n"], {"y": {}, "f": a["f"]})["y"][y] = a["p"]
d["multiYear"] = {k: v for k, v in my.items() if len(v["y"]) >= 2}

# Deep cuts: under 50,000 listeners. Listener counts under 100 come from
# credit-string artist names (the Kakhidze recording), so they stay out.
gems = {}
for y, yd in d["yearGenres"].items():
    for a in yd["artists"]:
        if 100 <= a["l"] < 50000:
            e = gems.setdefault(a["n"], {"name": a["n"], "listeners": a["l"], "your_plays": 0,
                                        "tags": a["t"][:3], "years": [], "families": a["f"]})
            e["your_plays"] += a["p"]; e["years"].append(int(y)); e["listeners"] = a["l"]
d["obscureGems"] = sorted(gems.values(), key=lambda e: e["listeners"])

for f in d["funFacts"]:
    if f["type"] == "classical_outlier":
        f["data"] = {"name": "Hilary Hahn", "year": 2008, "plays": 114,
                     "detail": "Joined in 2026 by a Jansug Kakhidze recording of Khachaturian's 'Gayane'"}
    if f["type"] == "deepest_devotion":
        top = max(d["obscureGems"], key=lambda e: e["your_plays"] / e["listeners"])
        f["data"] = {"name": top["name"], "your_plays": top["your_plays"], "listeners": top["listeners"]}

if not any(v["artist"] == "Bar Italia" for v in d["vinyl"]["inTop"]):
    d["vinyl"]["inTop"].append({"artist": "Bar Italia", "album": "Tracey Denim", "year_released": 2023,
                                "date_added": "2025-11-24", "years_in_top": ["2025", "2026"],
                                "total_plays": 131, "format": "vinyl"})

p.write_text(json.dumps(d, ensure_ascii=False))
print("ok", len(d["multiYear"]), [ (g["name"], g["listeners"]) for g in d["obscureGems"]][:4],
      [f for f in d["funFacts"] if f["type"] == "deepest_devotion"])
