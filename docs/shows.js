/* Shows reel: a video loads only when someone presses Play on its poster. */
(function () {
  'use strict';
  document.querySelectorAll('.reel-play').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var video = document.createElement('video');
      video.src = btn.dataset.src;
      video.controls = true;
      video.playsInline = true;
      video.autoplay = true;
      video.setAttribute('aria-label', btn.getAttribute('aria-label').replace(/^Play a/, 'A'));
      var audio = document.getElementById('global-audio');
      if (audio) audio.pause();
      if (window.vmcPauseRadio) window.vmcPauseRadio();
      document.querySelectorAll('.reel-clip video').forEach(function (v) { v.pause(); });
      video.addEventListener('play', function () {
        document.querySelectorAll('.reel-clip video').forEach(function (v) { if (v !== video) v.pause(); });
      });
      btn.replaceWith(video);
      video.focus();
    });
  });
})();
