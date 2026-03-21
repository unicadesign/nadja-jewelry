import { injectSpeedInsights } from '@vercel/speed-insights';
import { initCursor }      from './modules/cursor.js';
import { injectSpeedInsights } from '@vercel/speed-insights';
import { initScrollReveal } from './modules/scroll-reveal.js';
import { initNav }          from './modules/nav.js';
import { initCartDrawer }   from './modules/cart-drawer.js';
import { supabase }         from './modules/supabase.js';

const COMPONENTS = ['cart-drawer', 'nav', 'auth-form', 'footer'];

async function loadComponent(name) {
  const res  = await fetch(`components/${name}.html`);
  const html = await res.text();
  const slot = document.querySelector(`[data-component="${name}"]`);
  if (slot) slot.outerHTML = html;
}

/* ── Tab switching ──────────────────────────── */
function initAuthTabs() {
  const tabs = document.querySelectorAll('.auth-tab');
  const forms = document.querySelectorAll('.auth-form');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.tab;

      tabs.forEach(t => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');

      forms.forEach(form => {
        form.hidden = form.dataset.panel !== target;
      });
    });
  });
}

/* ── Validation helpers ─────────────────────── */
function showError(input, message) {
  input.classList.add('error');
  input.classList.remove('valid');
  const err = input.closest('.form-group')?.querySelector('.form-error');
  if (err) err.textContent = message;
}

function showValid(input) {
  input.classList.remove('error');
  input.classList.add('valid');
  const err = input.closest('.form-group')?.querySelector('.form-error');
  if (err) err.textContent = '';
}

function clearValidation(input) {
  input.classList.remove('error', 'valid');
  const err = input.closest('.form-group')?.querySelector('.form-error');
  if (err) err.textContent = '';
}

function validateEmail(email) {
  return email.includes('@') && email.includes('.');
}

/* ── Inline validation on blur ──────────────── */
function initValidation() {
  document.querySelectorAll('.form-input').forEach(input => {
    input.addEventListener('blur', () => {
      if (!input.value.trim()) {
        showError(input, 'Ovo polje je obavezno');
        return;
      }
      if (input.type === 'email' && !validateEmail(input.value)) {
        showError(input, 'Unesite validnu email adresu');
        return;
      }
      if (input.id === 'signup-password' && input.value.length < 8) {
        showError(input, 'Lozinka mora imati minimum 8 karaktera');
        return;
      }
      if (input.id === 'signup-confirm') {
        const pw = document.getElementById('signup-password');
        if (pw && input.value !== pw.value) {
          showError(input, 'Lozinke se ne poklapaju');
          return;
        }
      }
      showValid(input);
    });

    input.addEventListener('input', () => clearValidation(input));
  });
}

/* ── Form submission ────────────────────────── */
function initSubmit() {
  // Login
  const loginForm = document.getElementById('login-form');
  loginForm?.addEventListener('submit', async (e) => {
    e.preventDefault();

    const email = document.getElementById('login-email');
    const pw    = document.getElementById('login-password');
    if (!email.value || !pw.value) return;

    const submitBtn = loginForm.querySelector('.auth-submit');
    submitBtn.disabled = true;
    submitBtn.querySelector('span:first-child') || (submitBtn.textContent = 'Prijavljujem...');

    const { error } = await supabase.auth.signInWithPassword({
      email: email.value.trim(),
      password: pw.value
    });

    if (error) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = 'Prijavi se <span class="btn-primary-arrow">↗</span>';
      if (error.message.includes('Invalid login')) {
        showError(pw, 'Pogrešan email ili lozinka');
      } else {
        showError(email, error.message);
      }
      return;
    }

    window.location.href = 'profile.html';
  });

  // Signup
  const signupForm = document.getElementById('signup-form');
  signupForm?.addEventListener('submit', async (e) => {
    e.preventDefault();

    const first   = document.getElementById('signup-first');
    const last    = document.getElementById('signup-last');
    const email   = document.getElementById('signup-email');
    const pw      = document.getElementById('signup-password');
    const confirm = document.getElementById('signup-confirm');

    let valid = true;
    [first, last, email, pw, confirm].forEach(input => {
      if (!input.value.trim()) { showError(input, 'Ovo polje je obavezno'); valid = false; }
    });
    if (!valid) return;

    if (!validateEmail(email.value)) { showError(email, 'Unesite validnu email adresu'); return; }
    if (pw.value.length < 8) { showError(pw, 'Lozinka mora imati minimum 8 karaktera'); return; }
    if (pw.value !== confirm.value) { showError(confirm, 'Lozinke se ne poklapaju'); return; }

    const submitBtn = signupForm.querySelector('.auth-submit');
    submitBtn.disabled = true;

    const { error } = await supabase.auth.signUp({
      email: email.value,
      password: pw.value,
      options: {
        data: {
          first_name: first.value.trim(),
          last_name: last.value.trim()
        }
      }
    });

    if (error) {
      submitBtn.disabled = false;
      if (error.message.includes('already registered')) {
        showError(email, 'Nalog sa ovim emailom već postoji');
      } else {
        showError(email, error.message);
      }
      return;
    }

    window.location.href = 'profile.html';
  });
}

/* ── Init ───────────────────────────────────── */
async function init() {
  // If already logged in, redirect
  const { data: { session } } = await supabase.auth.getSession();
  if (session) {
    window.location.href = 'profile.html';
    return;
  }

  await Promise.all(COMPONENTS.map(loadComponent));
  initScrollReveal();
  initCursor();
  initNav();
  initCartDrawer();
  injectSpeedInsights();
  initAuthTabs();
  initValidation();
  initSubmit();
  injectSpeedInsights();
}

init();
