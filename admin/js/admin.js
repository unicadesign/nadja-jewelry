/* ─── ADMIN PANEL JS ─────────────────────────── */
import { supabase } from '../../js/modules/supabase.js';
import { injectSpeedInsights } from '@vercel/speed-insights';
import { inject } from '@vercel/analytics';
import { showConfirm, showAlert, showPrompt } from '../../js/modules/modal.js';

const PANELS = ['dashboard', 'products', 'orders', 'users'];

// In-memory cache refreshed from Supabase
let cachedProducts = [];
let cachedOrders   = [];
let cachedUsers    = [];

async function loadComponent(name) {
  const res  = await fetch(`components/${name}.html`);
  const html = await res.text();
  const slot = document.querySelector(`[data-component="${name}"]`);
  if (slot) slot.outerHTML = html;
}

/* ── Data helpers (Supabase) ────────────────── */
async function fetchProducts() {
  const { data } = await supabase.from('products').select('*').order('created_at');
  cachedProducts = data || [];
  return cachedProducts;
}
async function fetchOrders() {
  const { data } = await supabase.from('orders').select('*').order('created_at', { ascending: false });
  cachedOrders = data || [];
  return cachedOrders;
}
async function fetchUsers() {
  const { data } = await supabase.from('profiles').select('*').order('created_at');
  cachedUsers = data || [];
  return cachedUsers;
}

function getProducts() { return cachedProducts; }
function getOrders()   { return cachedOrders; }
function getUsers()    { return cachedUsers; }

async function saveProduct(product) {
  const { error } = await supabase.from('products').upsert(product, { onConflict: 'id' });
  if (error) showAlert('Greška pri čuvanju: ' + error.message);
  await fetchProducts();
}
async function deleteProduct(id) {
  const { error } = await supabase.from('products').delete().eq('id', id);
  if (error) showAlert('Greška pri brisanju: ' + error.message);
  await fetchProducts();
}

/* ── Default care/shipping/specs ────────────── */
const DEFAULT_CARE = {
  intro: 'Porcelan i pečeno zlato su veoma trajni — više nego prevučeni nakit. Ali kao i svi fini komadi, malo pažnje produžava im vek.',
  tips: [
    'Skinite pre kupanja ili plivanja',
    'Izbegavajte direktan kontakt sa parfemima i losionima',
    'Čistite mekom suvom krpom',
    'Čuvajte odvojeno da sprečite ogrebotine',
    'Zlato neće potamneti niti izbledeti — pečeno je u peći, nije prevučeno'
  ]
};

const DEFAULT_SHIPPING = [
  { label: 'Obrada', text: '1–3 radna dana (svaki komad je pojedinačno umotan)' },
  { label: 'EU dostava', text: '3–5 radnih dana · Besplatno iznad RSD120' },
  { label: 'Međunarodno', text: '5–10 radnih dana · Praćena pošiljka' },
  { label: 'Povraćaj', text: 'Besplatno u roku od 14 dana, nenošeno i u originalnom pakovanju' },
  { label: 'Po meri', text: 'Porudžbine po meri su konačna prodaja' }
];

const DEFAULT_SPECS = {
  goldPurity: '24k', goldMethod: 'Pečeno u peći', size: '', weight: '',
  chain: 'Pozlaćen', madeIn: 'Zagreb', edition: 'Solstice', uniqueness: 'Jedinstven'
};

const DEFAULT_MATERIALS = [
  { label: 'Privezak', text: 'Fini beli porcelan (staklast, neporozan nakon pečenja)' },
  { label: 'Zlato', text: 'Tečno 24-karatno zlato, pečeno na 780°C — trajno spojeno sa glazurom' },
  { label: 'Lanac', text: 'Pozlaćeni mesing, 14k zlato preko jezgra od sterling srebra' },
  { label: 'Kopča', text: 'Karabiner, pozlaćen' },
  { label: 'Dimenzije', text: '' }
];

