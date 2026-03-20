export function initNav() {
  const nav = document.querySelector('.site-nav');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 60) {
      nav.style.background = 'rgba(249,245,240,0.88)';
      nav.style.boxShadow  = '0 8px 40px rgba(26,23,20,0.1), inset 0 1px 0 rgba(255,255,255,0.5)';
    } else {
      nav.style.background = 'rgba(249,245,240,0.72)';
      nav.style.boxShadow  = '0 4px 32px rgba(26,23,20,0.06), inset 0 1px 0 rgba(255,255,255,0.5)';
    }
  }, { passive: true });
}
