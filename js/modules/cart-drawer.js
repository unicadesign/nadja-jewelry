/* ─── CART DRAWER MODULE ──────────────────── */
import { getCart, getTotal, getCount, updateQty, removeItem } from './cart.js';

export function initCartDrawer() {
  const toggle   = document.getElementById('cart-toggle');
  const overlay  = document.getElementById('cart-overlay');
  const drawer   = document.getElementById('cart-drawer');
  const closeBtn = document.getElementById('cart-drawer-close');
  const body     = document.getElementById('cart-drawer-body');
  const footer   = document.getElementById('cart-drawer-footer');
  const emptyEl  = document.getElementById('cart-drawer-empty');
  const totalEl  = document.getElementById('cart-drawer-total');
  const countEl  = document.getElementById('drawer-cart-count');
  const badge    = document.getElementById('nav-cart-count');

  if (!drawer) return;

  function openDrawer() {
    overlay?.classList.add('is-open');
    drawer.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    renderItems();
  }

  function closeDrawer() {
    overlay?.classList.remove('is-open');
    drawer.classList.remove('is-open');
    document.body.style.overflow = '';
  }

  function renderItems() {
    const cart  = getCart();
    const count = getCount();
    const total = getTotal();

    // Update badge
    if (badge) {
      badge.textContent = count;
      badge.hidden = count === 0;
    }
    if (countEl) countEl.textContent = `(${count})`;
    if (totalEl) totalEl.textContent = `RSD ${total}`;

    // Toggle empty / items
    if (cart.length === 0) {
      if (emptyEl) emptyEl.hidden = false;
      if (footer)  footer.hidden = true;
      // Clear item elements
      body.querySelectorAll('.cart-item').forEach(el => el.remove());
      return;
    }

    if (emptyEl) emptyEl.hidden = true;
    if (footer)  footer.hidden = false;

    // Build items HTML
    const itemsHTML = cart.map(item => {
      const optionText = item.options?.chain ? `Lanac: ${item.options.chain}` : '';
      return `
        <div class="cart-item" data-cart-id="${item.id}">
          <img class="cart-item-img" src="${item.image}" alt="${item.name}" />
          <div class="cart-item-info">
            <div class="cart-item-name">${item.name}</div>
            ${optionText ? `<div class="cart-item-option">${optionText}</div>` : ''}
            <div class="cart-item-price">RSD ${item.price}</div>
          </div>
          <div class="cart-item-actions">
            <div class="cart-item-qty">
              <button class="cart-item-qty-btn" data-action="decrease" data-id="${item.id}" aria-label="Smanji">−</button>
              <span class="cart-item-qty-val">${item.qty}</span>
              <button class="cart-item-qty-btn" data-action="increase" data-id="${item.id}" aria-label="Povećaj">+</button>
            </div>
            <button class="cart-item-remove" data-action="remove" data-id="${item.id}" aria-label="Ukloni">✕</button>
          </div>
        </div>`;
    }).join('');

    // Remove old items, insert new
    body.querySelectorAll('.cart-item').forEach(el => el.remove());
    if (emptyEl) {
      emptyEl.insertAdjacentHTML('beforebegin', itemsHTML);
    } else {
      body.insertAdjacentHTML('beforeend', itemsHTML);
    }
  }

  // Event delegation for cart item actions
  body?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;

    const id     = btn.dataset.id;
    const action = btn.dataset.action;
    const cart   = getCart();
    const item   = cart.find(i => i.id === id);

    if (action === 'increase' && item) {
      updateQty(id, item.qty + 1);
    } else if (action === 'decrease' && item) {
      updateQty(id, item.qty - 1);
    } else if (action === 'remove') {
      removeItem(id);
    }
  });

  // Listen to cart changes
  window.addEventListener('cart-updated', () => renderItems());

  // Open/close bindings
  toggle?.addEventListener('click', openDrawer);
  overlay?.addEventListener('click', closeDrawer);
  closeBtn?.addEventListener('click', closeDrawer);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drawer.classList.contains('is-open')) closeDrawer();
  });

  // Initial badge sync
  renderItems();
}
