import { injectSpeedInsights } from '@vercel/speed-insights';
import { initCursor }      from './modules/cursor.js';
import { injectSpeedInsights } from '@vercel/speed-insights';
import { initScrollReveal } from './modules/scroll-reveal.js';
import { initNav }          from './modules/nav.js';
import { initCartDrawer }   from './modules/cart-drawer.js';
import { getCart, getTotal, getCount, updateQty, removeItem, clearCart } from './modules/cart.js';
import { supabase } from './modules/supabase.js';

const COMPONENTS = ['cart-drawer', 'nav', 'checkout-steps', 'footer'];

async function loadComponent(name) {
  const res  = await fetch(`components/${name}.html`);
  const html = await res.text();
  const slot = document.querySelector(`[data-component="${name}"]`);
  if (slot) slot.outerHTML = html;
}

let currentStep = 1;

/* ── Progress bar ───────────────────────────── */
function updateProgress(step) {
  currentStep = step;
  const indicators = document.querySelectorAll('.checkout-step-indicator');
  const lines      = document.querySelectorAll('.step-line');

  indicators.forEach((ind, i) => {
    const s = i + 1;
    ind.classList.remove('active', 'completed');
    if (s === step) ind.classList.add('active');
    else if (s < step) ind.classList.add('completed');
  });

  lines.forEach((line, i) => {
    line.classList.toggle('completed', i + 1 < step);
  });

  // Show/hide panels
  for (let i = 1; i <= 3; i++) {
    const panel = document.getElementById(`checkout-step-${i}`);
    if (panel) panel.hidden = i !== step;
  }
  document.getElementById('checkout-success').hidden = true;

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ── Render cart (Step 1) ───────────────────── */
function renderCart() {
  const cartEl    = document.getElementById('checkout-cart');
  const emptyEl   = document.getElementById('checkout-empty');
  const summaryEl = document.getElementById('checkout-summary-1');
  const cart      = getCart();
  const total     = getTotal();

  if (cart.length === 0) {
    if (cartEl)    cartEl.innerHTML = '';
    if (emptyEl)   emptyEl.hidden = false;
    if (summaryEl) summaryEl.hidden = true;
    return;
  }

  if (emptyEl)   emptyEl.hidden = true;
  if (summaryEl) summaryEl.hidden = false;

  cartEl.innerHTML = cart.map(item => {
    const optionText = item.options?.chain ? `Lanac: ${item.options.chain}` : '';
    return `
      <div class="checkout-cart-item" data-id="${item.id}">
        <img class="checkout-item-img" src="${item.image}" alt="${item.name}" />
        <div class="checkout-item-info">
          <div class="checkout-item-name">${item.name}</div>
          ${optionText ? `<div class="checkout-item-option">${optionText}</div>` : ''}
          <div class="checkout-item-qty">
            <button class="checkout-qty-btn" data-action="decrease" data-id="${item.id}">−</button>
            <span class="checkout-qty-val">${item.qty}</span>
            <button class="checkout-qty-btn" data-action="increase" data-id="${item.id}">+</button>
          </div>
        </div>
        <div class="checkout-item-right">
          <div class="checkout-item-price">RSD ${item.price * item.qty}</div>
          <button class="checkout-item-remove" data-action="remove" data-id="${item.id}">✕ Ukloni</button>
        </div>
      </div>`;
  }).join('');

  const shipping = total >= 120 ? 0 : 5;
  document.getElementById('checkout-subtotal').textContent = `RSD ${total}`;
  document.getElementById('checkout-shipping-cost').textContent = shipping === 0 ? 'Besplatno' : `RSD ${shipping}`;
  document.getElementById('checkout-total-1').textContent = `RSD ${total + shipping}`;
}

/* ── Cart item actions ──────────────────────── */
function initCartActions() {
  document.getElementById('checkout-cart')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;

    const id     = btn.dataset.id;
    const action = btn.dataset.action;
    const cart   = getCart();
    const item   = cart.find(i => i.id === id);

    if (action === 'increase' && item) updateQty(id, item.qty + 1);
    else if (action === 'decrease' && item) updateQty(id, item.qty - 1);
    else if (action === 'remove') removeItem(id);
  });

  window.addEventListener('cart-updated', renderCart);
}

/* ── Step navigation ────────────────────────── */
function initNavigation() {
  document.getElementById('next-to-step-2')?.addEventListener('click', () => {
    if (getCart().length === 0) return;
    updateProgress(2);
    prefillShipping();
  });

  document.getElementById('back-to-step-1')?.addEventListener('click', () => updateProgress(1));
  document.getElementById('back-to-step-2')?.addEventListener('click', () => updateProgress(2));

  // Shipping form submit → step 3
  document.getElementById('shipping-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!validateShipping()) return;
    renderConfirmation();
    updateProgress(3);
  });

  document.getElementById('confirm-order')?.addEventListener('click', placeOrder);
}

