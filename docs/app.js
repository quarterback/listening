/* listening.ronbronson.com
   Vanilla JS and D3. Every string from data goes in through textContent. */

(function () {
  'use strict';

  // ── Colorway switcher ─────────────────────────────
  var root = document.documentElement;
  var swatches = document.querySelectorAll('[data-set-theme]');
  function currentTheme() {
    if (root.dataset.theme) return root.dataset.theme;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  function syncSwatches() {
    var t = currentTheme();
    swatches.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.setTheme === t)); });
  }
  swatches.forEach(function (b) {
    b.addEventListener('click', function () {
      root.dataset.theme = b.dataset.setTheme;
      try { localStorage.setItem('listening-theme', b.dataset.setTheme); } catch (e) {}
      syncSwatches();
    });
  });
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', syncSwatches);
  syncSwatches();

  // ── Helpers ───────────────────────────────────────
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  }
  function fmt(n) { return Number(n).toLocaleString('en-US'); }

  // ── Audio previews (iTunes Search API) ────────────
  var audioEl = document.getElementById('global-audio');
  var currentBtn = null;
  function setKnob(btn, state) {
    var knob = btn.querySelector('.knob');
    if (!knob) return;
    knob.textContent = state === 'playing' ? '❚❚' : state === 'loading' ? '···' : '▶';
  }
  function stop() {
    if (!currentBtn) return;
    currentBtn.setAttribute('aria-pressed', 'false');
    setKnob(currentBtn, 'idle');
    currentBtn = null;
  }
  function playPreview(artist, track, btn) {
    if (currentBtn === btn) { audioEl.pause(); stop(); return; }
    stop();
    setKnob(btn, 'loading');
    fetch('https://itunes.apple.com/search?term=' + encodeURIComponent(artist + ' ' + track) + '&limit=1&entity=song')
      .then(function (r) { return r.json(); })
      .then(function (data) {
        var hit = (data.results || [])[0];
        if (hit && hit.previewUrl) {
          audioEl.src = hit.previewUrl;
          audioEl.play();
          btn.setAttribute('aria-pressed', 'true');
          setKnob(btn, 'playing');
          currentBtn = btn;
        } else {
          setKnob(btn, 'idle');
          btn.querySelector('.play-text').textContent = 'No preview found';
        }
      })
      .catch(function () { setKnob(btn, 'idle'); });
  }
  audioEl.addEventListener('ended', stop);

  function playButton(artist, track, label) {
    var btn = el('button', 'play');
    btn.type = 'button';
    btn.setAttribute('aria-pressed', 'false');
    btn.setAttribute('aria-label', 'Play a preview of ' + track + ' by ' + artist);
    var knob = el('span', 'knob', '▶');
    knob.setAttribute('aria-hidden', 'true');
    btn.appendChild(knob);
    btn.appendChild(el('span', 'play-text', label || ''));
    btn.addEventListener('click', function () { playPreview(artist, track, btn); });
    return btn;
  }

  // ── Tooltip, rendered in the top layer when popover exists ──
  var tip = document.getElementById('tooltip');
  var canPopover = typeof tip.showPopover === 'function';
  function showTip(evt, nodes) {
    tip.replaceChildren.apply(tip, nodes);
    if (!tip.classList.contains('is-open')) {
      tip.classList.add('is-open');
      if (canPopover) { try { tip.showPopover(); } catch (e) {} }
    }
    var x = Math.min(evt.clientX + 14, window.innerWidth - tip.offsetWidth - 12);
    var y = Math.min(evt.clientY + 14, window.innerHeight - tip.offsetHeight - 12);
    tip.style.left = Math.max(8, x) + 'px';
    tip.style.top = Math.max(8, y) + 'px';
  }
  function hideTip() {
    tip.classList.remove('is-open');
    if (canPopover) { try { tip.hidePopover(); } catch (e) {} }
  }
  function tipLine(text, bold, swatchColor) {
    var line = el('div');
    if (swatchColor) { var i = el('i'); i.style.background = swatchColor; line.appendChild(i); }
    line.appendChild(bold ? el('b', null, text) : document.createTextNode(text));
    return line;
  }

  // ── Genre groups: eight validated hues plus gray ──
  var GROUPS = [
    { key: 'indie', short: 'Indie rock',    label: 'Indie rock',                           color: 'var(--g-indie)' },
    { key: 'folk', short: 'Folk',     label: 'Folk and singer-songwriter',           color: 'var(--g-folk)' },
    { key: 'soul', short: 'Soul and R&B',     label: 'Soul and R&B',                         color: 'var(--g-soul)' },
    { key: 'hiphop', short: 'Hip-hop',   label: 'Hip-hop',                              color: 'var(--g-hiphop)' },
    { key: 'shoegaze', short: 'Shoegaze', label: 'Shoegaze, dream pop and post-rock',    color: 'var(--g-shoegaze)' },
    { key: 'jazz', short: 'Jazz',     label: 'Jazz',                                 color: 'var(--g-jazz)' },
    { key: 'postpunk', short: 'Post-punk', label: 'Post-punk and darkwave',               color: 'var(--g-postpunk)' },
    { key: 'loud', short: 'Post-hardcore and punk',     label: 'Post-hardcore, emo, punk and metal',   color: 'var(--g-loud)' },
    { key: 'other', short: 'Everything else',    label: 'Electronic, classical and the rest',   color: 'var(--g-other)' }
  ];
  var FAMILY_TO_GROUP = {
    'indie rock': 'indie', 'folk / singer-songwriter': 'folk', 'soul / r&b': 'soul',
    'hip-hop / rap': 'hiphop', 'shoegaze / dream pop': 'shoegaze', 'post-rock': 'shoegaze',
    'jazz': 'jazz', 'post-punk / darkwave': 'postpunk', 'post-hardcore / emo': 'loud',
    'punk / garage': 'loud', 'metal / heavy': 'loud', 'electronic / ambient': 'other', 'other': 'other'
  };
  var GROUP = {};
  GROUPS.forEach(function (g) { GROUP[g.key] = g; });
  function groupsOf(families) {
    var seen = [];
    (families || []).forEach(function (f) {
      var g = FAMILY_TO_GROUP[f] || 'other';
      if (seen.indexOf(g) === -1) seen.push(g);
    });
    return seen.length ? seen : ['other'];
  }
  function groupColor(families) { return GROUP[groupsOf(families)[0]].color; }
  function genreText(families) { return groupsOf(families).map(function (g) { return GROUP[g].label.toLowerCase(); }).join(', '); }

  // ── Now listening, live from Last.fm ──────────────
  (function () {
    var box = document.getElementById('now');
    fetch('https://ws.audioscrobbler.com/2.0/?method=user.getrecenttracks&user=statechampion&limit=1&api_key=4f1d49f394a1567717e2c9049947d004&format=json')
      .then(function (r) { return r.json(); })
      .then(function (data) {
        var t = ((data.recenttracks || {}).track || [])[0];
        if (!t) return;
        var img = (t.image || []).filter(function (i) { return i.size === 'large' && i['#text']; })[0];
        if (img) {
          var im = el('img');
          im.src = img['#text'];
          im.alt = '';
          box.appendChild(im);
        }
        var info = el('div');
        info.appendChild(el('div', 'now-label', 'Now listening'));
        info.appendChild(el('div', 'now-track', t.name));
        info.appendChild(el('div', 'now-artist', t.artist['#text']));
        box.appendChild(info);
        box.classList.add('loaded');
        var hero = document.querySelector('.hero');
        if (hero && 'IntersectionObserver' in window) {
          new IntersectionObserver(function (entries) {
            box.classList.toggle('pinned', !entries[0].isIntersecting);
          }).observe(hero);
        }
      })
      .catch(function () {});
  })();

  // ── Data ──────────────────────────────────────────
  fetch('viz_data.json')
    .then(function (r) { return r.json(); })
    .then(render)
    .catch(function (err) { console.error('viz_data.json did not load', err); });

  function render(DATA) {
    var years = Object.keys(DATA.yearGenres).sort();
    document.getElementById('stat-vinyl').textContent = fmt(DATA.vinyl.totalVinyl);

    // ── The Records ──
    (function () {
      var list = document.getElementById('album-grid');
      (DATA.memorableAlbums || []).forEach(function (a) {
        var li = el('li', 'sleeve');
        if (a.cover) {
          var img = el('img');
          img.src = a.cover; img.alt = 'Cover of ' + a.input_album + ' by ' + a.input_artist; img.loading = 'lazy';
          li.appendChild(img);
        } else {
          li.appendChild(el('div', 'blank'));
        }
        li.appendChild(el('div', 'sleeve-artist', a.input_artist));
        li.appendChild(el('div', 'sleeve-title', a.input_album));
        if (a.preview_track) li.appendChild(playButton(a.input_artist, a.preview_track, a.preview_track));
        list.appendChild(li);
      });
    })();

    // ── The Foundation eras ──
    (function () {
      var list = document.getElementById('eras-list');
      var nav = document.getElementById('era-tabs');
      if (!DATA.eras) return;
      var blocks = [];
      var tabs = [];
      DATA.eras.forEach(function (era, idx) {
        var block = el('article', 'era');
        block.id = 'era-' + era.id;
        block.appendChild(el('h3', null, era.title));
        block.appendChild(el('p', null, era.text));
        if (era.albums && era.albums.length) {
          var ul = el('ul', 'era-albums');
          era.albums.forEach(function (a) {
            var li = el('li', 'sleeve');
            if (a.cover) {
              var img = el('img');
              img.src = a.cover; img.alt = 'Cover of ' + a.album + ' by ' + a.artist; img.loading = 'lazy';
              li.appendChild(img);
            }
            li.appendChild(el('div', 'sleeve-artist', a.artist));
            li.appendChild(el('div', 'sleeve-title', a.album));
            if (a.preview_track) li.appendChild(playButton(a.artist, a.preview_track, a.preview_track.length > 28 ? a.preview_track.slice(0, 26) + '…' : a.preview_track));
            ul.appendChild(li);
          });
          block.appendChild(ul);
        }
        list.appendChild(block);
        blocks.push(block);

        var tab = el('button', 'era-tab', era.title);
        tab.type = 'button';
        tab.setAttribute('aria-controls', block.id);
        tab.addEventListener('click', function () { pick(idx); });
        nav.appendChild(tab);
        tabs.push(tab);
      });
      function pick(i) {
        blocks.forEach(function (b, j) { b.hidden = i !== j; });
        tabs.forEach(function (t, j) { t.setAttribute('aria-pressed', String(i === j)); });
      }
      pick(0);
    })();

    // ── Plays per year ──
    (function () {
      var totals = DATA.yearTotals || {};
      var ys = Object.keys(totals).sort();
      var W = 1040, H = 380, m = { t: 40, r: 8, b: 30, l: 8 };
      var svg = d3.select('#year-chart').attr('viewBox', '0 0 ' + W + ' ' + H);
      var x = d3.scaleBand().domain(ys).range([m.l, W - m.r]).paddingInner(0.18);
      var max = d3.max(ys, function (y) { return totals[y]; });
      var yS = d3.scaleLinear().domain([0, max]).range([H - m.b, m.t]);
      var peak = ys.reduce(function (a, b) { return totals[b] > totals[a] ? b : a; });
      function topRounded(x0, y0, w, h, r) {
        r = Math.min(r, w / 2, h);
        return 'M' + x0 + ',' + (y0 + h) + 'V' + (y0 + r) + 'Q' + x0 + ',' + y0 + ' ' + (x0 + r) + ',' + y0 +
          'H' + (x0 + w - r) + 'Q' + (x0 + w) + ',' + y0 + ' ' + (x0 + w) + ',' + (y0 + r) + 'V' + (y0 + h) + 'Z';
      }
      var topBy = {};
      years.forEach(function (y) { topBy[y] = DATA.yearGenres[y].artists[0]; });
      var g = svg.append('g');
      ys.forEach(function (y) {
        var bx = x(y), by = yS(totals[y]), bh = H - m.b - by;
        g.append('path').attr('class', 'year-bar' + (y === peak ? ' is-peak' : ''))
          .attr('d', topRounded(bx, by, x.bandwidth(), bh, 4));
        g.append('rect').attr('class', 'bump-hit').attr('x', bx).attr('y', m.t).attr('width', x.bandwidth()).attr('height', H - m.b - m.t)
          .on('mousemove', function (evt) {
            var top = topBy[y];
            showTip(evt, [tipLine(y, true), tipLine(fmt(totals[y]) + ' plays'), tipLine(top ? 'Top artist: ' + top.n : '')]);
          })
          .on('mouseleave', hideTip);
        g.append('text').attr('class', 'axis-label').attr('x', bx + x.bandwidth() / 2).attr('y', H - 10)
          .attr('text-anchor', 'middle').text('’' + y.slice(2));
      });
      function note(y, text, anchor) {
        var nx = anchor === 'end' ? x(y) + x.bandwidth() : x(y) + x.bandwidth() / 2;
        svg.append('text').attr('class', 'chart-note').attr('x', nx).attr('y', yS(totals[y]) - 10)
          .attr('text-anchor', anchor || 'middle').text(text);
      }
      note(peak, fmt(totals[peak]));
      var last = ys[ys.length - 1];
      note(last, fmt(totals[last]));
      note('2009', fmt(totals['2009']));

      var tbody = document.querySelector('#year-table tbody');
      ys.forEach(function (y) {
        var tr = el('tr');
        tr.appendChild(el('td', null, y));
        tr.appendChild(el('td', null, fmt(totals[y])));
        tr.appendChild(el('td', null, topBy[y] ? topBy[y].n : ''));
        tbody.appendChild(tr);
      });
    })();

    // ── All-time leaderboard ──
    (function () {
      var ol = document.getElementById('leaderboard');
      var list = (DATA.allTime || {}).artists || [];
      var max = list.length ? list[0][1] : 1;
      list.forEach(function (row) {
        var li = el('li');
        li.appendChild(el('span', 'lb-name', row[0]));
        var bar = el('span', 'lb-bar');
        var fill = el('span', 'lb-fill');
        fill.style.display = 'block';
        fill.style.inlineSize = (row[1] / max * 82) + '%';
        bar.appendChild(fill);
        var val = el('span', 'lb-val', fmt(row[1]));
        val.style.insetInlineStart = (row[1] / max * 82) + '%';
        bar.appendChild(val);
        li.appendChild(bar);
        ol.appendChild(li);
      });
    })();

    // ── Genre stream ──
    var shares = years.map(function (y) {
      var row = { year: y };
      GROUPS.forEach(function (g) { row[g.key] = 0; });
      DATA.yearGenres[y].artists.forEach(function (a) {
        var gs = groupsOf(a.f);
        gs.forEach(function (g) { row[g] += a.p / gs.length; });
      });
      var total = GROUPS.reduce(function (s, g) { return s + row[g.key]; }, 0) || 1;
      GROUPS.forEach(function (g) { row[g.key] = row[g.key] / total; });
      return row;
    });

    (function () {
      var W = 1200, H = 440, m = { t: 16, r: 24, b: 34, l: 24 };
      var svg = d3.select('#stream-chart').attr('viewBox', '0 0 ' + W + ' ' + H);
      var keys = GROUPS.map(function (g) { return g.key; });
      var series = d3.stack().keys(keys).offset(d3.stackOffsetWiggle).order(d3.stackOrderNone)(shares);
      var x = d3.scalePoint().domain(years).range([m.l, W - m.r]);
      var y = d3.scaleLinear()
        .domain([d3.min(series, function (s) { return d3.min(s, function (d) { return d[0]; }); }),
                 d3.max(series, function (s) { return d3.max(s, function (d) { return d[1]; }); })])
        .range([H - m.b, m.t]);
      var area = d3.area().x(function (d, i) { return x(years[i]); })
        .y0(function (d) { return y(d[0]); }).y1(function (d) { return y(d[1]); }).curve(d3.curveCatmullRom.alpha(0.5));

      svg.selectAll('.stream-area').data(series).join('path')
        .attr('class', 'stream-area').attr('d', area)
        .style('fill', function (d) { return GROUP[d.key].color; })
        .on('mousemove', function (evt, d) {
          var mx = d3.pointer(evt)[0];
          var yr = years.reduce(function (a, b) { return Math.abs(x(b) - mx) < Math.abs(x(a) - mx) ? b : a; });
          var row = shares[years.indexOf(yr)];
          var nodes = [tipLine(GROUP[d.key].label + ', ' + yr, true, GROUP[d.key].color),
                       tipLine(Math.round(row[d.key] * 100) + '% of the top 15')];
          DATA.yearGenres[yr].artists.forEach(function (a) {
            if (groupsOf(a.f).indexOf(d.key) !== -1) nodes.push(tipLine(a.n + ' · ' + a.p));
          });
          showTip(evt, nodes);
        })
        .on('mouseleave', hideTip);

      // Direct labels on each band at its widest year, when the band is wide enough to hold one.
      var placed = [];
      series.forEach(function (s) {
        var order = s.map(function (d, i) { return i; })
          .filter(function (i) { return i > 1 && i < s.length - 2; })
          .sort(function (a, b) { return (s[b][1] - s[b][0]) - (s[a][1] - s[a][0]); });
        for (var k = 0; k < order.length; k++) {
          var i = order[k];
          if (y(s[i][0]) - y(s[i][1]) < 26) return;
          var text = GROUP[s.key].short;
          var w = text.length * 7.4 + 12, cx = x(years[i]), cy = (y(s[i][0]) + y(s[i][1])) / 2;
          var box = { l: cx - w / 2, r: cx + w / 2, t: cy - 10, b: cy + 10 };
          var hit = placed.some(function (p) { return box.l < p.r && box.r > p.l && box.t < p.b && box.b > p.t; });
          if (hit) continue;
          placed.push(box);
          svg.append('text').attr('class', 'stream-label').attr('x', cx).attr('y', cy).attr('dy', '0.35em')
            .attr('text-anchor', 'middle').text(text);
          return;
        }
      });

      svg.append('g').selectAll('text').data(years).join('text')
        .attr('class', 'axis-label').attr('x', function (d) { return x(d); }).attr('y', H - 8)
        .attr('text-anchor', 'middle').text(function (d) { return '’' + d.slice(2); });

      var legend = document.getElementById('stream-legend');
      GROUPS.forEach(function (g) {
        var li = el('li');
        var sw = el('i'); sw.style.background = g.color;
        li.appendChild(sw);
        li.appendChild(document.createTextNode(g.label));
        legend.appendChild(li);
      });

      var table = document.getElementById('genre-table');
      var thead = el('thead'), hr = el('tr');
      hr.appendChild(el('th', null, 'Year'));
      GROUPS.forEach(function (g) { var th = el('th', null, g.label); th.scope = 'col'; hr.appendChild(th); });
      thead.appendChild(hr); table.appendChild(thead);
      var tb = el('tbody');
      shares.forEach(function (row) {
        var tr = el('tr');
        tr.appendChild(el('td', null, row.year));
        GROUPS.forEach(function (g) { tr.appendChild(el('td', null, Math.round(row[g.key] * 100) + '%')); });
        tb.appendChild(tr);
      });
      table.appendChild(tb);
    })();

    // ── Over the years ──
    (function () {
      var entries = Object.entries(DATA.multiYear)
        .filter(function (e) { return Object.keys(e[1].y).length >= 2; })
        .sort(function (a, b) {
          var ay = Object.keys(a[1].y).sort(), by = Object.keys(b[1].y).sort();
          return by.length - ay.length || ay[0].localeCompare(by[0]);
        })
        .slice(0, 30);
      var rowH = 24, W = 1200, m = { t: 8, r: 24, b: 34, l: 190 };
      var H = m.t + m.b + entries.length * rowH;
      var svg = d3.select('#bump-chart').attr('viewBox', '0 0 ' + W + ' ' + H);
      var x = d3.scalePoint().domain(years).range([m.l + 10, W - m.r]);
      entries.forEach(function (e, i) {
        var name = e[0], d = e[1];
        var cy = m.t + i * rowH + rowH / 2;
        var pts = Object.keys(d.y).sort().map(function (yr) { return { year: yr, plays: d.y[yr] }; });
        var color = groupColor(d.f);
        var row = svg.append('g').attr('class', 'bump-row');
        row.append('line').attr('class', 'bump-line').attr('x1', x(pts[0].year)).attr('x2', x(pts[pts.length - 1].year))
          .attr('y1', cy).attr('y2', cy).style('stroke', color);
        pts.forEach(function (p) {
          row.append('circle').attr('class', 'bump-dot').attr('cx', x(p.year)).attr('cy', cy)
            .attr('r', Math.max(4, Math.min(9, Math.sqrt(p.plays) / 2))).style('fill', color);
        });
        row.append('text').attr('class', 'bump-name').attr('x', m.l - 4).attr('y', cy).attr('dy', '0.35em')
          .attr('text-anchor', 'end').text(name);
        row.append('rect').attr('class', 'bump-hit').attr('x', 0).attr('y', cy - rowH / 2).attr('width', W).attr('height', rowH)
          .on('mousemove', function (evt) {
            var total = pts.reduce(function (s, p) { return s + p.plays; }, 0);
            var nodes = [tipLine(name, true, color), tipLine(genreText(d.f)),
                         tipLine(fmt(total) + ' plays in ' + pts.length + ' top-15 years')];
            pts.forEach(function (p) { nodes.push(tipLine(p.year + ': ' + p.plays)); });
            showTip(evt, nodes);
          })
          .on('mouseleave', hideTip);
      });
      svg.append('g').selectAll('text').data(years).join('text')
        .attr('class', 'axis-label').attr('x', function (d) { return x(d); }).attr('y', H - 10)
        .attr('text-anchor', 'middle').text(function (d) { return '’' + d.slice(2); });

      // The lifers: longest spans from first to last top-15 year.
      var box = document.getElementById('lifers-callout');
      var lifers = Object.entries(DATA.multiYear).map(function (e) {
        var ks = Object.keys(e[1].y).sort();
        var total = ks.reduce(function (s, k) { return s + e[1].y[k]; }, 0);
        return { name: e[0], count: ks.length, first: ks[0], last: ks[ks.length - 1], total: total };
      }).filter(function (a) { return a.count >= 4; })
        .sort(function (a, b) { return b.count - a.count || b.total - a.total; }).slice(0, 8);
      if (!lifers.length) return;
      box.appendChild(el('h3', null, 'Most years in my top 15'));
      var ul = el('ul', 'rows');
      lifers.forEach(function (a) {
        var li = el('li');
        li.appendChild(el('span', 'row-name', a.name));
        li.appendChild(el('span', 'row-num', a.first + ' to ' + a.last));
        li.appendChild(el('span', 'row-meta', 'Top 15 in ' + a.count + ' years, ' + fmt(a.total) + ' plays in those years'));
        ul.appendChild(li);
      });
      box.appendChild(ul);
    })();

    // ── Top songs by year ──
    (function () {
      var picker = document.getElementById('year-picker');
      var list = document.getElementById('tracks-grid');
      var btns = [];
      function show(year) {
        btns.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.year === year)); });
        list.replaceChildren();
        document.getElementById('songs-year').textContent = year;
        list.setAttribute('aria-label', 'Top songs of ' + year);
        (DATA.tracks[year] || []).slice(0, 5).forEach(function (t) {
          var li = el('li');
          li.appendChild(playButton(t.artist, t.name, ''));
          var name = el('span', 'song-name', t.name);
          name.appendChild(el('span', 'song-artist', t.artist));
          li.appendChild(name);
          li.appendChild(el('span', 'song-plays', t.plays + ' plays'));
          var watch = el('button', 'watch-btn');
          watch.type = 'button';
          watch.setAttribute('aria-label', 'Watch the music video for ' + t.name + ' by ' + t.artist);
          watch.appendChild(el('span', 'watch-text', 'Watch'));
          watch.addEventListener('click', function () {
            if (window.watchVideo) window.watchVideo(t.artist, t.name, t.plays, year, watch);
          });
          li.appendChild(watch);
          list.appendChild(li);
        });
      }
      years.forEach(function (y) {
        if (!DATA.tracks[y] || !DATA.tracks[y].length) return;
        var b = el('button', 'year-btn', y);
        b.type = 'button';
        b.dataset.year = y;
        b.addEventListener('click', function () { show(y); });
        picker.appendChild(b);
        btns.push(b);
      });
      show('2019');
    })();

    // ── Out of heavy rotation ──
    (function () {
      var ul = document.getElementById('fallen-grid');
      var byArtist = {};
      years.forEach(function (y) {
        DATA.yearGenres[y].artists.forEach(function (a) {
          if (!byArtist[a.n]) byArtist[a.n] = { plays: {}, f: a.f };
          byArtist[a.n].plays[y] = a.p;
        });
      });
      var recent = years.slice(-5);
      var thisYear = parseInt(years[years.length - 1], 10);
      var out = [];
      Object.keys(byArtist).forEach(function (n) {
        var p = byArtist[n].plays, ks = Object.keys(p);
        var total = 0, peakY = null, peak = 0, lastY = ks.sort()[ks.length - 1], recentPlays = 0;
        ks.forEach(function (k) {
          total += p[k];
          if (recent.indexOf(k) !== -1) recentPlays += p[k];
          if (p[k] > peak) { peak = p[k]; peakY = k; }
        });
        if (total >= 150 && recentPlays === 0 && peak >= 50 && thisYear - parseInt(lastY, 10) >= 4) {
          out.push({ n: n, f: byArtist[n].f, total: total, peak: peak, peakY: peakY, lastY: lastY, count: ks.length });
        }
      });
      out.sort(function (a, b) { return b.total - a.total; }).slice(0, 12).forEach(function (a) {
        var li = el('li');
        var name = el('span', 'row-name');
        var sw = el('i'); sw.style.background = groupColor(a.f); sw.setAttribute('aria-hidden', 'true');
        name.appendChild(sw); name.appendChild(document.createTextNode(a.n));
        li.appendChild(name);
        li.appendChild(el('span', 'row-num', 'Peak ' + a.peakY));
        li.appendChild(el('span', 'row-meta', a.peak + ' plays at the peak, last in the top 15 in ' + a.lastY + ', ' + fmt(a.total) + ' plays across ' + a.count + (a.count === 1 ? ' year' : ' years')));
        ul.appendChild(li);
      });
    })();

    // ── One-song artists ──
    (function () {
      var ul = document.getElementById('one-song-list');
      var songs = {}, totals = {};
      years.forEach(function (y) {
        DATA.yearGenres[y].artists.forEach(function (a) { totals[a.n] = (totals[a.n] || 0) + a.p; });
        (DATA.tracks[y] || []).forEach(function (t) {
          songs[t.artist] = songs[t.artist] || {};
          songs[t.artist][t.name] = (songs[t.artist][t.name] || 0) + t.plays;
        });
      });
      var out = [];
      Object.keys(songs).forEach(function (artist) {
        var names = Object.keys(songs[artist]);
        if (names.length === 1 && (totals[artist] || 0) >= 50) out.push({ artist: artist, song: names[0], plays: songs[artist][names[0]] });
      });
      out.sort(function (a, b) { return b.plays - a.plays; }).slice(0, 15).forEach(function (a) {
        var li = el('li');
        li.appendChild(playButton(a.artist, a.song, ''));
        var name = el('span', 'song-name', a.song);
        name.appendChild(el('span', 'song-artist', a.artist));
        li.appendChild(name);
        li.appendChild(el('span', 'song-plays', a.plays + ' plays'));
        ul.appendChild(li);
      });
    })();

    // ── Same year, different universe ──
    (function () {
      var ul = document.getElementById('contrast-grid');
      years.forEach(function (year) {
        var artists = DATA.yearGenres[year].artists, best = null, maxD = 0;
        for (var i = 0; i < artists.length; i++) {
          for (var j = i + 1; j < artists.length; j++) {
            var a = artists[i], b = artists[j];
            var shared = a.f.filter(function (f) { return b.f.indexOf(f) !== -1; }).length;
            var dist = new Set(a.f.concat(b.f)).size - shared;
            if (dist > maxD || (dist === maxD && best && a.p + b.p > best[0].p + best[1].p)) { maxD = dist; best = [a, b]; }
          }
        }
        if (!best || maxD < 2) return;
        var li = el('li');
        li.appendChild(el('span', 'pair-year', year));
        var names = el('span', 'pair-names');
        names.appendChild(document.createTextNode(best[0].n));
        names.appendChild(el('span', 'with', 'with'));
        names.appendChild(document.createTextNode(best[1].n));
        names.appendChild(el('span', 'pair-genres', genreText(best[0].f) + ' / ' + genreText(best[1].f)));
        li.appendChild(names);
        ul.appendChild(li);
      });
    })();

    // ── The Shelf ──
    (function () {
      var ul = document.getElementById('vinyl-grid');
      DATA.vinyl.inTop.slice().sort(function (a, b) { return b.total_plays - a.total_plays; }).forEach(function (v) {
        var li = el('li');
        li.appendChild(el('span', 'row-name', v.album));
        var meta = [v.artist];
        var fmtName = v.format || (v.date_added === 'bandcamp' ? 'digital' : v.date_added === 'cd' ? 'CD' : 'vinyl');
        meta.push(fmtName === 'cd' ? 'CD' : fmtName);
        if (v.total_plays > 0) meta.push(fmt(v.total_plays) + ' plays');
        if (v.years_in_top && v.years_in_top.length) meta.push('top 15 in ' + v.years_in_top.join(', '));
        li.appendChild(el('span', 'row-meta', meta.join(' · ')));
        ul.appendChild(li);
      });
    })();

    // ── Deep cuts ──
    (function () {
      var ul = document.getElementById('obscure-list');
      DATA.obscureGems.forEach(function (g) {
        var li = el('li');
        var name = el('span', 'row-name');
        var sw = el('i'); sw.style.background = groupColor(g.families); sw.setAttribute('aria-hidden', 'true');
        name.appendChild(sw); name.appendChild(document.createTextNode(g.name));
        li.appendChild(name);
        li.appendChild(el('span', 'row-num', fmt(g.listeners) + ' listeners'));
        li.appendChild(el('span', 'row-meta', g.your_plays + ' of my plays · ' + g.tags.join(', ') + ' · top 15 in ' + g.years.join(', ')));
        ul.appendChild(li);
      });
    })();

    // ── Records and outliers ──
    (function () {
      var dl = document.getElementById('facts-grid');
      var LABELS = {
        biggest_obsession: 'Most plays in one year',
        longest_running: 'Longest span in my top 15',
        classical_outlier: 'Classical in my top 15',
        deepest_devotion: 'Most plays per listener worldwide',
        widest_year: 'Most genres in one year'
      };
      DATA.funFacts.forEach(function (f) {
        var d = f.data, value, detail;
        if (f.type === 'biggest_obsession') { value = d.name; detail = d.plays + ' plays in ' + d.year; }
        else if (f.type === 'longest_running') { value = d.name; detail = d.years + ' years between ' + d.span.replace('-', ' and '); }
        else if (f.type === 'classical_outlier') { value = d.name; detail = d.plays + ' plays in ' + d.year + '. ' + d.detail + '.'; }
        else if (f.type === 'deepest_devotion') { value = d.name; detail = d.your_plays + ' of my plays, ' + fmt(d.listeners) + ' listeners worldwide'; }
        else if (f.type === 'widest_year') { value = d.year; detail = d.families + ' genre families in one top 15'; }
        else return;
        var wrap = el('div');
        wrap.appendChild(el('dt', null, LABELS[f.type]));
        wrap.appendChild(el('dd', 'fact-value', value));
        wrap.appendChild(el('dd', 'fact-detail', detail));
        dl.appendChild(wrap);
      });
    })();
  }
})();
