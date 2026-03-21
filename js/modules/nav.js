import { supabase } from './supabase.js';

export async function initNav() {
  const nav = document.querySelector('.site-nav');

  // Scroll behavior
  window.addEventListener('scroll', () => {
    if (window.scrollY > 60) {
      nav.style.background = 'rgba(249,245,240,0.88)';
      nav.style.boxShadow  = '0 8px 40px rgba(26,23,20,0.1), inset 0 1px 0 rgba(255,255,255,0.5)';
    } else {
      nav.style.background = 'rgba(249,245,240,0.72)';
      nav.style.boxShadow  = '0 4px 32px rgba(26,23,20,0.06), inset 0 1px 0 rgba(255,255,255,0.5)';
    }
  }, { passive: true });

  // Hamburger menu toggle
  const hamburger  = document.getElementById('nav-hamburger');
  const navLinks   = document.getElementById('nav-links');
  const navOverlay = document.getElementById('nav-overlay');

  function openMenu() {
    hamburger.classList.add('is-open');
    navLinks.classList.add('is-open');
    navOverlay?.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }

  function closeMenu() {
    hamburger.classList.remove('is-open');
    navLinks.classList.remove('is-open');
    navOverlay?.classList.remove('is-open');
    document.body.style.overflow = '';
  }

  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.contains('is-open') ? closeMenu() : openMenu();
    });

    // Close menu when clicking a link or the overlay
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', closeMenu);
    });
    navOverlay?.addEventListener('click', closeMenu);
  }

  // Auth state
  const authLink     = document.getElementById('nav-auth-link');
  const adminLink    = document.getElementById('nav-admin-link');
  const mobileAuth   = document.getElementById('nav-mobile-auth');
  const mobileAdmin  = document.getElementById('nav-mobile-admin-item');
  if (!authLink) return;

  try {
    const { data: { session } } = await supabase.auth.getSession();

    if (session) {
      if (authLink) { authLink.textContent = 'Moj profil'; authLink.href = 'profile.html'; }
      if (mobileAuth) { mobileAuth.textContent = 'Moj profil'; mobileAuth.href = 'profile.html'; }

      // Check admin
      const { data: profile, error } = await supabase
        .from('profiles')
        .select('is_admin')
        .eq('id', session.user.id)
        .single();

      if (error) {
        console.warn('Nav admin check failed:', error.message);
      }

      if (profile && profile.is_admin === true) {
        if (adminLink) adminLink.hidden = false;
        if (mobileAdmin) mobileAdmin.hidden = false;
      }
    }
  } catch (err) {
    console.warn('Nav auth check failed:', err);
  }
}
