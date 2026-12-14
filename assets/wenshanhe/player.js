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
    const small = matchMedia('(max-width: 700px)').matches || navigator.connection?.saveData;
    const folder = small ? 'mobile' : 'stream';
    const fallback = new URL('wenshanhe-' + folder + '.mp4', base).href;
    const codec = 'video/mp4; codecs="avc1.' + (small ? '64001e' : '64001f') + ', mp4a.40.2"';
    if (!window.MediaSource?.isTypeSupported(codec) || !window.AbortController) {
      video.src = fallback;
      return;
    }
    const starts = small ?
      [0, 1.4167, 2.75, 5.4167, 6.75, 8.9167, 10.25, 11.8333, 14.5, 17.75,
        20.1667, 21.5, 23.9583, 26.1667, 27.5, 28.8333, 31.25, 33.9167, 36.5833] :
      [0, 2.75, 5.4167, 6.75, 8.9167, 10.25, 11.8333, 14.5, 17.7083,
        20.0417, 22.7083, 23.9583, 26.1667, 28.8333, 31.25, 35.25];
    const media = new MediaSource();
    const url = URL.createObjectURL(media);
    const cancel = new AbortController();
    const waiting = new Set(starts.keys());
    const ready = new Map();
    let buffer;
    let appended = 0;
    let pending = 0;

    function detach() {
      video.removeEventListener('error', nativePlayback);
      video.removeEventListener('play', pump);
      video.removeEventListener('seeking', pump);
      cancel.abort();
    }
    function nativePlayback() {
      if (cancel.signal.aborted) return;
      detach();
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
          media.endOfStream();
          detach();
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
    async function fetchPart(i, urgent) {
      pending++;
      waiting.delete(i);
      const path = new URL(folder + '/' + i + '.m4s', base);
      // A slow neighbour should not cancel a valid seek. Retry only the failing file.
      for (let attempt = 0; attempt < 2 && !cancel.signal.aborted; attempt++) {
        const part = new AbortController();
        const abort = () => part.abort();
        cancel.signal.addEventListener('abort', abort);
        const timer = setTimeout(abort, 40000);
        try {
          const res = await fetch(path, {signal: part.signal, priority: urgent ? 'high' : 'auto'});
          if (!res.ok) throw Error('Fragment unavailable');
          ready.set(i, await res.arrayBuffer());
          append();
          break;
        } catch {
          if (attempt) nativePlayback();
        } finally {
          clearTimeout(timer);
          cancel.signal.removeEventListener('abort', abort);
        }
      }
      pending--;
      pump();
    }
    function pump() {
      if (!buffer || cancel.signal.aborted || !dialog.open) return;
      const target = starts.filter(t => t <= video.currentTime).length - 1;
      if (pending < 4 && waiting.has(target)) fetchPart(target, true);
      if (video.paused && !video.seeking && !appended) return;
      while (pending < 3 && waiting.size) {
        const next = [...waiting].find(i => i >= target) ?? Math.min(...waiting);
        fetchPart(next, false);
      }
    }
    media.addEventListener('sourceopen', () => {
      URL.revokeObjectURL(url);
      try {
        buffer = media.addSourceBuffer(codec);
        media.duration = 38;
        buffer.addEventListener('updateend', append);
        buffer.addEventListener('error', nativePlayback, {once: true});
        pump();
      } catch {
        nativePlayback();
      }
    }, {once: true});
    video.addEventListener('error', nativePlayback, {once: true});
    video.addEventListener('play', pump);
    video.addEventListener('seeking', pump);
    video.src = url;
  }

  // Keep the picture unobscured and provide feedback even when the device hides controls.
  const status = document.createElement('span');
  status.setAttribute('role', 'status');
  status.className = 'wsh-loading';
  const heading = dialog.querySelector('header');
  heading.insertAdjacentElement('afterend', status);
  let notice;
  function clearNotice() {
    clearTimeout(notice);
    status.textContent = '';
  }
  function indicateWait() {
    clearNotice();
    if (video.paused && !video.seeking) return;
    notice = setTimeout(() => {
      if (!dialog.open || (!video.seeking && (video.paused || video.readyState >= 3))) return;
      status.textContent = document.documentElement.lang === 'en' ? 'Loading…' : '正在缓冲…';
    }, 650);
  }
  for (const event of ['play', 'waiting', 'seeking']) video.addEventListener(event, indicateWait);
  for (const event of ['playing', 'seeked', 'pause', 'ended', 'error']) video.addEventListener(event, clearNotice);
  dialog.addEventListener('close', clearNotice);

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
