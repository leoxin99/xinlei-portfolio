(() => {
  const link = document.querySelector('.wsh-watch');
  const dialog = document.getElementById('wsh-player');
  if (!link || !dialog || !dialog.showModal) return;
  const video = dialog.querySelector('video');
  const music = document.querySelector('audio[data-track]');
  let resume = false;
  const base = new URL('.', link.href);

  // Bounded keyframe fragments avoid a multi-megabyte open range request on seek.
  // Entry 0 includes the fMP4 init segment. All timestamps are in the original timeline.
  function loadFilm() {
    const fallback = new URL('wenshanhe-stream.mp4', base).href;
    const codec = 'video/mp4; codecs="avc1.64001f, mp4a.40.2"';
    if (!window.MediaSource?.isTypeSupported(codec) || !window.AbortController) {
      video.src = fallback;
      return;
    }
    const starts = [0, 2.75, 5.4167, 6.75, 8.9167, 10.25, 11.8333, 14.5, 17.7083,
      20.0417, 22.7083, 23.9583, 26.1667, 28.8333, 31.25, 35.25];
    const media = new MediaSource();
    const url = URL.createObjectURL(media);
    const cancel = new AbortController();
    const waiting = new Set(starts.keys());
    const ready = new Map();
    let buffer;
    let appended = 0;

    function nativePlayback() {
      if (cancel.signal.aborted) return;
      cancel.abort();
      const at = video.currentTime;
      const playing = !video.paused && dialog.open;
      video.src = fallback;
      if (at > 0) video.currentTime = at;
      if (playing) video.play().catch(() => {});
    }
    function append() {
      if (cancel.signal.aborted || buffer.updating || media.readyState !== 'open') return;
      try {
        if (appended === starts.length) {
          video.removeEventListener('error', nativePlayback);
          media.endOfStream();
          return;
        }
        if (!ready.size || (!appended && !ready.has(0))) return;
        const i = appended ? Math.min(...ready.keys()) : 0;
        buffer.appendBuffer(ready.get(i));
        ready.delete(i);
        appended++;
      } catch {
        nativePlayback();
      }
    }
    async function fetchNext() {
      while (waiting.size && !cancel.signal.aborted) {
        const time = video.currentTime;
        const target = starts.filter(t => t <= time).length - 1;
        const i = [...waiting].find(index => index >= target) ?? Math.min(...waiting);
        waiting.delete(i);
        const timer = setTimeout(nativePlayback, 18000);
        try {
          const res = await fetch(new URL('stream/' + i + '.m4s', base), {signal: cancel.signal});
          if (!res.ok) throw Error('Fragment unavailable');
          ready.set(i, await res.arrayBuffer());
          append();
        } catch {
          nativePlayback();
        } finally {
          clearTimeout(timer);
        }
      }
    }
    media.addEventListener('sourceopen', () => {
      URL.revokeObjectURL(url);
      try {
        buffer = media.addSourceBuffer(codec);
        media.duration = 38;
        buffer.addEventListener('updateend', append);
        buffer.addEventListener('error', nativePlayback, {once: true});
        for (let i = 0; i < 3; i++) fetchNext();
      } catch {
        nativePlayback();
      }
    }, {once: true});
    video.addEventListener('error', nativePlayback, {once: true});
    video.src = url;
  }

  function playFilm(play) {
    if (dialog.open) return;
    resume = Boolean(music && !music.paused);
    if (resume) music.pause();
    if (!video.hasAttribute('src')) {
      video.poster = new URL('poster.jpg', base).href;
      video.preload = 'auto';
      loadFilm();
      const track = document.createElement('track');
      track.kind = 'subtitles';
      track.srclang = 'en';
      track.label = 'English';
      track.src = new URL('english.vtt', base).href;
      video.append(track);
    }
    const captions = video.textTracks[0];
    if (captions) captions.mode = document.documentElement.lang === 'en' ? 'showing' : 'disabled';
    dialog.showModal();
    if (play) video.play().catch(() => {
      if (dialog.open) video.focus();
    });
  }
  link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || event.button) return;
    event.preventDefault();
    playFilm(true);
  });
  dialog.addEventListener('close', () => {
    video.pause();
    if (video.readyState) video.currentTime = 0;
    if (resume && !document.hidden) music.play().catch(() => {});
    resume = false;
    link.focus({ preventScroll: true });
    if (location.hash === '#wenshanhe-film') history.replaceState(null, '', '#wenshanhe');
  });
  function route() {
    if (location.hash === '#wenshanhe-film') {
      document.getElementById('wenshanhe').scrollIntoView();
      playFilm(false);
    } else if (dialog.open) {
      dialog.close();
    }
  }
  addEventListener('hashchange', route);
  addEventListener('pagehide', () => video.pause());
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) video.pause();
  });
  route();
})();
