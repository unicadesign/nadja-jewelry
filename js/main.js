import { injectSpeedInsights } from '@vercel/speed-insights';
import { inject } from '@vercel/analytics';
import { initCursor }      from './modules/cursor.js';
import { initScrollReveal } from './modules/scroll-reveal.js';
import { initNav }          from './modules/nav.js';
import { initNewsletter }   from './modules/newsletter.js';
import { initHeroVideo }    from './modules/hero-video.js';
import { initCartDrawer }   from './modules/cart-drawer.js';

const COMPONENTS = [
  'cart-drawer', 'nav', 'hero', 'marquee', 'about', 'collections',
  'gold-feature', 'process', 'testimonials', 'newsletter', 'footer'
];

async function loadComponent(name) {
  const res = await fetch(`components/${name}.html`);
  const html = await res.text();
  const slot = document.querySelector(`[data-component="${name}"]`);
  if (slot) slot.outerHTML = html;
}

async function init() {
  await Promise.all(COMPONENTS.map(loadComponent));
  initScrollReveal();
  initCursor();
  initNav();
  initNewsletter();
  initHeroVideo();
  initCartDrawer();
  injectSpeedInsights();
  inject();
}

init();
