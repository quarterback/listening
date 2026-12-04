/* Video Music Cube: one music video per year, 2005 to now, with a lower third
   and fact bubbles. The reel and its facts are inlined in index.html (#vmc-reel)
   so the screen can start before viz_data.json or D3 load. Apple's 30-second
   music video previews and artwork come from one iTunes Lookup request.
   Also provides window.watchVideo for the Watch buttons in the songs chapter. */

(function () {
  'use strict';

  var CLIP_SECONDS = 18;
  var PREP_NEXT_AT = 10;           // seconds into a clip when the next one starts loading
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  }
  function quoted(s) { return '“' + s + '”'; }

  var tv = document.getElementById('tv');
  var reelNode = document.getElementById('vmc-reel');
  if (!tv || !reelNode) return;

  var screen = tv.querySelector('.tv-screen');
  var poster = tv.querySelector('.tv-poster');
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
  var active = 0;          // index into videos[] of the clip on screen
  var prepared = -1;       // reel index loaded into the hidden video
  var paused = reduceMotion;
  var muted = true;
  var onScreen = true;
  var running = false;     // true once a clip has actually started playing
  var clipTimer = null, prepTimer = null;
  var bubbleTimers = [];

  // ── Bubbles ──
  function clearBubbles() {
    bubbleTimers.forEach(clearTimeout);
    bubbleTimers = [];
    bubbleLayer.replaceChildren();
  }
  var SPOTS = [['8%', '14%'], ['52%', '10%'], ['30%', '40%'], ['60%', '36%'], ['12%', '46%']];
  function popBubbles(facts) {
    clearBubbles();
    (facts || []).forEach(function (text, i) {
      bubbleTimers.push(setTimeout(function () {
        if (paused) return;
        var b = el('p', 'tv-bubble', text);
        var spot = SPOTS[(idx + i * 2) % SPOTS.length];
        b.style.insetInlineStart = spot[0];
        b.style.insetBlockStart = spot[1];
        bubbleLayer.appendChild(b);
        // Keep the bubble on screen and clear of the title card and the logo.
        var stage = bubbleLayer.getBoundingClientRect();
        var box = b.getBoundingClientRect();
        if (box.right > stage.right - 12) b.style.insetInlineStart = Math.max(12, stage.width - box.width - 12) + 'px';
        var card = tv.querySelector('.tv-chyron').getBoundingClientRect();
        var floor = card.top - stage.top - 18;          // lowest the bubble's bottom edge may sit
        box = b.getBoundingClientRect();
        if (box.bottom - stage.top > floor) b.style.insetBlockStart = Math.max(12, floor - box.height) + 'px';
        var bug = tv.querySelector('.tv-bug').getBoundingClientRect();
        box = b.getBoundingClientRect();
        if (box.right > bug.left - 8 && box.top < bug.bottom + 8 && box.bottom > bug.top) {
          b.style.insetInlineStart = Math.max(12, bug.left - stage.left - box.width - 16) + 'px';
        }
        bubbleTimers.push(setTimeout(function () { b.remove(); }, 4200));
      }, 1500 + i * 5200));
    });
  }

  // ── Lower third and artwork appear as soon as a clip is chosen ──
  function setChyron(item) {
    chYear.textContent = item.year;
    chArtist.textContent = item.artist;
    var songName = item.kind === 'song' ? item.song : item.vt;
    chSong.textContent = songName ? quoted(songName) : '';
    chStat.textContent = item.kind === 'song'
      ? item.plays + ' plays in ' + item.year
      : 'Top 15 in ' + item.year + ' with ' + item.plays + ' plays';
    tv.classList.add('has-clip');
    screen.setAttribute('aria-label', 'Music video for ' + (item.song || item.vt || item.artist) + ' by ' + item.artist + ', ' + item.year);
    if (item.art) poster.style.backgroundImage = 'url("' + item.art + '")';
  }

  function load(video, i) {
    video.preload = 'auto';
    video.muted = muted;
    video.src = reel[i].url;
    video.load();
  }

  function prepNext() {
    var n = (idx + 1) % reel.length;
    if (prepared === n) return;
    load(videos[1 - active], n);
    prepared = n;
  }

  function armTimers(elapsed) {
    clearTimeout(clipTimer);
    clearTimeout(prepTimer);
    var left = Math.max(1, CLIP_SECONDS - elapsed);
    clipTimer = setTimeout(function () { if (!paused) show(idx + 1); }, left * 1000);
    prepTimer = setTimeout(prepNext, Math.max(0, PREP_NEXT_AT - elapsed) * 1000);
  }

  function show(next) {
    if (!reel.length) return;
    idx = (next + reel.length) % reel.length;
    var item = reel[idx];
    var first = !running && idx === 0 && !videos[active].getAttribute('src');
    var incoming = first ? videos[active] : videos[1 - active];
    var outgoing = first ? null : videos[active];

    if (prepared !== idx || first) load(incoming, idx);
    prepared = -1;
    setChyron(item);
    clearBubbles();
    clearTimeout(clipTimer);
    clearTimeout(prepTimer);

    var onPlaying = function () {
      incoming.classList.add('is-on');
      if (outgoing && outgoing !== incoming) { outgoing.classList.remove('is-on'); outgoing.pause(); }
      active = videos.indexOf(incoming);
      running = true;
      popBubbles(item.facts);
      armTimers(0);
    };
    incoming.addEventListener('playing', onPlaying, { once: true });
    if (!paused && onScreen) incoming.play().catch(function () {});
  }

  function setPaused(p) {
    paused = p;
    btnPause.setAttribute('aria-pressed', String(p));
    btnPause.textContent = p ? 'Play' : 'Pause';
    tv.classList.toggle('is-paused', p);
    var v = videos[active];
    if (p) {
      v.pause();
      clearTimeout(clipTimer);
      clearTimeout(prepTimer);
      clearBubbles();
    } else if (!running) {
      v.play().catch(function () {});     // first clip: its 'playing' handler arms everything
    } else {
      v.play().catch(function () {});
      armTimers(v.currentTime || 0);
      popBubbles(reel[idx].facts);
    }
  }

  // ── Start: one lookup for preview links and artwork ──
  var items;
  try { items = JSON.parse(reelNode.textContent); } catch (e) { items = []; }
  if (!items.length) { tv.hidden = true; return; }

  var ids = items.map(function (v) { return v.id; }).filter(function (v, i, a) { return a.indexOf(v) === i; }).join(',');
  fetch('https://itunes.apple.com/lookup?id=' + ids + '&entity=musicVideo')
    .then(function (r) { return r.json(); })
    .then(function (res) {
      var found = {};
      (res.results || []).forEach(function (x) {
        if (!x.previewUrl) return;
        found[x.trackId] = {
          url: x.previewUrl,
          art: (x.artworkUrl100 || '').replace(/\/\d+x\d+bb\.(jpg|png)$/, '/960x540bb.jpg')
        };
      });
      reel = items.filter(function (v) { return found[v.id]; })
        .map(function (v) { return Object.assign({}, v, found[v.id]); });
      if (!reel.length) throw new Error('no previews');
      start();
    })
    .catch(function () { tv.hidden = true; });

  function start() {
    tv.classList.add('is-ready');
    btnPause.addEventListener('click', function () { setPaused(!paused); });
    btnNext.addEventListener('click', function () { show(idx + 1); });
    btnSound.addEventListener('click', function () {
      muted = !muted;
      videos.forEach(function (v) { v.muted = muted; });
      btnSound.setAttribute('aria-pressed', String(!muted));
      btnSound.textContent = muted ? 'Sound on' : 'Sound off';
      if (!muted && paused) setPaused(false);
    });
    if (btnStart) {
      btnStart.hidden = !reduceMotion;
      btnStart.addEventListener('click', function () { btnStart.hidden = true; setPaused(false); });
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        var was = onScreen;
        onScreen = entries[0].isIntersecting;
        if (was === onScreen || paused || !running) return;
        if (!onScreen) {
          videos[active].pause(); clearTimeout(clipTimer); clearTimeout(prepTimer); clearBubbles();
        } else {
          setPaused(false);
        }
      }, { threshold: 0.25 }).observe(tv);
    }
    btnPause.textContent = paused ? 'Play' : 'Pause';
    btnPause.setAttribute('aria-pressed', String(paused));
    show(0);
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
        if (window.vmcPauseRadio) window.vmcPauseRadio();
        dialog.showModal();
        dVideo.play().catch(function () {});
      })
      .catch(function () { label.textContent = 'Watch'; });
  };
})();
