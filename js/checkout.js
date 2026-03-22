import { injectSpeedInsights } from '@vercel/speed-insights';
import { inject } from '@vercel/analytics';
import { initCursor }      from './modules/cursor.js';
import { initScrollReveal } from './modules/scroll-reveal.js';
import { initNav }          from './modules/nav.js';
import { initCartDrawer }   from './modules/cart-drawer.js';
import { getCart, getTotal, getCount, updateQty, removeItem, clearCart } from './modules/cart.js';
import { supabase } from './modules/supabase.js';
import { showAlert } from './modules/modal.js';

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
            <button class="qty-btn" data-action="decrease" data-id="${item.id}">−</button>
            <span class="checkout-qty-val">${item.qty}</span>
            <button class="qty-btn" data-action="increase" data-id="${item.id}">+</button>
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

/* ── Session state ──────────────────────────── */
let currentSession = null;
let lastOrderId = null;
let lastShippingEmail = null;
let lastGuestToken = null;

/* ── Auto-fill shipping from profile ───────── */
async function autoFillShipping() {
  try {
    const { data: { session } } = await supabase.auth.getSession();
    currentSession = session;
    if (!session) return;

    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', session.user.id)
      .single();

    if (!profile) return;

    const fields = {
      'ship-first': profile.first_name,
      'ship-last': profile.last_name,
      'ship-email': profile.email,
      'ship-phone': profile.phone,
      'ship-address': profile.address,
    };

    Object.entries(fields).forEach(([id, val]) => {
      const el = document.getElementById(id);
      if (el && val) el.value = val;
    });
  } catch {}
}

/* ── Place order ────────────────────────────── */
async function placeOrder() {
  const cart  = getCart();
  const total = getTotal();
  const shipping = total >= 120 ? 0 : 5;
  const f = id => document.getElementById(id)?.value || '';

  lastShippingEmail = f('ship-email');

  // Generate guest token for anonymous orders (used to link after signup)
  lastGuestToken = currentSession ? null : crypto.randomUUID();

  const order = {
    user_id: currentSession?.user?.id || null,
    guest_token: lastGuestToken,
    items: cart.map(i => ({ id: i.id, name: i.name, price: i.price, qty: i.qty, image: i.image, options: i.options })),
    shipping: {
      firstName: f('ship-first'),
      lastName: f('ship-last'),
      email: lastShippingEmail,
      phone: f('ship-phone'),
      address: f('ship-address'),
      city: f('ship-city'),
      zip: f('ship-zip'),
      country: f('ship-country')
    },
    total: total + shipping,
    status: 'processing'
  };

  let orderId;

  if (currentSession) {
    const { data, error } = await supabase.from('orders').insert(order).select().single();
    if (error) {
      showAlert('Greška pri kreiranju porudžbine: ' + error.message);
      return;
    }
    orderId = data.id;
  } else {
    const { error } = await supabase.from('orders').insert(order);
    if (error) {
      showAlert('Greška pri kreiranju porudžbine: ' + error.message);
      return;
    }
    orderId = Date.now().toString().slice(-6);
  }

  lastOrderId = orderId;
  clearCart();

  // Show success
  for (let i = 1; i <= 3; i++) {
    const panel = document.getElementById(`checkout-step-${i}`);
    if (panel) panel.hidden = true;
  }

  const successEl = document.getElementById('checkout-success');
  if (successEl) successEl.hidden = false;
  document.getElementById('success-order-id').textContent = `#${orderId}`;

  // Mark all steps completed
  document.querySelectorAll('.checkout-step-indicator').forEach(ind => {
    ind.classList.remove('active');
    ind.classList.add('completed');
  });
  document.querySelectorAll('.step-line').forEach(l => l.classList.add('completed'));

  // Send order confirmation emails (customer + owner)
  const emailOrder = {
    id: orderId,
    items: order.items,
    shipping: order.shipping,
    total: order.total,
    status: 'processing',
    created_at: new Date().toISOString()
  };
  fetch('/api/send-email', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ type: 'new-order', order: emailOrder })
  }).then(r => r.json()).then(data => {
    if (!data.success) console.warn('Email error:', data);
  }).catch(err => console.warn('Email fetch error:', err));

  // Show account creation prompt only for guests
  const accountPrompt = document.getElementById('checkout-create-account');
  if (!currentSession && accountPrompt) {
    accountPrompt.hidden = false;
  }
}

