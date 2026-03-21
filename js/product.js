import { injectSpeedInsights } from '@vercel/speed-insights';
import { initCursor }      from './modules/cursor.js';
import { injectSpeedInsights } from '@vercel/speed-insights';
import { initScrollReveal } from './modules/scroll-reveal.js';
import { initNav }          from './modules/nav.js';
import { initCartDrawer }   from './modules/cart-drawer.js';
import { addItem }          from './modules/cart.js';

const COMPONENTS = [
  'cart-drawer',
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
    if (qty < 3) {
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
    // Gather product data from DOM
    const name  = document.querySelector('.product-name')?.textContent || 'Proizvod';
    const price = parseFloat(document.querySelector('.product-price')?.textContent?.replace(/[^0-9.]/g, '')) || 0;
    const image = document.querySelector('.gallery-main-img.active')?.src || '';
    const qty   = parseInt(document.getElementById('qty-value')?.textContent) || 1;
    const chain = document.querySelector('.option-pill.active[data-option="chain"]')?.dataset?.value || '';
    const id    = name.toLowerCase().replace(/\s+/g, '-');

    // Add to cart
    addItem({ id, name, price, image, qty, options: chain ? { chain } : {} });

    // UI feedback
    btn.disabled = true;
    btn.querySelector('.btn-add-label').textContent = 'Dodato ✦';
    toast.classList.add('visible');

    setTimeout(() => {
      toast.classList.remove('visible');
      btn.disabled = false;
      btn.querySelector('.btn-add-label').textContent = 'Dodaj u korpu';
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
      btn.classList.contains('active') ? 'Ukloni sa liste želja' : 'Sačuvaj u listu želja'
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

      document.querySelectorAll('.accordion-item').forEach(i => {
        i.classList.remove('open');
        i.querySelector('.accordion-body').hidden = true;
        i.querySelector('.accordion-trigger').setAttribute('aria-expanded', 'false');
        i.querySelector('.accordion-icon').textContent = '+';
      });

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
  initCartDrawer();
  injectSpeedInsights();
  initGallery();
  initOptions();
  initQuantity();
  initAddToBag();
  initWishlist();
  initAccordion();
  injectSpeedInsights();
}

init();
