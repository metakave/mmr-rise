import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import express from 'express';
import {
  publicPayload,
  fullState,
  replaceSite,
  replaceMenus,
  upsertPage,
  removePage
} from './cmsStore.js';
import { toIsoDate } from './dateFormat.js';
import { getConnectStats } from './connectAnalytics.js';
import { sendCmsOutboundEmail, resolveUploadAttachments } from './emailService.js';
import { readJsonCached, writeJsonCached } from './jsonCache.js';
import { getPaymentSettings, normalizePaymentSettings } from './paymentSettings.js';
import {
  listCampaigns,
  createCampaign,
  updateCampaign,
  deleteCampaign,
  sendCampaignNow,
  processDueCampaigns,
  startCampaignScheduler
} from './campaigns.js';

const COLLECTIONS = {
  services: { file: 'services.json', kind: 'list' },
  courses: { file: 'courses.json', kind: 'list' },
  'course-categories': { file: 'course-categories.json', kind: 'list' },
  faqs: { file: 'faqs.json', kind: 'list' },
  media: { file: 'media.json', kind: 'list' },
  speaking: { file: 'speaking.json', kind: 'list' },
  products: { file: 'products.json', kind: 'list' },
  'training-portfolio': { file: 'training-portfolio.json', kind: 'list' },
  profile: { file: 'profile.json', kind: 'object' },
  blogs: { file: 'blogs.json', kind: 'list' },
  'payment-settings': { file: 'payment-settings.json', kind: 'object' }
};

const INBOX = {
  contacts: 'contacts.json',
  bookings: 'bookings.json',
  enrollments: 'enrollments.json',
  orders: 'orders.json',
  newsletter: 'newsletter.json',
  'speaking-requests': 'speaking_requests.json'
};

const INBOX_STATUSES = {
  contacts: ['Unread', 'Read', 'In Progress', 'Replied', 'Closed', 'Spam'],
  bookings: ['New', 'Confirmed', 'Completed', 'Cancelled', 'No-Show'],
  enrollments: ['Pending Approval', 'Approved', 'Rejected', 'Pending Confirmation', 'Confirmed', 'Paid', 'Completed', 'Cancelled'],
  orders: ['PENDING', 'PAID', 'FAILED', 'CANCELLED', 'REFUNDED'],
  newsletter: ['Active', 'Unsubscribed'],
  'speaking-requests': ['In Review', 'Accepted', 'Declined', 'Completed']
};

function inboxItemId(item) {
  if (!item || typeof item !== 'object') return '';
  return String(item.id || item.orderId || '').trim();
}

function normalizeInboxItems(box, items) {
  const list = Array.isArray(items) ? items : [];
  const defaultStatus = (INBOX_STATUSES[box] || ['New'])[0];
  return list.map((item) => {
    if (!item || typeof item !== 'object') return item;
    if (box === 'newsletter' && !item.status) {
      return { ...item, status: 'Active' };
    }
    if (!item.status) return { ...item, status: defaultStatus };
    return item;
  });
}

