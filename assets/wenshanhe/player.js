(() => {
  const link = document.querySelector('.wsh-watch');
  const dialog = document.getElementById('wsh-player');
  if (!link || !dialog || !dialog.showModal) return;
  const video = dialog.querySelector('video');
  const music = document.querySelector('audio[data-track]');
  let resume = false;
  const base = new URL('.', link.href);

  function playFilm(play) {
    if (dialog.open) return;
    resume = Boolean(music && !music.paused);
    if (resume) music.pause();
    if (!video.hasAttribute('src')) {
      video.poster = new URL('poster.jpg', base).href;
      video.preload = 'auto';
      video.src = new URL('wenshanhe-stream.mp4', base).href;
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
