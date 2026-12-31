(() => {
  const video = document.getElementById('heroFilm');
  const hero = document.getElementById('home');
  const loading = document.getElementById('heroLoading');
  if (!video || !hero) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let revealTimer = 0;
  let fallbackTimer = 0;
  let revealed = false;

  // Try sound-on autoplay first. Browsers that reject audible autoplay can
  // still start this same video muted so the hero keeps playing on refresh.
  video.muted = false;
  video.defaultMuted = false;
  video.playsInline = true;

  const revealIntro = () => {
    if (revealed) return;
    revealed = true;
    window.clearTimeout(revealTimer);
    window.clearTimeout(fallbackTimer);
    hero.classList.add('is-revealed');
    document.documentElement.classList.add('intro-done');
    window.dispatchEvent(new Event('hero:reveal'));
  };
  const startSequence = () => {
    if (revealed || revealTimer) return;
    window.clearTimeout(fallbackTimer);
    revealTimer = window.setTimeout(revealIntro, reduceMotion ? 0 : 6500);
  };
  video.addEventListener('playing', () => {
    loading?.classList.add('is-hidden');
    startSequence();
  });
  video.addEventListener('canplay', () => loading?.classList.add('is-hidden'));
  video.addEventListener('waiting', () => loading?.classList.remove('is-hidden'));
  video.addEventListener('error', () => {
    if (loading) loading.textContent = 'FILM UNAVAILABLE';
    window.setTimeout(() => loading?.classList.add('is-hidden'), 1800);
    revealIntro();
  });
  video.loop = false;
  video.addEventListener('ended', () => {
    hero.classList.add('film-complete');
    video.pause();
  });
  fallbackTimer = window.setTimeout(revealIntro, reduceMotion ? 0 : 9000);
  const playRequest = video.play();
  if (playRequest && typeof playRequest.then === 'function') {
    playRequest.then(startSequence).catch(() => {
      video.muted = true;
      video.defaultMuted = true;
      const mutedRequest = video.play();
      if (mutedRequest && typeof mutedRequest.then === 'function') {
        mutedRequest.then(startSequence).catch(() => {
          if (loading) loading.classList.add('is-hidden');
          revealIntro();
        });
      } else {
        startSequence();
      }
    });
  } else {
    startSequence();
  }
})();
