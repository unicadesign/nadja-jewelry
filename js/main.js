import { injectSpeedInsights } from '@vercel/speed-insights';
import { inject } from '@vercel/analytics';
import { initCursor }      from './modules/cursor.js';
import { initScrollReveal } from './modules/scroll-reveal.js';
import { initNav }          from './modules/nav.js';
import { initCartDrawer }   from './modules/cart-drawer.js';

// Below-fold components — loaded after first paint
const DEFERRED_COMPONENTS = [
  'cart-drawer', 'marquee', 'about', 'collections',
  'gold-feature', 'process', 'testimonials', 'newsletter', 'footer'
];

async function loadComponent(name) {
  const res = await fetch(`components/${name}.html`);
  const html = await res.text();
  const slot = document.querySelector(`[data-component="${name}"]`);
  if (slot) slot.outerHTML = html;
}

async function init() {
  // Nav + hero are already inlined — init immediately
  initCursor();
  initNav();
  injectSpeedInsights();
  inject();

  // Defer below-fold content
  if ('requestIdleCallback' in window) {
    requestIdleCallback(() => loadDeferred());
  } else {
    setTimeout(loadDeferred, 50);
  }
}

async function loadDeferred() {
  await Promise.all(DEFERRED_COMPONENTS.map(loadComponent));
  initScrollReveal();
  initCartDrawer();

  // Newsletter init — only if component loaded
  const { initNewsletter } = await import('./modules/newsletter.js');
  initNewsletter();
}

init();
