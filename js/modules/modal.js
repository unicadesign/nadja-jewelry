/* ─── CUSTOM MODAL MODULE ────────────────────── */

let modalEl = null;

function ensureContainer() {
  if (modalEl) return modalEl;
  modalEl = document.createElement('div');
  modalEl.id = 'app-modal';
  modalEl.className = 'modal-overlay';
  modalEl.innerHTML = '<div class="modal-card"></div>';
  document.body.appendChild(modalEl);
  modalEl.addEventListener('click', (e) => {
    if (e.target === modalEl) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalEl.classList.contains('is-open')) closeModal();
  });
  return modalEl;
}

function openModal(html) {
  const el = ensureContainer();
  const card = el.querySelector('.modal-card');
  card.innerHTML = `<button class="modal-close" aria-label="Zatvori">&times;</button>${html}`;
  card.querySelector('.modal-close').addEventListener('click', closeModal);
  // Force reflow for animation
  void el.offsetWidth;
  el.classList.add('is-open');
  document.body.style.overflow = 'hidden';
  // Focus first input or confirm button
  const focusTarget = el.querySelector('input, .modal-btn-confirm');
  if (focusTarget) setTimeout(() => focusTarget.focus(), 50);
}

function closeModal() {
  if (!modalEl) return;
  modalEl.classList.remove('is-open');
  document.body.style.overflow = '';
}

/**
 * Show a confirmation dialog
 * @param {string} message
 * @param {object} [options]
 * @param {string} [options.confirmText='Potvrdi']
 * @param {string} [options.cancelText='Otkaži']
 * @param {boolean} [options.danger=false]
 * @returns {Promise<boolean>}
 */
export function showConfirm(message, options = {}) {
  const { confirmText = 'Potvrdi', cancelText = 'Otkaži', danger = false } = options;
  return new Promise((resolve) => {
    const dangerClass = danger ? ' modal-btn-danger' : '';
    openModal(`
      <div class="modal-body">
        <p class="modal-message">${message}</p>
      </div>
      <div class="modal-actions">
        <button class="modal-btn modal-btn-cancel">${cancelText}</button>
        <button class="modal-btn modal-btn-confirm${dangerClass}">${confirmText}</button>
      </div>
    `);

    const card = modalEl.querySelector('.modal-card');
    card.querySelector('.modal-btn-confirm').addEventListener('click', () => { closeModal(); resolve(true); });
    card.querySelector('.modal-btn-cancel').addEventListener('click', () => { closeModal(); resolve(false); });
  });
}

/**
 * Show an alert (error or success)
 * @param {string} message
 * @param {'error'|'success'} [type='error']
 * @returns {Promise<void>}
 */
export function showAlert(message, type = 'error') {
  const icon = type === 'success' ? '✦' : '✕';
  const iconClass = type === 'success' ? 'modal-icon-success' : 'modal-icon-error';
  return new Promise((resolve) => {
    openModal(`
      <div class="modal-body modal-body-centered">
        <span class="modal-icon ${iconClass}">${icon}</span>
        <p class="modal-message">${message}</p>
      </div>
      <div class="modal-actions modal-actions-centered">
        <button class="modal-btn modal-btn-confirm">U redu</button>
      </div>
    `);

    modalEl.querySelector('.modal-btn-confirm').addEventListener('click', () => { closeModal(); resolve(); });
  });
}

/**
 * Show a prompt with custom fields
 * @param {Array<{label: string, placeholder?: string, type?: string, key: string}>} fields
 * @param {object} [options]
 * @param {string} [options.title]
 * @param {string} [options.submitText='Dodaj']
 * @returns {Promise<object|null>} field values keyed by `key`, or null if cancelled
 */
export function showPrompt(fields, options = {}) {
  const { title = '', submitText = 'Dodaj' } = options;
  const fieldsHtml = fields.map(f => `
    <div class="modal-field">
      <label class="modal-field-label">${f.label}</label>
      <input class="modal-field-input" type="${f.type || 'text'}" placeholder="${f.placeholder || ''}" data-key="${f.key}" />
    </div>
  `).join('');

  return new Promise((resolve) => {
    openModal(`
      ${title ? `<div class="modal-header"><h3 class="modal-title">${title}</h3></div>` : ''}
      <div class="modal-body">
        ${fieldsHtml}
      </div>
      <div class="modal-actions">
        <button class="modal-btn modal-btn-cancel">Otkaži</button>
        <button class="modal-btn modal-btn-confirm">${submitText}</button>
      </div>
    `);

    const card = modalEl.querySelector('.modal-card');

    card.querySelector('.modal-btn-confirm').addEventListener('click', () => {
      const result = {};
      card.querySelectorAll('.modal-field-input').forEach(input => {
        result[input.dataset.key] = input.value;
      });
      closeModal();
      resolve(result);
    });

    card.querySelector('.modal-btn-cancel').addEventListener('click', () => { closeModal(); resolve(null); });

    // Submit on Enter in last field
    const inputs = card.querySelectorAll('.modal-field-input');
    if (inputs.length) {
      inputs[inputs.length - 1].addEventListener('keydown', (e) => {
        if (e.key === 'Enter') card.querySelector('.modal-btn-confirm').click();
      });
    }
  });
}
