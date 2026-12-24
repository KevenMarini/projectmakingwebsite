import nodemailer from 'nodemailer';
import * as store from './store.js';

function getMailConfig() {
  const host = process.env.SMTP_HOST?.trim();
  const port = Number(process.env.SMTP_PORT || 587);
  const secure = process.env.SMTP_SECURE === 'true';
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();
  const from = process.env.FROM_EMAIL?.trim() || 'ProjectJr <hello@projectjr.example>';
  const adminEmail = process.env.ADMIN_EMAIL?.trim() || '';

  return { configured: Boolean(host && user && pass), host, port, secure, user, pass, from, adminEmail };
}

function escapeHtml(value = '') {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function isMailerConfigured() {
  return getMailConfig().configured;
}

export async function sendEnquiryNotifications(enquiry, attachmentCount) {
  const config = getMailConfig();
  const results = {
    configured: config.configured,
    adminAlert: 'skipped_unconfigured',
    customerAck: 'skipped_unconfigured',
  };

  const adminSubject = `[ProjectJr Enquiry ${enquiry.reference_id}] ${enquiry.project_title}`;
  const ackSubject = `ProjectJr received your project enquiry (${enquiry.reference_id})`;

  if (!config.configured) {
    if (config.adminEmail) {
      await store.addEmailLog({
        enquiryId: enquiry.id,
        recipient: config.adminEmail,
        emailType: 'admin_alert',
        subject: adminSubject,
        status: 'skipped_unconfigured',
        errorMessage: 'SMTP environment variables are not configured.',
      });
    }
    await store.addEmailLog({
      enquiryId: enquiry.id,
      recipient: enquiry.email,
      emailType: 'customer_ack',
      subject: ackSubject,
      status: 'skipped_unconfigured',
      errorMessage: 'SMTP environment variables are not configured.',
    });
    return results;
  }

  const transporter = nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    auth: { user: config.user, pass: config.pass },
  });

  if (config.adminEmail) {
    try {
      await transporter.sendMail({
        from: config.from,
        to: config.adminEmail,
        subject: adminSubject,
        text: [
          `New project enquiry received on ProjectJr.`,
          `Reference: ${enquiry.reference_id}`,
          `Category: ${enquiry.category}`,
          `Title: ${enquiry.project_title}`,
          `Client: ${enquiry.full_name} (${enquiry.email} / ${enquiry.phone})`,
          `Budget: ${enquiry.budget_range}`,
          `Timeline: ${enquiry.timeline}`,
          `Attachments: ${attachmentCount}`,
          ``,
          enquiry.description,
        ].join('\n'),
        html: `
          <div style="font-family:Inter,Arial,sans-serif;background:#f8fafc;color:#0f172a;padding:24px;border:1px solid #e2e8f0;border-radius:12px;">
            <p style="font-family:monospace;color:#2563eb;margin:0 0 8px;">PROJECTJR // NEW ENQUIRY</p>
            <h2 style="margin:0 0 12px;">${escapeHtml(enquiry.project_title)}</h2>
            <p><strong>Reference:</strong> ${escapeHtml(enquiry.reference_id)}</p>
            <p><strong>Client:</strong> ${escapeHtml(enquiry.full_name)} (${escapeHtml(enquiry.email)} · ${escapeHtml(enquiry.phone)})</p>
            <p><strong>Budget / Timeline:</strong> ${escapeHtml(enquiry.budget_range)} · ${escapeHtml(enquiry.timeline)}</p>
            <p style="white-space:pre-wrap;">${escapeHtml(enquiry.description)}</p>
          </div>
        `,
      });
      await store.addEmailLog({
        enquiryId: enquiry.id,
        recipient: config.adminEmail,
        emailType: 'admin_alert',
        subject: adminSubject,
        status: 'sent',
      });
      results.adminAlert = 'sent';
    } catch (err) {
      await store.addEmailLog({
        enquiryId: enquiry.id,
        recipient: config.adminEmail,
        emailType: 'admin_alert',
        subject: adminSubject,
        status: 'failed',
        errorMessage: err instanceof Error ? err.message : 'Unknown SMTP error',
      });
      results.adminAlert = 'failed';
    }
  }

  try {
    await transporter.sendMail({
      from: config.from,
      to: enquiry.email,
      subject: ackSubject,
      text: [
        `Hi ${enquiry.full_name},`,
        ``,
        `Thank you for reaching out to ProjectJr. Your Project ID is ${enquiry.reference_id}.`,
        `Project: ${enquiry.project_title}`,
        `Category: ${enquiry.category}`,
        `— ProjectJr`,
        `Ideas. Projects. Built.`,
      ].join('\n'),
      html: `
        <div style="font-family:Inter,Arial,sans-serif;background:#ffffff;color:#0f172a;padding:28px;border:1px solid #e2e8f0;border-radius:12px;max-width:600px;">
          <p style="font-family:monospace;color:#2563eb;font-weight:700;margin:0 0 10px;">PROJECTJR // IDEAS. PROJECTS. BUILT.</p>
          <h2 style="margin:0 0 12px;">We received your project enquiry!</h2>
          <p style="color:#475569;">Hi ${escapeHtml(enquiry.full_name)}, track your approval, build progress, and bill anytime with the Project ID below:</p>
          <div style="margin:18px 0;padding:14px 18px;background:#eff6ff;border:1px solid #bfdbfe;border-radius:10px;">
            <strong style="font-family:monospace;font-size:22px;color:#1d4ed8;">${escapeHtml(enquiry.reference_id)}</strong>
          </div>
          <p><strong>Project:</strong> ${escapeHtml(enquiry.project_title)}</p>
          <p><strong>Budget / Timeline:</strong> ${escapeHtml(enquiry.budget_range)} · ${escapeHtml(enquiry.timeline)}</p>
        </div>
      `,
    });
    await store.addEmailLog({
      enquiryId: enquiry.id,
      recipient: enquiry.email,
      emailType: 'customer_ack',
      subject: ackSubject,
      status: 'sent',
    });
    results.customerAck = 'sent';
  } catch (err) {
    await store.addEmailLog({
      enquiryId: enquiry.id,
      recipient: enquiry.email,
      emailType: 'customer_ack',
      subject: ackSubject,
      status: 'failed',
      errorMessage: err instanceof Error ? err.message : 'Unknown SMTP error',
    });
    results.customerAck = 'failed';
  }

  return results;
}