function makeProduct(id, name, price, category, stock, imgFolder) {
  return {
    id, name, price, category, collection: 'Solstice Edit', stock, status: 'active',
    shortDesc: '',
    images: {
      card: `../assets/products/${imgFolder}/card.jpg`,
      gallery1: '', gallery2: '', gallery3: '', gallery4: '', story: ''
    },
    description: { para1: '', para2: '' },
    materials: DEFAULT_MATERIALS.map(m => ({ ...m })),
    specs: { ...DEFAULT_SPECS },
    story: { title: '', para1: '', para2: '' },
    care: { intro: DEFAULT_CARE.intro, tips: [...DEFAULT_CARE.tips] },
    shipping: DEFAULT_SHIPPING.map(s => ({ ...s }))
  };
}

function getDefaultProducts() {
  return [
    makeProduct('luna-pendant', 'Luna Pendant', 148, 'ogrlice', 3, 'luna-pendant'),
    makeProduct('arc-earrings', 'Arc Earrings', 112, 'mindjuse', 2, 'arc-earrings'),
    makeProduct('eclipse-pendant', 'Eclipse Pendant', 158, 'ogrlice', 5, 'eclipse-pendant'),
    makeProduct('gilded-cuff', 'Gilded Cuff', 165, 'narukvice', 4, 'gilded-cuff'),
    makeProduct('solstice-ring', 'Solstice Ring', 96, 'prstenje', 8, 'solstice-ring'),
    makeProduct('dew-drop-necklace', 'Dew Drop Necklace', 134, 'ogrlice', 6, 'dew-drop-necklace'),
    makeProduct('lumina-bracelet', 'Lumina Bracelet', 178, 'narukvice', 3, 'lumina-bracelet'),
    makeProduct('crescent-studs', 'Crescent Studs', 89, 'mindjuse', 10, 'crescent-studs'),
    makeProduct('void-pendant', 'Void Pendant', 142, 'ogrlice', 4, 'void-pendant'),
    makeProduct('terra-ring', 'Terra Ring', 102, 'prstenje', 7, 'terra-ring'),
    makeProduct('pebble-earrings', 'Pebble Earrings', 96, 'mindjuse', 5, 'pebble-earrings'),
    makeProduct('wave-cuff', 'Wave Cuff', 145, 'narukvice', 3, 'wave-cuff'),
  ];
}

const categoryMap = { ogrlice: 'Ogrlice', mindjuse: 'Minđuše', prstenje: 'Prstenje', narukvice: 'Narukvice' };
const statusMap   = { active: 'Aktivan', draft: 'Nacrt', 'sold-out': 'Rasprodato' };
const orderStatusMap = {
  processing: { label: 'U obradi',      class: 'admin-status--processing' },
  ready:      { label: 'Spremno za slanje', class: 'admin-status--ready' },
  shipped:    { label: 'Poslato',        class: 'admin-status--shipped' },
  delivered:  { label: 'Isporučeno',     class: 'admin-status--delivered' },
  canceled:   { label: 'Otkazano',       class: 'admin-status--canceled' }
};

/* ── Panel switching ────────────────────────── */
function initSidebar() {
  const navItems = document.querySelectorAll('.admin-nav-item[data-panel]');

  navItems.forEach(item => {
    item.addEventListener('click', async () => {
      const panel = item.dataset.panel;
      navItems.forEach(n => n.classList.remove('active'));
      item.classList.add('active');

      PANELS.forEach(p => {
        const el = document.getElementById(`panel-${p}`);
        if (el) el.hidden = p !== panel;
      });

      if (panel === 'products')  { showProductList(); await fetchProducts(); renderProducts(); }
      if (panel === 'dashboard') { await Promise.all([fetchProducts(), fetchOrders(), fetchUsers()]); renderDashboard(); }
      if (panel === 'orders')    { await fetchOrders(); renderOrders(); }
      if (panel === 'users')     { await fetchUsers(); renderUsers(); }
    });
  });
}