/* ── Prefill shipping from profile ──────────── */
function prefillShipping() {
  try {
    const user = JSON.parse(localStorage.getItem('nadja_user'));
    if (!user) return;
    if (user.firstName) document.getElementById('ship-first').value = user.firstName;
    if (user.lastName)  document.getElementById('ship-last').value = user.lastName;
    if (user.email)     document.getElementById('ship-email').value = user.email;
    if (user.phone)     document.getElementById('ship-phone').value = user.phone;
    if (user.address)   document.getElementById('ship-address').value = user.address;
  } catch {}
}

/* ── Shipping validation ────────────────────── */
function validateShipping() {
  const fields = ['ship-first','ship-last','ship-email','ship-phone','ship-address','ship-city','ship-zip','ship-country'];
  let valid = true;

  fields.forEach(id => {
    const input = document.getElementById(id);
    const error = input?.closest('.form-group')?.querySelector('.form-error');
    if (!input.value.trim()) {
      input.classList.add('error');
      if (error) error.textContent = 'Obavezno polje';
      valid = false;
    } else {
      input.classList.remove('error');
      if (error) error.textContent = '';
    }
  });

  const email = document.getElementById('ship-email');
  if (email.value && !email.value.includes('@')) {
    email.classList.add('error');
    const err = email.closest('.form-group')?.querySelector('.form-error');
    if (err) err.textContent = 'Unesite validnu email adresu';
    valid = false;
  }

  return valid;
}

/* ── Render confirmation (Step 3) ───────────── */
function renderConfirmation() {
  const cart  = getCart();
  const total = getTotal();
  const shipping = total >= 120 ? 0 : 5;

  // Items
  const itemsEl = document.getElementById('confirm-items');
  if (itemsEl) {
    itemsEl.innerHTML = cart.map(item => `
      <div class="confirm-item">
        <span class="confirm-item-name">${item.name} × ${item.qty}</span>
        <span>RSD ${item.price * item.qty}</span>
      </div>
    `).join('');
  }

  // Address
  const addressEl = document.getElementById('confirm-address');
  if (addressEl) {
    const f = id => document.getElementById(id)?.value || '';
    addressEl.innerHTML = `
      ${f('ship-first')} ${f('ship-last')}<br>
      ${f('ship-address')}<br>
      ${f('ship-zip')} ${f('ship-city')}, ${f('ship-country')}<br>
      ${f('ship-phone')}<br>
      ${f('ship-email')}
    `;
  }

  // Total
  document.getElementById('checkout-total-3').textContent = `RSD ${total + shipping}`;
}

/* ── Place order ────────────────────────────── */
async function placeOrder() {
  const cart  = getCart();
  const total = getTotal();
  const shipping = total >= 120 ? 0 : 5;
  const f = id => document.getElementById(id)?.value || '';

  // Get current user if logged in
  const { data: { session } } = await supabase.auth.getSession();

  const order = {
    user_id: session?.user?.id || null,
    items: cart.map(i => ({ id: i.id, name: i.name, price: i.price, qty: i.qty, image: i.image, options: i.options })),
    shipping: {
      firstName: f('ship-first'),
      lastName: f('ship-last'),
      email: f('ship-email'),
      phone: f('ship-phone'),
      address: f('ship-address'),
      city: f('ship-city'),
      zip: f('ship-zip'),
      country: f('ship-country')
    },
    total: total + shipping,
    status: 'processing'
  };

  const { data, error } = await supabase.from('orders').insert(order).select().single();

  if (error) {
    alert('Greška pri kreiranju porudžbine: ' + error.message);
    return;
  }

  // Clear cart
  clearCart();

  // Show success
  for (let i = 1; i <= 3; i++) {
    const panel = document.getElementById(`checkout-step-${i}`);
    if (panel) panel.hidden = true;
  }

  const successEl = document.getElementById('checkout-success');
  if (successEl) successEl.hidden = false;
  document.getElementById('success-order-id').textContent = `#${data.id}`;

  // Mark all steps completed
  document.querySelectorAll('.checkout-step-indicator').forEach(ind => {
    ind.classList.remove('active');
    ind.classList.add('completed');
  });
  document.querySelectorAll('.step-line').forEach(l => l.classList.add('completed'));
}

/* ── Init ───────────────────────────────────── */
async function init() {
  await Promise.all(COMPONENTS.map(loadComponent));
  initScrollReveal();
  initCursor();
  initNav();
  initCartDrawer();
  injectSpeedInsights();

  renderCart();
  initCartActions();
  initNavigation();
  updateProgress(1);
  injectSpeedInsights();
}

init();
