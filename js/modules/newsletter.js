export function initNewsletter() {
  const form = document.querySelector('.newsletter-form');
  const btn  = document.querySelector('.newsletter-btn');
  if (form) {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const input = form.querySelector('input');
      if (!input.value.includes('@')) {
        input.style.borderColor = 'rgba(255,80,80,0.5)';
        return;
      }
      btn.textContent = 'You\'re on the list ✦';
      btn.style.background = 'linear-gradient(135deg, #A8C47A, #6B9C3B)';
      input.value = '';
      input.disabled = true;
      btn.disabled = true;
    });
  }
}
