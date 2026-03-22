import { Resend } from 'resend';
import {
  orderConfirmationCustomer,
  orderConfirmationOwner,
  orderStatusReady,
  orderStatusShipped,
  orderStatusDelivered,
  orderStatusCanceled,
} from './email-templates.js';

const resend = new Resend(process.env.RESEND_API_KEY);
const FROM = 'Nadja Porcelain Design <porudzbine@nadjaporcelain.com>';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { type, order } = req.body;

    if (!order || !type) {
      return res.status(400).json({ error: 'Missing type or order data' });
    }

    const emails = [];

    switch (type) {
      case 'new-order': {
        // Customer confirmation
        const customer = orderConfirmationCustomer(order);
        emails.push({ from: FROM, to: customer.to, subject: customer.subject, html: customer.html });
        // Owner notification
        const owner = orderConfirmationOwner(order);
        emails.push({ from: FROM, to: owner.to, subject: owner.subject, html: owner.html });
        break;
      }
      case 'ready': {
        const e = orderStatusReady(order);
        emails.push({ from: FROM, to: e.to, subject: e.subject, html: e.html });
        break;
      }
      case 'shipped': {
        const e = orderStatusShipped(order);
        emails.push({ from: FROM, to: e.to, subject: e.subject, html: e.html });
        break;
      }
      case 'delivered': {
        const e = orderStatusDelivered(order);
        emails.push({ from: FROM, to: e.to, subject: e.subject, html: e.html });
        break;
      }
      case 'canceled': {
        const e = orderStatusCanceled(order);
        emails.push({ from: FROM, to: e.to, subject: e.subject, html: e.html });
        break;
      }
      default:
        return res.status(400).json({ error: `Unknown email type: ${type}` });
    }

    // Send all emails
    const results = await Promise.allSettled(
      emails.map(email => resend.emails.send(email))
    );

    const details = results.map((r, i) => ({
      to: emails[i].to,
      status: r.status,
      error: r.status === 'rejected' ? r.reason?.message : null
    }));

    return res.status(200).json({ success: true, sent: results.filter(r => r.status === 'fulfilled').length, details });
  } catch (error) {
    console.error('Email send error:', error);
    return res.status(500).json({ error: error.message });
  }
}
