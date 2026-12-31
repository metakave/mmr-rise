import nodemailer from 'nodemailer';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { generateGoogleCalendarUrl, generateIcsContent } from './bookingService.js';
import { formatDisplayDate } from './dateFormat.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, 'data');
const EMAIL_LOGS_FILE = path.join(DATA_DIR, 'email-logs.json');

// Auto-load .env configuration
try {
  const rootEnv = path.resolve(__dirname, '..', '.env');
  if (fs.existsSync(rootEnv)) {
    process.loadEnvFile(rootEnv);
  } else if (fs.existsSync(path.resolve(__dirname, '.env'))) {
    process.loadEnvFile(path.resolve(__dirname, '.env'));
  }
} catch (e) {
  // Ignore if no .env
}

export const getSiteOwnerEmail = () => process.env.SITE_OWNER_EMAIL || 'mmr@mmrrise.com';
const OWNER_NAME = 'Mukhlesur Rahman, PMP, PgMP, PfMP, PCC, DTM';

/**
 * Creates Nodemailer transporter if credentials are provided in env,
 * otherwise returns null for safe simulation & logging.
 */
function createTransporter() {
  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    const isSecure = process.env.SMTP_SECURE === 'true' || Number(process.env.SMTP_PORT) === 465;
    return nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 465,
      secure: isSecure,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });
  }
  return null;
}

/**
 * Logs sent emails to persistent JSON file for record-keeping.
 */
function logEmail(emailRecord) {
  try {
    let logs = [];
    if (fs.existsSync(EMAIL_LOGS_FILE)) {
      logs = JSON.parse(fs.readFileSync(EMAIL_LOGS_FILE, 'utf-8'));
    }
    logs.unshift(emailRecord);
    // Keep last 100 logs
    if (logs.length > 100) logs = logs.slice(0, 100);
    fs.writeFileSync(EMAIL_LOGS_FILE, JSON.stringify(logs, null, 2), 'utf-8');
  } catch (err) {
    console.warn('Could not write to email-logs.json:', err.message);
  }
}

/**
 * Sends both owner notification and client confirmation for a new booking.
 */