/* ── Dashboard ──────────────────────────────── */
function renderDashboard() {
  const orders   = getOrders();
  const users    = getUsers();
  const products = getProducts();
  const revenue  = orders.reduce((sum, o) => sum + (o.total || 0), 0);

  const expenses = orders.reduce((sum, o) => sum + ((o.expenses || []).reduce((s, e) => s + (parseFloat(e.amount) || 0), 0)), 0);
  const profit   = revenue - expenses;

  document.getElementById('stat-orders').textContent    = orders.length;
  document.getElementById('stat-revenue').textContent   = `RSD ${revenue}`;
  document.getElementById('stat-expenses').textContent  = `RSD ${expenses}`;
  document.getElementById('stat-profit').textContent    = `RSD ${profit}`;
  document.getElementById('stat-products').textContent  = products.length;
  document.getElementById('stat-users').textContent     = users.length;
  document.getElementById('admin-date').textContent     = new Date().toLocaleDateString('sr-Latn-RS', { day: 'numeric', month: 'long', year: 'numeric' });

  const tbody = document.getElementById('dashboard-orders-body');
  if (!tbody) return;

  if (orders.length === 0) {
    tbody.innerHTML = '<tr class="admin-table-empty"><td colspan="5">Nema porudžbina</td></tr>';
    return;
  }

  const recent = orders.slice(-5).reverse();
  tbody.innerHTML = recent.map(o => {
    const status = orderStatusMap[o.status] || orderStatusMap.processing;
    const date   = new Date(o.date).toLocaleDateString('sr-Latn-RS');
    const name   = o.shipping ? `${o.shipping.firstName} ${o.shipping.lastName}` : '—';
    return `<tr>
      <td><strong>#${o.id}</strong></td>
      <td>${name}</td>
      <td>RSD ${o.total}</td>
      <td><span class="admin-status ${status.class}">${status.label}</span></td>
      <td>${date}</td>
    </tr>`;
  }).join('');
}

/* ── Products — List view ───────────────────── */
function showProductList() {
  document.getElementById('products-list-view').hidden = false;
  document.getElementById('products-form-view').hidden = true;
}

