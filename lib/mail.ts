/**
 * Email helper. Used for:
 *  - "new order" notifications to the shop owner (instead of an admin panel)
 *  - alerts when the Stripe webhook fails
 *
 * On staging, SMTP points at Mailpit, so nothing reaches real inboxes.
 * If SMTP isn't configured at all, we just log and move on.
 */
import nodemailer from "nodemailer";

function transport() {
  const host = process.env.SMTP_HOST;
  if (!host) return null;
  return nodemailer.createTransport({
    host,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === "true",
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD } : undefined,
  });
}

export async function sendAdminMail(subject: string, text: string): Promise<void> {
  const to = process.env.ORDER_NOTIFY_EMAIL;
  const t = transport();
  if (!t || !to) {
    console.warn(`[mail] SMTP_HOST or ORDER_NOTIFY_EMAIL not set — would have sent: ${subject}`);
    return;
  }
  try {
    await t.sendMail({ from: process.env.SMTP_FROM || to, to, subject, text });
  } catch (err) {
    // Never let a mail problem break the webhook.
    console.error("[mail] failed to send", subject, err);
  }
}
