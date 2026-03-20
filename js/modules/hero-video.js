export function initHeroVideo() {
  const video     = document.getElementById('hero-video');
  const indicator = document.getElementById('hero-video-indicator');
  const label     = document.getElementById('hero-video-indicator-label');
  if (!video) return;

  let scrollTimer = null;

  function setPlaying() {
    video.classList.remove('paused');
    indicator?.classList.remove('paused');
    if (label) label.textContent = 'Reprodukuje se';
  }

  function setPaused() {
    video.classList.add('paused');
    indicator?.classList.add('paused');
    if (label) label.textContent = 'Skroluj za reprodukciju';
  }

  window.addEventListener('scroll', () => {
    if (video.paused) {
      video.play().catch(() => {});
      setPlaying();
    }
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(() => {
      video.pause();
      setPaused();
    }, 150);
  }, { passive: true });
}
