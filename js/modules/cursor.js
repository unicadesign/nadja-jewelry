export function initCursor() {
  const cursor = document.getElementById('cursor');
  if (!cursor || 'ontouchstart' in window) {
    if (cursor) cursor.style.display = 'none';
    return;
  }

  let mouseX = 0, mouseY = 0;
  let cursorX = 0, cursorY = 0;

  document.addEventListener('mousemove', e => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  }, { passive: true });

  const interactives = document.querySelectorAll('a, button, .product-card, .shop-card');
  interactives.forEach(el => {
    el.addEventListener('mouseenter', () => cursor.classList.add('hovering'));
    el.addEventListener('mouseleave', () => cursor.classList.remove('hovering'));
  });

  function animateCursor() {
    cursorX += (mouseX - cursorX) * 0.12;
    cursorY += (mouseY - cursorY) * 0.12;
    cursor.style.transform = `translate(${cursorX - 5}px, ${cursorY - 5}px)`;
    requestAnimationFrame(animateCursor);
  }
  animateCursor();
}
