import nodemailer from 'nodemailer';
import db from './db.js';

function getMailConfig() {
  const host = process.env.SMTP_HOST?.trim();
  const port = Number(process.env.SMTP_PORT || 587);
  const secure = process.env.SMTP_SECURE === 'true';
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();
  const from = process.env.FROM_EMAIL?.trim() || 'ProjectJuniors <hello@projectjuniors.example>';
  const adminEmail = process.env.ADMIN_EMAIL?.trim() || '';

  const configured = Boolean(host && user && pass);
  return { configured, host, port, secure, user, pass, from, adminEmail };
}

function logEmail({ enquiryId, recipient, emailType, subject, status, errorMessage = '' }) {
  const stmt = db.prepare(`
    INSERT INTO email_logs (enquiry_id, recipient, email_type, subject, status, error_message, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  stmt.run(enquiryId, recipient, emailType, subject, status, errorMessage, new Date().toISOString());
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

  const adminSubject = `[ProjectJuniors Enquiry ${enquiry.reference_id}] ${enquiry.project_title}`;
  const ackSubject = `ProjectJuniors received your project enquiry (${enquiry.reference_id})`;

  if (!config.configured) {
    if (config.adminEmail) {
      logEmail({
        enquiryId: enquiry.id,
        recipient: config.adminEmail,
        emailType: 'admin_alert',
        subject: adminSubject,
        status: 'skipped_unconfigured',
        errorMessage: 'SMTP environment variables are not configured.',
      });
    }
    logEmail({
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
    auth: {
      user: config.user,
      pass: config.pass,
    },
  });

  // 1. Admin alert
  if (config.adminEmail) {
    try {
      await transporter.sendMail({
        from: config.from,
        to: config.adminEmail,
        subject: adminSubject,
        text: [
          `New project enquiry received on ProjectJuniors.`,
          `Reference: ${enquiry.reference_id}`,
          `Category: ${enquiry.category}`,
          `Title: ${enquiry.project_title}`,
          `Client: ${enquiry.full_name} (${enquiry.email} / ${enquiry.phone})`,
          `Organization: ${enquiry.organization || 'Not specified'}`,
          `Budget: ${enquiry.budget_range}`,
          `Timeline: ${enquiry.timeline}`,
          `Attachments: ${attachmentCount}`,
          ``,
          `Description:`,
          enquiry.description,
        ].join('\n'),
        html: `
          <div style="font-family:Inter,Arial,sans-serif;background:#070a0f;color:#e2e8f0;padding:24px;border:1px solid #1e293b;border-radius:10px;">
            <p style="font-family:monospace;color:#22d3ee;margin:0 0 8px;">NEXLAB STUDIO // NEW ENQUIRY</p>
            <h2 style="margin:0 0 16px;color:#ffffff;">${escapeHtml(enquiry.project_title)}</h2>
            <p style="margin:4px 0;"><strong>Reference:</strong> ${escapeHtml(enquiry.reference_id)}</p>
            <p style="margin:4px 0;"><strong>Category:</strong> ${escapeHtml(enquiry.category)}</p>
            <p style="margin:4px 0;"><strong>Client:</strong> ${escapeHtml(enquiry.full_name)} (${escapeHtml(enquiry.email)} · ${escapeHtml(enquiry.phone)})</p>
            <p style="margin:4px 0;"><strong>Budget / Timeline:</strong> ${escapeHtml(enquiry.budget_range)} · ${escapeHtml(enquiry.timeline)}</p>
            <p style="margin:4px 0;"><strong>Attachments:</strong> ${attachmentCount}</p>
            <hr style="border:none;border-top:1px solid #1e293b;margin:16px 0;" />
            <p style="white-space:pre-wrap;color:#cbd5e1;">${escapeHtml(enquiry.description)}</p>
          </div>
        `,
      });
      logEmail({
        enquiryId: enquiry.id,
        recipient: config.adminEmail,
        emailType: 'admin_alert',
        subject: adminSubject,
        status: 'sent',
      });
      results.adminAlert = 'sent';
    } catch (err) {
      logEmail({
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

  // 2. Customer acknowledgement
  try {
    await transporter.sendMail({
      from: config.from,
      to: enquiry.email,
      subject: ackSubject,
      text: [
        `Hi ${enquiry.full_name},`,
        ``,
        `Thank you for reaching out to ProjectJuniors. We have received your project requirements and assigned reference ID ${enquiry.reference_id}.`,
        ``,
        `Project: ${enquiry.project_title}`,
        `Category: ${enquiry.category}`,
        `Target Timeline: ${enquiry.timeline}`,
        ``,
        `Our next step is to review technical feasibility and respond to schedule a quick discussion.`,
        ``,
        `— ProjectJuniors`,
        `Ideas. Projects. Built.`,
      ].join('\n'),
      html: `
        <div style="font-family:Inter,Arial,sans-serif;background:#070a0f;color:#e2e8f0;padding:28px;border:1px solid #1e293b;border-radius:10px;max-width:600px;">
          <p style="font-family:monospace;color:#22d3ee;letter-spacing:0.12em;margin:0 0 12px;">NEXLAB // FROM CONCEPT TO CREATION</p>
          <h2 style="margin:0 0 12px;color:#ffffff;">Your enquiry has been logged.</h2>
          <p style="color:#cbd5e1;line-height:1.6;">Hi ${escapeHtml(enquiry.full_name)}, thanks for sharing your project idea with us. We have securely recorded your requirements and attachments under the reference below:</p>
          <div style="margin:18px 0;padding:14px 18px;background:#0f1520;border:1px solid rgba(34,211,238,0.3);border-radius:8px;">
            <span style="font-size:11px;color:#94a3b8;text-transform:uppercase;letter-spacing:0.1em;display:block;">Reference Number</span>
            <strong style="font-family:monospace;font-size:20px;color:#22d3ee;">${escapeHtml(enquiry.reference_id)}</strong>
          </div>
          <p style="color:#cbd5e1;margin:6px 0;"><strong>Project:</strong> ${escapeHtml(enquiry.project_title)}</p>
          <p style="color:#cbd5e1;margin:6px 0;"><strong>Category:</strong> ${escapeHtml(enquiry.category)}</p>
          <p style="color:#cbd5e1;margin:6px 0;"><strong>Budget / Timeline:</strong> ${escapeHtml(enquiry.budget_range)} · ${escapeHtml(enquiry.timeline)}</p>
          <p style="color:#94a3b8;line-height:1.6;margin-top:18px;">We will review the scope and follow up to discuss technical details, feasibility, timeline, and estimated cost. You can track the status anytime on our Start a Project page using your reference ID.</p>
        </div>
      `,
    });
    logEmail({
      enquiryId: enquiry.id,
      recipient: enquiry.email,
      emailType: 'customer_ack',
      subject: ackSubject,
      status: 'sent',
    });
    results.customerAck = 'sent';
  } catch (err) {
    logEmail({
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
