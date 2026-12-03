/* Cold open: one music video per year, 2005 to now, with a lower third and
   fact bubbles drawn from viz_data.json. Video previews are Apple's 30-second
   music video clips, looked up by track ID through the iTunes Lookup API.
   Also provides window.watchVideo for the Watch buttons in the songs chapter. */

(function () {
  'use strict';

  var CLIP_SECONDS = 18;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  }
  function fmt(n) { return Number(n).toLocaleString('en-US'); }
  function quoted(s) { return '“' + s + '”'; }

  var tv = document.getElementById('tv');
  if (!tv) return;
  var screen = tv.querySelector('.tv-screen');
  var videos = [tv.querySelector('.tv-video-a'), tv.querySelector('.tv-video-b')];
  var bubbleLayer = tv.querySelector('.tv-bubbles');
  var chYear = tv.querySelector('.tv-year');
  var chArtist = tv.querySelector('.tv-artist');
  var chSong = tv.querySelector('.tv-song');
  var chStat = tv.querySelector('.tv-stat');
  var btnSound = tv.querySelector('[data-tv="sound"]');
  var btnPause = tv.querySelector('[data-tv="pause"]');
  var btnNext = tv.querySelector('[data-tv="next"]');
  var btnStart = tv.querySelector('[data-tv="start"]');

  var reel = [];
  var idx = -1;
  var active = 0;
  var paused = reduceMotion;
  var muted = true;
  var onScreen = true;
  var clipTimer = null;
  var bubbleTimers = [];

  function factsFor(item, DATA) {
    var y = item.year;
    var yg = DATA.yearGenres[y];
    var total = (DATA.yearTotals || {})[y];
    var top = yg ? yg.artists[0] : null;
    var song = (DATA.tracks[y] || [])[0];
    var out = [];
    if (total) out.push(fmt(total) + ' plays logged in ' + y + (y === '2026' ? ' so far' : '') + '.');
    if (top) out.push('No. 1 artist of ' + y + ': ' + top.n + ', ' + top.p + ' plays.');
    if (song) out.push('Most-played song: ' + quoted(song.name) + ', ' + song.plays + ' times.');
    if (item.kind === 'artist' && item.vt) out.push('On screen: ' + quoted(item.vt) + '.');
    var gems = (DATA.obscureGems || []).filter(function (g) { return g.years.indexOf(Number(y)) !== -1; });
    if (gems.length) out.push(gems[0].name + ' made my top 15 with ' + fmt(gems[0].listeners) + ' listeners worldwide.');
    if (DATA.multiYear && DATA.multiYear[item.artist]) {
      var n = Object.keys(DATA.multiYear[item.artist].y).length;
      if (n > 1) out.push(item.artist + ' made my top 15 in ' + n + ' different years.');
    }
    return out.slice(0, 3);
  }

  function clearBubbles() {
    bubbleTimers.forEach(clearTimeout);
    bubbleTimers = [];
    bubbleLayer.replaceChildren();
  }
  var SPOTS = [['8%', '14%'], ['52%', '10%'], ['30%', '40%'], ['60%', '36%'], ['12%', '46%']];
  function popBubbles(facts) {
    clearBubbles();
    facts.forEach(function (text, i) {
      bubbleTimers.push(setTimeout(function () {
        if (paused) return;
        var b = el('p', 'tv-bubble', text);
        var spot = SPOTS[(idx + i * 2) % SPOTS.length];
        b.style.insetInlineStart = spot[0];
        b.style.insetBlockStart = spot[1];
        bubbleLayer.appendChild(b);
        // Keep the bubble on screen on narrow and short screens.
        var box = b.getBoundingClientRect(), stage = bubbleLayer.getBoundingClientRect();
        if (box.right > stage.right - 12) b.style.insetInlineStart = Math.max(12, stage.width - box.width - 12) + 'px';
        if (box.bottom > stage.bottom - 12) b.style.insetBlockStart = Math.max(12, stage.height - box.height - 12) + 'px';
        bubbleTimers.push(setTimeout(function () { b.remove(); }, 4200));
      }, 1500 + i * 5200));
    });
  }

  function setChyron(item) {
    chYear.textContent = item.year;
    chArtist.textContent = item.artist;
    var songName = item.kind === 'song' ? item.song : item.vt;
    chSong.textContent = songName ? quoted(songName) : '';
    chStat.textContent = item.kind === 'song'
      ? item.plays + ' plays in ' + item.year
      : 'Top 15 in ' + item.year + ' with ' + item.plays + ' plays';
  }

  function show(next, DATA) {
    if (!reel.length) return;
    idx = (next + reel.length) % reel.length;
    var item = reel[idx];
    var incoming = videos[1 - active];
    var outgoing = videos[active];
    incoming.src = item.url;
    incoming.muted = muted;
    incoming.currentTime = 0;
    var started = function () {
      incoming.classList.add('is-on');
      outgoing.classList.remove('is-on');
      outgoing.pause();
      active = 1 - active;
      setChyron(item);
      screen.setAttribute('aria-label', 'Music video for ' + (item.song || item.vt || item.artist) + ' by ' + item.artist + ', ' + item.year);
      popBubbles(factsFor(item, DATA));
    };
    incoming.addEventListener('playing', started, { once: true });
    if (!paused && onScreen) {
      incoming.play().catch(function () {});
    } else {
      incoming.addEventListener('loadeddata', started, { once: true });
    }
    clearTimeout(clipTimer);
    clipTimer = setTimeout(function () { if (!paused) show(idx + 1, DATA); }, CLIP_SECONDS * 1000);
  }

  function setPaused(p, DATA) {
    paused = p;
    btnPause.setAttribute('aria-pressed', String(p));
    btnPause.textContent = p ? 'Play' : 'Pause';
    tv.classList.toggle('is-paused', p);
    var v = videos[active];
    if (p) {
      v.pause();
      clearTimeout(clipTimer);
      clearBubbles();
    } else {
      v.play().catch(function () {});
      clearTimeout(clipTimer);
      clipTimer = setTimeout(function () { show(idx + 1, DATA); }, Math.max(1, CLIP_SECONDS - v.currentTime) * 1000);
      popBubbles(factsFor(reel[idx], DATA));
    }
  }

  fetch('viz_data.json')
    .then(function (r) { return r.json(); })
    .then(function (DATA) {
      var items = (DATA.videos || []).filter(Boolean);
      if (!items.length) throw new Error('no videos');
      var ids = items.map(function (v) { return v.id; }).join(',');
      return fetch('https://itunes.apple.com/lookup?id=' + ids + '&entity=musicVideo')
        .then(function (r) { return r.json(); })
        .then(function (res) {
          var urls = {};
          (res.results || []).forEach(function (x) { if (x.previewUrl) urls[x.trackId] = x.previewUrl; });
          reel = items.filter(function (v) { return urls[v.id]; })
            .map(function (v) { return Object.assign({ url: urls[v.id] }, v); });
          if (!reel.length) throw new Error('no previews');
          start(DATA);
        });
    })
    .catch(function () { tv.hidden = true; });

  function start(DATA) {
    tv.classList.add('is-ready');
    btnPause.addEventListener('click', function () { setPaused(!paused, DATA); });
    btnNext.addEventListener('click', function () { show(idx + 1, DATA); });
    btnSound.addEventListener('click', function () {
      muted = !muted;
      videos.forEach(function (v) { v.muted = muted; });
      btnSound.setAttribute('aria-pressed', String(!muted));
      btnSound.textContent = muted ? 'Sound on' : 'Sound off';
      if (!muted && paused) setPaused(false, DATA);
    });
    if (btnStart) {
      btnStart.addEventListener('click', function () {
        btnStart.hidden = true;
        setPaused(false, DATA);
      });
      btnStart.hidden = !reduceMotion;
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        onScreen = entries[0].isIntersecting;
        if (!onScreen && !paused) { videos[active].pause(); clearTimeout(clipTimer); clearBubbles(); }
        if (onScreen && !paused && idx !== -1) setPaused(false, DATA);
      }, { threshold: 0.25 }).observe(tv);
    }
    btnPause.textContent = paused ? 'Play' : 'Pause';
    btnPause.setAttribute('aria-pressed', String(paused));
    show(0, DATA);
  }

  // ── Watch buttons in the songs chapter ──
  var dialog = document.getElementById('watch');
  var dVideo = dialog && dialog.querySelector('video');
  var dTitle = dialog && dialog.querySelector('.watch-title');
  var dMeta = dialog && dialog.querySelector('.watch-meta');
  if (dialog) {
    dialog.addEventListener('close', function () { dVideo.pause(); dVideo.removeAttribute('src'); dVideo.load(); });
    dialog.addEventListener('click', function (e) { if (e.target === dialog) dialog.close(); });
    dialog.querySelector('[data-watch="close"]').addEventListener('click', function () { dialog.close(); });
  }
  function norm(s) {
    return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/\(.*?\)|\[.*?\]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  }
  window.watchVideo = function (artist, track, plays, year, btn) {
    if (!dialog) return;
    var label = btn.querySelector('.watch-text');
    label.textContent = 'Finding';
    fetch('https://itunes.apple.com/search?term=' + encodeURIComponent(artist + ' ' + track) + '&entity=musicVideo&limit=5')
      .then(function (r) { return r.json(); })
      .then(function (res) {
        var a = norm(artist).split(' ')[0], t = norm(track).slice(0, 12);
        var hit = (res.results || []).find(function (x) {
          return x.previewUrl && norm(x.artistName).indexOf(a) !== -1 && norm(x.trackName).indexOf(t) === 0;
        });
        if (!hit) { label.textContent = 'No video'; btn.disabled = true; return; }
        label.textContent = 'Watch';
        dTitle.textContent = quoted(track);
        dMeta.textContent = artist + ' · ' + plays + ' plays in ' + year;
        dVideo.src = hit.previewUrl;
        var audio = document.getElementById('global-audio');
        if (audio) audio.pause();
        dialog.showModal();
        dVideo.play().catch(function () {});
      })
      .catch(function () { label.textContent = 'Watch'; });
  };
})();
