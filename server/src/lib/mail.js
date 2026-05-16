import nodemailer from 'nodemailer';

function createTransport() {
  const host = process.env.SMTP_HOST;
  if (!host) return null;
  return nodemailer.createTransport({
    host,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === 'true',
    auth:
      process.env.SMTP_USER && process.env.SMTP_PASS
        ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
        : undefined,
  });
}

export async function sendMail({ to, subject, text, html }) {
  const transport = createTransport();
  const from = process.env.MAIL_FROM || 'JobBoard <noreply@example.com>';

  if (!transport) {
    console.log('[email:not-configured]', { to, subject, text: text?.slice(0, 200) });
    return { skipped: true };
  }

  await transport.sendMail({ from, to, subject, text, html });
  return { sent: true };
}
