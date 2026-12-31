(() => {
  const video = document.getElementById('heroFilm');
  const hero = document.getElementById('home');
  const loading = document.getElementById('heroLoading');
  if (!video || !hero) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let revealed = false;
  let startupFallback = 0;
  let stalledFallback = 0;
  let audioUnlockedByUser = false;

  video.muted = false;
  video.defaultMuted = false;
  video.removeAttribute('muted');
  video.playsInline = true;
  video.loop = false;

  const revealIntro = () => {
    if (revealed) return;
    revealed = true;
    window.clearTimeout(startupFallback);
    window.clearTimeout(stalledFallback);
    hero.classList.add('intro-revealed', 'is-revealed');
    document.documentElement.classList.remove('cinematic-video-intro');
    document.documentElement.classList.add('intro-done');
    loading?.classList.add('is-hidden');
    if (!video.ended) video.pause();
    window.dispatchEvent(new Event('hero:reveal'));
  };

  if (reduceMotion) {
    revealIntro();
    return;
  }

  video.addEventListener('playing', () => {
    window.clearTimeout(startupFallback);
    window.clearTimeout(stalledFallback);
    loading?.classList.add('is-hidden');
  });
  video.addEventListener('canplay', () => loading?.classList.add('is-hidden'));
  video.addEventListener('waiting', () => {
    if (video.paused) return;
    window.clearTimeout(stalledFallback);
    stalledFallback = window.setTimeout(revealIntro, 5000);
  });
  video.addEventListener('ended', () => {
    hero.classList.add('film-complete');
    revealIntro();
  });
  video.addEventListener('error', () => {
    if (loading) loading.textContent = 'FILM UNAVAILABLE';
    revealIntro();
  });

  // Audible autoplay is blocked by many browsers. Use the first normal page
  // interaction as the browser-approved gesture to turn the clip's audio on.
  const unlockAudio = () => {
    if (video.ended) return;
    audioUnlockedByUser = true;
    video.muted = false;
    video.defaultMuted = false;
    video.removeAttribute('muted');
    for (const eventName of ['pointerdown', 'keydown', 'touchstart']) {
      document.removeEventListener(eventName, unlockAudio, true);
    }
    const request = video.play();
    if (request && typeof request.catch === 'function') {
      request.catch(() => {
        video.muted = true;
        video.defaultMuted = true;
        video.setAttribute('muted', '');
      });
    }
  };
  for (const eventName of ['pointerdown', 'keydown', 'touchstart']) {
    document.addEventListener(eventName, unlockAudio, { capture:true, passive:true });
  }

  // This timer only protects against a video that never starts; normal
  // completion is driven exclusively by the native `ended` event.
  startupFallback = window.setTimeout(() => {
    if (video.paused || video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) revealIntro();
  }, 8000);

  // Try sound first. Browsers that disallow audible autoplay reject this
  // request; retry muted so the visual intro can still play automatically.
  const playWithSoundFallback = async () => {
    try {
      await video.play();
    } catch {
      if (audioUnlockedByUser) return;
      video.muted = true;
      video.defaultMuted = true;
      video.setAttribute('muted', '');
      try {
        await video.play();
      } catch {
        revealIntro();
      }
    }
  };
  playWithSoundFallback();
})();
