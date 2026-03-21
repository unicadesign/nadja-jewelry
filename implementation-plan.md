# Implementation Plan — Nadja Porcelain Design

E-commerce UI expansion: cart, checkout, auth, profile, admin. All localStorage, no backend.

---

## Phase 1: Cart Module
- [x] Create `js/modules/cart.js` — addItem, removeItem, updateQty, getCart, getTotal, getCount, clearCart
- [x] localStorage key: `nadja_cart`, dispatches `cart-updated` CustomEvent

## Phase 2: Mini Cart Drawer + Nav Cart Icon
- [x] Create `components/cart-drawer.html` — slide-out panel with item list, qty controls, subtotal, empty state
- [x] Create `css/components/cart-drawer.css` — overlay, drawer panel, slide animation, responsive
- [x] Create `js/modules/cart-drawer.js` — initCartDrawer(): open/close, render items, sync badge
- [x] Modify `components/nav.html` — add cart icon + count badge + auth link, remove Proizvod/Po meri
- [x] Modify `css/components/nav.css` — .nav-cart-btn, .nav-cart-count, .nav-auth-link, .nav-actions styles
- [x] Modify `css/main.css` — add @import cart-drawer.css
- [x] Modify `index.html` — add cart-drawer component slot
- [x] Modify `products.html` — add cart-drawer component slot
- [x] Modify `product.html` — add cart-drawer component slot
- [x] Modify `js/main.js` — import + init cart-drawer, add to COMPONENTS
- [x] Modify `js/shop.js` — import + init cart-drawer, add to COMPONENTS
- [x] Modify `js/product.js` — import + init cart-drawer, wire "Dodaj u korpu" to cart.addItem()

## Phase 3: Auth Page (Prijava / Registracija)
- [x] Create `auth.html` — page shell (nav, cart-drawer, auth-form, footer)
- [x] Create `components/auth-form.html` — centered card, tab toggle, login form, signup form
- [x] Create `css/auth.css` — card layout, form inputs, tabs, validation states, responsive
- [x] Create `js/auth.js` — component loader + tab switching + validation + localStorage users
- [x] Nav updated with Prijava link (done in Phase 2 nav rewrite)

## Phase 4: User Profile
- [x] Create `profile.html` — page shell (nav, cart-drawer, profile-main, footer)
- [x] Create `components/profile-main.html` — sidebar + content panels (profil, porudžbine, podešavanja)
- [x] Create `css/profile.css` — sidebar layout, panels, order cards, status badges, forms
- [x] Create `js/profile.js` — component loader + panel switching + form save + mock orders + logout

## Phase 5: Checkout (3-step, COD only)
- [x] Create `checkout.html` — page shell (nav, cart-drawer, checkout-steps, footer)
- [x] Create `components/checkout-steps.html` — 3 steps: Korpa → Dostava → Potvrda
- [x] Create `css/checkout.css` — progress bar, step panels, form styles, success animation
- [x] Create `js/checkout.js` — component loader + step navigation + validation + order confirm

## Phase 6: Admin Panel
- [x] Create `admin/index.html` — own shell (no public nav/footer), imports base.css for tokens
- [x] Create `admin/css/admin.css` — dark sidebar, cream content, stat cards, tables, modals
- [x] Create `admin/js/admin.js` — panel loading + sidebar nav + tables + CRUD forms
- [x] Create `admin/components/admin-sidebar.html` — logo + nav (Dashboard, Proizvodi, Porudžbine, Korisnici)
- [x] Create `admin/components/admin-dashboard.html` — stat cards + recent orders table
- [x] Create `admin/components/admin-products.html` — product table with add/edit form + modal
- [x] Create `admin/components/admin-orders.html` — order table with status dropdown
- [x] Create `admin/components/admin-users.html` — user table

---

## Nav Updates
- [x] Remove "Proizvod" and "Po meri" links
- [x] Keep: Kolekcije → products.html, Zanat → #craft, Naša priča → #about
- [x] Add: Cart icon with badge, Prijava link

## localStorage Keys
| Key | Data | Used By |
|-----|------|---------|
| `nadja_cart` | `[{ id, name, price, image, qty, options }]` | Cart, drawer, checkout |
| `nadja_user` | `{ id, firstName, lastName, email, ... }` | Auth, profile, nav |
| `nadja_users` | `[{ id, firstName, lastName, email, password, joinedDate }]` | Auth signup/login |
| `nadja_orders` | `[{ id, items, shipping, total, status, date }]` | Checkout, profile, admin |

## Totals
- **New files:** 22 (4 pages, 9 components, 5 CSS, 6 JS)
- **Modified files:** 10