function buildInboxItem(box, body = {}) {
  const now = Date.now();
  const stamp = new Date().toISOString();
  const statuses = INBOX_STATUSES[box] || ['New'];
  const status = statuses.includes(String(body.status || '')) ? String(body.status) : statuses[0];

  if (box === 'contacts') {
    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim();
    const message = String(body.message || '').trim();
    if (!name || !email || !message) {
      return { error: 'Name, email, and message are required.' };
    }
    return {
      item: {
        id: `MSG-${now}`,
        name,
        email,
        phone: String(body.phone || '').trim(),
        subject: String(body.subject || 'General Consultation Inquiry').trim(),
        serviceInterest: String(body.serviceInterest || 'General').trim(),
        message,
        status,
        source: 'cms',
        createdAt: stamp
      }
    };
  }

  if (box === 'bookings') {
    const clientName = String(body.clientName || '').trim();
    const clientEmail = String(body.clientEmail || '').trim();
    const clientPhone = String(body.clientPhone || '').trim();
    const date = toIsoDate(body.date) || String(body.date || '').trim();
    const timeSlot = String(body.timeSlot || '').trim();
    if (!clientName || !clientEmail || !clientPhone || !date || !timeSlot) {
      return { error: 'Client name, email, phone, date, and time slot are required.' };
    }
    return {
      item: {
        id: `BK-${now}`,
        packageId: String(body.packageId || 'pkg-manual').trim() || 'pkg-manual',
        packageName: String(body.packageName || 'Manual CMS Booking').trim() || 'Manual CMS Booking',
        clientName,
        clientEmail,
        clientPhone,
        organization: String(body.organization || 'Individual / Confidential').trim(),
        date,
        timeSlot,
        engagementType: String(body.engagementType || 'Coaching').trim() || 'Coaching',
        mode: String(body.mode || 'Virtual (Google Meet / Zoom)').trim(),
        fee: Number(body.fee) || 0,
        currency: String(body.currency || 'BDT').trim() || 'BDT',
        paymentMethod: String(body.paymentMethod || 'Manual / Offline').trim(),
        paymentStatus: String(body.paymentStatus || 'Pending Verification').trim(),
        status,
        notes: String(body.notes || '').trim(),
        source: 'cms',
        createdAt: stamp
      }
    };
  }

  if (box === 'enrollments') {
    const studentName = String(body.studentName || '').trim();
    const email = String(body.email || '').trim();
    const phone = String(body.phone || '').trim();
    if (!studentName || !email || !phone) {
      return { error: 'Student name, email, and phone are required.' };
    }
    return {
      item: {
        id: `ENR-${now}`,
        courseId: String(body.courseId || 'manual').trim() || 'manual',
        courseTitle: String(body.courseTitle || 'Manual enrollment').trim() || 'Manual enrollment',
        studentName,
        email,
        phone,
        organization: String(body.organization || 'Individual').trim(),
        preferredFormat: String(body.preferredFormat || 'Hybrid').trim(),
        amount: Number(body.amount) || 0,
        currency: String(body.currency || 'BDT').trim() || 'BDT',
        status,
        notes: String(body.notes || '').trim(),
        source: 'cms',
        createdAt: stamp
      }
    };
  }

  if (box === 'orders') {
    const name = String(body.name || body.customerName || body.customer?.name || '').trim();
    const email = String(body.email || body.customerEmail || body.customer?.email || '').trim();
    const phone = String(body.phone || body.customerPhone || body.customer?.phone || '').trim();
    if (!name || !email || !phone) {
      return { error: 'Customer name, email, and phone are required.' };
    }
    return {
      item: {
        orderId: `ORD-${now}`,
        tranId: `MANUAL-${now}`,
        items: Array.isArray(body.items) ? body.items : [],
        totalAmount: Number(body.totalAmount) || 0,
        currency: String(body.currency || 'BDT').trim() || 'BDT',
        customer: {
          name,
          email,
          phone,
          organization: String(body.organization || body.customer?.organization || '').trim(),
          address: String(body.address || body.customer?.address || 'Dhaka, Bangladesh').trim(),
          city: String(body.city || body.customer?.city || 'Dhaka').trim(),
          postcode: String(body.postcode || body.customer?.postcode || '1212').trim(),
          country: String(body.country || body.customer?.country || 'Bangladesh').trim(),
          notes: String(body.notes || body.customer?.notes || '').trim()
        },
        paymentGateway: 'Manual (CMS)',
        status,
        source: 'cms',
        createdAt: stamp
      }
    };
  }

  if (box === 'newsletter') {
    const email = String(body.email || '').trim().toLowerCase();
    if (!email || !email.includes('@')) {
      return { error: 'A valid email is required.' };
    }
    return {
      item: {
        id: `SUB-${now}`,
        email,
        name: String(body.name || '').trim(),
        status,
        source: 'cms',
        subscribedAt: stamp
      }
    };
  }

  if (box === 'speaking-requests') {
    const organizerName = String(body.organizerName || '').trim();
    const email = String(body.email || '').trim();
    const eventName = String(body.eventName || '').trim();
    const eventDate = toIsoDate(body.eventDate) || String(body.eventDate || '').trim();
    if (!organizerName || !email || !eventName || !eventDate) {
      return { error: 'Organizer name, email, event name, and event date are required.' };
    }
    return {
      item: {
        id: `SPK-${now}`,
        organizerName,
        email,
        phone: String(body.phone || '').trim(),
        organization: String(body.organization || '').trim(),
        eventName,
        eventDate,
        location: String(body.location || 'Dhaka / Virtual').trim(),
        topic: String(body.topic || 'Custom Keynote Topic').trim(),
        expectedAttendees: String(body.expectedAttendees || '').trim(),
        notes: String(body.notes || '').trim(),
        status,
        source: 'cms',
        createdAt: stamp
      }
    };
  }

  return { error: 'Unknown inbox.' };
}

const loginHits = new Map();

function password() {
  return process.env.CMS_PASSWORD || 'mmr-rise-admin';
}

function secret() {
  return process.env.CMS_SECRET || password();
}

function sign(payload) {
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', secret()).update(body).digest('base64url');
  return `${body}.${sig}`;
}

function verify(token) {
  if (!token || !token.includes('.')) return null;
  const [body, sig] = token.split('.');
  const expected = crypto.createHmac('sha256', secret()).update(body).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const data = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    if (!data.exp || data.exp < Date.now()) return null;
    return data;
  } catch {
    return null;
  }
}

function readJson(dataDir, filename, fallback) {
  return readJsonCached(dataDir, filename, fallback);
}

function writeJson(dataDir, filename, data, options = {}) {
  writeJsonCached(dataDir, filename, data, options);
}

function clientIp(req) {
  return req.ip || req.socket?.remoteAddress || 'local';
}

function tooMany(ip) {
  const now = Date.now();
  const hits = (loginHits.get(ip) || []).filter((t) => now - t < 10 * 60 * 1000);
  loginHits.set(ip, hits);
  return hits.length >= 8;
}

function markFail(ip) {
  const hits = loginHits.get(ip) || [];
  hits.push(Date.now());
  loginHits.set(ip, hits);
}

function requireAuth(req, res, next) {
  const header = req.get('authorization') || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  const session = verify(token);
  if (!session) return res.status(401).json({ error: 'Sign in to the CMS again.' });
  req.cmsSession = session;
  next();
}

function safeSlug(slug) {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug);
}

