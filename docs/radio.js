/* The Sound Bulletin: latest episodes from Mixcloud's public API, with a baked
   fallback list. The Mixcloud player loads only after a click, so it adds
   nothing to the first page load. */

(function () {
  'use strict';

  var USER = '908RB';
  var FALLBACK = [
    { key: '/908RB/sound-bulletin-freeform-portland-october-28-2026/', name: 'Sound Bulletin - Freeform Portland - October 28, 2026', description: 'Final Episode of Season 2 of Sound Bulletin!', audio_length: 7201 },
    { key: '/908RB/freeform-portland-sound-bulletin-guest-show-october-23-2026/', name: 'Freeform Portland - Sound Bulletin - Guest Show - October 23, 2026', description: 'A special bonus edition of the Sound Bulletin.', audio_length: 7201 },
    { key: '/908RB/sound-bulletin-freeform-portland-october-14-2026/', name: 'Sound Bulletin - Freeform Portland - October 14, 2026', description: '', audio_length: 7201 }
  ];

  var box = document.getElementById('radio-player');
  if (!box) return;
  var dateEl = document.getElementById('radio-date');
  var noteEl = document.getElementById('radio-note');
  var slot = document.getElementById('radio-slot');
  var picker = document.getElementById('radio-episodes');
  var facade = document.getElementById('radio-play');
  var episodes = [];
  var current = 0;

  // AP style months.
  var AP = { jan: 'Jan.', feb: 'Feb.', mar: 'March', apr: 'April', may: 'May', jun: 'June', jul: 'July', aug: 'Aug.', sep: 'Sept.', oct: 'Oct.', nov: 'Nov.', dec: 'Dec.' };

  function label(name) {
    var m = name.match(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+(\d{1,2})[.,]?\s*(\d{4})/i);
    var date = m ? AP[m[1].toLowerCase()] + ' ' + Number(m[2]) + ', ' + m[3] : name;
    var extra = [];
    if (/guest/i.test(name)) extra.push('guest show');
    if (/bonus/i.test(name)) extra.push('bonus show');
    var part = name.match(/\bpt\.?\s*(\d)/i);
    if (part) extra.push('part ' + part[1]);
    return { date: date, short: m ? AP[m[1].toLowerCase()] + ' ' + Number(m[2]) : name, extra: extra.join(', ') };
  }

  function pick(i) {
    current = i;
    var ep = episodes[i];
    var l = label(ep.name);
    dateEl.textContent = l.date + (l.extra ? ' · ' + l.extra : '');
    var mins = Math.round((ep.audio_length || 0) / 60), hrs = Math.round(mins / 60);
    var length = !mins ? '' : mins >= 60 ? hrs + (hrs === 1 ? ' hour' : ' hours') : mins + ' minutes';
    noteEl.textContent = [ep.description, length].filter(Boolean).join(' \u00B7 ');
    Array.prototype.forEach.call(picker.children, function (b, j) { b.setAttribute('aria-pressed', String(i === j)); });
    if (slot.querySelector('iframe')) play();
  }

  function play() {
    var ep = episodes[current];
    var src = 'https://player-widget.mixcloud.com/widget/iframe/?hide_cover=1&mini=1&hide_artwork=1&autoplay=1&feed=' + encodeURIComponent(ep.key);
    var frame = document.createElement('iframe');
    frame.title = 'Sound Bulletin, ' + label(ep.name).date + ', on Mixcloud';
    frame.src = src;
    frame.width = '100%';
    frame.height = '60';
    frame.allow = 'autoplay';
    frame.loading = 'lazy';
    slot.replaceChildren(frame);
    var audio = document.getElementById('global-audio');
    if (audio) audio.pause();
  }

  window.vmcPauseRadio = function () {
    if (slot.querySelector('iframe')) slot.replaceChildren(facade);
  };

  facade.addEventListener('click', play);

  function render(list) {
    episodes = list.slice(0, 6);
    picker.replaceChildren();
    episodes.forEach(function (ep, i) {
      var l = label(ep.name);
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'year-btn';
      b.textContent = l.short + (l.extra ? ' (' + l.extra + ')' : '');
      b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', function () { pick(i); });
      picker.appendChild(b);
    });
    pick(0);
  }

  render(FALLBACK);
  // Load the live list only when the section gets close, to keep the first load light.
  var loaded = false;
  function loadLive() {
    if (loaded) return;
    loaded = true;
    fetch('https://api.mixcloud.com/' + USER + '/cloudcasts/?limit=6')
      .then(function (r) { return r.json(); })
      .then(function (res) { if (res.data && res.data.length && !slot.querySelector('iframe')) render(res.data); })
      .catch(function () {});
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries, obs) {
      if (entries[0].isIntersecting) { loadLive(); obs.disconnect(); }
    }, { rootMargin: '600px 0px' }).observe(box);
  } else {
    loadLive();
  }
})();
