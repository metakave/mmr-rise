import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { sendCmsOutboundEmail, resolveUploadAttachments } from './emailService.js';
import { readJsonCached, writeJsonCached } from './jsonCache.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, 'data');
const FILE = 'campaigns.json';

const STATUSES = ['draft', 'scheduled', 'sending', 'sent', 'failed', 'cancelled'];

function nowIso() {
  return new Date().toISOString();
}

function loadCampaigns() {
  const rows = readJsonCached(DATA_DIR, FILE, []);
  return Array.isArray(rows) ? rows : [];
}

function saveCampaigns(rows) {
  writeJsonCached(DATA_DIR, FILE, rows);
}

function normalizeRecipients(value) {
  if (Array.isArray(value)) {
    return [...new Set(value.map((item) => String(item || '').trim().toLowerCase()).filter((email) => email.includes('@')))];
  }
  return String(value || '')
    .split(/[\n,;]+/)
    .map((item) => item.trim().toLowerCase())
    .filter((email) => email.includes('@'))
    .filter((email, index, all) => all.indexOf(email) === index);
}

function normalizeCampaign(input = {}, existing = null) {
  const base = existing && typeof existing === 'object' ? existing : {};
  const audience = ['manual', 'newsletter'].includes(String(input.audience || base.audience || ''))
    ? String(input.audience || base.audience)
    : 'manual';
  const statusRaw = String(input.status || base.status || 'draft');
  const status = STATUSES.includes(statusRaw) ? statusRaw : 'draft';
  const attachments = resolveUploadAttachments(input.attachments != null ? input.attachments : (base.attachments || []))
    .map((file) => file.url);
  const scheduledAt = String(input.scheduledAt != null ? input.scheduledAt : (base.scheduledAt || '')).trim();
  return {
    id: base.id || `CMP-${Date.now()}`,
    name: String(input.name != null ? input.name : (base.name || 'Untitled campaign')).trim() || 'Untitled campaign',
    subject: String(input.subject != null ? input.subject : (base.subject || '')).trim(),
    body: String(input.body != null ? input.body : (base.body || '')).trim(),
    audience,
    recipients: normalizeRecipients(input.recipients != null ? input.recipients : (base.recipients || [])),
    attachments,
    status: scheduledAt && status === 'draft' && input.status == null ? 'scheduled' : status,
    scheduledAt,
    createdAt: base.createdAt || nowIso(),
    updatedAt: nowIso(),
    sentAt: base.sentAt || '',
    lastError: base.lastError || '',
    stats: base.stats && typeof base.stats === 'object'
      ? base.stats
      : { total: 0, sent: 0, failed: 0, simulated: 0 }
  };
}

export function listCampaigns() {
  return loadCampaigns().sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')));
}

export function getCampaign(id) {
  const target = String(id || '').trim();
  return loadCampaigns().find((item) => item && item.id === target) || null;
}

export function createCampaign(body = {}) {
  const rows = loadCampaigns();
  const campaign = normalizeCampaign(body);
  if (!campaign.subject || !campaign.body) {
    return { error: 'Subject and message body are required.' };
  }
  if (campaign.audience === 'manual' && !campaign.recipients.length && campaign.status !== 'draft') {
    return { error: 'Add at least one recipient email for a manual campaign.' };
  }
  if (campaign.scheduledAt && Number.isNaN(Date.parse(campaign.scheduledAt))) {
    return { error: 'Scheduled time must be a valid date/time.' };
  }
  if (campaign.scheduledAt && !['draft', 'scheduled'].includes(campaign.status)) {
    campaign.status = 'scheduled';
  }
  if (campaign.scheduledAt && campaign.status === 'draft') campaign.status = 'scheduled';
  rows.unshift(campaign);
  saveCampaigns(rows);
  return { campaign, items: listCampaigns() };
}