function slugify(value) {
  return String(value || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

function normalizeBlogs(items) {
  const used = new Set();
  return items.map((post, index) => {
    const source = post && typeof post === 'object' ? post : {};
    let slug = slugify(source.slug || source.title) || `post-${index + 1}`;
    while (used.has(slug)) slug = `${slug}-2`;
    used.add(slug);
    return {
      ...source,
      title: String(source.title || 'Untitled').trim(),
      slug,
      date: toIsoDate(source.date) || new Date().toISOString().slice(0, 10),
      excerpt: String(source.excerpt || ''),
      image: String(source.image || ''),
      content: String(source.content || ''),
      published: source.published !== false,
      views: Math.max(0, Math.floor(Number(source.views) || 0))
    };
  });
}

function normalizeServices(items) {
  const used = new Set();
  return items.map((service, index) => {
    const source = service && typeof service === 'object' ? service : {};
    let id = slugify(source.id || source.title) || `service-${index + 1}`;
    while (used.has(id)) id = `${id}-2`;
    used.add(id);
    return {
      ...source,
      id,
      title: String(source.title || 'Untitled').trim(),
      subtitle: String(source.subtitle || ''),
      badge: String(source.badge || ''),
      icon: String(source.icon || 'award'),
      description: String(source.description || ''),
      deliverables: Array.isArray(source.deliverables) ? source.deliverables.map((line) => String(line || '')) : [],
      duration: String(source.duration || ''),
      targetAudience: String(source.targetAudience || ''),
      deliverableFormat: String(source.deliverableFormat || ''),
      image: String(source.image || ''),
      heroImage: String(source.heroImage || ''),
      youtubeUrl: String(source.youtubeUrl || '').trim(),
      showYoutube: source.showYoutube === true,
      youtubeThumbnail: String(source.youtubeThumbnail || ''),
      useYoutubeThumbnail: source.useYoutubeThumbnail === true,
      engagementType: normalizeEngagementType(source.engagementType, source.id, source.title),
      published: source.published !== false,
      views: Math.max(0, Math.floor(Number(source.views) || 0))
    };
  });
}

function normalizeEngagementType(value, id, title) {
  const raw = String(value || '').trim();
  if (/^training$/i.test(raw)) return 'Training';
  if (/^coaching$/i.test(raw)) return 'Coaching';
  const hint = `${id || ''} ${title || ''}`.toLowerCase();
  if (hint.includes('train')) return 'Training';
  return 'Coaching';
}

function extractYoutubeId(url) {
  try {
    const parsed = new URL(String(url || '').trim());
    const host = parsed.hostname.replace(/^www\./, '');
    if (host === 'youtu.be') {
      const id = parsed.pathname.split('/').filter(Boolean)[0] || '';
      return /^[\w-]{11}$/.test(id) ? id : '';
    }
    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'music.youtube.com') {
      const fromQuery = parsed.searchParams.get('v');
      if (fromQuery && /^[\w-]{11}$/.test(fromQuery)) return fromQuery;
      const pathMatch = parsed.pathname.match(/\/(?:embed|shorts|live)\/([\w-]{11})/);
      if (pathMatch) return pathMatch[1];
    }
  } catch {
    return '';
  }
  return '';
}

function normalizeRichCatalog(items, name) {
  const used = new Set();
  return (Array.isArray(items) ? items : []).map((entry, index) => {
    const source = entry && typeof entry === 'object' ? entry : {};
    const titleSeed = source.title || source.question || source.name || `${name}-${index + 1}`;
    let id = slugify(source.id || titleSeed) || `${name}-${index + 1}`;
    while (used.has(id)) id = `${id}-2`;
    used.add(id);
    return {
      ...source,
      id,
      youtubeUrl: String(source.youtubeUrl || '').trim(),
      showYoutube: source.showYoutube === true,
      youtubeThumbnail: String(source.youtubeThumbnail || ''),
      useYoutubeThumbnail: source.useYoutubeThumbnail === true,
      accessUrl: String(source.accessUrl || '').trim(),
      accessVideoUrl: String(source.accessVideoUrl || '').trim(),
      accessInstructions: String(source.accessInstructions || '').trim(),
      published: source.published !== false,
      views: Math.max(0, Math.floor(Number(source.views) || 0))
    };
  });
}

function normalizeProfileStats(stats) {
  const defaults = [
    { label: 'Leaders Coached', value: '1,000+', visible: true },
    { label: 'Organizations Transformed', value: '20+ Years', visible: true },
    { label: 'Training Hours', value: '1,000+ Hours', visible: true },
    { label: 'Client Satisfaction Rate', value: '99.5%', visible: true }
  ];
  let list = [];
  if (Array.isArray(stats)) {
    list = stats.map((entry, index) => {
      const source = entry && typeof entry === 'object' ? entry : {};
      return {
        label: String(source.label || `Stat ${index + 1}`).trim() || `Stat ${index + 1}`,
        value: String(source.value || '').trim(),
        visible: source.visible !== false
      };
    });
  } else if (stats && typeof stats === 'object') {
    const pairs = [
      ['leadersCoached', 'Leaders Coached'],
      ['organizationsTransformed', 'Organizations Transformed'],
      ['trainingHours', 'Training Hours'],
      ['clientSatisfactionRate', 'Client Satisfaction Rate']
    ];
    list = pairs.map(([key, label]) => ({
      label,
      value: String(stats[key] || '').trim(),
      visible: true
    }));
  } else {
    list = defaults.map((item) => ({ ...item }));
  }
  while (list.length < 8) {
    list.push({ label: `Stat ${list.length + 1}`, value: '', visible: false });
  }
  return list.slice(0, 8);
}

function normalizeProfile(source) {
  const profile = source && typeof source === 'object' && !Array.isArray(source) ? { ...source } : {};
  return {
    ...profile,
    name: String(profile.name || '').trim(),
    postNominals: String(profile.postNominals || '').trim(),
    fullNameWithCredentials: String(profile.fullNameWithCredentials || '').trim(),
    brand: String(profile.brand || '').trim(),
    title: String(profile.title || '').trim(),
    tagline: String(profile.tagline || '').trim(),
    experienceYears: Number(profile.experienceYears) || 0,
    image: String(profile.image || profile.portrait || '').trim(),
    youtubeUrl: String(profile.youtubeUrl || '').trim(),
    showYoutube: profile.showYoutube === true || (
      String(profile.youtubeUrl || '').trim() !== '' && profile.showYoutube !== false && profile.showYoutube !== 'false'
    ),
    youtubeThumbnail: String(profile.youtubeThumbnail || '').trim(),
    useYoutubeThumbnail: profile.useYoutubeThumbnail === true,
    stats: normalizeProfileStats(profile.stats),
    bioShort: String(profile.bioShort || ''),
    bioFull: String(profile.bioFull || ''),
    careerHistory: Array.isArray(profile.careerHistory) ? profile.careerHistory : [],
    credentials: Array.isArray(profile.credentials) ? profile.credentials : [],
    contact: profile.contact && typeof profile.contact === 'object' ? profile.contact : {}
  };
}

function normalizeCourses(items) {
  const used = new Set();
  return items.map((course, index) => {
    const source = course && typeof course === 'object' ? course : {};
    let id = slugify(source.id || source.title) || `course-${index + 1}`;
    while (used.has(id)) id = `${id}-2`;
    used.add(id);
    const price = Math.max(0, Math.floor(Number(source.price) || 0));
    const discountPrice = Math.max(0, Math.floor(Number(source.discountPrice) || 0));
    const originalPrice = Math.max(0, Math.floor(Number(source.originalPrice) || 0));
    return {
      ...source,
      id,
      title: String(source.title || 'Untitled').trim(),
      category: String(source.category || ''),
      deliveryMode: String(source.deliveryMode || ''),
      level: String(source.level || ''),
      duration: String(source.duration || ''),
      price,
      discountPrice,
      originalPrice: originalPrice || price,
      currency: String(source.currency || 'BDT'),
      showPrice: source.showPrice !== false,
      showFree: source.showFree === true,
      rating: Number(source.rating) || 0,
      reviewCount: Math.max(0, Math.floor(Number(source.reviewCount) || 0)),
      instructor: String(source.instructor || ''),
      shortDescription: String(source.shortDescription || ''),
      features: Array.isArray(source.features) ? source.features.map((line) => String(line || '')) : [],
      upcomingBatch: String(source.upcomingBatch || ''),
      platform: String(source.platform || ''),
      image: String(source.image || ''),
      youtubeUrl: String(source.youtubeUrl || '').trim(),
      showYoutube: source.showYoutube === true,
      youtubeThumbnail: String(source.youtubeThumbnail || ''),
      useYoutubeThumbnail: source.useYoutubeThumbnail === true,
      accessUrl: String(source.accessUrl || '').trim(),
      accessVideoUrl: String(source.accessVideoUrl || '').trim(),
      accessInstructions: String(source.accessInstructions || '').trim(),
      published: source.published !== false,
      views: Math.max(0, Math.floor(Number(source.views) || 0))
    };
  });
}

async function downloadYoutubeThumbnail(videoId) {
  const candidates = [
    `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`,
    `https://img.youtube.com/vi/${videoId}/sddefault.jpg`,
    `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`
  ];
  for (const url of candidates) {
    const res = await fetch(url);
    if (!res.ok) continue;
    const buf = Buffer.from(await res.arrayBuffer());
    if (url.includes('maxresdefault') && buf.length < 5000) continue;
    if (buf.length < 1000) continue;
    return buf;
  }
  throw new Error('Could not download a YouTube thumbnail for that link.');
}

export function cmsRequireAuth(req, res, next) {
  return requireAuth(req, res, next);
}

export function registerCms(app, dataDir) {
  const uploadsDir = path.join(path.dirname(dataDir), 'uploads');
  const cmsDir = path.join(path.dirname(dataDir), 'cms');
  fs.mkdirSync(uploadsDir, { recursive: true });

  app.use('/uploads', express.static(uploadsDir, { maxAge: '7d', index: false }));
  app.use('/cms', express.static(cmsDir, { index: 'index.html', maxAge: 0, etag: true, lastModified: true }));

  app.get('/api/blogs', (req, res) => {
    const posts = readJson(dataDir, 'blogs.json', [])
      .filter((post) => post && post.published !== false)
      .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
    res.json(posts);
  });

  app.post('/api/blogs/:slug/view', (req, res) => {
    const slug = String(req.params.slug || '').trim().toLowerCase();
    const posts = readJson(dataDir, 'blogs.json', []);
    const post = posts.find((item) => item && item.slug === slug && item.published !== false);
    if (!post) return res.status(404).json({ error: 'Post not found.' });
    post.views = Math.max(0, Math.floor(Number(post.views) || 0)) + 1;
    writeJson(dataDir, 'blogs.json', posts, { deferMs: 750 });
    res.json({ slug: post.slug, views: post.views });
  });

  app.get('/api/site', (req, res) => {
    const payload = publicPayload(dataDir);
    res.set('ETag', payload.etag);
    res.set('Cache-Control', 'public, max-age=15');
    if (req.get('if-none-match') === payload.etag) return res.status(304).end();
    res.json(payload.body);
  });

  app.post('/api/cms/login', (req, res) => {
    const ip = clientIp(req);
    if (tooMany(ip)) return res.status(429).json({ error: 'Too many attempts. Wait a few minutes and try again.' });
    const given = String(req.body?.password || '');
    const expected = password();
    const a = crypto.createHash('sha256').update(given).digest();
    const b = crypto.createHash('sha256').update(expected).digest();
    if (!crypto.timingSafeEqual(a, b)) {
      markFail(ip);
      return res.status(401).json({ error: 'Incorrect password.' });
    }
    const exp = Date.now() + 12 * 60 * 60 * 1000;
    res.json({
      token: sign({ role: 'cms', exp }),
      expiresAt: exp,
      usingDefaultPassword: !process.env.CMS_PASSWORD
    });
  });

  app.get('/api/cms/bundle', requireAuth, (req, res) => {
    const state = fullState(dataDir);
    res.json({
      revision: state.revision,
      site: state.site,
      menus: state.menus,
      pages: state.pages,
      collections: {},
      publicSiteUrl: process.env.PUBLIC_SITE_URL || 'http://localhost:4200',
      usingDefaultPassword: !process.env.CMS_PASSWORD
    });
  });

  app.put('/api/cms/site', requireAuth, (req, res) => {
    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
      return res.status(400).json({ error: 'Site settings must be an object.' });
    }
    res.json({ site: replaceSite(dataDir, req.body) });
  });

  app.put('/api/cms/menus', requireAuth, (req, res) => {
    if (!req.body?.header || !req.body?.footer) {
      return res.status(400).json({ error: 'Menus need a header list and a footer list.' });
    }
    res.json({ menus: replaceMenus(dataDir, req.body) });
  });

  app.put('/api/cms/pages/:slug', requireAuth, (req, res) => {
    const slug = req.params.slug;
    if (!safeSlug(slug)) return res.status(400).json({ error: 'Use a short lowercase slug, such as leadership-notes.' });
    const page = req.body;
    if (!page || typeof page !== 'object' || Array.isArray(page)) {
      return res.status(400).json({ error: 'Page content must be an object.' });
    }
    const existing = fullState(dataDir).pages[slug];
    if (existing?.builtin) page.builtin = true;
    page.slug = slug;
    const savedPage = upsertPage(dataDir, slug, page);

    // Keep Founder profile in sync when editing Pages -> about-mmr
    if (slug === 'about-mmr') {
      const currentProfile = normalizeProfile(readJson(dataDir, 'profile.json', {}));
      const nextProfile = { ...currentProfile, contact: { ...(currentProfile.contact || {}) } };
      if (typeof page.portrait === 'string') nextProfile.image = page.portrait.trim();
      if (typeof page.cardName === 'string' && page.cardName.trim()) nextProfile.name = page.cardName.trim();
      if (typeof page.cardCredentials === 'string' && page.cardCredentials.trim()) nextProfile.postNominals = page.cardCredentials.trim();
      if (typeof page.cardLocation === 'string' && page.cardLocation.trim()) nextProfile.contact.location = page.cardLocation.trim();
      if (Array.isArray(page.cardStats)) {
        nextProfile.stats = normalizeProfileStats(page.cardStats.map((item) => ({
          label: String(item?.label || '').trim(),
          value: String(item?.value || '').trim(),
          visible: String(item?.value || '').trim() !== ''
        })));
      }
      writeJson(dataDir, 'profile.json', normalizeProfile(nextProfile));
    }

    res.json({ page: savedPage });
  });

  app.post('/api/cms/pages', requireAuth, (req, res) => {
    const slug = String(req.body?.slug || '').trim().toLowerCase();
    if (!safeSlug(slug)) return res.status(400).json({ error: 'Use a short lowercase slug, such as leadership-notes.' });
    const reserved = new Set([
      'api', 'cms', 'uploads', 'blog', 'booking', 'checkout', 'payment', 'courses', 'services',
      'speaking', 'media', 'contact', 'faq', 'about-mmr', 'about-rise', 'techrise',
      'coaching-sessions', 'training-portfolio', 'home'
    ]);
    if (reserved.has(slug) || fullState(dataDir).pages[slug]) {
      return res.status(409).json({ error: 'A page with that address already exists.' });
    }
    const title = String(req.body?.title || '').trim();
    if (!title) return res.status(400).json({ error: 'Enter a page title.' });
    const page = {
      builtin: false,
      layout: 'blocks',
      seoTitle: `${title} | MMR Rise`,
      seoDescription: '',
      blocks: [
        {
          type: 'hero',
          eyebrow: 'MMR Rise',
          title,
          text: 'Write this page in the CMS. Add sections below.',
          image: '',
          buttons: [{ label: 'Talk to MMR Rise', path: '/contact' }]
        }
      ],
      extraBlocks: []
    };
    res.status(201).json({ slug, page: upsertPage(dataDir, slug, page) });
  });

  app.delete('/api/cms/pages/:slug', requireAuth, (req, res) => {
    const result = removePage(dataDir, req.params.slug);
    if (result.error) return res.status(result.status).json({ error: result.error });
    res.json({ ok: true });
  });

  app.get('/api/cms/collections/:name', requireAuth, (req, res) => {
    const meta = COLLECTIONS[req.params.name];
    if (!meta) return res.status(404).json({ error: 'Unknown collection.' });
    let items = readJson(dataDir, meta.file, meta.kind === 'list' ? [] : {});
    if (req.params.name === 'profile') items = normalizeProfile(items);
    if (req.params.name === 'payment-settings') items = getPaymentSettings(dataDir);
    res.json({ name: req.params.name, items });
  });

  app.put('/api/cms/collections/:name', requireAuth, (req, res) => {
    const meta = COLLECTIONS[req.params.name];
    if (!meta) return res.status(404).json({ error: 'Unknown collection.' });
    const items = req.body?.items;
    if (meta.kind === 'list' && !Array.isArray(items)) {
      return res.status(400).json({ error: 'This collection is a list.' });
    }
    if (meta.kind === 'object' && (!items || typeof items !== 'object' || Array.isArray(items))) {
      return res.status(400).json({ error: 'Settings content must be an object.' });
    }
    let stored = items;
    if (req.params.name === 'blogs') stored = normalizeBlogs(items);
    if (req.params.name === 'services') stored = normalizeServices(items);
    if (req.params.name === 'courses') stored = normalizeCourses(items);
    if (req.params.name === 'profile') stored = normalizeProfile(items);
    if (req.params.name === 'payment-settings') stored = normalizePaymentSettings(items);
    if (['speaking', 'media', 'faqs', 'products', 'training-portfolio'].includes(req.params.name)) {
      stored = normalizeRichCatalog(items, req.params.name);
    }
    if (req.params.name === 'course-categories') {
      stored = (Array.isArray(items) ? items : [])
        .map((item) => (typeof item === 'string' ? item : item?.name || item?.title || ''))
        .map((name) => String(name || '').trim())
        .filter(Boolean)
        .filter((name, index, all) => all.findIndex((entry) => entry.toLowerCase() === name.toLowerCase()) === index);
    }
    writeJson(dataDir, meta.file, stored);

    // Keep Pages -> about-mmr in sync when editing Founder profile
    let syncedAboutPage = null;
    if (req.params.name === 'profile') {
      const aboutPage = fullState(dataDir).pages?.['about-mmr'];
      if (aboutPage && typeof aboutPage === 'object') {
        const visibleStats = Array.isArray(stored.stats)
          ? stored.stats
            .filter((item) => item && item.visible !== false && String(item.value || '').trim())
            .map((item) => ({ label: String(item.label || '').trim(), value: String(item.value || '').trim() }))
          : aboutPage.cardStats;
        const nextAbout = {
          ...aboutPage,
          portrait: typeof stored.image === 'string' ? stored.image : aboutPage.portrait,
          cardName: stored.name || aboutPage.cardName,
          cardCredentials: stored.postNominals || aboutPage.cardCredentials,
          cardLocation: stored.contact?.location || aboutPage.cardLocation,
          cardStats: visibleStats
        };
        syncedAboutPage = upsertPage(dataDir, 'about-mmr', nextAbout);
      }
    }

    res.json({ name: req.params.name, items: stored, syncedAboutPage });
  });

  app.post('/api/cms/upload', requireAuth, (req, res) => {
    const filename = String(req.body?.filename || 'image.png');
    const data = String(req.body?.data || '');
    const match = data.match(/^data:((?:image\/(?:png|jpe?g|webp|gif|svg\+xml))|(?:application\/(?:pdf|msword|vnd\.openxmlformats-officedocument\.(?:wordprocessingml\.document|presentationml\.presentation|spreadsheetml\.sheet)|zip)|(?:text\/plain)));base64,(.+)$/i);
    const raw = match ? match[2] : data;
    if (!/^[A-Za-z0-9+/=\s]+$/.test(raw) || raw.length < 32 || raw.length > 10_000_000) {
      return res.status(400).json({ error: 'Upload an image, PDF, DOC/DOCX, PPT/PPTX, XLSX, TXT, or ZIP under 7 MB.' });
    }
    const mime = match ? match[1].toLowerCase() : '';
    const mimeExt = ({
      'image/png': 'png',
      'image/jpeg': 'jpg',
      'image/jpg': 'jpg',
      'image/webp': 'webp',
      'image/gif': 'gif',
      'image/svg+xml': 'svg',
      'application/pdf': 'pdf',
      'application/msword': 'doc',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation': 'pptx',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'xlsx',
      'application/zip': 'zip',
      'text/plain': 'txt'
    })[mime] || '';
    const cleaned = filename.toLowerCase().replace(/[^a-z0-9.]+/g, '-').replace(/^\.+/, '');
    const ext = mimeExt || path.extname(cleaned).replace('.', '') || 'bin';
    const allowed = ['png', 'jpg', 'jpeg', 'webp', 'gif', 'svg', 'pdf', 'doc', 'docx', 'ppt', 'pptx', 'xlsx', 'txt', 'zip'];
    if (!allowed.includes(ext)) {
      return res.status(400).json({ error: 'That file type is not allowed.' });
    }
    const safeExt = ext === 'jpeg' ? 'jpg' : ext;
    const stored = `${Date.now()}-${cleaned.replace(/\.[a-z0-9]+$/, '') || 'file'}.${safeExt}`;
    fs.writeFileSync(path.join(uploadsDir, stored), Buffer.from(raw, 'base64'));
    res.status(201).json({ url: `/uploads/${stored}`, name: stored });
  });

  app.post('/api/cms/youtube-thumbnail', requireAuth, async (req, res) => {
    try {
      const videoId = extractYoutubeId(req.body?.url);
      if (!videoId) return res.status(400).json({ error: 'Paste a valid YouTube video link.' });
      const buf = await downloadYoutubeThumbnail(videoId);
      const stored = `${Date.now()}-youtube-${videoId}.jpg`;
      fs.writeFileSync(path.join(uploadsDir, stored), buf);
      res.status(201).json({ url: `/uploads/${stored}`, name: stored, videoId });
    } catch (error) {
      res.status(400).json({ error: error.message || 'Could not extract that YouTube thumbnail.' });
    }
  });

  function listMediaLibrary() {
    const files = fs.readdirSync(uploadsDir)
      .filter((name) => !name.startsWith('.'))
      .map((name) => {
        const ext = path.extname(name).replace('.', '').toLowerCase();
        const isImage = ['png', 'jpg', 'jpeg', 'webp', 'gif', 'svg'].includes(ext);
        return {
          id: `file-${name}`,
          kind: 'file',
          type: isImage ? 'image' : 'resource',
          url: `/uploads/${name}`,
          name,
          title: name
        };
      });
    const links = (readJson(dataDir, 'media-links.json', []) || [])
      .filter((item) => item && item.url)
      .map((item) => ({
        id: item.id,
        kind: 'link',
        type: item.type || 'video',
        url: String(item.url),
        name: item.title || item.url,
        title: item.title || item.url,
        createdAt: item.createdAt || ''
      }));
    return [...links, ...files];
  }

  app.get('/api/cms/media', requireAuth, (req, res) => {
    res.json(listMediaLibrary());
  });

  app.post('/api/cms/media-links', requireAuth, (req, res) => {
    const url = String(req.body?.url || '').trim();
    const title = String(req.body?.title || '').trim();
    if (!url) return res.status(400).json({ error: 'Paste a YouTube or video link.' });
    let parsed;
    try {
      parsed = new URL(url);
    } catch {
      return res.status(400).json({ error: 'That does not look like a valid link.' });
    }
    if (!/^https?:$/i.test(parsed.protocol)) {
      return res.status(400).json({ error: 'Use an http or https link.' });
    }
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
    const isYoutube = host === 'youtube.com' || host === 'youtu.be' || host === 'm.youtube.com' || host === 'music.youtube.com';
    const isVimeo = host === 'vimeo.com' || host === 'player.vimeo.com';
    const isVideoFile = /\.(mp4|webm|ogg)(\?.*)?$/i.test(parsed.pathname);
    const isImageFile = /\.(png|jpe?g|webp|gif|svg)(\?.*)?$/i.test(parsed.pathname);
    if (!isYoutube && !isVimeo && !isVideoFile && !isImageFile) {
      return res.status(400).json({ error: 'Add a YouTube, Vimeo, image, or direct video (.mp4) link.' });
    }
    const links = readJson(dataDir, 'media-links.json', []) || [];
    if (links.some((item) => String(item.url || '').trim() === url)) {
      return res.status(409).json({ error: 'That link is already in the library.' });
    }
    const entry = {
      id: `link-${Date.now()}`,
      url,
      title: title || (isYoutube ? 'YouTube video' : isVimeo ? 'Vimeo video' : isVideoFile ? 'Video file' : 'Media link'),
      type: isImageFile ? 'image' : 'video',
      createdAt: new Date().toISOString()
    };
    links.unshift(entry);
    writeJson(dataDir, 'media-links.json', links);
    res.status(201).json({ item: entry, items: listMediaLibrary() });
  });

  app.delete('/api/cms/media-links/:id', requireAuth, (req, res) => {
    const id = String(req.params.id || '').trim();
    const links = readJson(dataDir, 'media-links.json', []) || [];
    const next = links.filter((item) => item && item.id !== id);
    if (next.length === links.length) return res.status(404).json({ error: 'Link not found.' });
    writeJson(dataDir, 'media-links.json', next);
    res.json({ items: listMediaLibrary() });
  });

  app.delete('/api/cms/media-files/:name', requireAuth, (req, res) => {
    const name = path.basename(String(req.params.name || '').trim());
    if (!name || name.startsWith('.') || name.includes('..')) {
      return res.status(400).json({ error: 'Invalid file name.' });
    }
    const target = path.join(uploadsDir, name);
    if (!target.startsWith(uploadsDir) || !fs.existsSync(target) || !fs.statSync(target).isFile()) {
      return res.status(404).json({ error: 'Image not found.' });
    }
    fs.unlinkSync(target);
    res.json({ items: listMediaLibrary() });
  });

  app.get('/api/cms/connect-stats', requireAuth, (req, res) => {
    res.json(getConnectStats());
  });

  app.get('/api/cms/inbox/:box', requireAuth, (req, res) => {
    const box = req.params.box;
    const file = INBOX[box];
    if (!file) return res.status(404).json({ error: 'Unknown inbox.' });
    const items = normalizeInboxItems(box, readJson(dataDir, file, []));
    const statuses = INBOX_STATUSES[box] || [];
    const counts = {};
    statuses.forEach((status) => { counts[status] = 0; });
    items.forEach((item) => {
      const key = String(item?.status || statuses[0] || 'New');
      counts[key] = (counts[key] || 0) + 1;
    });
    res.json({ box, items, statuses, counts });
  });

  app.post('/api/cms/inbox/:box', requireAuth, (req, res) => {
    const box = req.params.box;
    const file = INBOX[box];
    if (!file) return res.status(404).json({ error: 'Unknown inbox.' });
    const built = buildInboxItem(box, req.body || {});
    if (built.error) return res.status(400).json({ error: built.error });
    const items = normalizeInboxItems(box, readJson(dataDir, file, []));
    if (box === 'newsletter') {
      const email = String(built.item.email || '').toLowerCase();
      if (items.some((entry) => String(entry.email || '').toLowerCase() === email)) {
        return res.status(409).json({ error: 'That email is already subscribed.' });
      }
    }
    items.unshift(built.item);
    writeJson(dataDir, file, items);
    const statuses = INBOX_STATUSES[box] || [];
    res.status(201).json({ box, item: built.item, items, statuses });
  });

  app.patch('/api/cms/inbox/:box/:id', requireAuth, (req, res) => {
    const box = req.params.box;
    const file = INBOX[box];
    if (!file) return res.status(404).json({ error: 'Unknown inbox.' });
    const id = String(req.params.id || '').trim();
    if (!id) return res.status(400).json({ error: 'Missing item id.' });
    const items = normalizeInboxItems(box, readJson(dataDir, file, []));
    const index = items.findIndex((entry) => inboxItemId(entry) === id);
    if (index < 0) return res.status(404).json({ error: 'Item not found.' });
    const current = { ...items[index] };
    const statuses = INBOX_STATUSES[box] || [];
    if (req.body?.status != null) {
      const nextStatus = String(req.body.status || '').trim();
      if (!statuses.includes(nextStatus)) {
        return res.status(400).json({ error: `Invalid status. Use: ${statuses.join(', ')}` });
      }
      current.status = nextStatus;
      if (box === 'enrollments') {
        if (nextStatus === 'Approved') {
          current.accessGranted = true;
          current.paymentStatus = 'Verified & Approved';
          current.approvedAt = new Date().toISOString();
        } else if (nextStatus === 'Rejected' || nextStatus === 'Cancelled') {
          current.accessGranted = false;
          current.paymentStatus = nextStatus === 'Rejected' ? 'Rejected' : 'Cancelled';
        } else if (nextStatus === 'Pending Approval' || nextStatus === 'Pending Confirmation') {
          current.accessGranted = false;
          current.paymentStatus = 'Pending Verification';
        }
      }
    }
    if (req.body?.notes != null) {
      current.notes = String(req.body.notes || '').trim();
    }
    if (req.body?.paymentStatus != null) {
      current.paymentStatus = String(req.body.paymentStatus || '').trim();
    }
    if (box === 'enrollments') {
      if (req.body?.accessGranted != null) {
        current.accessGranted = req.body.accessGranted === true;
      }
      if (req.body?.accessNote != null) {
        current.accessNote = String(req.body.accessNote || '').trim();
      }
      if (req.body?.accessUrl != null) {
        current.accessUrl = String(req.body.accessUrl || '').trim();
      }
    }
    current.updatedAt = new Date().toISOString();
    items[index] = current;
    writeJson(dataDir, file, items);
    const counts = {};
    statuses.forEach((st) => { counts[st] = 0; });
    items.forEach((entry) => {
      const key = String(entry?.status || statuses[0] || 'New');
      counts[key] = (counts[key] || 0) + 1;
    });
    res.json({ box, item: current, items, statuses, counts });
  });

  app.post('/api/cms/send-email', requireAuth, async (req, res) => {
    const to = String(req.body?.to || '').trim();
    const subject = String(req.body?.subject || '').trim();
    const body = String(req.body?.body || '').trim();
    const recipientName = String(req.body?.recipientName || '').trim();
    const relatedBox = String(req.body?.box || '').trim();
    const relatedId = String(req.body?.id || '').trim();
    const attachments = resolveUploadAttachments(req.body?.attachments || []).map((file) => file.url);
    const result = await sendCmsOutboundEmail({
      to,
      subject,
      body,
      recipientName,
      relatedBox,
      relatedId,
      attachments
    });
    if (!result.success) {
      return res.status(400).json({ error: result.error || 'Could not send email.' });
    }

    let item = null;
    let items = null;
    let statuses = [];
    if (relatedBox && relatedId && INBOX[relatedBox]) {
      const file = INBOX[relatedBox];
      items = normalizeInboxItems(relatedBox, readJson(dataDir, file, []));
      const index = items.findIndex((entry) => inboxItemId(entry) === relatedId);
      if (index >= 0) {
        const current = { ...items[index] };
        const history = Array.isArray(current.emailsSent) ? [...current.emailsSent] : [];
        history.unshift({
          to: result.to,
          subject: result.subject,
          body,
          attachments: result.attachments || [],
          at: new Date().toISOString(),
          simulated: !!result.simulated
        });
        current.emailsSent = history.slice(0, 30);
        current.updatedAt = new Date().toISOString();
        if (relatedBox === 'contacts' && current.status === 'Unread') {
          current.status = 'Replied';
        }
        items[index] = current;
        item = current;
        writeJson(dataDir, file, items);
        statuses = INBOX_STATUSES[relatedBox] || [];
      }
    }

    res.json({
      ok: true,
      simulated: !!result.simulated,
      message: result.simulated
        ? 'SMTP is not configured, so the email was recorded as simulated.'
        : 'Email sent successfully.',
      attachments: result.attachments || [],
      box: relatedBox || undefined,
      item,
      items,
      statuses
    });
  });

  app.get('/api/cms/campaigns', requireAuth, (req, res) => {
    res.json({ items: listCampaigns() });
  });

  app.post('/api/cms/campaigns', requireAuth, (req, res) => {
    const result = createCampaign(req.body || {});
    if (result.error) return res.status(400).json({ error: result.error });
    res.status(201).json(result);
  });

  app.put('/api/cms/campaigns/:id', requireAuth, (req, res) => {
    const result = updateCampaign(req.params.id, req.body || {});
    if (result.error) return res.status(result.status || 400).json({ error: result.error });
    res.json(result);
  });

  app.delete('/api/cms/campaigns/:id', requireAuth, (req, res) => {
    const result = deleteCampaign(req.params.id);
    if (result.error) return res.status(result.status || 400).json({ error: result.error });
    res.json(result);
  });

  app.post('/api/cms/campaigns/:id/send', requireAuth, async (req, res) => {
    const result = await sendCampaignNow(req.params.id);
    if (result.error) return res.status(result.status || 400).json({ error: result.error, campaign: result.campaign, items: result.items });
    res.json({
      ok: true,
      campaign: result.campaign,
      items: result.items,
      failures: result.failures || [],
      message: result.campaign?.stats?.simulated
        ? 'Campaign processed (SMTP not configured — simulated).'
        : 'Campaign sent.'
    });
  });

  app.post('/api/cms/campaigns/process-due', requireAuth, async (req, res) => {
    const results = await processDueCampaigns();
    res.json({ ok: true, processed: results.length, results });
  });

  startCampaignScheduler();
}
