/* ─── CART MODULE ─────────────────────────── */
const STORAGE_KEY = 'nadja_cart';

function saveCart(cart) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  window.dispatchEvent(new CustomEvent('cart-updated', {
    detail: { cart, count: countItems(cart), total: calcTotal(cart) }
  }));
}

function countItems(cart) {
  return cart.reduce((sum, item) => sum + item.qty, 0);
}

function calcTotal(cart) {
  return cart.reduce((sum, item) => sum + item.price * item.qty, 0);
}

export function getCart() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch { return []; }
}

export function addItem(product) {
  const cart = getCart();
  const key = product.id + JSON.stringify(product.options || {});
  const existing = cart.find(i => i.id + JSON.stringify(i.options || {}) === key);

  if (existing) {
    existing.qty += product.qty || 1;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      qty: product.qty || 1,
      options: product.options || {}
    });
  }
  saveCart(cart);
}

export function removeItem(id) {
  const cart = getCart().filter(i => i.id !== id);
  saveCart(cart);
}

export function updateQty(id, qty) {
  const cart = getCart();
  const item = cart.find(i => i.id === id);
  if (!item) return;

  if (qty <= 0) {
    saveCart(cart.filter(i => i.id !== id));
  } else {
    item.qty = qty;
    saveCart(cart);
  }
}

export function getTotal() {
  return calcTotal(getCart());
}

export function getCount() {
  return countItems(getCart());
}

export function clearCart() {
  saveCart([]);
}
