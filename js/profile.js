import { injectSpeedInsights } from '@vercel/speed-insights';
import { inject } from '@vercel/analytics';
import { initCursor }      from './modules/cursor.js';
import { initScrollReveal } from './modules/scroll-reveal.js';
import { initNav }          from './modules/nav.js';
import { initCartDrawer }   from './modules/cart-drawer.js';
import { supabase }         from './modules/supabase.js';
import { showAlert, showConfirm } from './modules/modal.js';

const COMPONENTS = ['cart-drawer', 'nav', 'profile-main', 'footer'];

async function loadComponent(name) {
  const res  = await fetch(`components/${name}.html`);
  const html = await res.text();
  const slot = document.querySelector(`[data-component="${name}"]`);
  if (slot) slot.outerHTML = html;
}

let currentUser = null;
let currentProfile = null;

/* ── Populate sidebar ───────────────────────── */
function populateSidebar() {
  if (!currentProfile) return;
  const p = currentProfile;

  const nameEl   = document.getElementById('profile-sidebar-name');
  const emailEl  = document.getElementById('profile-sidebar-email');
  const avatarEl = document.getElementById('profile-avatar-initial');

  if (nameEl) nameEl.textContent = `${p.first_name || ''} ${p.last_name || ''}`.trim() || 'Korisnik';
  if (emailEl) emailEl.textContent = p.email || '';
  if (avatarEl) avatarEl.textContent = (p.first_name?.[0] || 'N').toUpperCase();
}

/* ── Populate profile form ──────────────────── */
function populateForm() {
  if (!currentProfile) return;
  const p = currentProfile;

  document.getElementById('prof-first').value   = p.first_name || '';
  document.getElementById('prof-last').value    = p.last_name || '';
  document.getElementById('prof-email').value   = p.email || '';
  document.getElementById('prof-phone').value   = p.phone || '';
  document.getElementById('prof-address').value = p.address || '';
}

/* ── Panel switching ────────────────────────── */
function initPanels() {
  const navItems = document.querySelectorAll('.profile-nav-item[data-section]');
  const panels   = document.querySelectorAll('.profile-panel');

  navItems.forEach(item => {
    item.addEventListener('click', () => {
      const section = item.dataset.section;
      navItems.forEach(n => n.classList.remove('active'));
      item.classList.add('active');
      panels.forEach(p => { p.hidden = p.id !== `panel-${section}`; });
    });
  });
}

/* ── Profile form save ──────────────────────── */
function initProfileSave() {
  const form = document.getElementById('profile-form');
  const toast = document.getElementById('profile-toast');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const updates = {
      first_name: document.getElementById('prof-first')?.value || '',
      last_name:  document.getElementById('prof-last')?.value || '',
      email:      document.getElementById('prof-email')?.value || '',
      phone:      document.getElementById('prof-phone')?.value || '',
      address:    document.getElementById('prof-address')?.value || '',
    };

    const { error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', currentUser.id);

    if (error) {
      showAlert('Greška pri čuvanju: ' + error.message);
      return;
    }

    currentProfile = { ...currentProfile, ...updates };
    populateSidebar();

    if (toast) {
      toast.hidden = false;
      setTimeout(() => { toast.hidden = true; }, 3000);
    }
  });
}

/* ── Render orders ──────────────────────────── */
async function renderOrders() {
  const list = document.getElementById('orders-list');
  if (!list) return;

  const { data: orders, error } = await supabase
    .from('orders')
    .select('*')
    .eq('user_id', currentUser.id)
    .order('created_at', { ascending: false });

  if (error || !orders || orders.length === 0) return;

  const statusMap = {
    'processing': { label: 'U obradi', class: 'order-status--processing' },
    'shipped':    { label: 'Poslato',  class: 'order-status--shipped' },
    'delivered':  { label: 'Isporučeno', class: 'order-status--delivered' }
  };

  list.innerHTML = orders.map(order => {
    const status = statusMap[order.status] || statusMap.processing;
    const date = new Date(order.created_at).toLocaleDateString('sr-Latn-RS', {
      day: 'numeric', month: 'long', year: 'numeric'
    });
    const thumbs = (order.items || []).map(item =>
      `<img class="order-item-thumb" src="${item.image}" alt="${item.name}" />`
    ).join('');

    return `
      <div class="order-card">
        <div class="order-card-header">
          <div>
            <div class="order-card-id">Porudžbina #${order.id}</div>
            <div class="order-card-date">${date}</div>
          </div>
          <span class="order-status ${status.class}">${status.label}</span>
        </div>
        <div class="order-items">${thumbs}</div>
        <div class="order-card-footer">
          <span class="order-total-label">Ukupno</span>
          <span class="order-total-val">RSD ${order.total}</span>
        </div>
      </div>`;
  }).join('');
}

/* ── Password change ────────────────────────── */
function initPasswordChange() {
  const form = document.getElementById('password-form');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const newPw   = document.getElementById('pw-new');
    const confirm = document.getElementById('pw-confirm');

    if (newPw.value.length < 8) {
      newPw.classList.add('error');
      newPw.closest('.form-group').querySelector('.form-error').textContent = 'Minimum 8 karaktera';
      return;
    }
    if (newPw.value !== confirm.value) {
      confirm.classList.add('error');
      confirm.closest('.form-group').querySelector('.form-error').textContent = 'Lozinke se ne poklapaju';
      return;
    }

    const { error } = await supabase.auth.updateUser({ password: newPw.value });

    if (error) {
      showAlert('Greška: ' + error.message);
      return;
    }

    form.reset();
    showAlert('Lozinka uspešno promenjena', 'success');
  });
}

/* ── Logout ─────────────────────────────────── */
function initLogout() {
  document.getElementById('profile-logout')?.addEventListener('click', async () => {
    await supabase.auth.signOut();
    window.location.href = 'index.html';
  });

  document.getElementById('delete-account')?.addEventListener('click', async () => {
    const ok = await showConfirm('Da li ste sigurni da želite da obrišete nalog? Ova akcija je nepovratna.', { confirmText: 'Obriši nalog', danger: true });
    if (!ok) return;
    await supabase.auth.signOut();
    window.location.href = 'index.html';
  });
}

/* ── Init ───────────────────────────────────── */
async function init() {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) {
    window.location.href = 'auth.html';
    return;
  }

  currentUser = session.user;

  await Promise.all(COMPONENTS.map(loadComponent));
  initScrollReveal();
  initCursor();
  initNav();
  initCartDrawer();
  injectSpeedInsights();
  inject();

  // Fetch profile
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', currentUser.id)
    .single();

  currentProfile = profile || { first_name: '', last_name: '', email: currentUser.email };

  populateSidebar();
  populateForm();
  initPanels();
  initProfileSave();
  renderOrders();
  initPasswordChange();
  initLogout();
}

init();
