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

  // Auth state
  const authLink  = document.getElementById('nav-auth-link');
  const adminLink = document.getElementById('nav-admin-link');
  if (!authLink) return;

  try {
    const { data: { session } } = await supabase.auth.getSession();

    if (session) {
      authLink.textContent = 'Moj profil';
      authLink.href = 'profile.html';

      // Check admin
      const { data: profile } = await supabase
        .from('profiles')
        .select('is_admin')
        .eq('id', session.user.id)
        .single();

      if (profile?.is_admin && adminLink) {
        adminLink.hidden = false;
      }
    }
  } catch {
    // Supabase not available — keep default nav
  }
}
