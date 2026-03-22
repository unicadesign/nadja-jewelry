/* ─── EMAIL TEMPLATES — Nadja Porcelain Design ─── */

const SITE_URL = 'https://www.nadjaporcelain.com';
const OWNER_EMAIL = 'nadja.randjelovic@protonmail.com';

const STATUS_LABELS = {
  processing: { label: 'U obradi', bg: '#FDF3DC', color: '#A87530' },
  ready:      { label: 'Spremno za slanje', bg: '#DCE9F5', color: '#3A8FD6' },
  shipped:    { label: 'Poslato', bg: '#DCE9F5', color: '#4A90D9' },
  delivered:  { label: 'Isporučeno', bg: '#DFF0E4', color: '#3DA55C' },
  canceled:   { label: 'Otkazano', bg: '#FDE8E8', color: '#D94A4A' },
};

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('sr-Latn-RS', {
    day: 'numeric', month: 'long', year: 'numeric'
  });
}

function statusBadge(status) {
  const s = STATUS_LABELS[status] || STATUS_LABELS.processing;
  return `<span style="display:inline-block;padding:4px 14px;border-radius:999px;font-size:12px;font-weight:bold;letter-spacing:0.04em;background:${s.bg};color:${s.color};">${s.label}</span>`;
}

function itemsTable(items) {
  if (!items || !items.length) return '';
  const rows = items.map(item => `
    <tr>
      <td style="padding:8px 0;font-size:14px;color:#1A1714;font-family:Arial,Helvetica,sans-serif;">${item.name} &times; ${item.qty}</td>
      <td style="padding:8px 0;font-size:14px;color:#1A1714;font-family:Arial,Helvetica,sans-serif;text-align:right;">RSD ${item.price * item.qty}</td>
    </tr>
  `).join('');
  return `<table style="width:100%;border-collapse:collapse;">${rows}</table>`;
}

function orderCard(order) {
  const s = order.shipping || {};
  return `
    <table style="width:100%;background:#F2EBE1;border:1px solid #E8DDD0;border-radius:16px;margin:24px 0;" cellpadding="0" cellspacing="0">
      <tr><td style="padding:24px;">
        <table style="width:100%;border-collapse:collapse;">
          <tr>
            <td style="font-family:Arial,Helvetica,sans-serif;font-size:11px;font-weight:bold;text-transform:uppercase;letter-spacing:0.1em;color:#8C7D70;padding-bottom:4px;">Porudžbina</td>
            <td style="font-family:Arial,Helvetica,sans-serif;font-size:11px;font-weight:bold;text-transform:uppercase;letter-spacing:0.1em;color:#8C7D70;padding-bottom:4px;text-align:right;">Status</td>
          </tr>
          <tr>
            <td style="font-family:Georgia,serif;font-size:20px;color:#1A1714;padding-bottom:4px;">#${order.id}</td>
            <td style="text-align:right;padding-bottom:4px;">${statusBadge(order.status)}</td>
          </tr>
          <tr>
            <td colspan="2" style="font-family:Arial,Helvetica,sans-serif;font-size:13px;color:#8C7D70;padding-bottom:16px;">${formatDate(order.created_at)}</td>
          </tr>
        </table>
        <hr style="border:none;border-top:1px solid #E8DDD0;margin:0 0 16px;">
        ${itemsTable(order.items)}
        <hr style="border:none;border-top:1px solid #E8DDD0;margin:16px 0;">
        <table style="width:100%;">
          <tr>
            <td style="font-family:Arial,Helvetica,sans-serif;font-size:11px;font-weight:bold;text-transform:uppercase;letter-spacing:0.1em;color:#8C7D70;">Ukupno</td>
            <td style="font-family:Georgia,serif;font-size:22px;font-weight:bold;color:#1A1714;text-align:right;">RSD ${order.total}</td>
          </tr>
        </table>
      </td></tr>
    </table>
  `;
}