/* ── Guest account creation ─────────────────── */
function initGuestAccount() {
  const createBtn = document.getElementById('create-guest-account');
  const skipBtn   = document.getElementById('skip-account');
  const pwInput   = document.getElementById('guest-password');
  const pwError   = document.getElementById('guest-pw-error');
  const successEl = document.getElementById('checkout-account-success');
  const promptEl  = document.getElementById('checkout-create-account');

  createBtn?.addEventListener('click', async () => {
    const password = pwInput?.value;
    if (!password || password.length < 8) {
      if (pwError) pwError.textContent = 'Minimum 8 karaktera';
      pwInput?.classList.add('error');
      return;
    }

    pwInput?.classList.remove('error');
    if (pwError) pwError.textContent = '';
    createBtn.disabled = true;
    createBtn.textContent = 'Povezujem...';

    // Try login first (existing user)
    const { error: loginErr } = await supabase.auth.signInWithPassword({
      email: lastShippingEmail,
      password
    });

    if (!loginErr) {
      // Existing user — logged in successfully, link order
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user?.id && lastGuestToken) {
        await supabase.from('orders').update({ user_id: session.user.id, guest_token: null }).eq('guest_token', lastGuestToken);
      }
      showAccountSuccess();
      return;
    }

    // Check if it's wrong password for existing account
    if (loginErr.message.includes('Invalid login')) {
      createBtn.disabled = false;
      createBtn.innerHTML = 'Poveži nalog <span class="btn-primary-arrow">↗</span>';
      if (pwError) pwError.textContent = 'Pogrešna lozinka. Pokušajte ponovo.';
      return;
    }

    // Email doesn't exist — create new account
    const { data: signupData, error: signupErr } = await supabase.auth.signUp({
      email: lastShippingEmail,
      password,
      options: {
        data: {
          first_name: document.getElementById('ship-first')?.value || '',
          last_name: document.getElementById('ship-last')?.value || ''
        }
      }
    });

    if (signupErr) {
      createBtn.disabled = false;
      createBtn.innerHTML = 'Poveži nalog <span class="btn-primary-arrow">↗</span>';
      if (pwError) pwError.textContent = signupErr.message;
      return;
    }

    // Link order to new user
    if (signupData?.user?.id && lastGuestToken) {
      await supabase.from('orders').update({ user_id: signupData.user.id, guest_token: null }).eq('guest_token', lastGuestToken);
    }

    showAccountSuccess();
  });

  function showAccountSuccess() {
    createBtn.innerHTML = 'Nalog povezan ✦';
    createBtn.style.background = '#3DA55C';
    createBtn.style.pointerEvents = 'none';
    if (successEl) successEl.hidden = false;
    pwInput.closest('.form-group').hidden = true;
    if (skipBtn) skipBtn.hidden = true;
  }

  skipBtn?.addEventListener('click', () => {
    if (promptEl) promptEl.hidden = true;
  });
}

/* ── Init ───────────────────────────────────── */
async function init() {
  await Promise.all(COMPONENTS.map(loadComponent));
  initScrollReveal();
  initCursor();
  initNav();
  initCartDrawer();
  injectSpeedInsights();
  inject();

  renderCart();
  initCartActions();
  initNavigation();
  initGuestAccount();
  updateProgress(1);

  // Auto-fill shipping if logged in (non-blocking)
  autoFillShipping();
}

init();
