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
  blogs: { file: 'blogs.json', kind: 'list' }
};

const INBOX = {
  contacts: 'contacts.json',
  bookings: 'bookings.json',
  enrollments: 'enrollments.json',
  orders: 'orders.json',
  newsletter: 'newsletter.json',
  'speaking-requests': 'speaking_requests.json'
};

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
  const filePath = path.join(dataDir, filename);
  if (!fs.existsSync(filePath)) return fallback;
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function writeJson(dataDir, filename, data) {
  const filePath = path.join(dataDir, filename);
  const tmp = `${filePath}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2));
  fs.renameSync(tmp, filePath);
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
      published: source.published !== false,
      views: Math.max(0, Math.floor(Number(source.views) || 0))
    };
  });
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
    writeJson(dataDir, 'blogs.json', posts);
    res.json({ slug: post.slug, views: post.views });
  });

  app.get('/api/site', (req, res) => {
    const payload = publicPayload(dataDir);
    res.set('ETag', payload.etag);
    res.set('Cache-Control', 'public, max-age=10');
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
    res.json({ page: upsertPage(dataDir, slug, page) });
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
    res.json({ name: req.params.name, items: readJson(dataDir, meta.file, meta.kind === 'list' ? [] : {}) });
  });

  app.put('/api/cms/collections/:name', requireAuth, (req, res) => {
    const meta = COLLECTIONS[req.params.name];
    if (!meta) return res.status(404).json({ error: 'Unknown collection.' });
    const items = req.body?.items;
    if (meta.kind === 'list' && !Array.isArray(items)) {
      return res.status(400).json({ error: 'This collection is a list.' });
    }
    if (meta.kind === 'object' && (!items || typeof items !== 'object' || Array.isArray(items))) {
      return res.status(400).json({ error: 'Profile content must be an object.' });
    }
    let stored = items;
    if (req.params.name === 'blogs') stored = normalizeBlogs(items);
    if (req.params.name === 'services') stored = normalizeServices(items);
    if (req.params.name === 'courses') stored = normalizeCourses(items);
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
    res.json({ name: req.params.name, items: stored });
  });

  app.post('/api/cms/upload', requireAuth, (req, res) => {
    const filename = String(req.body?.filename || 'image.png');
    const data = String(req.body?.data || '');
    const match = data.match(/^data:image\/(png|jpe?g|webp|gif|svg\+xml);base64,(.+)$/i);
    const raw = match ? match[2] : data;
    if (!/^[A-Za-z0-9+/=\s]+$/.test(raw) || raw.length < 32 || raw.length > 6_000_000) {
      return res.status(400).json({ error: 'Upload a PNG, JPG, WEBP, GIF, or SVG under 4 MB.' });
    }
    const extFromMime = match ? match[1].replace('jpeg', 'jpg').replace('+xml', '') : '';
    const cleaned = filename.toLowerCase().replace(/[^a-z0-9.]+/g, '-').replace(/^\.+/, '');
    const ext = extFromMime || path.extname(cleaned).replace('.', '') || 'png';
    if (!['png', 'jpg', 'jpeg', 'webp', 'gif', 'svg'].includes(ext)) {
      return res.status(400).json({ error: 'That file type is not allowed.' });
    }
    const stored = `${Date.now()}-${cleaned.replace(/\.[a-z0-9]+$/, '') || 'image'}.${ext === 'jpeg' ? 'jpg' : ext}`;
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
      .map((name) => ({
        id: `file-${name}`,
        kind: 'file',
        type: 'image',
        url: `/uploads/${name}`,
        name,
        title: name
      }));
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

  app.get('/api/cms/inbox/:box', requireAuth, (req, res) => {
    const file = INBOX[req.params.box];
    if (!file) return res.status(404).json({ error: 'Unknown inbox.' });
    res.json({ box: req.params.box, items: readJson(dataDir, file, []) });
  });
}