function shippingCard(order) {
  const s = order.shipping || {};
  if (!s.firstName) return '';
  return `
    <table style="width:100%;background:#F2EBE1;border:1px solid #E8DDD0;border-radius:16px;margin:0 0 24px;" cellpadding="0" cellspacing="0">
      <tr><td style="padding:24px;">
        <div style="font-family:Arial,Helvetica,sans-serif;font-size:11px;font-weight:bold;text-transform:uppercase;letter-spacing:0.1em;color:#8C7D70;margin-bottom:12px;">Adresa za dostavu</div>
        <div style="font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#3D3630;line-height:1.7;">
          <strong style="color:#1A1714;">${s.firstName} ${s.lastName}</strong><br>
          ${s.address || ''}<br>
          ${s.zip || ''} ${s.city || ''}, ${s.country || ''}<br>
          ${s.phone || ''}<br>
          ${s.email || ''}
        </div>
      </td></tr>
    </table>
    <div style="background:#F2EBE1;border:1px solid #E8DDD0;border-radius:12px;padding:14px 20px;margin-bottom:24px;font-family:Arial,Helvetica,sans-serif;font-size:13px;color:#8C7D70;">
      Plaćanje pouzećem (COD)
    </div>
  `;
}

function ctaButton(text, url) {
  return `
    <table style="margin:24px auto;" cellpadding="0" cellspacing="0">
      <tr><td style="background:#1A1714;border-radius:999px;">
        <a href="${url}" style="display:inline-block;padding:14px 32px;color:#E8C97A;font-family:Arial,Helvetica,sans-serif;font-size:14px;font-weight:bold;text-decoration:none;letter-spacing:0.04em;">${text}</a>
      </td></tr>
    </table>
  `;
}

function baseTemplate(preheader, content) {
  return `
<!DOCTYPE html>
<html lang="sr-Latn">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin:0;padding:0;background:#F9F5F0;font-family:Arial,Helvetica,sans-serif;">
  <!-- Preheader -->
  <div style="display:none;max-height:0;overflow:hidden;">${preheader}</div>

  <table role="presentation" style="width:100%;background:#F9F5F0;" cellpadding="0" cellspacing="0">
    <tr><td align="center" style="padding:40px 16px;">
      <table role="presentation" style="width:100%;max-width:600px;" cellpadding="0" cellspacing="0">

        <!-- Header -->
        <tr><td align="center" style="padding:0 0 32px;">
          <div style="font-family:Georgia,serif;font-size:28px;color:#1A1714;letter-spacing:0.02em;">Nadja</div>
          <div style="font-family:Arial,Helvetica,sans-serif;font-size:10px;font-weight:bold;text-transform:uppercase;letter-spacing:0.2em;color:#C9973B;">Porcelain Design</div>
        </td></tr>

        <!-- Divider -->
        <tr><td><hr style="border:none;border-top:1px solid #E8DDD0;margin:0 0 32px;"></td></tr>

        <!-- Content -->
        <tr><td style="font-family:Arial,Helvetica,sans-serif;font-size:15px;color:#3D3630;line-height:1.7;">
          ${content}
        </td></tr>

        <!-- Footer divider -->
        <tr><td><hr style="border:none;border-top:1px solid #E8DDD0;margin:32px 0 24px;"></td></tr>

        <!-- Footer -->
        <tr><td align="center" style="padding:0 0 16px;">
          <div style="font-family:Georgia,serif;font-size:16px;color:#1A1714;">Nadja Porcelain Design</div>
          <div style="font-family:Arial,Helvetica,sans-serif;font-size:13px;color:#8C7D70;margin-top:4px;">Ručno rađen porcelanski nakit pozlaćen tečnim zlatom</div>
          <a href="${SITE_URL}" style="font-family:Arial,Helvetica,sans-serif;font-size:13px;color:#C9973B;text-decoration:none;margin-top:8px;display:inline-block;">nadjaporcelain.com</a>
        </td></tr>

        <tr><td align="center" style="padding:16px 0 0;">
          <div style="font-family:Arial,Helvetica,sans-serif;font-size:11px;color:#8C7D70;">
            Ne odgovarajte na ovaj email. Za pitanja kontaktirajte nas na
            <a href="mailto:${OWNER_EMAIL}" style="color:#C9973B;text-decoration:none;">${OWNER_EMAIL}</a>
          </div>
        </td></tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

/* ── Email generators ─────────────────────── */

export function orderConfirmationCustomer(order) {
  const s = order.shipping || {};
  const subject = `Potvrda porudžbine #${order.id} — Nadja Porcelain Design`;
  const html = baseTemplate(
    `Hvala na porudžbini #${order.id}! Vaša porudžbina je primljena.`,
    `
      <p style="font-family:Georgia,serif;font-size:24px;color:#1A1714;margin:0 0 16px;">Hvala Vam na porudžbini!</p>
      <p>Poštovani/a ${s.firstName || 'kupče'},</p>
      <p>Primili smo Vašu porudžbinu i uskoro započinjemo pripremu. Obavestićemo Vas o svakom koraku.</p>
      ${orderCard(order)}
      ${shippingCard(order)}
    `
  );
  return { subject, html, to: s.email };
}