export function updateCampaign(id, body = {}) {
  const rows = loadCampaigns();
  const index = rows.findIndex((item) => item && item.id === id);
  if (index < 0) return { error: 'Campaign not found.', status: 404 };
  const current = rows[index];
  if (['sending', 'sent'].includes(current.status) && body.status !== 'cancelled') {
    return { error: 'Sent or in-progress campaigns cannot be edited. Duplicate into a new draft instead.' };
  }
  const campaign = normalizeCampaign(body, current);
  if (!campaign.subject || !campaign.body) {
    return { error: 'Subject and message body are required.' };
  }
  if (campaign.scheduledAt && Number.isNaN(Date.parse(campaign.scheduledAt))) {
    return { error: 'Scheduled time must be a valid date/time.' };
  }
  if (campaign.scheduledAt && campaign.status === 'draft') campaign.status = 'scheduled';
  if (!campaign.scheduledAt && campaign.status === 'scheduled') campaign.status = 'draft';
  rows[index] = campaign;
  saveCampaigns(rows);
  return { campaign, items: listCampaigns() };
}

export function deleteCampaign(id) {
  const rows = loadCampaigns();
  const next = rows.filter((item) => item && item.id !== id);
  if (next.length === rows.length) return { error: 'Campaign not found.', status: 404 };
  saveCampaigns(next);
  return { ok: true, items: listCampaigns() };
}

function newsletterRecipients() {
  const rows = readJsonCached(DATA_DIR, 'newsletter.json', []) || [];
  return rows
    .filter((item) => item && String(item.status || 'Active') !== 'Unsubscribed')
    .map((item) => String(item.email || '').trim().toLowerCase())
    .filter((email) => email.includes('@'));
}

function campaignRecipients(campaign) {
  if (campaign.audience === 'newsletter') {
    return [...new Set(newsletterRecipients())];
  }
  return normalizeRecipients(campaign.recipients);
}

async function dispatchCampaign(campaign) {
  const recipients = campaignRecipients(campaign);
  if (!recipients.length) {
    return { error: 'No recipients found for this campaign.' };
  }
  const stats = { total: recipients.length, sent: 0, failed: 0, simulated: 0 };
  const failures = [];
  for (const email of recipients) {
    const result = await sendCmsOutboundEmail({
      to: email,
      subject: campaign.subject,
      body: campaign.body,
      recipientName: '',
      relatedBox: 'campaign',
      relatedId: campaign.id,
      attachments: campaign.attachments || []
    });
    if (!result.success) {
      stats.failed += 1;
      failures.push({ email, error: result.error || 'Send failed' });
      continue;
    }
    stats.sent += 1;
    if (result.simulated) stats.simulated += 1;
  }
  return { stats, failures };
}

export async function sendCampaignNow(id) {
  const rows = loadCampaigns();
  const index = rows.findIndex((item) => item && item.id === id);
  if (index < 0) return { error: 'Campaign not found.', status: 404 };
  const campaign = { ...rows[index], status: 'sending', updatedAt: nowIso(), lastError: '' };
  rows[index] = campaign;
  saveCampaigns(rows);

  const result = await dispatchCampaign(campaign);
  if (result.error) {
    campaign.status = 'failed';
    campaign.lastError = result.error;
    campaign.updatedAt = nowIso();
    rows[index] = campaign;
    saveCampaigns(rows);
    return { error: result.error, campaign, items: listCampaigns() };
  }

  campaign.status = result.stats.failed && !result.stats.sent ? 'failed' : 'sent';
  campaign.sentAt = nowIso();
  campaign.updatedAt = nowIso();
  campaign.stats = result.stats;
  campaign.lastError = result.failures?.[0]?.error || '';
  rows[index] = campaign;
  saveCampaigns(rows);
  return { campaign, items: listCampaigns(), failures: result.failures || [] };
}

export async function processDueCampaigns() {
  const rows = loadCampaigns();
  const due = rows.filter((item) => (
    item
    && item.status === 'scheduled'
    && item.scheduledAt
    && !Number.isNaN(Date.parse(item.scheduledAt))
    && Date.parse(item.scheduledAt) <= Date.now()
  ));
  const results = [];
  for (const item of due) {
    results.push(await sendCampaignNow(item.id));
  }
  return results;
}

let timer = null;

export function startCampaignScheduler(intervalMs = 60000) {
  if (timer) return;
  const tick = () => {
    processDueCampaigns().catch((err) => {
      console.warn('[Campaigns] scheduler tick failed:', err.message);
    });
  };
  tick();
  timer = setInterval(tick, intervalMs);
  if (typeof timer.unref === 'function') timer.unref();
}
