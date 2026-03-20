import { initCursor }      from './modules/cursor.js';
import { initScrollReveal } from './modules/scroll-reveal.js';
import { initNav }          from './modules/nav.js';

const COMPONENTS = [
  'nav',
  'product-breadcrumb',
  'product-hero',
  'product-details',
  'product-story',
  'product-related',
  'footer',
];

async function loadComponent(name) {
  const res  = await fetch(`components/${name}.html`);
  const html = await res.text();
  const slot = document.querySelector(`[data-component="${name}"]`);
  if (slot) slot.outerHTML = html;
}

function initGallery() {
  const thumbs   = document.querySelectorAll('.gallery-thumb');
  const images   = document.querySelectorAll('.gallery-main-img');
  const counterCurrent = document.querySelector('.gallery-counter-current');

  thumbs.forEach(thumb => {
    thumb.addEventListener('click', () => {
      const idx = Number(thumb.dataset.index);

      thumbs.forEach(t  => t.classList.remove('active'));
      images.forEach(img => img.classList.remove('active'));

      thumb.classList.add('active');
      images[idx]?.classList.add('active');

      if (counterCurrent) counterCurrent.textContent = idx + 1;
    });
  });
}

function initOptions() {
  document.querySelectorAll('.product-option-pills').forEach(group => {
    group.querySelectorAll('.option-pill').forEach(pill => {
      pill.addEventListener('click', () => {
        group.querySelectorAll('.option-pill').forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
      });
    });
  });
}

function initQuantity() {
  const minusBtn  = document.getElementById('qty-minus');
  const plusBtn   = document.getElementById('qty-plus');
  const qtyValue  = document.getElementById('qty-value');
  if (!minusBtn || !plusBtn || !qtyValue) return;

  let qty = 1;

  minusBtn.addEventListener('click', () => {
    if (qty > 1) {
      qty--;
      qtyValue.textContent = qty;
    }
  });

  plusBtn.addEventListener('click', () => {
    if (qty < 3) {          // max = stock (3)
      qty++;
      qtyValue.textContent = qty;
    }
  });
}

function initAddToBag() {
  const btn   = document.getElementById('add-to-bag');
  const toast = document.getElementById('add-toast');
  if (!btn || !toast) return;

  btn.addEventListener('click', () => {
    btn.disabled = true;
    btn.querySelector('.btn-add-label').textContent = 'Added ✦';

    toast.classList.add('visible');

    setTimeout(() => {
      toast.classList.remove('visible');
      btn.disabled = false;
      btn.querySelector('.btn-add-label').textContent = 'Add to bag';
    }, 3000);
  });
}

function initWishlist() {
  const btn = document.getElementById('btn-wishlist');
  if (!btn) return;

  btn.addEventListener('click', () => {
    btn.classList.toggle('active');
    btn.setAttribute(
      'aria-label',
      btn.classList.contains('active') ? 'Remove from wishlist' : 'Save to wishlist'
    );
  });
}

function initAccordion() {
  document.querySelectorAll('.accordion-trigger').forEach(trigger => {
    trigger.addEventListener('click', () => {
      const item   = trigger.closest('.accordion-item');
      const body   = item.querySelector('.accordion-body');
      const icon   = trigger.querySelector('.accordion-icon');
      const isOpen = item.classList.contains('open');

      // Close all
      document.querySelectorAll('.accordion-item').forEach(i => {
        i.classList.remove('open');
        i.querySelector('.accordion-body').hidden = true;
        i.querySelector('.accordion-trigger').setAttribute('aria-expanded', 'false');
        i.querySelector('.accordion-icon').textContent = '+';
      });

      // Open clicked if it was closed
      if (!isOpen) {
        item.classList.add('open');
        body.hidden = false;
        trigger.setAttribute('aria-expanded', 'true');
        icon.textContent = '−';
      }
    });
  });
}

async function init() {
  await Promise.all(COMPONENTS.map(loadComponent));

  initScrollReveal();
  initCursor();
  initNav();
  initGallery();
  initOptions();
  initQuantity();
  initAddToBag();
  initWishlist();
  initAccordion();
}

init();
