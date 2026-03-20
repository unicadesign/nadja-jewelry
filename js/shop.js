import { initCursor }      from './modules/cursor.js';
import { initScrollReveal } from './modules/scroll-reveal.js';
import { initNav }          from './modules/nav.js';

const COMPONENTS = ['nav', 'products-listing', 'newsletter', 'footer'];

async function loadComponent(name) {
  const res  = await fetch(`components/${name}.html`);
  const html = await res.text();
  const slot = document.querySelector(`[data-component="${name}"]`);
  if (slot) slot.outerHTML = html;
}

async function init() {
  await Promise.all(COMPONENTS.map(loadComponent));
  initScrollReveal();
  initCursor();
  initNav();
  initShopFilters();
}

function initShopFilters() {
  const grid    = document.getElementById('shop-grid');
  const tabs    = document.querySelectorAll('.filter-tab');
  const sortSel = document.getElementById('sort-select');
  const countEl = document.getElementById('shop-count');
  const emptyEl = document.getElementById('shop-empty');
  const resetBtn = document.getElementById('shop-empty-reset');

  if (!grid) return;

  let activeFilter = 'all';
  let activeSort   = 'default';

  // Store original DOM order for "default" sort
  const allCards = () => [...grid.querySelectorAll('.shop-card')];

  function applyFilterSort() {
    const cards = allCards();

    // Sort
    const sorted = [...cards].sort((a, b) => {
      if (activeSort === 'price-asc')  return +a.dataset.price - +b.dataset.price;
      if (activeSort === 'price-desc') return +b.dataset.price - +a.dataset.price;
      if (activeSort === 'new')        return (b.dataset.new ? 1 : 0) - (a.dataset.new ? 1 : 0);
      return 0;
    });
    sorted.forEach(c => grid.appendChild(c));

    // Filter + animate in
    let visible = 0;
    sorted.forEach((card, i) => {
      const match = activeFilter === 'all' || card.dataset.category === activeFilter;

      if (match) {
        card.classList.remove('is-hidden', 'filter-entering');
        void card.offsetWidth; // reflow trigger
        card.style.animationDelay = `${i * 28}ms`;
        card.classList.add('filter-entering');
        visible++;
      } else {
        card.classList.add('is-hidden');
        card.classList.remove('filter-entering');
      }
    });

    if (countEl) countEl.textContent = `${visible} ${visible === 1 ? 'komad' : 'komada'}`;
    if (emptyEl) emptyEl.hidden = visible > 0;
  }

  // Tab clicks
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      activeFilter = tab.dataset.filter;
      applyFilterSort();
    });
  });

  // Sort change
  if (sortSel) {
    sortSel.addEventListener('change', () => {
      activeSort = sortSel.value;
      applyFilterSort();
    });
  }

  // Empty state reset
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      const allTab = document.querySelector('.filter-tab[data-filter="all"]');
      if (allTab) allTab.classList.add('active');
      activeFilter = 'all';
      applyFilterSort();
    });
  }
}

init();
