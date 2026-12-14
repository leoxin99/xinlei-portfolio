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
    const fallback = new URL('wenshanhe-' + folder + '.mp4?v=5', base).href;
    const codec = 'video/mp4; codecs="avc1.' + (small ? '64001e' : '64001f') + ', mp4a.40.2"';
    if (!window.MediaSource?.isTypeSupported(codec) || !window.AbortController) {
      video.src = fallback;
      return;
    }
    const starts = small ?
      [0, 1.4167, 2.75, 4.0417, 5.375, 6.7083, 8.0417, 9.375, 10.7083, 11.9583, 14.5417, 17.2083, 19.875, 21.2083, 22.5417, 23.875, 25.2083, 27.875, 30.5417, 33.2083, 35.875] :
      [0, 2.75, 5.375, 6.7083, 9.375, 12, 14.5417, 18.5417, 21.2083, 23.875, 26.5417, 29.2083, 31.875, 35.875];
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
      const path = new URL('ed5/' + folder + '/' + i + '.m4s', base);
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
      video.poster = new URL('poster.jpg?v=5', base).href;
      video.preload = 'auto';
      loadFilm();
      for (const [lang, label, file] of [
        ['en', 'English', 'english.vtt'],
        ['zh-Hans', '中文（含音效）', 'chinese.vtt']
      ]) {
        const track = document.createElement('track');
        track.kind = lang === 'en' ? 'subtitles' : 'captions';
        track.srclang = lang;
        track.label = label;
        track.src = new URL(file + '?v=5', base).href;
        video.append(track);
      }
    }
    const language = document.documentElement.lang;
    if (video.dataset.captionLanguage !== language) {
      for (const track of video.textTracks) {
        track.mode = language === 'en' && track.language === 'en' ? 'showing' : 'disabled';
      }
      video.dataset.captionLanguage = language;
    }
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