export async function sendBookingEmails(booking, baseUrl = 'http://localhost:3000') {
  const ownerEmail = getSiteOwnerEmail();
  const gcalUrl = generateGoogleCalendarUrl(booking);
  const icsDownloadUrl = `${baseUrl}/api/bookings/${booking.id}/calendar.ics`;
  const confirmUrl = `${baseUrl}/api/bookings/confirm/${booking.id}`;

  const transporter = createTransporter();

  // 1. Email to Site Owner (Mukhlesur Rahman)
  const displayDate = formatDisplayDate(booking.date) || booking.date;
  const ownerSubject = `🗓️ [New Booking] 20-Min Session: ${booking.clientName} on ${displayDate} (${booking.timeSlot})`;
  const ownerHtml = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f4f7fb; color: #0a1931; margin: 0; padding: 24px; }
        .card { max-width: 620px; margin: 0 auto; background: #ffffff; border-radius: 16px; border: 1px solid #e2e8f0; overflow: hidden; box-shadow: 0 4px 12px rgba(10, 25, 49, 0.06); }
        .header { background: #0a1931; color: #ffffff; padding: 28px; text-align: center; }
        .header h1 { margin: 0 0 6px 0; font-size: 20px; font-weight: 700; color: #f4951d; }
        .header p { margin: 0; font-size: 13px; color: #cbd5e1; }
        .body { padding: 28px; }
        .slot-box { background: #f8fafc; border: 1px solid #e2e8f0; border-left: 4px solid #f4951d; padding: 16px; border-radius: 8px; margin-bottom: 24px; }
        .slot-time { font-size: 18px; font-weight: 700; color: #1f74b9; }
        .slot-date { font-size: 14px; color: #475569; margin-top: 4px; }
        .details-table { width: 100%; border-collapse: collapse; margin-bottom: 24px; font-size: 13px; }
        .details-table td { padding: 8px 0; border-bottom: 1px solid #f1f5f9; }
        .details-table td.label { width: 38%; color: #64748b; font-weight: 600; }
        .details-table td.val { color: #0f172a; font-weight: 500; }
        .actions { margin-top: 28px; text-align: center; }
        .btn-gcal { display: inline-block; background: #1a73e8; color: #ffffff !important; padding: 13px 24px; border-radius: 10px; font-weight: 700; font-size: 13px; text-decoration: none; margin: 6px; box-shadow: 0 2px 6px rgba(26, 115, 232, 0.3); }
        .btn-confirm { display: inline-block; background: #f4951d; color: #060e1c !important; padding: 13px 24px; border-radius: 10px; font-weight: 700; font-size: 13px; text-decoration: none; margin: 6px; }
        .btn-ics { display: inline-block; background: #f1f5f9; color: #334155 !important; padding: 13px 20px; border-radius: 10px; font-weight: 600; font-size: 13px; text-decoration: none; margin: 6px; }
        .footer { padding: 20px 28px; background: #f8fafc; border-top: 1px solid #e2e8f0; font-size: 11px; color: #64748b; text-align: center; }
      </style>
    </head>
    <body>
      <div class="card">
        <div class="header">
          <h1>MMR RISE &bull; NEW BOOKING ALERT</h1>
          <p>A client has scheduled a 20-minute executive consultation.</p>
        </div>
        <div class="body">
          <div class="slot-box">
            <div class="slot-time">⏰ ${booking.timeSlot}</div>
            <div class="slot-date">📅 ${displayDate} (${booking.weekday || 'Saturday - Thursday Working Day'}) &bull; 20-Minute Advisory</div>
          </div>

          <table class="details-table">
            <tr>
              <td class="label">Client Name:</td>
              <td class="val"><strong>${booking.clientName}</strong></td>
            </tr>
            <tr>
              <td class="label">Official Email:</td>
              <td class="val"><a href="mailto:${booking.clientEmail}">${booking.clientEmail}</a></td>
            </tr>
            <tr>
              <td class="label">Phone / WhatsApp:</td>
              <td class="val"><a href="tel:${booking.clientPhone}">${booking.clientPhone}</a></td>
            </tr>
            <tr>
              <td class="label">Organization / Firm:</td>
              <td class="val">${booking.organization || 'Individual'}</td>
            </tr>
            <tr>
              <td class="label">Engagement Type:</td>
              <td class="val">${booking.engagementType || 'Coaching'}</td>
            </tr>
            <tr>
              <td class="label">Delivery Modality:</td>
              <td class="val">${booking.mode}</td>
            </tr>
            <tr>
              <td class="label">Agenda / Topic:</td>
              <td class="val">${booking.notes || 'Executive Advisory / General Consultation'}</td>
            </tr>
            <tr>
              <td class="label">Booking Ref ID:</td>
              <td class="val"><code>${booking.id}</code></td>
            </tr>
          </table>

          <div class="actions">
            <a href="${gcalUrl}" target="_blank" class="btn-gcal">
              📅 Add to My Google Calendar
            </a>
            <a href="${confirmUrl}" target="_blank" class="btn-confirm">
              ✔ Confirm & Approve Session
            </a>
            <br>
            <a href="${icsDownloadUrl}" class="btn-ics">
              📥 Download .ICS Calendar Invite
            </a>
          </div>
        </div>
        <div class="footer">
          MMR Rise Platform &bull; Mukhlesur Rahman, PMP, PgMP, PfMP, PCC, DTM &bull; Dhaka, Bangladesh
        </div>
      </div>
    </body>
    </html>
  `;

  // 2. Email to Client
  const clientSubject = `Booking Scheduled: 20-Minute Executive Advisory with Mukhlesur Rahman (${displayDate})`;
  const clientHtml = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f4f7fb; color: #0a1931; margin: 0; padding: 24px; }
        .card { max-width: 620px; margin: 0 auto; background: #ffffff; border-radius: 16px; border: 1px solid #e2e8f0; overflow: hidden; box-shadow: 0 4px 12px rgba(10, 25, 49, 0.06); }
        .header { background: #0a1931; color: #ffffff; padding: 28px; text-align: center; }
        .header h1 { margin: 0 0 6px 0; font-size: 20px; font-weight: 700; color: #f4951d; }
        .header p { margin: 0; font-size: 13px; color: #cbd5e1; }
        .body { padding: 28px; }
        .slot-box { background: #f8fafc; border: 1px solid #e2e8f0; border-left: 4px solid #1f74b9; padding: 16px; border-radius: 8px; margin-bottom: 24px; }
        .slot-time { font-size: 18px; font-weight: 700; color: #0a1931; }
        .slot-date { font-size: 14px; color: #475569; margin-top: 4px; }
        .details-table { width: 100%; border-collapse: collapse; margin-bottom: 24px; font-size: 13px; }
        .details-table td { padding: 8px 0; border-bottom: 1px solid #f1f5f9; }
        .details-table td.label { width: 38%; color: #64748b; font-weight: 600; }
        .details-table td.val { color: #0f172a; font-weight: 500; }
        .actions { margin-top: 28px; text-align: center; }
        .btn-gcal { display: inline-block; background: #1a73e8; color: #ffffff !important; padding: 13px 24px; border-radius: 10px; font-weight: 700; font-size: 13px; text-decoration: none; margin: 6px; }
        .btn-ics { display: inline-block; background: #f1f5f9; color: #334155 !important; padding: 13px 20px; border-radius: 10px; font-weight: 600; font-size: 13px; text-decoration: none; margin: 6px; }
        .footer { padding: 20px 28px; background: #f8fafc; border-top: 1px solid #e2e8f0; font-size: 11px; color: #64748b; text-align: center; }
      </style>
    </head>
    <body>
      <div class="card">
        <div class="header">
          <h1>MMR RISE &bull; CONSULTATION CONFIRMATION</h1>
          <p>Your 20-minute executive session has been registered.</p>
        </div>
        <div class="body">
          <p style="font-size: 14px; line-height: 1.6; margin-top: 0;">
            Dear <strong>${booking.clientName}</strong>,<br><br>
            Thank you for scheduling a strategic consultation with <strong>${OWNER_NAME}</strong>. We have registered your 20-minute session coordinates below:
          </p>

          <div class="slot-box">
            <div class="slot-time">⏰ ${booking.timeSlot}</div>
            <div class="slot-date">📅 ${displayDate} (${booking.weekday || 'Saturday - Thursday'})</div>
          </div>

          <table class="details-table">
            <tr>
              <td class="label">Host:</td>
              <td class="val"><strong>${OWNER_NAME}</strong></td>
            </tr>
            <tr>
              <td class="label">Engagement Type:</td>
              <td class="val">${booking.engagementType || 'Coaching'}</td>
            </tr>
            <tr>
              <td class="label">Delivery Modality:</td>
              <td class="val">${booking.mode}</td>
            </tr>
            <tr>
              <td class="label">Booking Ref ID:</td>
              <td class="val"><code>${booking.id}</code></td>
            </tr>
            <tr>
              <td class="label">Discussion Agenda:</td>
              <td class="val">${booking.notes || 'Executive Advisory'}</td>
            </tr>
          </table>

          <div class="actions">
            <a href="${gcalUrl}" target="_blank" class="btn-gcal">
              📅 Add to Google Calendar
            </a>
            <a href="${icsDownloadUrl}" class="btn-ics">
              📥 Download .ICS Calendar File
            </a>
          </div>

          <p style="font-size: 12px; color: #64748b; margin-top: 24px; line-height: 1.6;">
            A calendar link will be verified before the scheduled time. If you need to make changes or have urgent inquiries, please reply to this email or reach us at <a href="mailto:${ownerEmail}">${ownerEmail}</a>.
          </p>
        </div>
        <div class="footer">
          &copy; 2026 MMR Rise &bull; Organizations grow best when people grow with them. &bull; Dhaka, Bangladesh
        </div>
      </div>
    </body>
    </html>
  `;

  const results = {
    ownerEmailSent: false,
    clientEmailSent: false,
    googleCalendarUrl: gcalUrl,
    icsUrl: icsDownloadUrl,
    simulated: false
  };

  if (transporter) {
    try {
      await transporter.sendMail({
        from: `"MMR Rise Platform" <${process.env.SMTP_USER}>`,
        to: ownerEmail,
        replyTo: booking.clientEmail,
        subject: ownerSubject,
        html: ownerHtml
      });
      results.ownerEmailSent = true;

      await transporter.sendMail({
        from: `"Mukhlesur Rahman (MMR Rise)" <${process.env.SMTP_USER}>`,
        to: booking.clientEmail,
        replyTo: ownerEmail,
        subject: clientSubject,
        html: clientHtml
      });
      results.clientEmailSent = true;
      console.log(`[Email Service] Sent live booking emails for ${booking.id} to ${ownerEmail} and ${booking.clientEmail}`);
    } catch (err) {
      console.error('[Email Service] Error sending live email:', err.message);
      results.simulated = true;
      results.error = err.message;
    }
  } else {
    // Graceful simulation & logging when SMTP credentials are not yet configured in env
    results.simulated = true;
    console.log(`[Email Service] SMTP not configured. Simulated booking email for ${booking.id}:`);
    console.log(` -> Owner Email: ${ownerEmail} (Subject: ${ownerSubject})`);
    console.log(` -> Client Email: ${booking.clientEmail} (Subject: ${clientSubject})`);
    console.log(` -> Direct Google Calendar Link: ${gcalUrl}`);
    console.log(` -> 1-Click Owner Confirm Link: ${confirmUrl}`);
  }

  // Record email log
  logEmail({
    bookingId: booking.id,
    timestamp: new Date().toISOString(),
    ownerRecipient: ownerEmail,
    clientRecipient: booking.clientEmail,
    ownerSubject,
    clientSubject,
    gcalUrl,
    confirmUrl,
    simulated: results.simulated,
    status: results.simulated ? 'Simulated & Recorded' : 'Dispatched'
  });

  return results;
}

/**
 * Sends notification email when a user submits the Contact / Executive Inquiry form.
 */
export async function sendContactNotification(contactData) {
  const transporter = createTransporter();
  const ownerEmail = getSiteOwnerEmail();
  const subject = `📩 [New Inquiry] ${contactData.subject || 'Consultation Inquiry'}: ${contactData.name}`;

  const html = `
    <!DOCTYPE html>
    <html>
    <head><meta charset="utf-8"></head>
    <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f8fafc; margin: 0; padding: 24px; color: #1e293b;">
      <div style="max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 16px; border: 1px solid #e2e8f0; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);">
        <div style="background: linear-gradient(135deg, #060e1c 0%, #0a1931 100%); padding: 28px 32px; border-bottom: 3px solid #f4951d;">
          <h2 style="margin: 0; color: #ffffff; font-size: 20px;">MMR Rise Executive Office</h2>
          <p style="margin: 6px 0 0; color: #f4951d; font-size: 13px; font-weight: 600;">NEW WEBSITE INQUIRY RECEIVED</p>
        </div>
        <div style="padding: 28px 32px;">
          <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 14px;">
            <tr><td style="padding: 8px 0; color: #64748b; width: 140px;">From:</td><td style="padding: 8px 0; font-weight: 600; color: #0a1931;">${contactData.name}</td></tr>
            <tr><td style="padding: 8px 0; color: #64748b;">Email:</td><td style="padding: 8px 0;"><a href="mailto:${contactData.email}" style="color: #1f74b9; font-weight: 600;">${contactData.email}</a></td></tr>
            <tr><td style="padding: 8px 0; color: #64748b;">Phone:</td><td style="padding: 8px 0; color: #0a1931;">${contactData.phone || 'Not provided'}</td></tr>
            <tr><td style="padding: 8px 0; color: #64748b;">Service Interest:</td><td style="padding: 8px 0; font-weight: 600; color: #0a1931;">${contactData.serviceInterest || 'General'}</td></tr>
          </table>
          <div style="background: #f1f5f9; border-left: 4px solid #1f74b9; padding: 16px; border-radius: 8px; margin-bottom: 24px;">
            <p style="margin: 0 0 6px; font-size: 12px; font-weight: 700; color: #64748b; text-transform: uppercase;">Message Content:</p>
            <p style="margin: 0; font-size: 14px; line-height: 1.6; color: #334155; white-space: pre-wrap;">${contactData.message}</p>
          </div>
          <div style="text-align: center;">
            <a href="mailto:${contactData.email}?subject=Re: ${encodeURIComponent(contactData.subject || 'MMR Rise Consultation')}" style="display: inline-block; background: #0a1931; color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; font-size: 14px;">Reply Directly to ${contactData.name}</a>
          </div>
        </div>
      </div>
    </body>
    </html>
  `;

  if (transporter) {
    try {
      await transporter.sendMail({
        from: `"MMR Rise Inquiries" <${process.env.SMTP_USER}>`,
        to: ownerEmail,
        replyTo: contactData.email,
        subject,
        html
      });
      console.log(`[Email Service] Dispatched contact inquiry notification from ${contactData.name} to ${ownerEmail}`);
      return { success: true };
    } catch (err) {
      console.error('[Email Service] Failed to send contact email:', err.message);
      return { success: false, error: err.message };
    }
  } else {
    console.log(`[Email Service] SMTP simulated contact notification for ${contactData.name} -> ${ownerEmail}`);
    return { success: true, simulated: true };
  }
}

function escapeHtml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const UPLOADS_DIR = path.join(__dirname, 'uploads');
const MAX_ATTACHMENTS = 8;
const MAX_ATTACHMENT_BYTES = 8 * 1024 * 1024;

export function resolveUploadAttachments(rawList = []) {
  const list = Array.isArray(rawList) ? rawList : [];
  const resolved = [];
  const seen = new Set();
  for (const entry of list) {
    if (resolved.length >= MAX_ATTACHMENTS) break;
    const source = typeof entry === 'string'
      ? entry
      : (entry?.url || entry?.path || entry?.name || '');
    const requestedName = String(source || '').trim();
    if (!requestedName) continue;
    const name = path.basename(requestedName.replace(/^\/uploads\//, ''));
    if (!name || name.startsWith('.') || name.includes('..') || seen.has(name)) continue;
    const full = path.join(UPLOADS_DIR, name);
    if (!full.startsWith(UPLOADS_DIR) || !fs.existsSync(full) || !fs.statSync(full).isFile()) continue;
    const size = fs.statSync(full).size;
    if (size > MAX_ATTACHMENT_BYTES) continue;
    seen.add(name);
    resolved.push({
      filename: name,
      path: full,
      url: `/uploads/${name}`,
      size
    });
  }
  return resolved;
}

export async function sendCmsOutboundEmail({
  to,
  subject,
  body,
  recipientName = '',
  relatedBox = '',
  relatedId = '',
  attachments = []
}) {
  const email = String(to || '').trim();
  const mailSubject = String(subject || '').trim();
  const mailBody = String(body || '').trim();
  if (!email || !email.includes('@')) {
    return { success: false, error: 'Enter a valid recipient email.' };
  }
  if (!mailSubject) {
    return { success: false, error: 'Subject is required.' };
  }
  if (!mailBody) {
    return { success: false, error: 'Message body is required.' };
  }

  const files = resolveUploadAttachments(attachments);
  const resourceLines = files.map((file) => `- ${file.filename}`).join('\n');
  const resourceHtml = files.length
    ? `<div style="margin-top:20px;padding:14px 16px;border:1px solid #e2e8f0;border-radius:12px;background:#f8fafc;">
        <div style="font-size:12px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:#f4951d;margin-bottom:8px;">Attached resources</div>
        <ul style="margin:0;padding-left:18px;color:#334155;font-size:13px;line-height:1.6;">
          ${files.map((file) => `<li>${escapeHtml(file.filename)}</li>`).join('')}
        </ul>
      </div>`
    : '';

  const safeName = escapeHtml(recipientName || 'there');
  const safeBody = escapeHtml(mailBody).replace(/\n/g, '<br>');
  const html = `
    <!DOCTYPE html>
    <html>
    <head><meta charset="utf-8"></head>
    <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background:#f8fafc; margin:0; padding:24px; color:#0f172a;">
      <div style="max-width:620px;margin:0 auto;background:#fff;border:1px solid #e2e8f0;border-radius:16px;overflow:hidden;">
        <div style="background:#0a1931;padding:22px 28px;border-bottom:3px solid #f4951d;">
          <div style="color:#f4951d;font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;">MMR Rise</div>
          <h1 style="margin:6px 0 0;color:#fff;font-size:18px;">Message from Mukhlesur Rahman</h1>
        </div>
        <div style="padding:28px;">
          <p style="margin:0 0 16px;font-size:14px;">Dear ${safeName},</p>
          <div style="font-size:14px;line-height:1.7;color:#334155;">${safeBody}</div>
          ${resourceHtml}
          <p style="margin:24px 0 0;font-size:13px;color:#64748b;">
            Warm regards,<br>
            <strong style="color:#0a1931;">${OWNER_NAME}</strong><br>
            MMR Rise
          </p>
        </div>
      </div>
    </body>
    </html>
  `;

  const transporter = createTransporter();
  const fromAddress = process.env.SMTP_USER || getSiteOwnerEmail();
  const result = {
    success: false,
    simulated: false,
    to: email,
    subject: mailSubject,
    attachments: files.map((file) => ({ filename: file.filename, url: file.url, size: file.size }))
  };

  const mailOptions = {
    from: `"Mukhlesur Rahman (MMR Rise)" <${fromAddress}>`,
    to: email,
    replyTo: getSiteOwnerEmail(),
    subject: mailSubject,
    text: files.length ? `${mailBody}\n\nAttached resources:\n${resourceLines}` : mailBody,
    html,
    attachments: files.map((file) => ({ filename: file.filename, path: file.path }))
  };

  if (transporter) {
    try {
      await transporter.sendMail(mailOptions);
      result.success = true;
      console.log(`[Email Service] CMS outbound email sent to ${email}: ${mailSubject} (${files.length} attachment(s))`);
    } catch (err) {
      console.error('[Email Service] CMS outbound email failed:', err.message);
      return { success: false, error: err.message };
    }
  } else {
    result.success = true;
    result.simulated = true;
    console.log(`[Email Service] SMTP not configured. Simulated CMS email -> ${email} | ${mailSubject} | attachments=${files.map((f) => f.filename).join(',') || 'none'}`);
  }

  logEmail({
    type: 'cms-outbound',
    timestamp: new Date().toISOString(),
    to: email,
    subject: mailSubject,
    body: mailBody,
    attachments: result.attachments,
    relatedBox: relatedBox || '',
    relatedId: relatedId || '',
    simulated: result.simulated,
    status: result.simulated ? 'Simulated & Recorded' : 'Dispatched'
  });

  return result;
}
