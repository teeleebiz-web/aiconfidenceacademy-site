(() => {
  'use strict';
  const video = document.getElementById('co-founder-reflection-film');
  const notice = document.getElementById('co-founder-reflection-status');
  if (!video || !notice) return;

  const manifest = '/assets/co-founder-reflection/film.m3u8';
  const nativeManifest = 'https://cdn.jsdelivr.net/gh/teeleebiz-web/aiconfidenceacademy-site@6d5fe83399fc041924171d0208719306c9f30fca/assets/co-founder-reflection/film.m3u8';
  let stream;
  let native = false;

  function useNative() {
    if (stream) { const previous = stream; stream = undefined; previous.destroy(); }
    native = true;
    video.crossOrigin = 'anonymous';
    video.src = nativeManifest;
    video.load();
  }
  function start() {
    if (!window.Hls?.isSupported()) { useNative(); return; }
    const player = stream = new window.Hls({ autoStartLoad: true });
    player.on(window.Hls.Events.MEDIA_ATTACHED, () => {
      if (stream === player) player.loadSource(manifest);
    });
    player.on(window.Hls.Events.ERROR, (_, data) => {
      if (stream !== player || !data.fatal) return;
      if (video.canPlayType('application/vnd.apple.mpegurl')) useNative();
      else notice.hidden = false;
    });
    player.attachMedia(video);
  }
  video.addEventListener('playing', () => { notice.hidden = true; });
  video.addEventListener('error', () => { if (native) notice.hidden = false; });
  video.addEventListener('ended', () => {
    if (native) { video.load(); return; }
    if (stream) { const previous = stream; stream = undefined; previous.destroy(); }
    video.removeAttribute('src');
    video.load();
    start();
  });
  start();
})();
