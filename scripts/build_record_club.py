"""Writes the Record Club favorites strip into docs/index.html between the
record-club markers, from scripts/record_club_2026.json, right under the hero.
To refresh: edit the JSON (rank, artist, title, Record Club slug, cover id)
and run python3 scripts/build_record_club.py."""
import html, json, pathlib, re

root = pathlib.Path(__file__).resolve().parent.parent
data = json.loads((root / 'scripts/record_club_2026.json').read_text())
e = lambda s: html.escape(s, quote=True)

rows = []
for a in data['albums']:
    rows.append(
        f'    <li class="rc-a"><a href="https://record.club/releases/albums/{e(a["slug"])}">'
        f'<span class="rc-n">{a["rank"]}</span>'
        f'<img src="https://cdn.rcrd.club/releases/{e(a["cover"])}&amp;width=480" width="480" height="480" '
        f'alt="{e(a["title"])} by {e(a["artist"])}" loading="lazy" decoding="async" '
        f'onerror="this.replaceWith(Object.assign(document.createElement(\'span\'),{{className:\'blank\'}}))">'
        f'<span class="sleeve-artist">{e(a["artist"])}</span><span class="sleeve-title">{e(a["title"])}</span></a></li>')

block = f'''<!-- record-club:start (built by scripts/build_record_club.py) -->
<section class="chapter" id="favorites" aria-labelledby="favorites-title">
  <div class="shell rc-head">
    <h2 id="favorites-title">{e(data["title"])}</h2>
    <p class="rc-meta"><span class="rc-update">{e(data["update"])}</span> <a class="rc-more" href="{e(data["list"])}">See the list on Record Club</a></p>
  </div>
  <ol class="rc-strip" tabindex="0" aria-label="{e(data["title"])}, ranked">
{chr(10).join(rows)}
  </ol>
</section>
<!-- record-club:end -->'''

p = root / 'docs/index.html'
s = p.read_text()
# The strip sits right under the hero, ahead of the intro, as the latest update.
s = re.sub(r'<!-- record-club:start.*?<!-- record-club:end -->\n*', '', s, flags=re.S)
anchor = '<section class="shell prose" id="intro"'
assert s.count(anchor) == 1
s = s.replace(anchor, block + '\n\n' + anchor)
p.write_text(s)
print(len(rows), 'albums written')