function showProductForm() {
  document.getElementById('products-list-view').hidden = true;
  document.getElementById('products-form-view').hidden = false;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderProducts() {
  const products = getProducts();
  const tbody = document.getElementById('products-body');
  if (!tbody) return;

  tbody.innerHTML = products.map(p => {
    const img = p.images?.card || p.image || '';
    const statusClass = `admin-status--${p.status}`;
    return `<tr>
      <td><img class="admin-table-thumb" src="${img}" alt="${p.name}" /></td>
      <td><strong>${p.name}</strong></td>
      <td>RSD ${p.price}</td>
      <td>${categoryMap[p.category] || p.category}</td>
      <td>${p.stock || 0}</td>
      <td><span class="admin-status ${statusClass}">${statusMap[p.status] || p.status}</span></td>
      <td>
        <div class="admin-actions">
          <button class="admin-btn-sm" data-edit="${p.id}">Izmeni</button>
          <button class="admin-btn-sm admin-btn-sm--danger" data-delete="${p.id}">Obriši</button>
        </div>
      </td>
    </tr>`;
  }).join('');
}

/* ── Products — Form logic ──────────────────── */
let editingProductId = null;

/* ── Dynamic row helpers ────────────────────── */
function addPairRow(container, label = '', text = '', labelPlaceholder = 'Naziv', textPlaceholder = 'Opis') {
  const row = document.createElement('div');
  row.className = 'dynamic-row';
  row.innerHTML = `
    <input class="admin-form-input material-label" value="${escHtml(label)}" placeholder="${labelPlaceholder}" />
    <input class="admin-form-input material-text" value="${escHtml(text)}" placeholder="${textPlaceholder}" />
    <button type="button" class="dynamic-row-remove" aria-label="Ukloni">✕</button>
  `;
  row.querySelector('.dynamic-row-remove').addEventListener('click', () => row.remove());
  container.appendChild(row);
}

function addSingleRow(container, text = '', placeholder = '') {
  const row = document.createElement('div');
  row.className = 'dynamic-row';
  row.innerHTML = `
    <input class="admin-form-input dynamic-row-single" value="${escHtml(text)}" placeholder="${placeholder}" />
    <button type="button" class="dynamic-row-remove" aria-label="Ukloni">✕</button>
  `;
  row.querySelector('.dynamic-row-remove').addEventListener('click', () => row.remove());
  container.appendChild(row);
}

function collectPairRows(container) {
  return [...container.querySelectorAll('.dynamic-row')].map(row => ({
    label: row.querySelector('.material-label')?.value?.trim() || '',
    text:  row.querySelector('.material-text')?.value?.trim() || ''
  })).filter(r => r.label || r.text);
}

function collectSingleRows(container) {
  return [...container.querySelectorAll('.dynamic-row')]
    .map(row => row.querySelector('.dynamic-row-single')?.value?.trim() || '')
    .filter(Boolean);
}

function escHtml(str) {
  return (str || '').replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

/* ── Populate form ──────────────────────────── */
function populateForm(product) {
  const p = product || makeProduct('', '', 0, 'ogrlice', 10, '');

  document.getElementById('prod-name').value       = p.name || '';
  document.getElementById('prod-price').value      = p.price || '';
  document.getElementById('prod-category').value   = p.category || 'ogrlice';
  document.getElementById('prod-collection').value = p.collection || 'Solstice Edit';
  document.getElementById('prod-stock').value      = p.stock ?? 10;
  document.getElementById('prod-status').value     = p.status || 'active';
  document.getElementById('prod-short-desc').value = p.shortDesc || '';

  // Images
  const imgKeys = ['card', 'gallery1', 'gallery2', 'gallery3', 'gallery4', 'story'];
  imgKeys.forEach(key => {
    const input = document.getElementById(`prod-img-${key}`);
    if (input) input.value = p.images?.[key] || '';
    updateImagePreview(key);
  });

  // Description
  document.getElementById('prod-desc-1').value = p.description?.para1 || '';
  document.getElementById('prod-desc-2').value = p.description?.para2 || '';

  // Materials (dynamic)
  const matContainer = document.getElementById('materials-rows');
  matContainer.innerHTML = '';
  (p.materials || DEFAULT_MATERIALS).forEach(m => addPairRow(matContainer, m.label, m.text, 'Naziv materijala', 'Opis materijala'));

  // Specs (dynamic — now key/value pairs)
  const specsContainer = document.getElementById('specs-rows');
  specsContainer.innerHTML = '';
  const specs = p.specs || DEFAULT_SPECS;
  if (Array.isArray(specs)) {
    specs.forEach(s => addPairRow(specsContainer, s.label, s.text, 'Specifikacija', 'Vrednost'));
  } else {
    // Convert old object format to array of pairs
    const specPairs = [
      { label: 'Čistoća zlata', text: specs.goldPurity || '24k' },
      { label: 'Metoda pozlate', text: specs.goldMethod || 'Pečeno u peći' },
      { label: 'Veličina', text: specs.size || '' },
      { label: 'Težina', text: specs.weight || '' },
      { label: 'Lanac', text: specs.chain || 'Pozlaćen' },
      { label: 'Izrađeno u', text: specs.madeIn || 'Zagreb' },
      { label: 'Kolekcija', text: specs.edition || 'Solstice' },
      { label: 'Svaki komad', text: specs.uniqueness || 'Jedinstven' },
    ];
    specPairs.forEach(s => addPairRow(specsContainer, s.label, s.text, 'Specifikacija', 'Vrednost'));
  }

  // Story
  document.getElementById('prod-story-title').value = p.story?.title || '';
  document.getElementById('prod-story-1').value     = p.story?.para1 || '';
  document.getElementById('prod-story-2').value     = p.story?.para2 || '';

  // Care tips (dynamic single rows)
  document.getElementById('care-intro').value = p.care?.intro || DEFAULT_CARE.intro;
  const careContainer = document.getElementById('care-rows');
  careContainer.innerHTML = '';
  (p.care?.tips || DEFAULT_CARE.tips).forEach(tip => addSingleRow(careContainer, tip, 'Savet za negu'));

  // Shipping (dynamic pair rows)
  const shipContainer = document.getElementById('shipping-rows');
  shipContainer.innerHTML = '';
  (p.shipping || DEFAULT_SHIPPING).forEach(s => addPairRow(shipContainer, s.label, s.text, 'Naziv', 'Opis'));
}

/* ── Collect form data ──────────────────────── */
function collectFormData() {
  const name = document.getElementById('prod-name').value.trim();
  const id   = editingProductId || name.toLowerCase().replace(/\s+/g, '-');

  return {
    id,
    name,
    price: parseFloat(document.getElementById('prod-price').value) || 0,
    category: document.getElementById('prod-category').value,
    collection: document.getElementById('prod-collection').value,
    stock: parseInt(document.getElementById('prod-stock').value) || 0,
    status: document.getElementById('prod-status').value,
    shortDesc: document.getElementById('prod-short-desc').value,
    images: {
      card:     document.getElementById('prod-img-card').value,
      gallery1: document.getElementById('prod-img-gallery1').value,
      gallery2: document.getElementById('prod-img-gallery2').value,
      gallery3: document.getElementById('prod-img-gallery3').value,
      gallery4: document.getElementById('prod-img-gallery4').value,
      story:    document.getElementById('prod-img-story').value,
    },
    description: {
      para1: document.getElementById('prod-desc-1').value,
      para2: document.getElementById('prod-desc-2').value,
    },
    materials: collectPairRows(document.getElementById('materials-rows')),
    specs: collectPairRows(document.getElementById('specs-rows')),
    story: {
      title: document.getElementById('prod-story-title').value,
      para1: document.getElementById('prod-story-1').value,
      para2: document.getElementById('prod-story-2').value,
    },
    care: {
      intro: document.getElementById('care-intro').value,
      tips: collectSingleRows(document.getElementById('care-rows')),
    },
    shipping: collectPairRows(document.getElementById('shipping-rows')),
  };
}

function updateImagePreview(key) {
  const input   = document.getElementById(`prod-img-${key}`);
  const preview = document.getElementById(`preview-${key}`);
  if (!input || !preview) return;

  const src = input.value.trim();
  if (src) {
    const img = document.createElement('img');
    img.src = src.startsWith('../') ? src : `../${src}`;
    img.alt = key;
    img.onerror = () => {
      preview.innerHTML = `<span class="image-slot-placeholder">✕</span>`;
      preview.classList.remove('has-image');
    };
    img.onload = () => {
      preview.innerHTML = '';
      preview.appendChild(img);
      preview.classList.add('has-image');
    };
  } else {
    const placeholder = key === 'card' || key === 'story' ? '✦' : key.replace('gallery', '');
    preview.innerHTML = `<span class="image-slot-placeholder">${placeholder}</span>`;
    preview.classList.remove('has-image');
  }
}

function initProductActions() {
  // Table actions (edit/delete)
  document.getElementById('products-body')?.addEventListener('click', async (e) => {
    const editBtn   = e.target.closest('[data-edit]');
    const deleteBtn = e.target.closest('[data-delete]');

    if (editBtn) {
      const products = getProducts();
      const product  = products.find(p => p.id === editBtn.dataset.edit);
      if (product) {
        editingProductId = product.id;
        document.getElementById('product-form-title').textContent = 'Izmeni proizvod';
        populateForm(product);
        showProductForm();
      }
    }

    if (deleteBtn) {
      const ok = await showConfirm('Da li ste sigurni da želite da obrišete ovaj proizvod?', { confirmText: 'Obriši', danger: true });
      if (!ok) return;
      await deleteProduct(deleteBtn.dataset.delete);
      renderProducts();
      renderDashboard();
    }
  });

  // Add product button
  document.getElementById('add-product-btn')?.addEventListener('click', () => {
    editingProductId = null;
    document.getElementById('product-form-title').textContent = 'Dodaj proizvod';
    populateForm(null);
    showProductForm();
  });

  // Back / Cancel
  document.getElementById('product-form-back')?.addEventListener('click', showProductList);
  document.getElementById('product-form-cancel')?.addEventListener('click', showProductList);

  // Form submit
  document.getElementById('product-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = collectFormData();

    await saveProduct(data);
    showProductList();
    renderProducts();
    renderDashboard();
    editingProductId = null;
  });

  // Dynamic row "add" buttons
  document.getElementById('add-material-row')?.addEventListener('click', () => {
    addPairRow(document.getElementById('materials-rows'), '', '', 'Naziv materijala', 'Opis materijala');
  });
  document.getElementById('add-spec-row')?.addEventListener('click', () => {
    addPairRow(document.getElementById('specs-rows'), '', '', 'Specifikacija', 'Vrednost');
  });
  document.getElementById('add-care-row')?.addEventListener('click', () => {
    addSingleRow(document.getElementById('care-rows'), '', 'Savet za negu');
  });
  document.getElementById('add-shipping-row')?.addEventListener('click', () => {
    addPairRow(document.getElementById('shipping-rows'), '', '', 'Naziv', 'Opis');
  });

  // Image preview on input change
  document.querySelectorAll('.image-slot-input').forEach(input => {
    input.addEventListener('change', () => {
      const key = input.closest('.image-slot')?.dataset.imageKey;
      if (key) updateImagePreview(key);
    });
    input.addEventListener('blur', () => {
      const key = input.closest('.image-slot')?.dataset.imageKey;
      if (key) updateImagePreview(key);
    });
  });
}

/* ── Form sections (accordion) ──────────────── */
function initFormSections() {
  document.querySelectorAll('.form-section-header').forEach(header => {
    header.addEventListener('click', () => {
      const section = header.closest('.form-section');
      const body    = section.querySelector('.form-section-body');
      const icon    = section.querySelector('.form-section-icon');
      const isOpen  = section.classList.contains('open');

      if (isOpen) {
        section.classList.remove('open');
        body.hidden = true;
        icon.textContent = '+';
      } else {
        section.classList.add('open');
        body.hidden = false;
        icon.textContent = '−';
      }
    });
  });
}

/* ── Orders ─────────────────────────────────── */
let currentOrderId = null;

function showOrderList() {
  document.getElementById('orders-list-view').hidden = false;
  document.getElementById('order-detail-view').hidden = true;
}

function showOrderDetail() {
  document.getElementById('orders-list-view').hidden = true;
  document.getElementById('order-detail-view').hidden = false;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderOrders() {
  const orders = getOrders();
  const tbody  = document.getElementById('orders-body');
  if (!tbody) return;

  if (orders.length === 0) {
    tbody.innerHTML = '<tr class="admin-table-empty"><td colspan="7">Nema porudžbina</td></tr>';
    return;
  }

  tbody.innerHTML = orders.map(o => {
    const name   = o.shipping ? `${o.shipping.firstName} ${o.shipping.lastName}` : '—';
    const items  = (o.items || []).map(i => i.name).join(', ');
    const date   = new Date(o.created_at).toLocaleDateString('sr-Latn-RS');
    const status = orderStatusMap[o.status] || orderStatusMap.processing;

    return `<tr>
      <td><strong>#${o.id}</strong></td>
      <td>${name}</td>
      <td style="max-width:200px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${items}</td>
      <td>RSD ${o.total}</td>
      <td><span class="admin-status ${status.class}">${status.label}</span></td>
      <td>${date}</td>
      <td>
        <div class="admin-actions">
          <button class="admin-btn-view" data-view-order="${o.id}">Detalji</button>
          <button class="admin-btn-sm admin-btn-sm--danger" data-delete-order="${o.id}">Obriši</button>
        </div>
      </td>
    </tr>`;
  }).join('');
}

function renderOrderDetail(orderId) {
  const order = getOrders().find(o => o.id === orderId);
  if (!order) return;

  currentOrderId = orderId;

  // Title
  document.getElementById('order-detail-title').textContent = `Porudžbina #${order.id}`;

  // Items
  const itemsEl = document.getElementById('order-detail-items');
  const items = order.items || [];
  itemsEl.innerHTML = items.map(item => `
    <div class="order-detail-item">
      <img class="order-detail-item-img" src="${item.image || ''}" alt="${item.name}" />
      <div class="order-detail-item-name">${item.name}</div>
      <div class="order-detail-item-qty">× ${item.qty}</div>
      <div class="order-detail-item-price">RSD ${item.price * item.qty}</div>
    </div>
  `).join('');

  // Summary
  const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0);
  const shippingCost = order.total - subtotal;
  document.getElementById('order-detail-subtotal').textContent = `RSD ${subtotal}`;
  document.getElementById('order-detail-shipping-cost').textContent = shippingCost > 0 ? `RSD ${shippingCost}` : 'Besplatno';
  document.getElementById('order-detail-total').textContent = `RSD ${order.total}`;

  // Status
  document.getElementById('order-detail-status').value = order.status || 'processing';

  // Customer
  const s = order.shipping || {};
  document.getElementById('order-detail-customer').innerHTML = `
    <strong>${s.firstName || ''} ${s.lastName || ''}</strong><br>
    ${s.email || ''}<br>
    ${s.phone || ''}
  `;

  // Address
  document.getElementById('order-detail-address').innerHTML = `
    ${s.address || ''}<br>
    ${s.zip || ''} ${s.city || ''}<br>
    ${s.country || ''}
  `;

  // Date
  document.getElementById('order-detail-date').textContent =
    new Date(order.created_at).toLocaleDateString('sr-Latn-RS', {
      day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit'
    });

  // Expenses
  renderExpenses(order);

  showOrderDetail();
}

function renderExpenses(order) {
  const list = document.getElementById('order-expenses-list');
  const totalWrap = document.getElementById('order-expenses-total-wrap');
  const totalEl = document.getElementById('order-expenses-total');
  const profitWrap = document.getElementById('order-profit-wrap');
  const profitEl = document.getElementById('order-profit');

  const expenses = order.expenses || [];

  if (expenses.length === 0) {
    list.innerHTML = '<p style="font-size:13px;color:var(--muted);">Nema troškova</p>';
    totalWrap.hidden = true;
    profitWrap.hidden = true;
    return;
  }

  list.innerHTML = expenses.map((exp, i) => `
    <div class="expense-row">
      <span class="expense-value">${exp.name}</span>
      <span class="expense-amount-val">RSD ${exp.amount}</span>
      <button class="dynamic-row-remove" data-remove-expense="${i}" aria-label="Ukloni">✕</button>
    </div>
  `).join('');

  const expenseTotal = expenses.reduce((sum, e) => sum + (parseFloat(e.amount) || 0), 0);
  totalWrap.hidden = false;
  totalEl.textContent = `RSD ${expenseTotal}`;

  profitWrap.hidden = false;
  const profit = order.total - expenseTotal;
  profitEl.textContent = `RSD ${profit}`;
  profitEl.style.color = profit >= 0 ? '#3DA55C' : 'rgba(255,80,80,0.8)';
}

function initOrderActions() {
  // View order detail + delete from list
  document.getElementById('orders-body')?.addEventListener('click', async (e) => {
    // Check delete FIRST (more specific) before view
    const deleteBtn = e.target.closest('[data-delete-order]');
    if (deleteBtn) {
      e.stopPropagation();
      const ok = await showConfirm('Da li ste sigurni da želite da obrišete ovu porudžbinu?', { confirmText: 'Obriši', danger: true });
      if (!ok) return;
      await supabase.from('orders').delete().eq('id', parseInt(deleteBtn.dataset.deleteOrder));
      await fetchOrders();
      renderOrders();
      renderDashboard();
      return;
    }

    const viewBtn = e.target.closest('[data-view-order]');
    if (viewBtn) {
      renderOrderDetail(parseInt(viewBtn.dataset.viewOrder));
    }
  });

  // Back to list — re-render to show updated statuses
  document.getElementById('order-detail-back')?.addEventListener('click', () => {
    currentOrderId = null;
    renderOrders();
    showOrderList();
  });

  // Delete from detail view
  document.getElementById('order-detail-delete')?.addEventListener('click', async () => {
    if (!currentOrderId) return;
    const ok = await showConfirm('Da li ste sigurni da želite da obrišete ovu porudžbinu?', { confirmText: 'Obriši', danger: true });
    if (!ok) return;
    await supabase.from('orders').delete().eq('id', currentOrderId);
    await fetchOrders();
    currentOrderId = null;
    showOrderList();
    renderOrders();
    renderDashboard();
  });

  // Status change in detail view — update DB + send email
  document.getElementById('order-detail-status')?.addEventListener('change', async (e) => {
    if (!currentOrderId) return;
    const newStatus = e.target.value;

    // Capture order BEFORE refetch (avoids re-find issues)
    const order = getOrders().find(o => o.id === currentOrderId);

    await supabase.from('orders').update({ status: newStatus }).eq('id', currentOrderId);
    await fetchOrders();

    // Send status email
    if (order && ['ready', 'shipped', 'delivered', 'canceled'].includes(newStatus)) {
      try {
        const resp = await fetch('/api/send-email', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ type: newStatus, order: { ...order, status: newStatus } })
        });
        const data = await resp.json();
        console.log('Email API response:', data);
      } catch (err) {
        console.error('Email fetch failed:', err);
      }
    } else {
      console.log('Email skipped — order found:', !!order, 'status:', newStatus, 'currentOrderId:', currentOrderId);
    }
  });

  // Add expense
  document.getElementById('add-expense-btn')?.addEventListener('click', async () => {
    if (!currentOrderId) return;

    const result = await showPrompt([
      { label: 'Naziv troška', placeholder: 'npr. Materijal, Dostava...', key: 'name' },
      { label: 'Iznos (RSD)', placeholder: '0', type: 'number', key: 'amount' }
    ], { title: 'Dodaj trošak', submitText: 'Dodaj' });

    if (!result || !result.name) return;

    const order = getOrders().find(o => o.id === currentOrderId);
    if (!order) return;

    const expenses = order.expenses || [];
    expenses.push({ name: result.name.trim(), amount: parseFloat(result.amount) || 0 });

    await supabase.from('orders').update({ expenses }).eq('id', currentOrderId);
    await fetchOrders();

    // Re-render detail with updated data
    renderOrderDetail(currentOrderId);
  });

  // Remove expense
  document.getElementById('order-expenses-list')?.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-remove-expense]');
    if (!btn || !currentOrderId) return;

    const ok = await showConfirm('Ukloniti ovaj trošak?', { confirmText: 'Ukloni', danger: true });
    if (!ok) return;

    const idx = parseInt(btn.dataset.removeExpense);
    const order = getOrders().find(o => o.id === currentOrderId);
    if (!order) return;

    const expenses = order.expenses || [];
    expenses.splice(idx, 1);

    await supabase.from('orders').update({ expenses }).eq('id', currentOrderId);
    await fetchOrders();
    renderOrderDetail(currentOrderId);
  });
}