export function orderConfirmationOwner(order) {
  const s = order.shipping || {};
  const subject = `Nova porudžbina #${order.id} — RSD ${order.total}`;
  const html = baseTemplate(
    `Nova porudžbina #${order.id} od ${s.firstName} ${s.lastName}`,
    `
      <p style="font-family:Georgia,serif;font-size:24px;color:#1A1714;margin:0 0 16px;">Nova porudžbina!</p>
      <p><strong>Kupac:</strong> ${s.firstName || ''} ${s.lastName || ''}<br>
         <strong>Email:</strong> ${s.email || ''}<br>
         <strong>Telefon:</strong> ${s.phone || ''}</p>
      ${orderCard(order)}
      ${shippingCard(order)}
      ${ctaButton('Pogledaj u admin panelu', `${SITE_URL}/admin/`)}
    `
  );
  return { subject, html, to: OWNER_EMAIL };
}

export function orderStatusReady(order) {
  const s = order.shipping || {};
  const subject = `Porudžbina #${order.id} se priprema za slanje`;
  const html = baseTemplate(
    `Vaša porudžbina #${order.id} se priprema za slanje.`,
    `
      <p style="font-family:Georgia,serif;font-size:24px;color:#1A1714;margin:0 0 16px;">Priprema za slanje</p>
      <p>Poštovani/a ${s.firstName || 'kupče'},</p>
      <p>Vaša porudžbina <strong>#${order.id}</strong> se priprema za slanje. Obavestićemo Vas čim bude poslata.</p>
      ${orderCard(order)}
      ${shippingCard(order)}
    `
  );
  return { subject, html, to: s.email };
}

export function orderStatusShipped(order) {
  const s = order.shipping || {};
  const subject = `Porudžbina #${order.id} je poslata!`;
  const html = baseTemplate(
    `Vaša porudžbina #${order.id} je poslata!`,
    `
      <p style="font-family:Georgia,serif;font-size:24px;color:#1A1714;margin:0 0 16px;">Porudžbina je poslata!</p>
      <p>Poštovani/a ${s.firstName || 'kupče'},</p>
      <p>Vaša porudžbina <strong>#${order.id}</strong> je poslata! Očekujte isporuku u narednih 3-5 radnih dana.</p>
      ${orderCard(order)}
      ${shippingCard(order)}
    `
  );
  return { subject, html, to: s.email };
}

export function orderStatusDelivered(order) {
  const s = order.shipping || {};
  const subject = `Porudžbina #${order.id} je isporučena`;
  const html = baseTemplate(
    `Vaša porudžbina #${order.id} je uspešno isporučena.`,
    `
      <p style="font-family:Georgia,serif;font-size:24px;color:#1A1714;margin:0 0 16px;">Isporučeno!</p>
      <p>Poštovani/a ${s.firstName || 'kupče'},</p>
      <p>Vaša porudžbina <strong>#${order.id}</strong> je uspešno isporučena. Nadamo se da uživate u Vašem novom nakitu!</p>
      <p>Ako imate bilo kakvih pitanja ili komentara, slobodno nas kontaktirajte.</p>
      ${orderCard(order)}
    `
  );
  return { subject, html, to: s.email };
}

export function orderStatusCanceled(order) {
  const s = order.shipping || {};
  const subject = `Porudžbina #${order.id} je otkazana`;
  const html = baseTemplate(
    `Vaša porudžbina #${order.id} je otkazana.`,
    `
      <p style="font-family:Georgia,serif;font-size:24px;color:#1A1714;margin:0 0 16px;">Porudžbina otkazana</p>
      <p>Poštovani/a ${s.firstName || 'kupče'},</p>
      <p>Vaša porudžbina <strong>#${order.id}</strong> je otkazana.</p>
      <p>Ako imate bilo kakvih pitanja u vezi otkazivanja, slobodno nas kontaktirajte na
        <a href="mailto:${OWNER_EMAIL}" style="color:#C9973B;">${OWNER_EMAIL}</a>.</p>
      ${orderCard(order)}
    `
  );
  return { subject, html, to: s.email };
}

export { OWNER_EMAIL };