/* ── Users ──────────────────────────────────── */
function renderUsers() {
  const users  = getUsers();
  const orders = getOrders();
  const tbody  = document.getElementById('users-body');
  if (!tbody) return;

  if (users.length === 0) {
    tbody.innerHTML = '<tr class="admin-table-empty"><td colspan="4">Nema registrovanih korisnika</td></tr>';
    return;
  }

  tbody.innerHTML = users.map(u => {
    const orderCount = orders.filter(o => o.userId === u.id).length;
    const joined     = new Date(u.joinedDate).toLocaleDateString('sr-Latn-RS');
    return `<tr>
      <td><strong>${u.firstName} ${u.lastName}</strong></td>
      <td>${u.email}</td>
      <td>${orderCount}</td>
      <td>${joined}</td>
    </tr>`;
  }).join('');
}

/* ── Init ───────────────────────────────────── */
async function init() {
  // Auth guard — must be logged in AND admin
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) {
    window.location.href = '../auth.html';
    return;
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('is_admin')
    .eq('id', session.user.id)
    .single();

  if (!profile?.is_admin) {
    window.location.href = '../index.html';
    return;
  }

  await loadComponent('admin-sidebar');

  const main   = document.getElementById('admin-main');
  const panels = ['admin-dashboard', 'admin-products', 'admin-orders', 'admin-users'];

  for (const name of panels) {
    const res  = await fetch(`components/${name}.html`);
    const html = await res.text();
    const slot = main.querySelector(`[data-component="${name}"]`);
    if (slot) {
      slot.outerHTML = html;
    } else {
      main.insertAdjacentHTML('beforeend', html);
    }
  }

  // Fetch all data from Supabase
  await Promise.all([fetchProducts(), fetchOrders(), fetchUsers()]);

  initSidebar();
  initProductActions();
  initFormSections();
  initOrderActions();
  renderDashboard();
  
  injectSpeedInsights();
  inject();
}

init();
