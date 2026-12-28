const state = {
  token: sessionStorage.getItem('mmr_cms_token') || '',
  view: 'menus',
  bundle: null,
  draft: null,
  pageSlug: 'home',
  collection: 'services',
  inbox: 'contacts',
  inboxItems: [],
  inboxStatuses: [],
  inboxCounts: {},
  connectStats: null,
  media: [],
  campaigns: [],
  campaignId: '',
  campaignDraft: null,
  notice: '',
  error: '',
  busy: false,
  password: '',
  scrollToEnd: false,
  openEditors: new Set(),
  courseCategories: [],
  enrollmentCourseFilter: 'all'
};

const INBOX_BOXES = ['contacts', 'bookings', 'enrollments', 'orders', 'newsletter', 'speaking-requests'];

const INBOX_CREATE_FIELDS = {
  contacts: [
    ['name', 'Name', 'text', true],
    ['email', 'Email', 'email', true],
    ['phone', 'Phone', 'tel', false],
    ['subject', 'Subject', 'text', false],
    ['serviceInterest', 'Service interest', 'text', false],
    ['message', 'Message', 'textarea', true],
    ['status', 'Status', 'status', false]
  ],
  bookings: [
    ['clientName', 'Client name', 'text', true],
    ['clientEmail', 'Client email', 'email', true],
    ['clientPhone', 'Client phone', 'tel', true],
    ['organization', 'Organization', 'text', false],
    ['date', 'Date', 'date', true],
    ['timeSlot', 'Time slot', 'text', true],
    ['engagementType', 'Engagement type', 'text', false],
    ['mode', 'Mode', 'text', false],
    ['fee', 'Fee', 'number', false],
    ['notes', 'Notes', 'textarea', false],
    ['status', 'Status', 'status', false]
  ],
  enrollments: [
    ['studentName', 'Student name', 'text', true],
    ['email', 'Email', 'email', true],
    ['phone', 'Phone', 'tel', true],
    ['courseTitle', 'Course title', 'text', true],
    ['courseId', 'Course id', 'text', false],
    ['organization', 'Organization', 'text', false],
    ['preferredFormat', 'Preferred format', 'text', false],
    ['amount', 'Amount', 'number', false],
    ['notes', 'Notes', 'textarea', false],
    ['status', 'Status', 'status', false]
  ],
  orders: [
    ['name', 'Customer name', 'text', true],
    ['email', 'Customer email', 'email', true],
    ['phone', 'Customer phone', 'tel', true],
    ['organization', 'Organization', 'text', false],
    ['totalAmount', 'Total amount', 'number', false],
    ['notes', 'Notes', 'textarea', false],
    ['status', 'Status', 'status', false]
  ],
  newsletter: [
    ['email', 'Email', 'email', true],
    ['name', 'Name', 'text', false],
    ['status', 'Status', 'status', false]
  ],
  'speaking-requests': [
    ['organizerName', 'Organizer name', 'text', true],
    ['email', 'Email', 'email', true],
    ['phone', 'Phone', 'tel', false],
    ['organization', 'Organization', 'text', false],
    ['eventName', 'Event name', 'text', true],
    ['eventDate', 'Event date', 'date', true],
    ['location', 'Location', 'text', false],
    ['topic', 'Topic', 'text', false],
    ['expectedAttendees', 'Expected attendees', 'text', false],
    ['notes', 'Notes', 'textarea', false],
    ['status', 'Status', 'status', false]
  ]
};

function removeButton(label, target, index, message, className = 'btn danger small') {
  return `<button type="button" class="${className}" data-action="remove" data-target="${esc(target)}" data-index="${index}" data-confirm-message="${esc(message)}" data-confirm-label="${esc(label)}">${esc(label)}</button>`;
}

function confirmRemove(message, confirmLabel = 'Remove') {
  const text = message || 'Remove this item? Click Save afterwards to update the website.';
  return new Promise((resolve) => {
    const existing = document.getElementById('cms-confirm');
    if (existing) existing.remove();
    const overlay = document.createElement('div');
    overlay.id = 'cms-confirm';
    overlay.className = 'confirm-overlay';
    overlay.innerHTML = `<div class="confirm-card" role="dialog" aria-modal="true" aria-labelledby="cms-confirm-title">
      <h3 id="cms-confirm-title">Please confirm</h3>
      <p>${esc(text)}</p>
      <div class="row" style="justify-content:flex-end;margin-top:14px">
        <button type="button" class="btn ghost" data-confirm="no">Cancel</button>
        <button type="button" class="btn danger" data-confirm="yes">${esc(confirmLabel)}</button>
      </div>
    </div>`;
    const finish = (value) => {
      overlay.remove();
      document.removeEventListener('keydown', onKey, true);
      resolve(value);
    };
    const onKey = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        finish(false);
      }
    };
    overlay.addEventListener('click', (event) => {
      event.stopPropagation();
      const choice = event.target.closest('[data-confirm]');
      if (!choice) {
        if (event.target === overlay) finish(false);
        return;
      }
      finish(choice.getAttribute('data-confirm') === 'yes');
    });
    document.addEventListener('keydown', onKey, true);
    document.body.appendChild(overlay);
    overlay.querySelector('[data-confirm="no"]')?.focus();
  });
}

function showNotice(text) {
  state.notice = text;
  state.error = '';
  const main = document.querySelector('.main');
  if (!main) return;
  main.querySelector('.error')?.remove();
  let ok = main.querySelector('.ok');
  if (!ok) {
    ok = document.createElement('div');
    ok.className = 'ok';
    const top = main.querySelector('.top');
    if (top) top.insertAdjacentElement('afterend', ok);
    else main.prepend(ok);
  }
  ok.textContent = text;
}

function afterRender() {
  const notice = document.querySelector('.main .ok');
  if (notice) notice.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  if (!state.scrollToEnd) return;
  state.scrollToEnd = false;
  const main = document.querySelector('.main');
  if (!main) return;
  const cards = main.querySelectorAll('details.card, details[data-open-key]');
  const last = cards[cards.length - 1];
  if (!last) return;
  last.open = true;
  if (last.dataset.openKey) state.openEditors.add(last.dataset.openKey);
  last.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

const NAV_KEY = 'mmr_cms_nav';
const RESERVED_SLUGS = new Set([
  'api', 'cms', 'uploads', 'blog', 'booking', 'checkout', 'payment', 'courses', 'services',
  'speaking', 'media', 'contact', 'connect', 'faq', 'about-mmr', 'about-rise', 'techrise',
  'coaching-sessions', 'training-portfolio', 'home'
]);

function slugify(value) {
  return String(value || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

function isSafeSlug(slug) {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug);
}

function saveNav() {
  sessionStorage.setItem(NAV_KEY, JSON.stringify({
    view: state.view,
    collection: state.collection,
    pageSlug: state.pageSlug,
    inbox: state.inbox,
    campaignId: state.campaignId || ''
  }));
}

function restoreNav() {
  try {
    const raw = sessionStorage.getItem(NAV_KEY);
    if (!raw) return;
    const nav = JSON.parse(raw);
    if (nav.view) state.view = nav.view;
    if (nav.collection) state.collection = nav.collection;
    if (nav.pageSlug) state.pageSlug = nav.pageSlug;
    if (nav.inbox) state.inbox = nav.inbox;
    if (nav.campaignId) state.campaignId = nav.campaignId;
  } catch {
    sessionStorage.removeItem(NAV_KEY);
  }
}

async function ensureCollection(name, force = false) {
  if (!state.bundle.collections) state.bundle.collections = {};
  if (!force && state.bundle.collections[name] != null) return state.bundle.collections[name];
  const box = await api(`/api/cms/collections/${name}`);
  state.bundle.collections[name] = box.items;
  return box.items;
}

async function hydrateDraft() {
  if (state.view === 'menus') state.draft = clone(state.bundle.menus);
  else if (state.view === 'site') state.draft = clone(state.bundle.site);
  else if (state.view === 'page') {
    if (!state.bundle.pages?.[state.pageSlug]) {
      state.view = 'pages';
      state.draft = null;
    } else {
      state.draft = clone(state.bundle.pages[state.pageSlug]);
    }
  } else if (state.view === 'collection') {
    const raw = clone(await ensureCollection(state.collection, state.collection === 'profile' || state.collection === 'payment-settings'));
    state.draft = Array.isArray(raw) ? { items: raw } : raw;
    if (state.collection === 'profile') ensureProfileDraftShape();
    if (state.collection === 'payment-settings') ensurePaymentSettingsDraftShape();
    if (state.collection === 'courses') {
      state.courseCategories = normalizeCourseCategoryList(await ensureCollection('course-categories'));
    }
  } else if (state.view === 'inbox') {
    applyInboxPayload(await api(`/api/cms/inbox/${state.inbox}`));
    try {
      state.connectStats = await api('/api/cms/connect-stats');
    } catch {
      state.connectStats = null;
    }
  } else if (state.view === 'images') {
    state.media = await api('/api/cms/media');
  } else if (state.view === 'campaigns') {
    const box = await api('/api/cms/campaigns');
    state.campaigns = box.items || [];
    if (!state.media) {
      try { state.media = await api('/api/cms/media'); } catch { state.media = []; }
    }
    if (state.campaignId) {
      state.campaignDraft = clone(state.campaigns.find((item) => item.id === state.campaignId) || emptyCampaign());
      if (!state.campaigns.some((item) => item.id === state.campaignId)) state.campaignId = '';
    }
  }
}

function emptyCampaign() {
  return {
    id: '',
    name: '',
    subject: '',
    body: '',
    audience: 'manual',
    recipients: [],
    attachments: [],
    status: 'draft',
    scheduledAt: '',
    stats: { total: 0, sent: 0, failed: 0, simulated: 0 }
  };
}

function attachmentFileOptions() {
  return (state.media || []).filter((item) => item && item.kind === 'file' && item.url);
}

function attachmentPickerHtml(selected = [], name = 'attachments') {
  const selectedSet = new Set((selected || []).map((item) => String(item)));
  const files = attachmentFileOptions();
  if (!files.length) {
    return `<div class="card note">No uploaded files yet. Add PDFs or docs in <strong>Images &amp; videos</strong>, then return here to attach them.</div>`;
  }
  const rows = files.map((file) => {
    const checked = selectedSet.has(file.url) || selectedSet.has(file.name) ? 'checked' : '';
    const badge = file.type === 'resource' ? 'Resource' : 'Image';
    return `<label class="attachment-chip">
      <input type="checkbox" name="${esc(name)}" value="${esc(file.url)}" ${checked}>
      <span class="attachment-chip-body">
        <strong>${esc(file.title || file.name)}</strong>
        <span class="muted">${esc(badge)} · ${esc(file.url)}</span>
      </span>
    </label>`;
  }).join('');
  return `<div class="attachment-grid">${rows}</div>`;
}

const VIEWS = [
  ['content', 'Menus', 'menus'],
  ['content', 'Site & buttons', 'site'],
  ['content', 'Pages', 'pages'],
  ['content', 'Blogs', 'collection:blogs'],
  ['catalog', 'Services', 'collection:services'],
  ['catalog', 'Courses', 'collection:courses'],
  ['catalog', 'Manual payments', 'collection:payment-settings'],
  ['catalog', 'Speaking topics', 'collection:speaking'],
  ['catalog', 'Media items', 'collection:media'],
  ['catalog', 'FAQs', 'collection:faqs'],
  ['catalog', 'Coaching products', 'collection:products'],
  ['catalog', 'Training programs', 'collection:training-portfolio'],
  ['catalog', 'Founder profile', 'collection:profile'],
  ['library', 'Images & videos', 'images'],
  ['inbox', 'Messages & bookings', 'inbox'],
  ['inbox', 'Email campaigns', 'campaigns']
];

function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[ch]));
}

async function api(url, options = {}) {
  const headers = { ...(options.headers || {}) };
  if (state.token) headers.Authorization = `Bearer ${state.token}`;
  if (options.body && !headers['Content-Type']) headers['Content-Type'] = 'application/json';
  const response = await fetch(url, { ...options, headers });
  if (response.status === 401 && !url.endsWith('/login')) {
    state.token = '';
    sessionStorage.removeItem('mmr_cms_token');
    state.bundle = null;
    state.error = 'Your CMS session ended. Sign in again.';
    render();
    throw new Error('unauthorized');
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || 'Request failed');
  return data;
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function getPath(root, path) {
  return path.split('.').filter(Boolean).reduce((current, key) => current?.[key], root);
}

function setPath(root, path, value) {
  const parts = path.split('.').filter(Boolean);
  if (!parts.length || !root || typeof root !== 'object') return;
  let current = root;
  for (let i = 0; i < parts.length - 1; i += 1) {
    const key = parts[i];
    if (!current[key] || typeof current[key] !== 'object') current[key] = {};
    current = current[key];
  }
  current[parts[parts.length - 1]] = value;
}

function syncMediaPath(path, value) {
  if (!state.draft || !path) return;
  setPath(state.draft, path, value);
  document.querySelectorAll(`[data-path="${CSS.escape(path)}"]`).forEach((input) => {
    if (input.type === 'checkbox' || input.type === 'file') return;
    input.value = String(value || '');
  });
}

function labelOf(key) {
  return String(key)
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/[-_]/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function summaryOf(item, index) {
  if (!item || typeof item !== 'object') return `Item ${index + 1}`;
  return item.title || item.label || item.name || item.question || item.badge || item.id || `Item ${index + 1}`;
}

function isButton(value) {
  return value && typeof value === 'object' && !Array.isArray(value) && typeof value.label === 'string' && ('path' in value || 'href' in value);
}

function parseDateParts(value) {
  const raw = String(value || '').trim();
  if (!raw) return null;
  const dmy = raw.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (dmy) {
    const day = Number(dmy[1]);
    const month = Number(dmy[2]);
    const year = Number(dmy[3]);
    if (month < 1 || month > 12 || day < 1 || day > 31) return null;
    return { year, month, day };
  }
  const ymd = raw.match(/^(\d{4})-(\d{2})-(\d{2})(?:[T\s](\d{2}):(\d{2})(?::\d{2})?(?:\.\d+)?(?:Z|[+-]\d{2}:?\d{2})?)?/);
  if (ymd) {
    return {
      year: Number(ymd[1]),
      month: Number(ymd[2]),
      day: Number(ymd[3]),
      hours: ymd[4] != null ? Number(ymd[4]) : undefined,
      minutes: ymd[5] != null ? Number(ymd[5]) : undefined,
      hasTime: ymd[4] != null
    };
  }
  const parsed = Date.parse(raw);
  if (Number.isNaN(parsed)) return null;
  const date = new Date(parsed);
  return {
    year: date.getFullYear(),
    month: date.getMonth() + 1,
    day: date.getDate(),
    hours: date.getHours(),
    minutes: date.getMinutes(),
    hasTime: /T|\d:\d/.test(raw)
  };
}

function formatDisplayDate(value, withTime = false) {
  const parts = parseDateParts(value);
  if (!parts) return String(value || '').trim();
  const dd = String(parts.day).padStart(2, '0');
  const mm = String(parts.month).padStart(2, '0');
  const base = `${dd}/${mm}/${parts.year}`;
  if (withTime && parts.hasTime && parts.hours != null && parts.minutes != null) {
    return `${base} ${String(parts.hours).padStart(2, '0')}:${String(parts.minutes).padStart(2, '0')}`;
  }
  return base;
}

function toIsoDate(value) {
  const parts = parseDateParts(value);
  if (!parts) return '';
  return `${parts.year}-${String(parts.month).padStart(2, '0')}-${String(parts.day).padStart(2, '0')}`;
}

function isDateField(key, value) {
  if (typeof value !== 'string') return false;
  if (!/^(date|eventDate|upcomingBatchDate)$/i.test(String(key))) return false;
  return !!toIsoDate(value) || value === '';
}

function isDateTimeField(key) {
  return /(createdAt|updatedAt|paidAt|subscribedAt|hostConfirmedAt|ipnVerifiedAt|created_at)$/i.test(String(key));
}

function isImageField(key, value) {
  if (typeof value !== 'string') return false;
  if (/(alt|badge|label|title|caption|text)$/i.test(String(key))) return false;
  return /(logo|image|portrait|photo|thumbnail|banner|cover|avatar|^src$|heroImage|youtubeThumbnail)/i.test(String(key))
    || value.startsWith('/uploads/')
    || /\.(png|jpe?g|webp|gif|svg)(\?.*)?$/i.test(value);
}

function isVideoLink(value) {
  const raw = String(value || '').trim();
  if (!raw) return false;
  if (/youtube\.com|youtu\.be|vimeo\.com/i.test(raw)) return true;
  return /\.(mp4|webm|ogg)(\?.*)?$/i.test(raw);
}

function youtubeIdFromUrl(url) {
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

function mediaThumbUrl(value) {
  const raw = String(value || '').trim();
  if (!raw) return '';
  const yt = youtubeIdFromUrl(raw);
  if (yt) return `https://img.youtube.com/vi/${yt}/hqdefault.jpg`;
  if (isVideoLink(raw)) return '';
  return raw;
}

function mediaPreviewHtml(value) {
  const raw = String(value || '').trim();
  if (!raw) return '<span class="muted">No media selected.</span>';
  const yt = youtubeIdFromUrl(raw);
  if (yt) {
    return `<div class="media-preview"><img src="https://img.youtube.com/vi/${esc(yt)}/hqdefault.jpg" alt=""><div class="muted">YouTube video · ${esc(raw)}</div></div>`;
  }
  if (isVideoLink(raw)) {
    return `<div class="media-preview"><div class="media-video-chip">Video link</div><div class="muted">${esc(raw)}</div></div>`;
  }
  return `<div class="media-preview"><img src="${esc(raw)}" alt=""><div class="muted">${esc(raw)}</div></div>`;
}

function mediaField(path, value, label, hint = '') {
  const current = String(value || '');
  return `<div class="media-field">
    <div class="media-field-head">
      <strong>${esc(label)}</strong>
      ${hint ? `<span class="muted">${esc(hint)}</span>` : ''}
    </div>
    <input class="field" data-path="${esc(path)}" value="${esc(current)}" placeholder="/uploads/photo.jpg or https://youtube.com/watch?v=...">
    <div class="row" style="margin-top:8px;flex-wrap:wrap">
      <button type="button" class="btn accent small" data-action="open-media-picker" data-path="${esc(path)}">Choose media</button>
      <label class="btn ghost small media-upload-btn">Upload new
        <input type="file" accept="image/*" data-upload="${esc(path)}">
      </label>
      ${current ? `<button type="button" class="btn ghost small" data-action="clear-media" data-path="${esc(path)}">Clear</button>` : ''}
    </div>
    ${mediaPreviewHtml(current)}
  </div>`;
}

async function ensureMediaLibrary() {
  try {
    state.media = await api('/api/cms/media');
  } catch {
    state.media = Array.isArray(state.media) ? state.media : [];
  }
  return state.media;
}

function openMediaPicker(path) {
  return new Promise(async (resolve) => {
    await ensureMediaLibrary();
    const existing = document.getElementById('cms-media-picker');
    if (existing) existing.remove();
    const overlay = document.createElement('div');
    overlay.id = 'cms-media-picker';
    overlay.className = 'confirm-overlay media-picker-overlay';
    let tab = 'library';
    let query = '';
    const finish = (value) => {
      overlay.remove();
      document.removeEventListener('keydown', onKey, true);
      resolve(value);
    };
    const onKey = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        finish(null);
      }
    };
    const renderPicker = () => {
      const q = query.trim().toLowerCase();
      const files = (state.media || []).filter((file) => {
        if (!q) return true;
        return String(file.url || '').toLowerCase().includes(q) || String(file.name || '').toLowerCase().includes(q);
      });
      const tiles = files.map((file) => {
        const thumb = mediaThumbUrl(file.url);
        const badge = file.kind === 'link' || isVideoLink(file.url) ? '<span class="media-tile-badge">Video</span>' : '';
        return `<button type="button" class="media-picker-tile" data-media-pick="${esc(file.url)}">
          ${thumb ? `<img src="${esc(thumb)}" alt="">` : '<div class="media-video-chip">Video link</div>'}
          ${badge}
          <span>${esc(file.title || file.name || file.url)}</span>
        </button>`;
      }).join('');
      overlay.innerHTML = `<div class="media-picker-card" role="dialog" aria-modal="true" aria-labelledby="cms-media-picker-title">
        <div class="media-picker-top">
          <div>
            <h3 id="cms-media-picker-title">Featured media selector</h3>
            <p class="muted">Pick an uploaded image, paste a video link, or upload a new file.</p>
          </div>
          <button type="button" class="btn ghost small" data-media-cancel>Close</button>
        </div>
        <div class="row media-picker-tabs">
          <button type="button" class="btn ${tab === 'library' ? 'accent' : 'ghost'} small" data-media-tab="library">Library</button>
          <button type="button" class="btn ${tab === 'link' ? 'accent' : 'ghost'} small" data-media-tab="link">Video / URL</button>
          <button type="button" class="btn ${tab === 'upload' ? 'accent' : 'ghost'} small" data-media-tab="upload">Upload</button>
        </div>
        ${tab === 'library' ? `
          <input class="field" data-media-search placeholder="Search library..." value="${esc(query)}">
          <div class="media-picker-grid">${tiles || '<p class="note">No uploads yet. Upload a file here or in Images.</p>'}</div>
        ` : ''}
        ${tab === 'link' ? `
          <label>Image or video link
            <span class="muted">YouTube, Vimeo, direct image URL, or /uploads/… path</span>
            <input class="field" data-media-url placeholder="https://www.youtube.com/watch?v=... or /uploads/photo.jpg">
          </label>
          <div class="row" style="justify-content:flex-end;margin-top:12px">
            <button type="button" class="btn accent" data-media-use-url>Use this link</button>
          </div>
        ` : ''}
        ${tab === 'upload' ? `
          <label class="card">Upload image
            <input type="file" accept="image/*" data-media-upload-file>
          </label>
          <p class="note">The file is saved to the Images library and inserted into this field.</p>
        ` : ''}
      </div>`;
    };
    overlay.addEventListener('click', async (event) => {
      event.stopPropagation();
      if (event.target === overlay || event.target.closest('[data-media-cancel]')) {
        finish(null);
        return;
      }
      const tabBtn = event.target.closest('[data-media-tab]');
      if (tabBtn) {
        tab = tabBtn.getAttribute('data-media-tab') || 'library';
        renderPicker();
        return;
      }
      const pick = event.target.closest('[data-media-pick]');
      if (pick) {
        finish(pick.getAttribute('data-media-pick'));
        return;
      }
      if (event.target.closest('[data-media-use-url]')) {
        const input = overlay.querySelector('[data-media-url]');
        const url = String(input?.value || '').trim();
        if (!url) {
          input?.focus();
          return;
        }
        finish(url);
      }
    });
    overlay.addEventListener('input', (event) => {
      if (event.target.matches('[data-media-search]')) {
        query = event.target.value || '';
        const active = document.activeElement === event.target;
        const start = event.target.selectionStart;
        renderPicker();
        if (active) {
          const next = overlay.querySelector('[data-media-search]');
          next?.focus();
          if (next && typeof start === 'number') next.setSelectionRange(start, start);
        }
      }
    });
    overlay.addEventListener('change', async (event) => {
      const input = event.target;
      if (!input.matches('[data-media-upload-file]') || !input.files?.[0]) return;
      try {
        const uploaded = await upload(input.files[0]);
        await ensureMediaLibrary();
        finish(uploaded.url);
      } catch (error) {
        state.error = error.message;
        finish(null);
      }
    });
    document.addEventListener('keydown', onKey, true);
    document.body.appendChild(overlay);
    renderPicker();
  });
}

function fieldControl(path, value, key) {
  if (typeof value === 'boolean') {
    return `<label class="row"><input type="checkbox" data-path="${esc(path)}" ${value ? 'checked' : ''}> ${esc(labelOf(key))}</label>`;
  }
  if (typeof value === 'number') {
    return `<label>${esc(labelOf(key))}<input class="field" type="number" data-path="${esc(path)}" value="${esc(value)}"></label>`;
  }
  if (typeof value === 'string' && isImageField(key, value)) {
    return mediaField(path, value, labelOf(key), 'Choose from the Images library, paste a video link, or upload a new file.');
  }
  if (typeof value === 'string' && isDateField(key, value)) {
    const iso = toIsoDate(value);
    const shown = iso ? formatDisplayDate(iso) : '';
    return `<label>${esc(labelOf(key))}
      <span class="muted">Use the calendar. Display format is dd/mm/yyyy${shown ? ` · ${esc(shown)}` : ''}</span>
      <input class="field" type="date" data-path="${esc(path)}" value="${esc(iso)}">
    </label>`;
  }
  if (typeof value === 'string' && isDateTimeField(key)) {
    return `<label>${esc(labelOf(key))}
      <span class="muted">Shown as dd/mm/yyyy (read-only)</span>
      <input class="field" value="${esc(formatDisplayDate(value, true))}" readonly>
    </label>`;
  }
  if (typeof value === 'string' && (value.length > 90 || value.includes('\n') || /^(content|excerpt|body|description|text)$/i.test(key))) {
    return `<label>${esc(labelOf(key))}<textarea class="field" rows="4" data-path="${esc(path)}">${esc(value)}</textarea></label>`;
  }
  if (typeof value === 'string') {
    return `<label>${esc(labelOf(key))}<input class="field" data-path="${esc(path)}" value="${esc(value)}"></label>`;
  }
  return '';
}

function editorHtml(value, path, key) {
  if (value == null) return '';
  if (isButton(value)) {
    const hrefKey = 'path' in value ? 'path' : 'href';
    return `<div class="card stack"><div class="muted">${esc(labelOf(key))}</div>
      <label>Button text<input class="field" data-path="${esc(path)}.label" value="${esc(value.label)}"></label>
      ${pageLinkField(`${path}.${hrefKey}`, value[hrefKey] || '', {
        labelPath: `${path}.label`,
        hint: 'Choose from existing pages or enter a custom URL.'
      })}
    </div>`;
  }
  if (Array.isArray(value)) {
    if (value.every((item) => typeof item === 'string')) {
      const rows = value.map((item, index) => `<div class="row">
        <input class="field" data-path="${esc(path)}.${index}" value="${esc(item)}">
        ${removeButton('Remove', path, index, 'Remove this line? Click Save afterwards to update the website.', 'btn ghost small')}
      </div>`).join('');
      return `<div class="stack"><div class="muted">${esc(labelOf(key))}</div>${rows}
        <button class="btn ghost small" data-action="add-string" data-target="${esc(path)}">Add line</button></div>`;
    }
    const cards = value.map((item, index) => `<details class="card">
      <summary>${esc(summaryOf(item, index))}</summary>
      <div class="stack" style="margin-top:10px">
        ${editorHtml(item, `${path}.${index}`, String(index))}
        <div class="row">
          <button type="button" class="btn ghost small" data-action="up" data-target="${esc(path)}" data-index="${index}">Up</button>
          <button type="button" class="btn ghost small" data-action="down" data-target="${esc(path)}" data-index="${index}">Down</button>
          ${removeButton('Remove', path, index, 'Remove this item? Click Save afterwards to update the website.')}
        </div>
      </div>
    </details>`).join('');
    return `<div class="stack"><strong>${esc(labelOf(key))}</strong>${cards}
      <button class="btn ghost small" data-action="add-object" data-target="${esc(path)}">Add item</button></div>`;
  }
  if (typeof value === 'object') {
    const inner = Object.entries(value)
      .filter(([child]) => !['builtin', 'layout', 'slug'].includes(child))
      .map(([child, childValue]) => editorHtml(childValue, path ? `${path}.${child}` : child, child))
      .join('');
    if (!path) return inner;
    return `<details class="card" open><summary>${esc(labelOf(key))}</summary><div class="stack" style="margin-top:10px">${inner}</div></details>`;
  }
  return fieldControl(path, value, key);
}

function blockEditor(blocks, path) {
  const list = Array.isArray(blocks) ? blocks : [];
  const cards = list.map((block, index) => `<details class="card" open>
    <summary>${esc(block.type || 'block')} — ${esc(block.title || block.eyebrow || `Section ${index + 1}`)}</summary>
    <div class="stack" style="margin-top:10px">
      <label>Section type
        <select class="field" data-path="${esc(path)}.${index}.type">
          ${['hero', 'text', 'cards', 'stats', 'cta', 'image'].map((type) => `<option ${block.type === type ? 'selected' : ''}>${type}</option>`).join('')}
        </select>
      </label>
      ${editorHtml(Object.fromEntries(Object.entries(block).filter(([key]) => key !== 'type')), `${path}.${index}`, 'content')}
      ${removeButton('Remove section', path, index, 'Remove this section from the page? Click Save page afterwards to update the website.')}
    </div>
  </details>`).join('');
  return `<div class="stack"><strong>Extra sections</strong><p class="note">These sections appear on the page under the designed layout. Use them for a new story, image, or button row.</p>${cards}
    <div class="row">
      <button class="btn ghost small" data-action="add-block" data-target="${esc(path)}" data-type="hero">Add hero</button>
      <button class="btn ghost small" data-action="add-block" data-target="${esc(path)}" data-type="text">Add text</button>
      <button class="btn ghost small" data-action="add-block" data-target="${esc(path)}" data-type="cards">Add cards</button>
      <button class="btn ghost small" data-action="add-block" data-target="${esc(path)}" data-type="cta">Add call to action</button>
      <button class="btn ghost small" data-action="add-block" data-target="${esc(path)}" data-type="image">Add image</button>
    </div></div>`;
}

function blankBlock(type) {
  if (type === 'cards') return { type, title: 'New cards', items: [{ title: 'Card title', text: 'Card text' }] };
  if (type === 'stats') return { type, items: [{ value: '20+', label: 'Years' }] };
  if (type === 'cta') return { type, title: 'Ready to talk?', text: 'Tell visitors what to do next.', buttons: [{ label: 'Contact', path: '/contact' }] };
  if (type === 'image') return { type, src: '', alt: '', caption: '' };
  if (type === 'text') return { type, title: 'New section', body: 'Write the paragraph here.' };
  return { type: 'hero', eyebrow: 'MMR Rise', title: 'New heading', text: 'Supporting sentence.', image: '', buttons: [{ label: 'Contact', path: '/contact' }] };
}

function pageHref(slug) {
  if (slug === 'home') return '/';
  if (slug === 'payment') return '/payment/success';
  return `/${slug}`;
}

function pageTitleOf(slug, page) {
  return page?.hero?.title || page?.title || page?.seoTitle || slug;
}

function listSelectablePages() {
  const revision = state.bundle?.revision || 0;
  if (state._pageChoices && state._pageChoicesRev === revision) return state._pageChoices;
  const pages = state.bundle?.pages || {};
  const fromCms = Object.keys(pages).map((slug) => ({
    slug,
    path: pageHref(slug),
    title: pageTitleOf(slug, pages[slug]),
    builtin: !!pages[slug]?.builtin
  }));
  const extras = [
    { slug: 'blog', path: '/blog', title: 'Blog', builtin: true }
  ].filter((extra) => !fromCms.some((page) => page.path === extra.path || page.slug === extra.slug));
  const list = [...fromCms, ...extras].sort((a, b) => {
    if (a.path === '/') return -1;
    if (b.path === '/') return 1;
    return a.title.localeCompare(b.title);
  });
  state._pageChoices = list;
  state._pageChoicesRev = revision;
  return list;
}

function pageLinkField(path, value, options = {}) {
  const current = String(value || '');
  const labelPath = options.labelPath || '';
  const allowEmpty = options.allowEmpty === true;
  const hint = options.hint || 'Pick an existing page, or keep a custom URL below.';
  const pages = listSelectablePages();
  const matched = pages.find((page) => page.path === current);
  const optionsHtml = [
    allowEmpty
      ? `<option value="" ${current === '' ? 'selected' : ''}>No link (dropdown parent)</option>`
      : `<option value="" ${!matched && current === '' ? 'selected' : ''} disabled>Choose a page…</option>`,
    ...pages.map((page) => `<option value="${esc(page.path)}" ${matched && matched.path === page.path ? 'selected' : ''}>${esc(page.title)} — ${esc(page.path)}</option>`),
    `<option value="__custom__" ${current && !matched ? 'selected' : ''}>Custom URL…</option>`
  ].join('');
  return `<div class="page-link-field stack">
    <label>Select page
      <span class="muted">${esc(hint)}</span>
      <select class="field" data-page-link-select data-target-path="${esc(path)}" ${labelPath ? `data-label-path="${esc(labelPath)}"` : ''}>
        ${optionsHtml}
      </select>
    </label>
    <label>Link URL
      <input class="field" data-path="${esc(path)}" value="${esc(current)}" placeholder="/services or https://example.com">
    </label>
  </div>`;
}

function applyPageLinkSelection(select) {
  if (!select || !state.draft) return;
  const targetPath = select.getAttribute('data-target-path');
  const labelPath = select.getAttribute('data-label-path');
  if (!targetPath) return;
  readInputs(document);
  const choice = select.value;
  if (choice === '__custom__') {
    const input = document.querySelector(`[data-path="${CSS.escape(targetPath)}"]`);
    if (input && input.tagName === 'INPUT') {
      input.focus();
      input.select?.();
    }
    showNotice('Enter a custom URL in the Link URL field, then Save.');
    return;
  }
  setPath(state.draft, targetPath, choice);
  if (labelPath) {
    const currentLabel = String(getPath(state.draft, labelPath) || '').trim();
    const placeholderLabels = new Set(['', 'New link', 'New menu', 'New menu item']);
    if (placeholderLabels.has(currentLabel)) {
      const page = listSelectablePages().find((item) => item.path === choice);
      if (page?.title) setPath(state.draft, labelPath, page.title);
    }
  }
  render();
  showNotice(choice
    ? `Linked to ${choice}. Click Save to publish.`
    : 'Link cleared for dropdown parent. Click Save to publish.');
}

function menuEditor() {
  const menus = state.draft;
  const header = (menus.header || []).map((item, index) => `<details class="card" open>
    <summary>${esc(item.label || 'Menu item')}</summary>
    <div class="stack" style="margin-top:10px">
      <label>Label<input class="field" data-path="header.${index}.label" value="${esc(item.label || '')}"></label>
      ${pageLinkField(`header.${index}.path`, item.path || '', {
        labelPath: `header.${index}.label`,
        allowEmpty: true,
        hint: 'Choose a page, leave empty for a dropdown parent, or use a custom URL.'
      })}
      <label class="row"><input type="checkbox" data-path="header.${index}.visible" ${item.visible !== false ? 'checked' : ''}> Show in the menu</label>
      <div class="muted">Dropdown links</div>
      ${(item.children || []).map((child, childIndex) => `<div class="card">
        <label>Label<input class="field" data-path="header.${index}.children.${childIndex}.label" value="${esc(child.label || '')}"></label>
        ${pageLinkField(`header.${index}.children.${childIndex}.path`, child.path || '', {
          labelPath: `header.${index}.children.${childIndex}.label`,
          hint: 'Choose from existing pages or enter a custom URL.'
        })}
        <label>Short description<input class="field" data-path="header.${index}.children.${childIndex}.description" value="${esc(child.description || '')}"></label>
        <div class="row" style="margin-top:8px">
          ${removeButton('Remove link', `header.${index}.children`, childIndex, 'Remove this dropdown link? Click Save menus afterwards to update the website.')}
        </div>
      </div>`).join('')}
      <div class="row">
        <button type="button" class="btn ghost small" data-action="add-child" data-index="${index}">Add dropdown link</button>
        <button type="button" class="btn ghost small" data-action="up" data-target="header" data-index="${index}">Up</button>
        <button type="button" class="btn ghost small" data-action="down" data-target="header" data-index="${index}">Down</button>
        ${removeButton('Remove', 'header', index, 'Remove this header menu item? Click Save menus afterwards to update the website.')}
      </div>
    </div>
  </details>`).join('');

  const footer = (menus.footer || []).map((col, index) => `<details class="card">
    <summary>${esc(col.title || 'Footer column')}</summary>
    <div class="stack" style="margin-top:10px">
      <label>Column title<input class="field" data-path="footer.${index}.title" value="${esc(col.title || '')}"></label>
      ${(col.links || []).map((link, linkIndex) => `<div class="card stack">
        <label>Label<input class="field" data-path="footer.${index}.links.${linkIndex}.label" value="${esc(link.label || '')}" placeholder="Label"></label>
        ${pageLinkField(`footer.${index}.links.${linkIndex}.path`, link.path || '', {
          labelPath: `footer.${index}.links.${linkIndex}.label`,
          hint: 'Choose from existing pages or enter a custom URL.'
        })}
        <div class="row">
          ${removeButton('Remove', `footer.${index}.links`, linkIndex, 'Remove this footer link? Click Save menus afterwards to update the website.')}
        </div>
      </div>`).join('')}
      <div class="row">
        <button type="button" class="btn ghost small" data-action="add-footer-link" data-index="${index}">Add link</button>
        ${removeButton('Remove column', 'footer', index, 'Remove this footer column and all of its links? Click Save menus afterwards to update the website.')}
      </div>
    </div>
  </details>`).join('');

  return `${toolbar('Menus', 'Change the header and footer. Pick pages from the dropdown, or use a custom URL. Hidden items stay saved but do not show on the website.')}
    <div class="row" style="margin-bottom:12px">
      <button class="btn accent" data-action="save-menus">Save menus</button>
      <button class="btn ghost" data-action="add-header">Add header item</button>
      <button class="btn ghost" data-action="add-footer">Add footer column</button>
    </div>
    <h3>Header</h3>${header}<h3>Footer</h3>${footer}`;
}

function pagesHome() {
  const pages = state.bundle.pages || {};
  const cards = Object.keys(pages).sort((a, b) => {
    const pa = pages[a]?.builtin ? 1 : 0;
    const pb = pages[b]?.builtin ? 1 : 0;
    if (pa !== pb) return pa - pb;
    return a.localeCompare(b);
  }).map((slug) => {
    const page = pages[slug];
    return `<button class="page-card" type="button" data-action="open-page" data-slug="${esc(slug)}">
      <strong>${esc(pageTitleOf(slug, page))}</strong>
      <span class="muted">${esc(pageHref(slug))} · ${page.builtin ? 'Designed page' : 'Custom page'}</span>
    </button>`;
  }).join('');
  return `${toolbar('Pages', 'Each page has its own text, images, and buttons. Designed pages keep their layout. Custom pages are built from sections.')}
    <form class="card stack" id="create-page-form">
      <p class="note" style="margin:0">Type a title and a short address slug (example: <code>leadership-notes</code> → website path <code>/leadership-notes</code>). Then click Create page. Add the page to Menus if you want it in the header.</p>
      <div class="row">
        <input class="field" name="title" placeholder="New page title" required style="max-width:280px" autocomplete="off">
        <input class="field" name="slug" placeholder="address-slug" required style="max-width:220px" autocomplete="off">
        <button class="btn accent" type="submit">Create page</button>
      </div>
    </form>
    <div class="pages">${cards}</div>`;
}

function pageEditor() {
  const page = state.draft;
  const slug = state.pageSlug;
  const hiddenKeys = ['extraBlocks', 'seoTitle', 'seoDescription', 'builtin', 'layout', 'slug'];
  const blocks = page.layout === 'blocks' ? blockEditor(page.blocks || [], 'blocks') : '';
  const body = page.layout === 'blocks'
    ? ''
    : editorHtml(Object.fromEntries(Object.entries(page).filter(([key]) => !hiddenKeys.includes(key))), '', 'page');
  const founderNotice = slug === 'about-mmr'
    ? `<div class="card row" style="padding:10px 14px;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;border-left:4px solid #026EDF">
        <div>
          <strong>Synced with Founder profile</strong>
          <p class="muted" style="margin:2px 0 0">Changes to Portrait, Card Name, Credentials, Location &amp; Stats here immediately update the website and stay synced with Founder profile. Edit full biography, career history &amp; video in Founder profile.</p>
        </div>
        <button type="button" class="btn ghost small" data-action="nav" data-view="collection:profile">Open Founder profile &rarr;</button>
      </div>`
    : '';
  return `${toolbar(page.hero?.title || slug, `Address: ${pageHref(slug)}`)}
    <div class="row" style="margin-bottom:12px">
      <button class="btn accent" data-action="save-page">Save page</button>
      <a class="btn ghost" href="${esc((state.bundle.publicSiteUrl || 'http://localhost:4200') + pageHref(slug))}" target="_blank" rel="noopener">Open on website</a>
      <button class="btn ghost" data-action="back-pages">All pages</button>
      ${page.builtin ? '' : '<button type="button" class="btn danger" data-action="delete-page" data-confirm-message="Delete this custom page permanently? This cannot be undone." data-confirm-label="Delete page">Delete page</button>'}
    </div>
    ${founderNotice}
    <div class="card stack">
      <label>Browser title<input class="field" data-path="seoTitle" value="${esc(page.seoTitle || '')}"></label>
      <label>Search description<textarea class="field" rows="2" data-path="seoDescription">${esc(page.seoDescription || '')}</textarea></label>
    </div>
    ${body}
    ${blocks}
    ${page.layout === 'blocks' ? '' : blockEditor(page.extraBlocks || [], 'extraBlocks')}`;
}

function blogFields(item, index) {
  const rest = { ...item };
  delete rest.published;
  delete rest.views;
  return editorHtml(rest, `items.${index}`, String(index));
}

function serviceEngagementTypeSelect(index, selected) {
  const options = ['Training', 'Coaching'];
  const current = String(selected || '').trim() || 'Coaching';
  if (current && !options.some((name) => name.toLowerCase() === current.toLowerCase())) {
    options.unshift(current);
  }
  const optionHtml = options.map((name) => `<option value="${esc(name)}" ${name === current ? 'selected' : ''}>${esc(name)}</option>`).join('');
  return `<label>Engagement type
    <span class="muted">Used on the booking form when someone books this service</span>
    <select class="field" data-path="items.${index}.engagementType">${optionHtml}</select>
  </label>`;
}

function serviceFields(item, index) {
  const rest = { ...item };
  delete rest.published;
  delete rest.views;
  delete rest.image;
  delete rest.heroImage;
  delete rest.youtubeUrl;
  delete rest.showYoutube;
  delete rest.youtubeThumbnail;
  delete rest.useYoutubeThumbnail;
  delete rest.engagementType;
  return editorHtml(rest, `items.${index}`, String(index));
}

function courseFields(item, index) {
  const rest = { ...item };
  delete rest.published;
  delete rest.views;
  delete rest.image;
  delete rest.heroImage;
  delete rest.youtubeUrl;
  delete rest.showYoutube;
  delete rest.youtubeThumbnail;
  delete rest.useYoutubeThumbnail;
  delete rest.price;
  delete rest.discountPrice;
  delete rest.originalPrice;
  delete rest.showPrice;
  delete rest.showFree;
  delete rest.currency;
  delete rest.category;
  delete rest.accessUrl;
  delete rest.accessVideoUrl;
  delete rest.accessInstructions;
  return editorHtml(rest, `items.${index}`, String(index));
}

function courseAccessInputs(index, item) {
  return `<div class="card stack" style="padding:12px;border-left:3px solid #16a34a">
    <strong>Approved Student Course Access</strong>
    <p class="muted">Hidden from public visitors. Unlocked automatically on the course page once you approve the student's manual payment in Inbox &rarr; Enrollments.</p>
    <label>Course Portal / Live Class Link (URL)
      <input class="field" type="url" data-path="items.${index}.accessUrl" value="${esc(item.accessUrl || '')}" placeholder="https://meet.google.com/... or Google Classroom / Drive link">
    </label>
    <label>Private Course Video Link (optional YouTube / Vimeo URL)
      <input class="field" type="url" data-path="items.${index}.accessVideoUrl" value="${esc(item.accessVideoUrl || '')}" placeholder="https://www.youtube.com/watch?v=...">
    </label>
    <label>Onboarding &amp; Access Instructions
      <textarea class="field" rows="3" data-path="items.${index}.accessInstructions" placeholder="Cohort schedule, WhatsApp group link, login instructions...">${esc(item.accessInstructions || '')}</textarea>
    </label>
  </div>`;
}

function normalizeCourseCategoryList(items) {
  return (Array.isArray(items) ? items : [])
    .map((item) => (typeof item === 'string' ? item : item?.name || item?.title || ''))
    .map((name) => String(name || '').trim())
    .filter(Boolean);
}

function courseCategorySelect(index, selected) {
  const categories = normalizeCourseCategoryList(state.courseCategories);
  const current = String(selected || '').trim();
  const options = [...categories];
  if (current && !options.some((name) => name.toLowerCase() === current.toLowerCase())) {
    options.unshift(current);
  }
  const optionHtml = [
    `<option value="">Select category</option>`,
    ...options.map((name) => `<option value="${esc(name)}" ${name === current ? 'selected' : ''}>${esc(name)}</option>`)
  ].join('');
  return `<label>Category
    <span class="muted">Create categories at the top of this page, then select one here.</span>
    <select class="field" data-path="items.${index}.category">${optionHtml}</select>
  </label>`;
}

function courseCategoryManager() {
  const categories = normalizeCourseCategoryList(state.courseCategories);
  const rows = categories.map((name, index) => `<div class="row" style="align-items:center">
    <input class="field" data-course-category-name="${index}" value="${esc(name)}" placeholder="Category name">
    <button type="button" class="btn danger small" data-action="remove-course-category" data-index="${index}" data-confirm-message="Remove this category from the list? Courses already using it keep the old value until you change them." data-confirm-label="Remove category">Remove</button>
  </div>`).join('');
  return `<div class="card stack" style="padding:12px;margin-bottom:12px">
    <strong>Course categories</strong>
    <p class="muted">Add the categories you need, then pick one on each course. List view is grouped by these categories.</p>
    <div class="stack">${rows || '<p class="note">No categories yet. Click Add category.</p>'}</div>
    <div class="row">
      <button type="button" class="btn ghost small" data-action="add-course-category">Add category</button>
    </div>
  </div>`;
}

function courseCardHtml(item, index) {
  const published = item.published !== false;
  const views = Math.max(0, Math.floor(Number(item.views) || 0));
  const priceLabel = courseListPriceLabel(item);
  return `<div class="card blog-card">
    <div class="blog-list-row course-list-row">
      <div class="blog-list-main">
        <strong>${esc(item.title || 'Untitled')}</strong>
        <span class="muted">${esc(item.category || 'Uncategorized')}${item.id ? ` · #${esc(item.id)}` : ''}</span>
      </div>
      <div class="course-list-price" title="Course price on the website">${esc(priceLabel)}</div>
      <label class="blog-toggle" title="Published courses appear on the website">
        <input type="checkbox" data-path="items.${index}.published" data-course-published="${index}" ${published ? 'checked' : ''}>
        <span>${published ? 'Published' : 'Unpublished'}</span>
      </label>
      <div class="blog-views" title="Times this course was viewed on the website">${views} view${views === 1 ? '' : 's'}</div>
    </div>
    <details data-open-key="course-${index}" ${state.openEditors.has(`course-${index}`) ? 'open' : ''}>
      <summary>Edit course</summary>
      <div class="stack" style="margin-top:10px">
        <div class="blog-form-meta">
          <label class="blog-toggle">
            <input type="checkbox" data-path="items.${index}.published" data-course-published="${index}" ${published ? 'checked' : ''}>
            <span>Published on website</span>
          </label>
          <div class="muted">Total views: <strong>${views}</strong> (updates when a visitor views this course on the website)</div>
        </div>
        ${courseCategorySelect(index, item.category)}
        ${coursePriceInputs(index, item)}
        ${courseMediaInputs(index, item)}
        ${courseAccessInputs(index, item)}
        ${courseFields(item, index)}
        ${removeButton('Remove record', 'items', index, 'Remove this course? Click Save afterwards to update the website.')}
      </div>
    </details>
  </div>`;
}

function youtubeMediaInputs(index, item, kind = 'catalog') {
  const youtubeUrl = String(item.youtubeUrl || '');
  const youtubeThumbnail = String(item.youtubeThumbnail || '');
  const showYoutube = item.showYoutube === true;
  const useYoutubeThumbnail = item.useYoutubeThumbnail === true;
  const hints = {
    service: { hero: 'services detail hero', card: 'homepage service cards' },
    course: { hero: 'course card video', card: 'course cards' },
    speaking: { hero: 'speaking cards', card: 'speaking cards' },
    media: { hero: 'media cards', card: 'media cards' },
    faqs: { hero: 'FAQ cards', card: 'FAQ cards' },
    products: { hero: 'product cards', card: 'product cards' },
    'training-portfolio': { hero: 'training cards', card: 'training cards' },
    catalog: { hero: 'website', card: 'cards' }
  };
  const hint = hints[kind] || hints.catalog;
  return `<div class="card stack" style="padding:12px">
    <label class="blog-toggle" title="When shown, the YouTube video appears on the website">
      <input type="checkbox" data-path="items.${index}.showYoutube" data-catalog-show-youtube="${index}" ${showYoutube ? 'checked' : ''}>
      <span>${showYoutube ? `Show YouTube on ${hint.hero}` : `Hide YouTube on ${hint.hero}`}</span>
    </label>
    ${mediaField(`items.${index}.youtubeUrl`, youtubeUrl, 'YouTube video link', `Paste a full YouTube URL or choose media. Shown only when the toggle above is on (${hint.hero}).`)}
    <div class="row" style="flex-wrap:wrap;gap:8px;align-items:center">
      <button type="button" class="btn ghost small" data-action="extract-youtube-thumb" data-index="${index}">Extract thumbnail</button>
      <span class="muted">Stores the YouTube cover image in the library</span>
    </div>
    <label class="blog-toggle" title="When shown, cards use the extracted YouTube thumbnail">
      <input type="checkbox" data-path="items.${index}.useYoutubeThumbnail" data-catalog-use-youtube-thumb="${index}" ${useYoutubeThumbnail ? 'checked' : ''}>
      <span>${useYoutubeThumbnail ? `Show thumbnail on ${hint.card}` : `Hide thumbnail on ${hint.card}`}</span>
    </label>
    ${mediaField(`items.${index}.youtubeThumbnail`, youtubeThumbnail, 'Stored YouTube thumbnail', 'Extract from YouTube, or choose another image from the library.')}
  </div>`;
}

const RICH_CATALOGS = {
  speaking: { saveLabel: 'Speaking topics', subtitleKey: 'theme' },
  media: { saveLabel: 'Media items', subtitleKey: 'type' },
  faqs: { saveLabel: 'FAQs', subtitleKey: 'category', titleKey: 'question' },
  products: { saveLabel: 'Coaching products', subtitleKey: 'badge' },
  'training-portfolio': { saveLabel: 'Training programs', subtitleKey: 'area' }
};

function richCatalogFields(item, index) {
  const rest = { ...item };
  delete rest.published;
  delete rest.views;
  delete rest.youtubeUrl;
  delete rest.showYoutube;
  delete rest.youtubeThumbnail;
  delete rest.useYoutubeThumbnail;
  return editorHtml(rest, `items.${index}`, String(index));
}

function richCatalogEditor(name) {
  const meta = RICH_CATALOGS[name];
  const title = VIEWS.find((item) => item[2] === `collection:${name}`)?.[1] || meta.saveLabel;
  const list = Array.isArray(state.draft?.items) ? state.draft.items : [];
  const cards = list.map((item, index) => {
    const published = item.published !== false;
    const views = Math.max(0, Math.floor(Number(item.views) || 0));
    const heading = item[meta.titleKey || 'title'] || item.title || item.question || summaryOf(item, index);
    const subtitle = item[meta.subtitleKey] || '';
    return `<div class="card blog-card">
      <div class="blog-list-row">
        <div class="blog-list-main">
          <strong>${esc(heading)}</strong>
          <span class="muted">${esc(subtitle)}${item.id ? ` · #${esc(item.id)}` : ''}</span>
        </div>
        <label class="blog-toggle" title="Published records appear on the website">
          <input type="checkbox" data-path="items.${index}.published" data-catalog-published="${index}" ${published ? 'checked' : ''}>
          <span>${published ? 'Published' : 'Unpublished'}</span>
        </label>
        <div class="blog-views" title="Times this record was viewed on the website">${views} view${views === 1 ? '' : 's'}</div>
      </div>
      <details data-open-key="${esc(name)}-${index}" ${state.openEditors.has(`${name}-${index}`) ? 'open' : ''}>
        <summary>Edit record</summary>
        <div class="stack" style="margin-top:10px">
          <div class="blog-form-meta">
            <label class="blog-toggle">
              <input type="checkbox" data-path="items.${index}.published" data-catalog-published="${index}" ${published ? 'checked' : ''}>
              <span>Published on website</span>
            </label>
            <div class="muted">Total views: <strong>${views}</strong> (updates when a visitor views this on the website)</div>
          </div>
          ${youtubeMediaInputs(index, item, name)}
          ${richCatalogFields(item, index)}
          ${removeButton('Remove record', 'items', index, `Remove this ${esc(title.slice(0, -1) || 'record')}? Click Save afterwards to update the website.`)}
        </div>
      </details>
    </div>`;
  }).join('');
  return `${toolbar(title, 'Publish toggles website visibility. Paste a YouTube link, extract a thumbnail, and track total views. Save, then refresh the website.')}
    <div class="row" style="margin-bottom:12px">
      <button class="btn accent" data-action="save-collection">Save ${esc(title)}</button>
      <button class="btn ghost" data-action="add-collection-item">Add record</button>
    </div>
    <div class="stack">${cards || '<p class="note">No records yet. Click Add record.</p>'}</div>`;
}

function serviceImageInputs(index, item) {
  return `<div class="grid-2">
    ${mediaField(`items.${index}.image`, item.image, 'Card image', 'Homepage service cards')}
    ${mediaField(`items.${index}.heroImage`, item.heroImage, 'Hero image', 'Services detail section')}
  </div>
  ${youtubeMediaInputs(index, item, 'service')}`;
}

function courseMediaInputs(index, item) {
  return `<div class="grid-2">
    ${mediaField(`items.${index}.image`, item.image, 'Card image', 'Course cards on the website')}
  </div>
  ${youtubeMediaInputs(index, item, 'course')}`;
}

function coursePriceInputs(index, item) {
  const price = Math.max(0, Number(item.price) || 0);
  const discountPrice = Math.max(0, Number(item.discountPrice) || 0);
  const currency = String(item.currency || 'BDT');
  const showPrice = item.showPrice !== false;
  const showFree = item.showFree === true;
  return `<div class="card stack" style="padding:12px">
    <strong>Pricing</strong>
    <label class="blog-toggle">
      <input type="checkbox" data-path="items.${index}.showPrice" data-course-show-price="${index}" ${showPrice ? 'checked' : ''}>
      <span>${showPrice ? 'Show price' : 'Hide price'}</span>
    </label>
    <div class="grid-2">
      <label>Price
        <input class="field" type="number" min="0" step="1" data-path="items.${index}.price" value="${esc(price)}">
      </label>
      <label>Currency
        <input class="field" data-path="items.${index}.currency" value="${esc(currency)}">
      </label>
    </div>
    <label>Discount price
      <span class="muted">Optional. When set, the website shows this amount and strikes through the regular price.</span>
      <input class="field" type="number" min="0" step="1" data-path="items.${index}.discountPrice" value="${esc(discountPrice)}">
    </label>
    <label class="blog-toggle">
      <input type="checkbox" data-path="items.${index}.showFree" data-course-show-free="${index}" ${showFree ? 'checked' : ''}>
      <span>${showFree ? 'Show FREE label' : 'Hide FREE label'}</span>
    </label>
    <p class="muted">FREE overrides numeric prices when shown. Hide price if you do not want any price block.</p>
  </div>`;
}

function blogCollectionEditor() {
  const list = Array.isArray(state.draft?.items) ? state.draft.items : [];
  const cards = list.map((item, index) => {
    const published = item.published !== false;
    const views = Math.max(0, Math.floor(Number(item.views) || 0));
    return `<div class="card blog-card">
      <div class="blog-list-row">
        <div class="blog-list-main">
          <strong>${esc(item.title || 'Untitled')}</strong>
          <span class="muted">${esc(formatDisplayDate(item.date) || '')}${item.slug ? ` · /blog/${esc(item.slug)}` : ''}</span>
        </div>
        <label class="blog-toggle" title="Published posts appear on the website">
          <input type="checkbox" data-path="items.${index}.published" data-blog-published="${index}" ${published ? 'checked' : ''}>
          <span>${published ? 'Published' : 'Unpublished'}</span>
        </label>
        <div class="blog-views" title="Times this post was opened on the website">${views} view${views === 1 ? '' : 's'}</div>
      </div>
      <details data-open-key="blog-${index}" ${state.openEditors.has(`blog-${index}`) ? 'open' : ''}>
        <summary>Edit post</summary>
        <div class="stack" style="margin-top:10px">
          <div class="blog-form-meta">
            <label class="blog-toggle">
              <input type="checkbox" data-path="items.${index}.published" data-blog-published="${index}" ${published ? 'checked' : ''}>
              <span>Published on website</span>
            </label>
            <div class="muted">Total views: <strong>${views}</strong> (updates when a visitor opens the post)</div>
          </div>
          ${blogFields(item, index)}
          ${removeButton('Remove record', 'items', index, 'Remove this blog post? Click Save afterwards to update the website.')}
        </div>
      </details>
    </div>`;
  }).join('');
  return `${toolbar('Blogs', 'Publish toggles whether a post appears on the website. View count rises when someone opens the post. Save, then refresh the website.')}
    <div class="row" style="margin-bottom:12px">
      <button class="btn accent" data-action="save-collection">Save Blogs</button>
      <button class="btn ghost" data-action="add-collection-item">Add record</button>
    </div>
    <div class="stack">${cards || '<p class="note">No blog posts yet. Click Add record.</p>'}</div>`;
}

function servicesCollectionEditor() {
  const list = Array.isArray(state.draft?.items) ? state.draft.items : [];
  const cards = list.map((item, index) => {
    const published = item.published !== false;
    const views = Math.max(0, Math.floor(Number(item.views) || 0));
    const engagementType = String(item.engagementType || 'Coaching').trim() || 'Coaching';
    return `<div class="card blog-card">
      <div class="blog-list-row">
        <div class="blog-list-main">
          <strong>${esc(item.title || 'Untitled')}</strong>
          <span class="muted">${esc(engagementType)}${item.badge ? ` · ${esc(item.badge)}` : ''}${item.id ? ` · #${esc(item.id)}` : ''}</span>
        </div>
        <label class="blog-toggle" title="Published services appear on the website">
          <input type="checkbox" data-path="items.${index}.published" data-service-published="${index}" ${published ? 'checked' : ''}>
          <span>${published ? 'Published' : 'Unpublished'}</span>
        </label>
        <div class="blog-views" title="Times this service detail was viewed on the website">${views} view${views === 1 ? '' : 's'}</div>
      </div>
      <details data-open-key="service-${index}" ${state.openEditors.has(`service-${index}`) ? 'open' : ''}>
        <summary>Edit service</summary>
        <div class="stack" style="margin-top:10px">
          <div class="blog-form-meta">
            <label class="blog-toggle">
              <input type="checkbox" data-path="items.${index}.published" data-service-published="${index}" ${published ? 'checked' : ''}>
              <span>Published on website</span>
            </label>
            <div class="muted">Total views: <strong>${views}</strong> (updates when a visitor opens this service on the website)</div>
          </div>
          ${serviceEngagementTypeSelect(index, engagementType)}
          ${serviceImageInputs(index, item)}
          ${serviceFields(item, index)}
          ${removeButton('Remove record', 'items', index, 'Remove this service? Click Save afterwards to update the website.')}
        </div>
      </details>
    </div>`;
  }).join('');
  return `${toolbar('Services', 'Set Engagement type (Training or Coaching) for booking. Publish toggles website visibility. Upload card/hero images, paste a YouTube link for the hero, and optionally extract a thumbnail for homepage cards. Save, then refresh the website.')}
    <div class="row" style="margin-bottom:12px">
      <button class="btn accent" data-action="save-collection">Save Services</button>
      <button class="btn ghost" data-action="add-collection-item">Add record</button>
    </div>
    <div class="stack">${cards || '<p class="note">No services yet. Click Add record.</p>'}</div>`;
}

function courseListPriceLabel(item) {
  if (item.showFree === true) return 'FREE';
  if (item.showPrice === false) return 'Price hidden';
  const currency = String(item.currency || 'BDT');
  const price = Math.max(0, Math.floor(Number(item.price) || 0));
  const discount = Math.max(0, Math.floor(Number(item.discountPrice) || 0));
  const format = (value) => `${currency} ${value.toLocaleString('en-BD')}`;
  if (discount > 0 && price > discount) return `${format(discount)} · was ${format(price)}`;
  if (discount > 0) return format(discount);
  return format(price);
}

function coursesCollectionEditor() {
  const list = Array.isArray(state.draft?.items) ? state.draft.items : [];
  const indexed = list.map((item, index) => ({ item, index }));
  const categories = normalizeCourseCategoryList(state.courseCategories);
  const groupKeys = [...categories];
  indexed.forEach(({ item }) => {
    const name = String(item.category || '').trim();
    if (name && !groupKeys.some((entry) => entry.toLowerCase() === name.toLowerCase())) {
      groupKeys.push(name);
    }
  });
  if (indexed.some(({ item }) => !String(item.category || '').trim())) {
    groupKeys.push('Uncategorized');
  }
  const groups = groupKeys.map((key) => {
    const rows = key === 'Uncategorized'
      ? indexed.filter(({ item }) => !String(item.category || '').trim())
      : indexed.filter(({ item }) => String(item.category || '').trim() === key);
    if (!rows.length) return '';
    return `<div class="course-category-group">
      <h3 class="course-category-heading">${esc(key)} <span class="muted">(${rows.length})</span></h3>
      <div class="stack">${rows.map(({ item, index }) => courseCardHtml(item, index)).join('')}</div>
    </div>`;
  }).join('');
  return `${toolbar('Courses', 'Create categories, select one on each course, and manage publish/price/YouTube. List view is grouped by category. Save, then refresh the website.')}
    ${courseCategoryManager()}
    <div class="row" style="margin-bottom:12px">
      <button class="btn accent" data-action="save-collection">Save Courses</button>
      <button class="btn ghost" data-action="add-collection-item">Add record</button>
    </div>
    <div class="stack">${groups || '<p class="note">No courses yet. Click Add record.</p>'}</div>`;
}

function ensureProfileDraftShape() {
  if (!state.draft || typeof state.draft !== 'object' || Array.isArray(state.draft)) {
    state.draft = {};
  }
  if (!Array.isArray(state.draft.stats) || state.draft.stats.length !== 8) {
    const current = Array.isArray(state.draft.stats) ? state.draft.stats : [];
    const next = [];
    for (let i = 0; i < 8; i += 1) {
      const source = current[i] && typeof current[i] === 'object' ? current[i] : {};
      next.push({
        label: String(source.label || `Stat ${i + 1}`),
        value: String(source.value || ''),
        visible: source.visible !== false
      });
    }
    if (!Array.isArray(state.draft.stats) && state.draft.stats && typeof state.draft.stats === 'object') {
      const legacy = state.draft.stats;
      const pairs = [
        ['leadersCoached', 'Leaders Coached'],
        ['organizationsTransformed', 'Organizations Transformed'],
        ['trainingHours', 'Training Hours'],
        ['clientSatisfactionRate', 'Client Satisfaction Rate']
      ];
      pairs.forEach(([key, label], index) => {
        next[index] = {
          label,
          value: String(legacy[key] || next[index].value || ''),
          visible: true
        };
      });
    }
    state.draft.stats = next;
  }
  if (state.draft.image == null && state.draft.portrait) state.draft.image = state.draft.portrait;
  if (state.draft.youtubeUrl == null) state.draft.youtubeUrl = '';
  if (state.draft.youtubeThumbnail == null) state.draft.youtubeThumbnail = '';
  if (state.draft.showYoutube == null) state.draft.showYoutube = false;
  if (state.draft.useYoutubeThumbnail == null) state.draft.useYoutubeThumbnail = false;
}

function profileStatsEditor() {
  ensureProfileDraftShape();
  const rows = state.draft.stats.map((stat, index) => {
    const visible = stat.visible !== false;
    return `<div class="card profile-stat-row">
      <div class="row" style="justify-content:space-between;align-items:center;margin-bottom:8px">
        <strong>Stat ${index + 1}</strong>
        <label class="blog-toggle">
          <input type="checkbox" data-path="stats.${index}.visible" data-profile-stat-visible="${index}" ${visible ? 'checked' : ''}>
          <span>${visible ? 'Shown on website' : 'Hidden on website'}</span>
        </label>
      </div>
      <div class="grid-2">
        <label>Label
          <input class="field" data-path="stats.${index}.label" value="${esc(stat.label || '')}" placeholder="e.g. Leaders Coached">
        </label>
        <label>Value
          <input class="field" data-path="stats.${index}.value" value="${esc(stat.value || '')}" placeholder="e.g. 1,000+">
        </label>
      </div>
    </div>`;
  }).join('');
  return `<div class="card stack">
    <strong>Stats</strong>
    <span class="muted">Up to 8 stats. Edit the label text and value, then use Show/Hide for each one.</span>
    <div class="stack">${rows}</div>
  </div>`;
}

function profileMediaEditor() {
  ensureProfileDraftShape();
  const showYoutube = state.draft.showYoutube === true;
  const useYoutubeThumbnail = state.draft.useYoutubeThumbnail === true;
  return `<div class="card stack">
    <strong>Founder media</strong>
    <span class="muted">Choose an image from the library, upload a new one, or add a YouTube / video link.</span>
    ${mediaField('image', String(state.draft.image || ''), 'Profile image', 'Used as the founder portrait on About MMR and related pages.')}
    <label class="blog-toggle">
      <input type="checkbox" data-path="showYoutube" data-profile-show-youtube ${showYoutube ? 'checked' : ''}>
      <span>Show YouTube / video on About MMR page</span>
    </label>
    ${mediaField('youtubeUrl', String(state.draft.youtubeUrl || ''), 'YouTube or video link', 'Paste a YouTube URL or choose a saved video link from the media library.')}
    <div class="row" style="flex-wrap:wrap;gap:8px;align-items:center">
      <button type="button" class="btn ghost small" data-action="extract-youtube-thumb-profile">Extract thumbnail</button>
      <span class="muted">Stores the YouTube cover image in the library</span>
    </div>
    <label class="blog-toggle">
      <input type="checkbox" data-path="useYoutubeThumbnail" data-profile-use-youtube-thumb ${useYoutubeThumbnail ? 'checked' : ''}>
      <span>${useYoutubeThumbnail ? 'Prefer YouTube thumbnail when no profile image' : 'Do not auto-use YouTube thumbnail'}</span>
    </label>
    ${mediaField('youtubeThumbnail', String(state.draft.youtubeThumbnail || ''), 'Stored YouTube thumbnail', 'Extract from YouTube, or choose another image.')}
  </div>`;
}

function profileCollectionEditor() {
  ensureProfileDraftShape();
  const rest = { ...state.draft };
  delete rest.stats;
  delete rest.image;
  delete rest.portrait;
  delete rest.youtubeUrl;
  delete rest.showYoutube;
  delete rest.youtubeThumbnail;
  delete rest.useYoutubeThumbnail;
  return `${toolbar('Founder profile', 'Edit founder details, media, and up to 8 show/hide stats. Save, then refresh the website.')}
    <div class="row" style="margin-bottom:12px">
      <button class="btn accent" data-action="save-collection">Save Founder profile</button>
    </div>
    <div class="stack">
      ${profileMediaEditor()}
      ${profileStatsEditor()}
      <div class="card stack">
        <strong>Profile details</strong>
        ${editorHtml(rest, '', 'profile')}
      </div>
    </div>`;
}

function ensurePaymentSettingsDraftShape() {
  if (!state.draft || typeof state.draft !== 'object' || Array.isArray(state.draft)) {
    state.draft = {};
  }
  if (!Array.isArray(state.draft.methods)) state.draft.methods = [];
  if (!Array.isArray(state.draft.fields)) state.draft.fields = [];
}

function paymentSettingsEditor() {
  ensurePaymentSettingsDraftShape();
  const d = state.draft;
  const methods = Array.isArray(d.methods) ? d.methods : [];
  const fields = Array.isArray(d.fields) ? d.fields : [];
  const fieldTypes = [
    ['text', 'Text'],
    ['number', 'Number (Amount)'],
    ['date', 'Date'],
    ['tel', 'Phone Number'],
    ['email', 'Email'],
    ['textarea', 'Multi-line Note']
  ];

  const methodCards = methods.map((m, i) => `
    <div class="card stack pay-item-card" style="padding:14px;border-left:4px solid ${esc(m.badgeColor || '#026EDF')}">
      <div class="row" style="justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
        <div class="row" style="align-items:center;gap:10px">
          <span class="pay-badge" style="background:${esc(m.badgeColor || '#026EDF')}">${esc(m.name || `Method ${i + 1}`)}</span>
          <label class="blog-toggle">
            <input type="checkbox" data-path="methods.${i}.enabled" ${m.enabled !== false ? 'checked' : ''}>
            <span>${m.enabled !== false ? 'Active on website' : 'Hidden'}</span>
          </label>
        </div>
        <div class="row" style="gap:6px">
          <button type="button" class="btn ghost small" data-action="move-payment-method" data-index="${i}" data-dir="-1" ${i === 0 ? 'disabled' : ''}>Up</button>
          <button type="button" class="btn ghost small" data-action="move-payment-method" data-index="${i}" data-dir="1" ${i === methods.length - 1 ? 'disabled' : ''}>Down</button>
          <button type="button" class="btn danger small" data-action="remove-payment-method" data-index="${i}" data-confirm-message="Remove this payment method? Click Save Manual Payments afterwards." data-confirm-label="Remove">Remove</button>
        </div>
      </div>
      <div class="pay-grid-2">
        <label>Method Name *
          <input class="field" type="text" data-path="methods.${i}.name" value="${esc(m.name || '')}" placeholder="e.g. bKash, Nagad, Rocket">
        </label>
        <label>Method ID (slug)
          <input class="field" type="text" data-path="methods.${i}.id" value="${esc(m.id || '')}" placeholder="e.g. bkash">
        </label>
        <label>Account / Wallet Number *
          <input class="field" type="text" data-path="methods.${i}.accountNumber" value="${esc(m.accountNumber || '')}" placeholder="e.g. 01714-113030">
        </label>
        <label>Account Type
          <input class="field" type="text" data-path="methods.${i}.accountType" value="${esc(m.accountType || '')}" placeholder="e.g. Personal (Send Money) / Merchant">
        </label>
        <label>Brand Color
          <input class="field" type="color" data-path="methods.${i}.badgeColor" value="${esc(m.badgeColor || '#026EDF')}" style="height:38px;padding:4px">
        </label>
      </div>
      <label>Payment Instructions (shown when student selects this option)
        <textarea class="field" rows="2" data-path="methods.${i}.instructions" placeholder="Send Money steps and notes...">${esc(m.instructions || '')}</textarea>
      </label>
    </div>
  `).join('');

  const fieldCards = fields.map((f, i) => `
    <div class="card stack pay-item-card" style="padding:14px">
      <div class="row" style="justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
        <div class="row" style="align-items:center;gap:10px">
          <strong>${esc(f.label || `Field ${i + 1}`)}</strong>
          <code class="muted">${esc(f.id || '')}</code>
          <label class="blog-toggle">
            <input type="checkbox" data-path="fields.${i}.enabled" ${f.enabled !== false ? 'checked' : ''}>
            <span>${f.enabled !== false ? 'Shown' : 'Hidden'}</span>
          </label>
        </div>
        <div class="row" style="gap:6px">
          <button type="button" class="btn ghost small" data-action="move-payment-field" data-index="${i}" data-dir="-1" ${i === 0 ? 'disabled' : ''}>Up</button>
          <button type="button" class="btn ghost small" data-action="move-payment-field" data-index="${i}" data-dir="1" ${i === fields.length - 1 ? 'disabled' : ''}>Down</button>
          <button type="button" class="btn danger small" data-action="remove-payment-field" data-index="${i}" data-confirm-message="Remove this payment field? Click Save Manual Payments afterwards." data-confirm-label="Remove">Remove</button>
        </div>
      </div>
      <div class="pay-grid-2">
        <label>Field Label (shown on enrollment form) *
          <input class="field" type="text" data-path="fields.${i}.label" value="${esc(f.label || '')}" placeholder="e.g. Transaction ID (TrxID)">
        </label>
        <label>Field Key / ID
          <input class="field" type="text" data-path="fields.${i}.id" value="${esc(f.id || '')}" placeholder="e.g. transactionId">
        </label>
        <label>Input Type
          <select class="field" data-path="fields.${i}.type">
            ${fieldTypes.map(([val, lbl]) => `<option value="${val}" ${f.type === val ? 'selected' : ''}>${lbl}</option>`).join('')}
          </select>
        </label>
        <label>Placeholder Text
          <input class="field" type="text" data-path="fields.${i}.placeholder" value="${esc(f.placeholder || '')}" placeholder="e.g. Enter TrxID">
        </label>
      </div>
      <div class="row" style="gap:16px;flex-wrap:wrap">
        <label class="blog-toggle">
          <input type="checkbox" data-path="fields.${i}.required" ${f.required !== false ? 'checked' : ''}>
          <span>Required field</span>
        </label>
        <label class="blog-toggle">
          <input type="checkbox" data-path="fields.${i}.prefillCoursePrice" ${f.prefillCoursePrice === true ? 'checked' : ''}>
          <span>Auto-fill with Course Fee</span>
        </label>
      </div>
    </div>
  `).join('');

  return `${toolbar('Manual Course Payments & Admin WhatsApp', 'Configure bKash, Nagad, Rocket (or any payment method), customize payment proof fields (Amount, Transaction ID, Date, Phone, etc.), and set the Admin WhatsApp number that receives payment submissions.')}
    <div class="row" style="margin-bottom:14px;gap:8px;flex-wrap:wrap">
      <button type="button" class="btn accent" data-action="save-collection">Save Manual Payments</button>
      <button type="button" class="btn ghost" data-action="add-payment-method">+ Add Payment Method</button>
      <button type="button" class="btn ghost" data-action="add-payment-field">+ Add Payment Field</button>
    </div>

    <div class="stack">
      <div class="card stack" style="padding:16px;border-left:4px solid #16a34a">
        <strong>Admin WhatsApp Notification &amp; General Controls</strong>
        <p class="muted">When a student submits manual payment details for a course, all enrollment &amp; payment information is sent to this Admin WhatsApp number and recorded in Inbox &rarr; Enrollments for approval.</p>
        <div class="row" style="gap:18px;flex-wrap:wrap">
          <label class="blog-toggle">
            <input type="checkbox" data-path="enabled" ${d.enabled !== false ? 'checked' : ''}>
            <span>Enable Manual Payment on Paid Courses</span>
          </label>
          <label class="blog-toggle">
            <input type="checkbox" data-path="autoOpenWhatsapp" ${d.autoOpenWhatsapp !== false ? 'checked' : ''}>
            <span>Auto-open Admin WhatsApp after Submit</span>
          </label>
        </div>
        <div class="pay-grid-2">
          <label>Admin WhatsApp Number (with country code) *
            <input class="field" type="tel" data-path="adminWhatsapp" value="${esc(d.adminWhatsapp || '')}" placeholder="e.g. +8801714113030">
          </label>
          <label>Admin Display Name
            <input class="field" type="text" data-path="adminWhatsappLabel" value="${esc(d.adminWhatsappLabel || '')}" placeholder="e.g. MMR Rise Admissions Admin">
          </label>
        </div>
        <label>WhatsApp Message Header
          <input class="field" type="text" data-path="whatsappMessageIntro" value="${esc(d.whatsappMessageIntro || '')}" placeholder="New Course Enrollment & Manual Payment Submission">
        </label>
      </div>

      <div class="stack">
        <div class="row" style="justify-content:space-between;align-items:center">
          <div>
            <strong>Payment Methods (${methods.length})</strong>
            <p class="muted">Students select one of these active methods when enrolling in a paid course.</p>
          </div>
          <button type="button" class="btn ghost small" data-action="add-payment-method">+ Add Payment Method</button>
        </div>
        ${methodCards || '<div class="card note">No payment methods yet. Click + Add Payment Method.</div>'}
      </div>

      <div class="stack">
        <div class="row" style="justify-content:space-between;align-items:center">
          <div>
            <strong>Payment Proof Fields (${fields.length})</strong>
            <p class="muted">These fields appear dynamically on the frontend course enrollment payment form and are stored against the course in Inbox &rarr; Enrollments.</p>
          </div>
          <button type="button" class="btn ghost small" data-action="add-payment-field">+ Add Payment Field</button>
        </div>
        ${fieldCards || '<div class="card note">No fields yet. Click + Add Payment Field.</div>'}
      </div>
    </div>`;
}

function collectionEditor() {
  if (state.collection === 'blogs') return blogCollectionEditor();
  if (state.collection === 'services') return servicesCollectionEditor();
  if (state.collection === 'courses') return coursesCollectionEditor();
  if (state.collection === 'profile') return profileCollectionEditor();
  if (state.collection === 'payment-settings') return paymentSettingsEditor();
  if (RICH_CATALOGS[state.collection]) return richCatalogEditor(state.collection);
  const name = state.collection;
  const list = Array.isArray(state.draft?.items) ? state.draft.items : null;
  const title = VIEWS.find((item) => item[2] === `collection:${name}`)?.[1] || name;
  const cards = list ? list.map((item, index) => `<details class="card"><summary>${esc(summaryOf(item, index))}</summary><div class="stack" style="margin-top:10px">${editorHtml(item, `items.${index}`, String(index))}${removeButton('Remove record', 'items', index, 'Remove this catalog record? Click Save afterwards to update the website.')}</div></details>`).join('') : editorHtml(state.draft, '', name);
  return `${toolbar(title, 'These records fill the matching page. Save, then refresh the website.')}
    <div class="row" style="margin-bottom:12px">
      <button class="btn accent" data-action="save-collection">Save ${esc(title)}</button>
      ${list ? '<button class="btn ghost" data-action="add-collection-item">Add record</button>' : ''}
    </div>
    <div class="stack">${cards}</div>`;
}

function toolbar(title, text) {
  return `<div class="top"><div><h1>${esc(title)}</h1><p class="note">${esc(text)}</p></div></div>${banner()}`;
}

function banner() {
  return `${state.error ? `<div class="error">${esc(state.error)}</div>` : ''}${state.notice ? `<div class="ok">${esc(state.notice)}</div>` : ''}${state.bundle?.usingDefaultPassword ? '<div class="warn">CMS is using the local password mmr-rise-admin. Set CMS_PASSWORD in the .env file before sharing this admin.</div>' : ''}`;
}

function imagesView() {
  const tiles = (state.media || []).map((file) => {
    const thumb = mediaThumbUrl(file.url);
    const isLink = file.kind === 'link' || isVideoLink(file.url);
    const badge = isLink ? 'Video / link' : (file.type === 'resource' ? 'Resource' : 'Image');
    return `<div class="card media-library-card">
      ${thumb ? `<img src="${esc(thumb)}" alt="">` : `<div class="media-video-chip" style="margin-bottom:8px">${esc(isLink ? 'Video link' : 'File')}</div>`}
      <div class="row" style="justify-content:space-between;gap:8px;margin-bottom:6px">
        <strong style="font-size:12px">${esc(file.title || file.name || 'Media')}</strong>
        <span class="media-tile-badge">${esc(badge)}</span>
      </div>
      <div class="muted" style="word-break:break-all;margin-bottom:8px">${esc(file.url)}</div>
      <div class="row">
        <button class="btn ghost small" data-action="copy" data-url="${esc(file.url)}">Copy address</button>
        ${file.kind === 'link' && file.id
          ? `<button class="btn danger small" data-action="remove-media-link" data-id="${esc(file.id)}" data-confirm-message="Remove this video/link from the library?" data-confirm-label="Remove">Remove</button>`
          : `<button class="btn danger small" data-action="remove-media-file" data-name="${esc(file.name || '')}" data-confirm-message="Remove this image from the library? Fields still using it will keep the old address until you change them." data-confirm-label="Remove">Remove</button>`}
      </div>
    </div>`;
  }).join('');
  return `${toolbar('Images & videos', 'Upload images or resource files (PDF/DOC), or save YouTube links. Use them in page media fields and email attachments.')}
    <div class="grid-2" style="margin-bottom:12px">
      <label class="card">Upload image or resource
        <span class="muted">PNG, JPG, WEBP, GIF, SVG, PDF, DOC/DOCX, PPT/PPTX, XLSX, TXT, ZIP</span>
        <input type="file" accept="image/*,.pdf,.doc,.docx,.ppt,.pptx,.xlsx,.txt,.zip,application/pdf" data-upload-library style="margin-top:8px">
      </label>
      <form class="card stack" id="media-link-form">
        <strong>Add YouTube / video link</strong>
        <span class="muted">Saved into this library for reuse with Choose media</span>
        <label>Title
          <input class="field" name="title" placeholder="e.g. Agile methodology talk">
        </label>
        <label>Video or media URL *
          <input class="field" name="url" required placeholder="https://www.youtube.com/watch?v=...">
        </label>
        <button class="btn accent" type="submit">Save link to library</button>
      </form>
    </div>
    <div class="pages">${tiles || '<p class="note">No media yet. Upload an image or save a YouTube link above.</p>'}</div>`;
}

function inboxItemId(item) {
  if (!item || typeof item !== 'object') return '';
  return String(item.id || item.orderId || '').trim();
}

function inboxPrimaryName(item) {
  if (!item || typeof item !== 'object') return 'Item';
  return item.clientName || item.studentName || item.organizerName || item.name
    || item.customer?.name || item.email || item.clientEmail || inboxItemId(item) || 'Item';
}

function inboxPrimaryEmail(item) {
  if (!item || typeof item !== 'object') return '';
  return item.clientEmail || item.email || item.customer?.email || '';
}

function applyInboxPayload(payload) {
  if (!payload) return;
  state.inboxItems = payload.items || [];
  state.inboxStatuses = payload.statuses || state.inboxStatuses || [];
  if (payload.counts) state.inboxCounts = payload.counts;
  else {
    const counts = {};
    (state.inboxStatuses || []).forEach((status) => { counts[status] = 0; });
    state.inboxItems.forEach((item) => {
      const key = String(item?.status || state.inboxStatuses[0] || 'New');
      counts[key] = (counts[key] || 0) + 1;
    });
    state.inboxCounts = counts;
  }
}

function inboxStatusOptions(selected) {
  const statuses = [...(state.inboxStatuses || [])];
  if (selected && !statuses.includes(selected)) statuses.unshift(selected);
  return statuses.map((status) => `<option value="${esc(status)}" ${status === selected ? 'selected' : ''}>${esc(status)}</option>`).join('');
}

function inboxCreateFieldHtml(field) {
  const [key, label, type, required] = field;
  if (type === 'status') {
    return `<label>${esc(label)}
      <select class="field" name="${esc(key)}">${inboxStatusOptions(state.inboxStatuses[0] || '')}</select>
    </label>`;
  }
  if (type === 'textarea') {
    return `<label>${esc(label)}${required ? ' *' : ''}
      <textarea class="field" name="${esc(key)}" rows="3" ${required ? 'required' : ''}></textarea>
    </label>`;
  }
  const placeholder = type === 'date' ? '' : (key === 'timeSlot' ? 'e.g. 10:00 AM - 10:20 AM' : '');
  return `<label>${esc(label)}${required ? ' *' : ''}
    <input class="field" type="${esc(type)}" name="${esc(key)}" ${required ? 'required' : ''} ${placeholder ? `placeholder="${esc(placeholder)}"` : ''}>
  </label>`;
}

async function openEmailComposer({ box = '', id = '', to = '', name = '', subject = '' } = {}) {
  if (!state.media) {
    try { state.media = await api('/api/cms/media'); } catch { state.media = []; }
  }
  return new Promise((resolve) => {
    const existing = document.getElementById('cms-email-compose');
    if (existing) existing.remove();
    const overlay = document.createElement('div');
    overlay.id = 'cms-email-compose';
    overlay.className = 'confirm-overlay media-picker-overlay';
    overlay.innerHTML = `<div class="confirm-card email-compose-card" role="dialog" aria-modal="true">
      <h3>Send email</h3>
      <p class="muted">Send from the MMR Rise mailbox. Attach uploaded resources (PDF, docs, images). If SMTP is not configured, the send is simulated and logged.</p>
      <form id="cms-email-form" class="stack" style="margin-top:12px">
        <input type="hidden" name="box" value="${esc(box || state.inbox || '')}">
        <input type="hidden" name="id" value="${esc(id || '')}">
        <input type="hidden" name="recipientName" value="${esc(name || '')}">
        <label>To *
          <input class="field" type="email" name="to" required value="${esc(to || '')}" placeholder="client@example.com">
        </label>
        <label>Subject *
          <input class="field" type="text" name="subject" required value="${esc(subject || 'Message from MMR Rise')}">
        </label>
        <label>Message *
          <textarea class="field" name="body" rows="8" required placeholder="Write your message..."></textarea>
        </label>
        <div class="stack">
          <strong>Attachments / resources</strong>
          <span class="muted">Select files from the media library to deliver with this email.</span>
          ${attachmentPickerHtml([], 'attachments')}
        </div>
        <div class="row" style="justify-content:flex-end;margin-top:8px;gap:8px">
          <button type="button" class="btn ghost" data-email-cancel>Cancel</button>
          <button type="submit" class="btn accent">Send email</button>
        </div>
      </form>
    </div>`;
    const finish = (value) => {
      overlay.remove();
      document.removeEventListener('keydown', onKey, true);
      resolve(value);
    };
    const onKey = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        finish(null);
      }
    };
    overlay.addEventListener('click', (event) => {
      if (event.target === overlay || event.target.closest('[data-email-cancel]')) finish(null);
    });
    overlay.querySelector('#cms-email-form')?.addEventListener('submit', async (event) => {
      event.preventDefault();
      const form = event.target;
      const submitBtn = form.querySelector('button[type="submit"]');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending...';
      }
      try {
        const data = new FormData(form);
        const attachments = [...form.querySelectorAll('input[name="attachments"]:checked')].map((input) => input.value);
        const payload = {
          to: String(data.get('to') || '').trim(),
          subject: String(data.get('subject') || '').trim(),
          body: String(data.get('body') || '').trim(),
          recipientName: String(data.get('recipientName') || '').trim(),
          box: String(data.get('box') || '').trim(),
          id: String(data.get('id') || '').trim(),
          attachments
        };
        const result = await api('/api/cms/send-email', {
          method: 'POST',
          body: JSON.stringify(payload)
        });
        if (result.items) applyInboxPayload(result);
        finish(result);
      } catch (error) {
        state.error = error.message;
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Send email';
        }
        const err = overlay.querySelector('.email-compose-error') || document.createElement('div');
        err.className = 'error email-compose-error';
        err.textContent = error.message;
        form.prepend(err);
      }
    });
    document.addEventListener('keydown', onKey, true);
    document.body.appendChild(overlay);
    overlay.querySelector('textarea[name="body"]')?.focus();
  });
}

function toDatetimeLocalValue(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function campaignsView() {
  if (state.campaignId || state.campaignDraft) {
    const draft = state.campaignDraft || emptyCampaign();
    const recipientsText = Array.isArray(draft.recipients) ? draft.recipients.join('\n') : '';
    return `${toolbar(draft.id ? `Edit campaign` : 'New campaign', 'Attach resources, choose newsletter or manual recipients, send now or schedule.')}
      <div class="row" style="margin-bottom:12px;gap:8px;flex-wrap:wrap">
        <button type="button" class="btn accent" data-action="save-campaign">Save campaign</button>
        ${draft.id ? `<button type="button" class="btn ghost" data-action="send-campaign-now" data-id="${esc(draft.id)}">Send now</button>` : ''}
        <button type="button" class="btn ghost" data-action="back-campaigns">All campaigns</button>
        ${draft.id ? `<button type="button" class="btn danger" data-action="delete-campaign" data-id="${esc(draft.id)}" data-confirm-message="Delete this campaign?" data-confirm-label="Delete">Delete</button>` : ''}
      </div>
      <div class="stack">
        <div class="card stack">
          <label>Campaign name<input class="field" data-campaign-field="name" value="${esc(draft.name || '')}" placeholder="March coaching resources"></label>
          <label>Subject *<input class="field" data-campaign-field="subject" value="${esc(draft.subject || '')}" placeholder="Your requested resources from MMR Rise"></label>
          <label>Message *<textarea class="field" data-campaign-field="body" rows="8" placeholder="Write the campaign message...">${esc(draft.body || '')}</textarea></label>
        </div>
        <div class="card stack">
          <strong>Audience</strong>
          <label>Send to
            <select class="field" data-campaign-field="audience">
              <option value="manual" ${draft.audience !== 'newsletter' ? 'selected' : ''}>Manual recipient list</option>
              <option value="newsletter" ${draft.audience === 'newsletter' ? 'selected' : ''}>Newsletter subscribers</option>
            </select>
          </label>
          <label>Recipients (one email per line)
            <textarea class="field" data-campaign-field="recipients" rows="5" placeholder="leader@company.com">${esc(recipientsText)}</textarea>
          </label>
          <span class="muted">Newsletter mode ignores the manual list and uses active subscribers.</span>
        </div>
        <div class="card stack">
          <strong>Attachments / resource delivery</strong>
          <span class="muted">Select uploaded files to attach when this campaign sends.</span>
          ${attachmentPickerHtml(draft.attachments || [], 'campaign-attachments')}
        </div>
        <div class="card stack">
          <strong>Schedule</strong>
          <label>Send at (local time)
            <input class="field" type="datetime-local" data-campaign-field="scheduledAt" value="${esc(toDatetimeLocalValue(draft.scheduledAt))}">
          </label>
          <span class="muted">Leave empty to keep as draft. Set a future time to queue automatic send. Status: <strong>${esc(draft.status || 'draft')}</strong></span>
          ${draft.stats?.total ? `<div class="muted">Last run: ${esc(draft.stats.sent || 0)} sent · ${esc(draft.stats.failed || 0)} failed · ${esc(draft.stats.simulated || 0)} simulated</div>` : ''}
          ${draft.lastError ? `<div class="error">${esc(draft.lastError)}</div>` : ''}
        </div>
      </div>`;
  }

  const cards = (state.campaigns || []).map((item) => {
    const when = item.scheduledAt ? formatDisplayDate(item.scheduledAt, true) : 'Not scheduled';
    const attachCount = Array.isArray(item.attachments) ? item.attachments.length : 0;
    return `<article class="card">
      <div class="row" style="justify-content:space-between;gap:8px;align-items:flex-start">
        <div>
          <strong>${esc(item.name || item.subject || item.id)}</strong>
          <div class="muted">${esc(item.subject || '')}</div>
          <div class="muted" style="margin-top:4px">${esc(item.status || 'draft')} · ${esc(item.audience || 'manual')} · ${attachCount} attachment(s) · ${esc(when)}</div>
        </div>
        <div class="row" style="gap:6px">
          <button type="button" class="btn ghost small" data-action="edit-campaign" data-id="${esc(item.id)}">Edit</button>
          <button type="button" class="btn accent small" data-action="send-campaign-now" data-id="${esc(item.id)}">Send now</button>
        </div>
      </div>
    </article>`;
  }).join('');

  return `${toolbar('Email campaigns', 'Deliver resources by email, attach library files, and schedule campaign sends.')}
    <div class="row" style="margin-bottom:12px;gap:8px;flex-wrap:wrap">
      <button type="button" class="btn accent" data-action="new-campaign">New campaign</button>
      <button type="button" class="btn ghost" data-action="process-due-campaigns">Process due now</button>
    </div>
    <div class="stack">${cards || '<div class="card note">No campaigns yet. Create one to send resources or schedule a newsletter blast.</div>'}</div>`;
}

function readCampaignDraftFromDom() {
  const draft = state.campaignDraft || emptyCampaign();
  const root = document.querySelector('main.main') || document;
  root.querySelectorAll('[data-campaign-field]').forEach((input) => {
    const key = input.getAttribute('data-campaign-field');
    if (!key) return;
    if (key === 'recipients') {
      draft.recipients = String(input.value || '').split(/[\n,;]+/).map((item) => item.trim()).filter(Boolean);
      return;
    }
    if (key === 'scheduledAt') {
      const raw = String(input.value || '').trim();
      draft.scheduledAt = raw ? new Date(raw).toISOString() : '';
      return;
    }
    draft[key] = input.value;
  });
  draft.attachments = [...root.querySelectorAll('input[name="campaign-attachments"]:checked')].map((input) => input.value);
  if (draft.scheduledAt && draft.status === 'draft') draft.status = 'scheduled';
  if (!draft.scheduledAt && draft.status === 'scheduled') draft.status = 'draft';
  state.campaignDraft = draft;
  return draft;
}

function inboxCreateFormHtml() {
  const fields = INBOX_CREATE_FIELDS[state.inbox] || [];
  const inputs = fields.map((field) => inboxCreateFieldHtml(field)).join('');
  return `<details class="card inbox-create" id="inbox-create-panel">
    <summary>Create ${esc(labelOf(state.inbox).replace(/s$/, ''))}</summary>
    <p class="muted" style="margin:8px 0 12px">Add a record manually from the CMS. Status can be changed later like a CRM lead stage.</p>
    <form id="inbox-create-form" class="stack inbox-create-form" data-box="${esc(state.inbox)}">
      <div class="grid-2">${inputs}</div>
      <div class="row" style="justify-content:flex-end;margin-top:8px">
        <button class="btn accent" type="submit">Save ${esc(labelOf(state.inbox).replace(/s$/, ''))}</button>
      </div>
    </form>
  </details>`;
}

function inboxDetailBits(item) {
  const keys = [
    'id', 'accessCode', 'orderId', 'tranId', 'name', 'clientName', 'studentName', 'organizerName',
    'email', 'clientEmail', 'phone', 'clientPhone', 'organization', 'subject', 'serviceInterest',
    'courseTitle', 'courseId', 'preferredFormat', 'courseFee', 'amount', 'paidAmount', 'totalAmount', 'currency',
    'paymentMethod', 'paymentAccountNumber', 'transactionId', 'paymentDate', 'senderPhone',
    'date', 'timeSlot', 'engagementType', 'mode', 'eventName', 'eventDate', 'location', 'topic',
    'expectedAttendees', 'paymentStatus', 'paymentGateway', 'fee', 'approvedAt',
    'message', 'notes', 'source', 'createdAt', 'subscribedAt', 'updatedAt'
  ];
  const baseBits = keys.filter((key) => {
    if (key === 'status') return false;
    const value = key.includes('.') ? null : item[key];
    if (value == null || value === '') return false;
    if (typeof value === 'object') return false;
    return true;
  }).map((key) => {
    const raw = item[key];
    const shown = (key === 'date' || key === 'eventDate' || key === 'paymentDate')
      ? formatDisplayDate(raw)
      : (isDateTimeField(key) || key === 'approvedAt' ? formatDisplayDate(raw, true) : raw);
    return `<div class="inbox-detail-bit"><span>${esc(labelOf(key))}</span><strong>${esc(String(shown))}</strong></div>`;
  });

  if (Array.isArray(item.paymentFields) && item.paymentFields.length) {
    const existingKeys = new Set(['amount', 'paidamount', 'transactionid', 'paymentdate', 'senderphone']);
    item.paymentFields.forEach((pf) => {
      if (!pf || String(pf.value ?? '').trim() === '') return;
      if (existingKeys.has(String(pf.id || '').toLowerCase())) return;
      baseBits.push(`<div class="inbox-detail-bit"><span>${esc(pf.label || pf.id)}</span><strong>${esc(String(pf.value))}</strong></div>`);
    });
  }
  return baseBits.join('');
}

function inboxDefaultSubject(item) {
  if (!item || typeof item !== 'object') return 'Message from MMR Rise';
  if (item.subject) return `Re: ${item.subject}`;
  if (state.inbox === 'bookings') return `Regarding your MMR Rise booking (${inboxItemId(item)})`;
  if (state.inbox === 'enrollments') return `Regarding your course enrollment (${inboxItemId(item)})`;
  if (state.inbox === 'orders') return `Regarding your MMR Rise order (${inboxItemId(item)})`;
  if (state.inbox === 'speaking-requests') return `Regarding your speaking request (${inboxItemId(item)})`;
  if (state.inbox === 'newsletter') return 'MMR Rise leadership update';
  return 'Message from MMR Rise';
}

function inboxEmailsHtml(item) {
  const emails = Array.isArray(item.emailsSent) ? item.emailsSent : [];
  if (!emails.length) return '';
  const rows = emails.slice(0, 5).map((entry) => {
    const when = entry.at ? formatDisplayDate(entry.at, true) : '';
    return `<li><strong>${esc(entry.subject || 'Email')}</strong> <span class="muted">${esc(when)}${entry.simulated ? ' · simulated' : ''}</span></li>`;
  }).join('');
  return `<div class="inbox-email-history"><strong>Emails sent</strong><ul>${rows}</ul></div>`;
}

function enrollmentPaymentSummaryHtml(item) {
  if (state.inbox !== 'enrollments') return '';
  const fields = Array.isArray(item.paymentFields) ? item.paymentFields : [];
  const hasManualProof = Boolean(item.paymentMethod || item.transactionId || fields.length);
  if (!hasManualProof) return '';

  const approved = item.accessGranted === true || String(item.status || '').toLowerCase() === 'approved';
  const rejected = String(item.status || '').toLowerCase() === 'rejected';
  const accessBadge = approved
    ? '<span class="enroll-pill approved">Course Access Granted &#10003;</span>'
    : (rejected
      ? '<span class="enroll-pill rejected">Rejected</span>'
      : '<span class="enroll-pill pending">Awaiting Approval</span>');

  const chips = [];
  if (item.paymentMethod) {
    chips.push(`<div><span>Method</span><strong>${esc(item.paymentMethod)}${item.paymentAccountNumber ? ` (${esc(item.paymentAccountNumber)})` : ''}</strong></div>`);
  }
  if (fields.length) {
    fields.forEach((pf) => {
      if (!pf || String(pf.value ?? '').trim() === '') return;
      const shown = pf.type === 'date' ? formatDisplayDate(pf.value) : pf.value;
      chips.push(`<div><span>${esc(pf.label || pf.id)}</span><strong>${esc(String(shown))}</strong></div>`);
    });
  } else {
    if (item.amount != null && item.amount !== '') chips.push(`<div><span>Amount</span><strong>${esc(item.currency || 'BDT')} ${esc(item.amount)}</strong></div>`);
    if (item.transactionId) chips.push(`<div><span>Transaction ID</span><strong>${esc(item.transactionId)}</strong></div>`);
    if (item.paymentDate) chips.push(`<div><span>Payment Date</span><strong>${esc(formatDisplayDate(item.paymentDate))}</strong></div>`);
    if (item.senderPhone) chips.push(`<div><span>Sender Phone</span><strong>${esc(item.senderPhone)}</strong></div>`);
  }

  return `<div class="enroll-proof-box">
    <div class="enroll-proof-head">
      <strong>Manual Payment Submission</strong>
      ${accessBadge}
    </div>
    <div class="enroll-proof-grid">${chips.join('')}</div>
  </div>`;
}

function inboxCard(item) {
  const id = inboxItemId(item);
  const status = String(item.status || state.inboxStatuses[0] || 'New');
  const email = inboxPrimaryEmail(item);
  const when = item.createdAt || item.subscribedAt || '';
  const stamp = when ? formatDisplayDate(when, true) : '';
  const titleBits = [
    item.subject,
    item.courseTitle,
    item.eventName,
    item.packageName,
    item.date ? formatDisplayDate(item.date) : '',
    item.amount != null && item.amount !== '' && state.inbox === 'enrollments' ? `${item.currency || 'BDT'} ${item.amount}` : '',
    item.totalAmount != null && item.totalAmount !== '' ? `${item.currency || 'BDT'} ${item.totalAmount}` : ''
  ].filter(Boolean);
  const mailBtn = email
    ? `<button type="button" class="btn accent small" data-action="compose-email"
        data-box="${esc(state.inbox)}"
        data-id="${esc(id)}"
        data-to="${esc(email)}"
        data-name="${esc(inboxPrimaryName(item))}"
        data-subject="${esc(inboxDefaultSubject(item))}">Send email</button>`
    : '<span class="muted">No email on this record</span>';

  let enrollmentActions = '';
  let enrollmentAccessEditor = '';
  if (state.inbox === 'enrollments') {
    const approved = item.accessGranted === true || status === 'Approved';
    const studentDigits = String(item.phone || item.senderPhone || '').replace(/\D+/g, '');
    const waDigits = studentDigits.startsWith('0') && studentDigits.length === 11 ? `88${studentDigits}` : studentDigits;
    const waText = approved
      ? `Hello ${item.studentName || ''}, your payment for "${item.courseTitle || 'your course'}" (ID: ${id}) has been approved! Your course access is now unlocked on the website.`
      : `Hello ${item.studentName || ''}, regarding your enrollment (${id}) for "${item.courseTitle || 'the course'}".`;
    const waStudentBtn = waDigits
      ? `<a class="btn ghost small" href="https://wa.me/${esc(waDigits)}?text=${encodeURIComponent(waText)}" target="_blank" rel="noopener">WhatsApp student</a>`
      : '';
    enrollmentActions = `
      ${!approved ? `<button type="button" class="btn approve small" data-action="approve-enrollment" data-id="${esc(id)}">&#10003; Approve &amp; Grant Access</button>` : ''}
      ${status !== 'Rejected' ? `<button type="button" class="btn danger small" data-action="reject-enrollment" data-id="${esc(id)}">Reject</button>` : ''}
      ${waStudentBtn}
    `;
    enrollmentAccessEditor = `
      <div class="enroll-access-override" data-enrollment-access="${esc(id)}">
        <strong>Per-Student Course Access Override (optional)</strong>
        <p class="muted">Leave blank to use the course's default Access Link &amp; Instructions from Catalogs &rarr; Courses.</p>
        <div class="pay-grid-2" style="margin-top:8px">
          <label>Custom Access URL
            <input class="field" type="url" data-access-url="${esc(id)}" value="${esc(item.accessUrl || '')}" placeholder="https://...">
          </label>
          <label>Access Note / Instructions for Student
            <input class="field" type="text" data-access-note="${esc(id)}" value="${esc(item.accessNote || '')}" placeholder="e.g. Zoom passcode / welcome note">
          </label>
        </div>
        <div class="row" style="margin-top:8px">
          <button type="button" class="btn ghost small" data-action="save-enrollment-access" data-id="${esc(id)}">Save access note</button>
        </div>
      </div>
    `;
  }

  return `<article class="card inbox-card" data-inbox-id="${esc(id)}">
    <div class="inbox-card-top">
      <div>
        <strong>${esc(inboxPrimaryName(item))}</strong>
        <div class="muted">${esc([id, item.accessCode ? `Code: ${item.accessCode}` : '', email, item.phone, stamp].filter(Boolean).join(' · '))}</div>
        ${titleBits.length ? `<div class="inbox-card-meta">${esc(titleBits.join(' · '))}</div>` : ''}
        <div class="row" style="margin-top:8px;gap:8px;flex-wrap:wrap">${enrollmentActions}${mailBtn}</div>
      </div>
      <label class="inbox-status-wrap">
        <span class="muted">Status</span>
        <select class="field inbox-status" data-action="inbox-status" data-box="${esc(state.inbox)}" data-id="${esc(id)}">
          ${inboxStatusOptions(status)}
        </select>
      </label>
    </div>
    ${enrollmentPaymentSummaryHtml(item)}
    <details class="inbox-more">
      <summary>Details</summary>
      <div class="inbox-detail-grid">${inboxDetailBits(item) || '<div class="muted">No extra fields.</div>'}</div>
      ${item.customer ? `<div class="muted" style="margin-top:8px">Customer: ${esc([item.customer.name, item.customer.email, item.customer.phone].filter(Boolean).join(' · '))}</div>` : ''}
      ${item.message ? `<p class="inbox-message">${esc(item.message)}</p>` : ''}
      ${item.notes ? `<p class="inbox-message"><strong>Notes:</strong> ${esc(item.notes)}</p>` : ''}
      ${enrollmentAccessEditor}
      ${inboxEmailsHtml(item)}
    </details>
  </article>`;
}

function connectStatsHtml() {
  const stats = state.connectStats?.conversion;
  if (!stats) {
    return `<div class="card inbox-connect-stats">
      <strong>Connect page conversion</strong>
      <p class="muted" style="margin:6px 0 0">Open <code>/connect</code> on the website to start tracking page views, messages, and bookings.</p>
    </div>`;
  }
  const recent = (state.connectStats.recent || []).slice(0, 6).map((item) => {
    const when = item.at ? formatDisplayDate(item.at, true) : '';
    return `<li><strong>${esc(labelOf(item.event))}</strong> <span class="muted">${esc(when)}${item.label ? ` · ${esc(item.label)}` : ''}</span></li>`;
  }).join('');
  return `<div class="card inbox-connect-stats">
    <div class="row" style="justify-content:space-between;align-items:flex-start;gap:12px">
      <div>
        <strong>Connect page conversion</strong>
        <p class="muted" style="margin:4px 0 0">Single-page Message &amp; Booking tracking from <code>/connect</code></p>
      </div>
      <a class="btn ghost small" href="/connect" target="_blank" rel="noopener">Open page</a>
    </div>
    <div class="inbox-stats" style="margin:12px 0 0">
      <div class="inbox-stat"><span>Page views</span><strong>${stats.views}</strong></div>
      <div class="inbox-stat"><span>Messages</span><strong>${stats.messages}</strong></div>
      <div class="inbox-stat"><span>Bookings</span><strong>${stats.bookings}</strong></div>
      <div class="inbox-stat"><span>Conversion</span><strong>${stats.rate}%</strong></div>
      <div class="inbox-stat"><span>Message rate</span><strong>${stats.messageRate}%</strong></div>
      <div class="inbox-stat"><span>Booking rate</span><strong>${stats.bookingRate}%</strong></div>
    </div>
    ${recent ? `<ul class="inbox-recent">${recent}</ul>` : ''}
  </div>`;
}

function inboxView() {
  const tabs = INBOX_BOXES.map((box) => `<button class="btn ${state.inbox === box ? 'accent' : 'ghost'} small" data-action="inbox" data-box="${box}">${esc(labelOf(box))}</button>`).join('');
  const counts = state.inboxCounts || {};
  const stats = (state.inboxStatuses || []).map((status) => {
    const count = counts[status] || 0;
    return `<div class="inbox-stat"><span>${esc(status)}</span><strong>${count}</strong></div>`;
  }).join('');

  let visibleItems = state.inboxItems || [];
  let courseFilterBar = '';
  if (state.inbox === 'enrollments') {
    const courseMap = new Map();
    visibleItems.forEach((item) => {
      const cid = String(item.courseId || 'other');
      const title = String(item.courseTitle || cid);
      const entry = courseMap.get(cid) || { id: cid, title, count: 0 };
      entry.count += 1;
      courseMap.set(cid, entry);
    });
    const options = [
      `<option value="all" ${state.enrollmentCourseFilter === 'all' ? 'selected' : ''}>All courses (${visibleItems.length})</option>`,
      ...[...courseMap.values()].map((c) => `<option value="${esc(c.id)}" ${state.enrollmentCourseFilter === c.id ? 'selected' : ''}>${esc(c.title)} (${c.count})</option>`)
    ].join('');
    courseFilterBar = `<div class="card row" style="padding:10px 14px;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px">
      <div class="row" style="align-items:center;gap:10px;flex-wrap:wrap">
        <strong>Filter by course:</strong>
        <select class="field" data-action="filter-enrollment-course" style="width:auto;min-width:240px">${options}</select>
      </div>
      <button type="button" class="btn ghost small" data-action="nav" data-view="collection:payment-settings">Configure bKash / Nagad / Rocket &amp; WhatsApp &rarr;</button>
    </div>`;
    if (state.enrollmentCourseFilter !== 'all') {
      visibleItems = visibleItems.filter((item) => String(item.courseId || 'other') === state.enrollmentCourseFilter);
    }
  }

  const cards = visibleItems.map((item) => inboxCard(item)).join('');
  return `${toolbar('Messages & bookings', 'Create records, review manual course payments, approve student access, send emails, and track Connect page conversions.')}
    ${connectStatsHtml()}
    <div class="row" style="justify-content:space-between;gap:8px;margin-bottom:12px;flex-wrap:wrap">
      <div class="inbox-tabs" style="margin:0">${tabs}</div>
      <button type="button" class="btn accent small" data-action="compose-email" data-box="${esc(state.inbox)}" data-to="" data-name="" data-subject="Message from MMR Rise">Compose email</button>
    </div>
    <div class="inbox-stats">${stats || '<div class="muted">No status pipeline for this inbox yet.</div>'}</div>
    ${courseFilterBar}
    ${inboxCreateFormHtml()}
    <div class="inbox-list">${cards || '<div class="card note">Nothing here yet. Use Create above to add the first record.</div>'}</div>`;
}

function shell(body) {
  const nav = ['content', 'catalog', 'library', 'inbox'].map((group) => {
    const title = { content: 'Website', catalog: 'Catalogs', library: 'Library', inbox: 'Inbox' }[group];
    const buttons = VIEWS.filter((item) => item[0] === group).map((item) => {
      const active = state.view === item[2]
        || (item[2] === 'pages' && state.view === 'page')
        || (item[2].startsWith('collection:') && state.view === 'collection' && state.collection === item[2].split(':')[1]);
      return `<button class="${active ? 'active' : ''}" data-action="nav" data-view="${esc(item[2])}">${esc(item[1])}</button>`;
    }).join('');
    return `<div class="group">${title}</div>${buttons}`;
  }).join('');
  return `<div class="shell"><aside class="side"><h2>MMR CMS</h2>${nav}<div class="group">Site</div><a href="${esc(state.bundle?.publicSiteUrl || 'http://localhost:4200')}" target="_blank" rel="noopener" style="display:block;padding:9px 10px;color:#fbb04d">Open website</a><button data-action="logout">Sign out</button></aside><main class="main">${body}</main></div>`;
}

function render() {
  const root = document.getElementById('app');
  if (!state.token || !state.bundle) {
    root.innerHTML = `<div class="login-wrap"><form class="login-card stack" id="login-form">
      <div class="brand"><img src="/logo.png" alt=""><div><h1>MMR CMS</h1><p>Edit the website without touching code.</p></div></div>
      ${state.error ? `<div class="error">${esc(state.error)}</div>` : ''}
      <label>Password<input class="field" type="password" name="password" autocomplete="current-password" required></label>
      <button class="btn accent" type="submit" ${state.busy ? 'disabled' : ''}>${state.busy ? 'Signing in…' : 'Enter CMS'}</button>
      <p class="note">Use the password from CMS_PASSWORD in the .env file.</p>
    </form></div>`;
    return;
  }
  let body = '';
  if (state.view === 'menus') body = menuEditor();
  else if (state.view === 'site') {
    body = `${toolbar('Site, brand, and global buttons', 'Logo, announcement bar, header button, footer text, phone, email, and social links.')}
      <button class="btn accent" data-action="save-site">Save site settings</button>
      <div class="stack" style="margin-top:12px">${editorHtml(state.draft, '', 'site')}</div>`;
  } else if (state.view === 'pages') body = pagesHome();
  else if (state.view === 'page') body = pageEditor();
  else if (state.view === 'collection') body = collectionEditor();
  else if (state.view === 'images') body = imagesView();
  else if (state.view === 'inbox') body = inboxView();
  else if (state.view === 'campaigns') body = campaignsView();
  root.innerHTML = shell(body);
}

async function loadBundle() {
  state.bundle = await api('/api/cms/bundle');
  if (!state.bundle.collections) state.bundle.collections = {};
  await hydrateDraft();
}

async function boot() {
  restoreNav();
  if (!state.token) return render();
  try {
    await loadBundle();
    state.error = '';
    saveNav();
  } catch (error) {
    if (error.message !== 'unauthorized') state.error = error.message;
  }
  render();
  afterRender();
}

function readInputs(scope) {
  scope.querySelectorAll('[data-path]').forEach((input) => {
    const path = input.getAttribute('data-path');
    if (!path || input.type === 'file' || input.tagName === 'BUTTON') return;
    if (input.type === 'checkbox') setPath(state.draft, path, input.checked);
    else if (input.type === 'number') setPath(state.draft, path, Number(input.value));
    else if (input.tagName === 'SELECT') setPath(state.draft, path, input.value);
    else setPath(state.draft, path, input.value);
  });
}

function readCourseCategories(scope) {
  const names = [...scope.querySelectorAll('[data-course-category-name]')]
    .sort((a, b) => Number(a.dataset.courseCategoryName) - Number(b.dataset.courseCategoryName))
    .map((input) => String(input.value || '').trim())
    .filter(Boolean);
  state.courseCategories = names;
}

function moveItem(list, index, direction) {
  const next = index + direction;
  if (!list || next < 0 || next >= list.length) return;
  const [item] = list.splice(index, 1);
  list.splice(next, 0, item);
}

async function upload(file) {
  const data = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
  return api('/api/cms/upload', { method: 'POST', body: JSON.stringify({ filename: file.name, data }) });
}

document.addEventListener('submit', async (event) => {
  const form = event.target;
  if (form.id === 'login-form') {
    event.preventDefault();
    state.busy = true;
    state.error = '';
    render();
    try {
      const result = await api('/api/cms/login', { method: 'POST', body: JSON.stringify({ password: new FormData(form).get('password') }) });
      state.token = result.token;
      sessionStorage.setItem('mmr_cms_token', result.token);
      restoreNav();
      await loadBundle();
      if (!['menus', 'site', 'pages', 'page', 'collection', 'images', 'inbox', 'campaigns'].includes(state.view)) {
        state.view = 'menus';
        state.draft = clone(state.bundle.menus);
      }
      saveNav();
    } catch (error) {
      state.error = error.message;
    } finally {
      state.busy = false;
      render();
      afterRender();
    }
  }
  if (form.id === 'media-link-form') {
    event.preventDefault();
    state.busy = true;
    state.error = '';
    state.notice = '';
    try {
      const data = new FormData(form);
      const result = await api('/api/cms/media-links', {
        method: 'POST',
        body: JSON.stringify({
          title: data.get('title') || '',
          url: data.get('url') || ''
        })
      });
      state.media = result.items || await api('/api/cms/media');
      state.notice = 'Video / media link saved to the library.';
      form.reset();
    } catch (error) {
      state.error = error.message;
    } finally {
      state.busy = false;
      render();
      afterRender();
    }
  }
  if (form.id === 'inbox-create-form') {
    event.preventDefault();
    state.busy = true;
    state.error = '';
    state.notice = '';
    try {
      const box = form.dataset.box || state.inbox;
      const data = new FormData(form);
      const payload = {};
      data.forEach((value, key) => {
        payload[key] = typeof value === 'string' ? value.trim() : value;
      });
      const result = await api(`/api/cms/inbox/${box}`, {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      applyInboxPayload(result);
      state.notice = `${labelOf(box).replace(/s$/, '')} created. You can update its status anytime.`;
      form.reset();
    } catch (error) {
      state.error = error.message;
    } finally {
      state.busy = false;
      render();
      afterRender();
      const panel = document.getElementById('inbox-create-panel');
      if (panel && state.error) panel.open = true;
    }
  }
  if (form.id === 'create-page-form') {
    event.preventDefault();
    const data = new FormData(form);
    const title = String(data.get('title') || '').trim();
    let slug = String(data.get('slug') || '').trim().toLowerCase() || slugify(title);
    state.error = '';
    state.notice = '';
    if (!title) {
      state.error = 'Enter a page title first.';
      render();
      return;
    }
    if (!isSafeSlug(slug)) {
      state.error = 'Use a short lowercase slug with hyphens only, such as leadership-notes.';
      render();
      return;
    }
    if (RESERVED_SLUGS.has(slug) || state.bundle.pages[slug]) {
      state.error = `The address /${slug} is already used. Choose another slug.`;
      render();
      return;
    }
    try {
      const created = await api('/api/cms/pages', { method: 'POST', body: JSON.stringify({ title, slug }) });
      await loadBundle();
      state.pageSlug = created.slug;
      state.draft = clone(state.bundle.pages[created.slug]);
      state.view = 'page';
      state.notice = 'Page created. Edit the sections below, Save page, then add it under Menus if you want it in the header.';
      saveNav();
    } catch (error) {
      state.error = error.message;
    }
    render();
    afterRender();
  }
});

document.addEventListener('input', (event) => {
  const form = event.target.closest('#create-page-form');
  if (!form) return;
  if (event.target.name === 'title') {
    const slugInput = form.elements.namedItem('slug');
    if (slugInput && !slugInput.dataset.touched) slugInput.value = slugify(event.target.value);
  }
  if (event.target.name === 'slug') event.target.dataset.touched = '1';
});

document.addEventListener('click', async (event) => {
  if (document.getElementById('cms-confirm') || document.getElementById('cms-media-picker')) return;
  const node = event.target.closest('[data-action]');
  if (!node || !state.bundle) return;
  if (node.tagName === 'FORM') return;
  const action = node.dataset.action;
  if (['save-menus', 'save-site', 'save-page', 'save-collection', 'add-header', 'add-footer', 'add-child', 'add-footer-link', 'add-string', 'add-object', 'add-block', 'add-collection-item', 'remove', 'up', 'down', 'extract-youtube-thumb', 'extract-youtube-thumb-profile', 'add-course-category', 'remove-course-category', 'add-payment-method', 'remove-payment-method', 'move-payment-method', 'add-payment-field', 'remove-payment-field', 'move-payment-field', 'open-media-picker', 'clear-media', 'remove-media-link', 'remove-media-file'].includes(action)) {
    readInputs(document);
    if (state.collection === 'courses') readCourseCategories(document);
  }
  try {
    if (action === 'nav') {
      const view = node.dataset.view;
      state.notice = '';
      state.error = '';
      if (view.startsWith('collection:')) {
        state.collection = view.split(':')[1];
        state.view = 'collection';
        const raw = clone(await ensureCollection(state.collection, state.collection === 'profile' || state.collection === 'payment-settings'));
        state.draft = Array.isArray(raw) ? { items: raw } : raw;
        if (state.collection === 'profile') ensureProfileDraftShape();
        if (state.collection === 'payment-settings') ensurePaymentSettingsDraftShape();
        if (state.collection === 'courses') {
          state.courseCategories = normalizeCourseCategoryList(clone(await ensureCollection('course-categories')));
        }
      } else if (view === 'images') {
        state.view = 'images';
        state.media = await api('/api/cms/media');
      } else if (view === 'inbox') {
        state.view = 'inbox';
        applyInboxPayload(await api(`/api/cms/inbox/${state.inbox}`));
        try {
          state.connectStats = await api('/api/cms/connect-stats');
        } catch {
          state.connectStats = null;
        }
      } else if (view === 'campaigns') {
        state.view = 'campaigns';
        state.campaignId = '';
        state.campaignDraft = null;
        const box = await api('/api/cms/campaigns');
        state.campaigns = box.items || [];
        try { state.media = await api('/api/cms/media'); } catch { state.media = state.media || []; }
      } else {
        state.view = view;
        if (view === 'menus') state.draft = clone(state.bundle.menus);
        if (view === 'site') state.draft = clone(state.bundle.site);
      }
      saveNav();
    }
    if (action === 'logout') {
      state.token = '';
      sessionStorage.removeItem('mmr_cms_token');
      sessionStorage.removeItem(NAV_KEY);
      state.bundle = null;
    }
    if (action === 'save-menus') {
      const saved = await api('/api/cms/menus', { method: 'PUT', body: JSON.stringify(state.draft) });
      state.bundle.menus = saved.menus;
      state.draft = clone(saved.menus);
      state.notice = 'Menus saved. Refresh the website to see them.';
    }
    if (action === 'save-site') {
      const saved = await api('/api/cms/site', { method: 'PUT', body: JSON.stringify(state.draft) });
      state.bundle.site = saved.site;
      state.draft = clone(saved.site);
      state.notice = 'Site settings saved.';
    }
    if (action === 'save-page') {
      const saved = await api(`/api/cms/pages/${state.pageSlug}`, { method: 'PUT', body: JSON.stringify(state.draft) });
      state.bundle.pages[state.pageSlug] = saved.page;
      if (state.pageSlug === 'about-mmr' && state.bundle.collections) {
        delete state.bundle.collections.profile;
      }
      state.draft = clone(saved.page);
      state.notice = 'Page saved.';
    }
    if (action === 'save-collection') {
      if (state.collection === 'profile') ensureProfileDraftShape();
      if (state.collection === 'payment-settings') ensurePaymentSettingsDraftShape();
      const items = (state.collection === 'profile' || state.collection === 'payment-settings')
        ? state.draft
        : (Array.isArray(state.draft?.items) ? state.draft.items : state.draft);
      if (state.collection === 'courses') {
        const savedCategories = await api('/api/cms/collections/course-categories', {
          method: 'PUT',
          body: JSON.stringify({ items: normalizeCourseCategoryList(state.courseCategories) })
        });
        state.courseCategories = normalizeCourseCategoryList(savedCategories.items);
        if (!state.bundle.collections) state.bundle.collections = {};
        state.bundle.collections['course-categories'] = clone(state.courseCategories);
      }
      const saved = await api(`/api/cms/collections/${state.collection}`, {
        method: 'PUT',
        body: JSON.stringify({ items })
      });
      if (!state.bundle.collections) state.bundle.collections = {};
      state.bundle.collections[state.collection] = saved.items;
      if (saved.syncedAboutPage && state.bundle.pages) {
        state.bundle.pages['about-mmr'] = saved.syncedAboutPage;
      }
      state.draft = Array.isArray(saved.items) ? { items: clone(saved.items) } : clone(saved.items);
      if (state.collection === 'profile') {
        ensureProfileDraftShape();
        state.notice = 'Founder profile saved. Refresh the website to see media and stats.';
      } else if (state.collection === 'payment-settings') {
        ensurePaymentSettingsDraftShape();
        state.notice = 'Manual payment methods, fields, and Admin WhatsApp saved! Website enrollment form is updated.';
      } else {
        state.notice = state.collection === 'courses' ? 'Courses and categories saved.' : 'Catalog saved.';
      }
    }
    if (action === 'add-payment-method') {
      ensurePaymentSettingsDraftShape();
      const nextNum = state.draft.methods.length + 1;
      state.draft.methods.push({
        id: `method_${nextNum}`,
        name: `Payment Option ${nextNum}`,
        accountNumber: '',
        accountType: 'Personal (Send Money)',
        instructions: 'Send the course fee to the account number above and submit your payment details below.',
        badgeColor: '#026EDF',
        enabled: true
      });
      state.notice = 'Payment method added. Fill in its details and click Save Manual Payments.';
    }
    if (action === 'remove-payment-method') {
      const ok = await confirmRemove(node.dataset.confirmMessage || 'Remove this payment method?', node.dataset.confirmLabel || 'Remove');
      if (!ok) return;
      ensurePaymentSettingsDraftShape();
      state.draft.methods.splice(Number(node.dataset.index), 1);
      state.notice = 'Payment method removed. Click Save Manual Payments to apply.';
    }
    if (action === 'move-payment-method') {
      ensurePaymentSettingsDraftShape();
      moveItem(state.draft.methods, Number(node.dataset.index), Number(node.dataset.dir));
    }
    if (action === 'add-payment-field') {
      ensurePaymentSettingsDraftShape();
      const nextNum = state.draft.fields.length + 1;
      state.draft.fields.push({
        id: `custom_field_${nextNum}`,
        label: `Custom Field ${nextNum}`,
        type: 'text',
        placeholder: '',
        required: true,
        enabled: true,
        prefillCoursePrice: false
      });
      state.notice = 'Payment proof field added. Customize its label/type and click Save Manual Payments.';
    }
    if (action === 'remove-payment-field') {
      const ok = await confirmRemove(node.dataset.confirmMessage || 'Remove this payment field?', node.dataset.confirmLabel || 'Remove');
      if (!ok) return;
      ensurePaymentSettingsDraftShape();
      state.draft.fields.splice(Number(node.dataset.index), 1);
      state.notice = 'Payment field removed. Click Save Manual Payments to apply.';
    }
    if (action === 'move-payment-field') {
      ensurePaymentSettingsDraftShape();
      moveItem(state.draft.fields, Number(node.dataset.index), Number(node.dataset.dir));
    }
    if (action === 'approve-enrollment' || action === 'reject-enrollment') {
      const id = node.dataset.id;
      if (!id) return;
      const nextStatus = action === 'approve-enrollment' ? 'Approved' : 'Rejected';
      const urlInput = document.querySelector(`[data-access-url="${CSS.escape(id)}"]`);
      const noteInput = document.querySelector(`[data-access-note="${CSS.escape(id)}"]`);
      const payload = { status: nextStatus };
      if (urlInput) payload.accessUrl = urlInput.value.trim();
      if (noteInput) payload.accessNote = noteInput.value.trim();
      const result = await api(`/api/cms/inbox/enrollments/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: JSON.stringify(payload)
      });
      applyInboxPayload(result);
      state.notice = nextStatus === 'Approved'
        ? `Enrollment ${id} approved! Student now has course access.`
        : `Enrollment ${id} marked as Rejected.`;
    }
    if (action === 'save-enrollment-access') {
      const id = node.dataset.id;
      if (!id) return;
      const urlInput = document.querySelector(`[data-access-url="${CSS.escape(id)}"]`);
      const noteInput = document.querySelector(`[data-access-note="${CSS.escape(id)}"]`);
      const result = await api(`/api/cms/inbox/enrollments/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: JSON.stringify({
          accessUrl: urlInput ? urlInput.value.trim() : '',
          accessNote: noteInput ? noteInput.value.trim() : ''
        })
      });
      applyInboxPayload(result);
      state.notice = `Saved course access details for ${id}.`;
    }
    if (action === 'add-course-category') {
      state.courseCategories = normalizeCourseCategoryList(state.courseCategories);
      state.courseCategories.push('New category');
      state.notice = 'Category added. Rename it, assign it on courses, then click Save Courses.';
      state.scrollToEnd = false;
    }
    if (action === 'remove-course-category') {
      const message = node.dataset.confirmMessage || 'Remove this category?';
      const label = node.dataset.confirmLabel || 'Remove';
      const ok = await confirmRemove(message, label);
      if (!ok) return;
      const index = Number(node.dataset.index);
      state.courseCategories = normalizeCourseCategoryList(state.courseCategories);
      state.courseCategories.splice(index, 1);
      state.notice = 'Category removed from the list. Click Save Courses to keep the change.';
    }
    if (action === 'open-page') {
      state.pageSlug = node.dataset.slug;
      state.draft = clone(state.bundle.pages[state.pageSlug]);
      state.view = 'page';
      state.notice = '';
      saveNav();
    }
    if (action === 'back-pages') {
      state.view = 'pages';
      saveNav();
    }
    if (action === 'delete-page') {
      const ok = await confirmRemove(
        node.dataset.confirmMessage || 'Delete this custom page permanently? This cannot be undone.',
        node.dataset.confirmLabel || 'Delete page'
      );
      if (!ok) return;
      await api(`/api/cms/pages/${state.pageSlug}`, { method: 'DELETE' });
      delete state.bundle.pages[state.pageSlug];
      state.view = 'pages';
      state.notice = 'Page deleted.';
      saveNav();
    }
    if (action === 'add-header') {
      if (!Array.isArray(state.draft.header)) state.draft.header = [];
      state.draft.header.push({ id: `item-${Date.now()}`, label: 'New menu', path: '/', visible: true, children: [] });
      state.notice = 'Header item added at the bottom of the Header list. Edit it, then click Save menus.';
      state.scrollToEnd = true;
    }
    if (action === 'add-footer') {
      if (!Array.isArray(state.draft.footer)) state.draft.footer = [];
      state.draft.footer.push({ id: `col-${Date.now()}`, title: 'New column', links: [{ label: 'New link', path: '/', visible: true }] });
      state.notice = 'Footer column added at the bottom of the Footer list. Edit it, then click Save menus.';
      state.scrollToEnd = true;
    }
    if (action === 'add-child') {
      const item = state.draft.header[Number(node.dataset.index)];
      item.children = item.children || [];
      item.children.push({ label: 'New link', path: '/', description: '', visible: true });
      state.notice = 'Dropdown link added. Edit it, then click Save menus.';
    }
    if (action === 'add-footer-link') {
      state.draft.footer[Number(node.dataset.index)].links.push({ label: 'New link', path: '/', visible: true });
      state.notice = 'Footer link added. Edit it, then click Save menus.';
    }
    if (action === 'add-string') {
      getPath(state.draft, node.dataset.target).push('New line');
      state.notice = 'Line added. Click Save when you are done.';
    }
    if (action === 'add-object') {
      const list = getPath(state.draft, node.dataset.target);
      const sample = list[0] ? clone(list[0]) : { title: 'New item', text: '' };
      if (sample.id) sample.id = `item-${Date.now()}`;
      if (sample.title) sample.title = 'New item';
      if (sample.label) sample.label = 'New item';
      list.push(sample);
      state.notice = 'Item added. Edit it, then click Save.';
      state.scrollToEnd = true;
    }
    if (action === 'add-block') {
      const list = getPath(state.draft, node.dataset.target);
      if (!Array.isArray(list)) setPath(state.draft, node.dataset.target, [blankBlock(node.dataset.type)]);
      else list.push(blankBlock(node.dataset.type));
      state.notice = 'Section added at the bottom. Edit it, then click Save page.';
      state.scrollToEnd = true;
    }
    if (action === 'add-collection-item') {
      const list = Array.isArray(state.draft.items) ? state.draft.items : state.draft;
      if (state.collection === 'blogs') {
        const stamp = new Date().toISOString().slice(0, 10);
        list.push({ title: 'New blog', slug: `new-blog-${Date.now()}`, date: stamp, excerpt: 'A short summary for the homepage card.', image: '', content: 'Write the full blog here.', published: true, views: 0 });
        state.notice = 'Blog post added at the bottom. Edit it, then click Save.';
      } else if (state.collection === 'services') {
        list.push({
          id: `service-${Date.now()}`,
          title: 'New service',
          subtitle: 'Short subtitle',
          badge: 'New',
          icon: 'award',
          description: 'Describe this service for the website.',
          deliverables: ['First deliverable'],
          duration: 'Flexible',
          targetAudience: 'Leaders',
          deliverableFormat: 'In-Person or Virtual',
          image: '',
          heroImage: '',
          youtubeUrl: '',
          showYoutube: false,
          youtubeThumbnail: '',
          useYoutubeThumbnail: false,
          engagementType: 'Coaching',
          published: true,
          views: 0
        });
        state.notice = 'Service added at the bottom. Set Engagement type, upload images or add a YouTube link, then click Save.';
      } else if (state.collection === 'courses') {
        list.push({
          id: `course-${Date.now()}`,
          title: 'New course',
          category: 'Leadership',
          deliveryMode: 'Online',
          level: 'All Levels',
          duration: '4 Weeks',
          price: 0,
          discountPrice: 0,
          originalPrice: 0,
          currency: 'BDT',
          showPrice: true,
          showFree: false,
          rating: 5,
          reviewCount: 0,
          instructor: 'Mukhlesur Rahman',
          shortDescription: 'Describe this course for the website.',
          features: ['Key outcome'],
          upcomingBatch: 'Coming soon',
          platform: 'Online',
          image: '',
          youtubeUrl: '',
          showYoutube: false,
          youtubeThumbnail: '',
          useYoutubeThumbnail: false,
          published: true,
          views: 0
        });
        state.notice = 'Course added at the bottom. Set pricing and media, then click Save.';
      } else if (RICH_CATALOGS[state.collection]) {
        const sample = list[0] ? clone(list[0]) : { id: `item-${Date.now()}`, title: 'New record' };
        if (sample.id) sample.id = `item-${Date.now()}`;
        if (sample.title) sample.title = 'New record';
        if (sample.question) sample.question = 'New question';
        sample.youtubeUrl = '';
        sample.showYoutube = false;
        sample.youtubeThumbnail = '';
        sample.useYoutubeThumbnail = false;
        sample.published = true;
        sample.views = 0;
        list.push(sample);
        state.notice = 'Record added at the bottom. Edit it, then click Save.';
      } else {
        const sample = list[0] ? clone(list[0]) : { id: `item-${Date.now()}`, title: 'New record' };
        sample.id = `item-${Date.now()}`;
        if (sample.title) sample.title = 'New record';
        list.push(sample);
        state.notice = 'Record added at the bottom. Edit it, then click Save.';
      }
      state.scrollToEnd = true;
    }
    if (action === 'remove') {
      const message = node.dataset.confirmMessage || 'Remove this item? Click Save afterwards to update the website.';
      const label = node.dataset.confirmLabel || 'Remove';
      const ok = await confirmRemove(message, label);
      if (!ok) return;
      const list = getPath(state.draft, node.dataset.target);
      if (!Array.isArray(list)) {
        state.error = 'Could not remove that item. Refresh the CMS and try again.';
        return;
      }
      const index = Number(node.dataset.index);
      list.splice(index, 1);
      state.notice = 'Item removed from the editor. Click Save to publish the change.';
    }
    if (action === 'up' || action === 'down') {
      const list = getPath(state.draft, node.dataset.target);
      const index = Number(node.dataset.index);
      if (action === 'up') moveItem(list, index, -1);
      if (action === 'down') moveItem(list, index, 1);
    }
    if (action === 'inbox') {
      state.inbox = node.dataset.box;
      applyInboxPayload(await api(`/api/cms/inbox/${state.inbox}`));
      try {
        state.connectStats = await api('/api/cms/connect-stats');
      } catch {
        state.connectStats = null;
      }
      saveNav();
    }
    if (action === 'compose-email') {
      const result = await openEmailComposer({
        box: node.dataset.box || state.inbox,
        id: node.dataset.id || '',
        to: node.dataset.to || '',
        name: node.dataset.name || '',
        subject: node.dataset.subject || 'Message from MMR Rise'
      });
      if (result) {
        state.notice = result.message || 'Email sent.';
        state.error = '';
        if (!result.items) {
          try {
            applyInboxPayload(await api(`/api/cms/inbox/${state.inbox}`));
          } catch {
            /* ignore */
          }
        }
      }
    }
    if (action === 'new-campaign') {
      state.campaignId = '';
      state.campaignDraft = emptyCampaign();
      saveNav();
    }
    if (action === 'edit-campaign') {
      const item = (state.campaigns || []).find((entry) => entry.id === node.dataset.id);
      state.campaignId = node.dataset.id || '';
      state.campaignDraft = clone(item || emptyCampaign());
      saveNav();
    }
    if (action === 'back-campaigns') {
      state.campaignId = '';
      state.campaignDraft = null;
      saveNav();
    }
    if (action === 'save-campaign') {
      const draft = readCampaignDraftFromDom();
      const payload = {
        name: draft.name,
        subject: draft.subject,
        body: draft.body,
        audience: draft.audience,
        recipients: draft.recipients,
        attachments: draft.attachments,
        scheduledAt: draft.scheduledAt,
        status: draft.scheduledAt ? 'scheduled' : 'draft'
      };
      const result = draft.id
        ? await api(`/api/cms/campaigns/${encodeURIComponent(draft.id)}`, { method: 'PUT', body: JSON.stringify(payload) })
        : await api('/api/cms/campaigns', { method: 'POST', body: JSON.stringify(payload) });
      state.campaigns = result.items || [];
      state.campaignDraft = clone(result.campaign || emptyCampaign());
      state.campaignId = result.campaign?.id || '';
      state.notice = draft.scheduledAt ? 'Campaign saved and scheduled.' : 'Campaign saved as draft.';
      state.error = '';
      saveNav();
    }
    if (action === 'send-campaign-now') {
      const id = node.dataset.id || state.campaignId;
      if (!id) {
        state.error = 'Save the campaign before sending.';
      } else {
        if (state.campaignDraft) readCampaignDraftFromDom();
        const result = await api(`/api/cms/campaigns/${encodeURIComponent(id)}/send`, { method: 'POST', body: '{}' });
        state.campaigns = result.items || state.campaigns;
        if (result.campaign) {
          state.campaignDraft = clone(result.campaign);
          state.campaignId = result.campaign.id;
        }
        state.notice = result.message || 'Campaign sent.';
        state.error = '';
      }
    }
    if (action === 'delete-campaign') {
      const id = node.dataset.id || state.campaignId;
      if (id) {
        const ok = await confirmRemove(
          node.dataset.confirmMessage || 'Delete this campaign?',
          node.dataset.confirmLabel || 'Delete'
        );
        if (ok) {
          const result = await api(`/api/cms/campaigns/${encodeURIComponent(id)}`, { method: 'DELETE' });
          state.campaigns = result.items || [];
          state.campaignId = '';
          state.campaignDraft = null;
          state.notice = 'Campaign deleted.';
          state.error = '';
          saveNav();
        }
      }
    }
    if (action === 'process-due-campaigns') {
      const result = await api('/api/cms/campaigns/process-due', { method: 'POST', body: '{}' });
      const box = await api('/api/cms/campaigns');
      state.campaigns = box.items || [];
      state.notice = `Processed ${result.processed || 0} due campaign(s).`;
      state.error = '';
    }
    if (action === 'copy') {
      await navigator.clipboard.writeText(node.dataset.url);
      state.notice = 'Image address copied.';
    }
    if (action === 'open-media-picker') {
      const path = node.dataset.path;
      if (!path || !state.draft) {
        state.error = 'Could not open the media selector for that field.';
      } else {
        const selected = await openMediaPicker(path);
        if (selected) {
          syncMediaPath(path, selected);
          state.notice = 'Media selected. Click Save to publish it on the website.';
          state.error = '';
        }
      }
    }
    if (action === 'clear-media') {
      const path = node.dataset.path;
      if (path && state.draft) {
        syncMediaPath(path, '');
        state.notice = 'Media cleared. Click Save to publish the change.';
        state.error = '';
      }
    }
    if (action === 'remove-media-link') {
      const id = node.dataset.id;
      const message = node.dataset.confirmMessage || 'Remove this video/link from the library?';
      const label = node.dataset.confirmLabel || 'Remove';
      const ok = await confirmRemove(message, label);
      if (!ok) return;
      const result = await api(`/api/cms/media-links/${encodeURIComponent(id)}`, { method: 'DELETE' });
      state.media = result.items || await api('/api/cms/media');
      state.notice = 'Video / media link removed from the library.';
      state.error = '';
    }
    if (action === 'remove-media-file') {
      const name = node.dataset.name;
      const message = node.dataset.confirmMessage || 'Remove this image from the library?';
      const label = node.dataset.confirmLabel || 'Remove';
      const ok = await confirmRemove(message, label);
      if (!ok) return;
      if (!name) {
        state.error = 'Could not find that image.';
      } else {
        const result = await api(`/api/cms/media-files/${encodeURIComponent(name)}`, { method: 'DELETE' });
        state.media = result.items || await api('/api/cms/media');
        state.notice = 'Image removed from the library.';
        state.error = '';
      }
    }
    if (action === 'extract-youtube-thumb') {
      const index = Number(node.dataset.index);
      const item = state.draft?.items?.[index];
      const openKey = state.collection === 'courses'
        ? `course-${index}`
        : state.collection === 'services'
          ? `service-${index}`
          : `${state.collection}-${index}`;
      const saveLabel = VIEWS.find((item) => item[2] === `collection:${state.collection}`)?.[1] || state.collection;
      if (!item) {
        state.error = 'Could not find that record.';
      } else {
        const url = String(item.youtubeUrl || '').trim();
        if (!url) {
          state.error = 'Paste a YouTube link first, then extract the thumbnail.';
        } else {
          node.disabled = true;
          const result = await api('/api/cms/youtube-thumbnail', {
            method: 'POST',
            body: JSON.stringify({ url })
          });
          item.youtubeThumbnail = result.url;
          state.openEditors.add(openKey);
          state.notice = `YouTube thumbnail extracted and stored. Turn on “Show thumbnail on card” if you want it on cards, then Save ${saveLabel}.`;
          state.error = '';
          state.media = await api('/api/cms/media').catch(() => state.media);
        }
      }
    }
    if (action === 'extract-youtube-thumb-profile') {
      ensureProfileDraftShape();
      readInputs(document);
      const url = String(state.draft.youtubeUrl || '').trim();
      if (!url) {
        state.error = 'Paste a YouTube link first, then extract the thumbnail.';
      } else {
        node.disabled = true;
        const result = await api('/api/cms/youtube-thumbnail', {
          method: 'POST',
          body: JSON.stringify({ url })
        });
        state.draft.youtubeThumbnail = result.url;
        state.notice = 'YouTube thumbnail extracted and stored. Click Save Founder profile to publish.';
        state.error = '';
        state.media = await api('/api/cms/media').catch(() => state.media);
      }
    }
  } catch (error) {
    if (error.message !== 'unauthorized') state.error = error.message;
  }
  render();
  afterRender();
});

document.addEventListener('toggle', (event) => {
  const el = event.target;
  if (!(el instanceof HTMLDetailsElement) || !el.dataset.openKey) return;
  if (el.open) state.openEditors.add(el.dataset.openKey);
  else state.openEditors.delete(el.dataset.openKey);
}, true);

document.addEventListener('change', async (event) => {
  const input = event.target;
  if (input.hasAttribute('data-page-link-select')) {
    applyPageLinkSelection(input);
    return;
  }
  if (input.dataset.profileStatVisible != null && state.draft) {
    readInputs(document);
    ensureProfileDraftShape();
    const index = Number(input.dataset.profileStatVisible);
    if (state.draft.stats?.[index]) {
      state.draft.stats[index].visible = input.checked;
      const span = input.closest('label')?.querySelector('span');
      if (span) span.textContent = input.checked ? 'Shown on website' : 'Hidden on website';
      showNotice(input.checked
        ? 'Stat marked Shown. Click Save Founder profile to publish.'
        : 'Stat marked Hidden. Click Save Founder profile to publish.');
    }
    return;
  }
  if (input.hasAttribute('data-profile-show-youtube') && state.draft) {
    readInputs(document);
    state.draft.showYoutube = input.checked;
    showNotice(input.checked
      ? 'YouTube will show on About MMR. Click Save Founder profile.'
      : 'YouTube hidden on About MMR. Click Save Founder profile.');
    return;
  }
  if (input.hasAttribute('data-profile-use-youtube-thumb') && state.draft) {
    readInputs(document);
    state.draft.useYoutubeThumbnail = input.checked;
    const span = input.closest('label')?.querySelector('span');
    if (span) {
      span.textContent = input.checked
        ? 'Prefer YouTube thumbnail when no profile image'
        : 'Do not auto-use YouTube thumbnail';
    }
    showNotice('Thumbnail preference updated. Click Save Founder profile to publish.');
    return;
  }
  if (input.dataset.action === 'filter-enrollment-course') {
    state.enrollmentCourseFilter = input.value || 'all';
    render();
    afterRender();
    return;
  }
  if (input.matches('select.inbox-status') || input.dataset.action === 'inbox-status') {
    const box = input.dataset.box || state.inbox;
    const id = input.dataset.id;
    const status = input.value;
    if (!box || !id || !status) return;
    state.busy = true;
    state.error = '';
    try {
      const result = await api(`/api/cms/inbox/${box}/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: JSON.stringify({ status })
      });
      applyInboxPayload(result);
      state.notice = `Status updated to ${status}.`;
    } catch (error) {
      state.error = error.message;
      try {
        applyInboxPayload(await api(`/api/cms/inbox/${state.inbox}`));
      } catch {
        /* ignore reload failure */
      }
    } finally {
      state.busy = false;
      render();
      afterRender();
    }
    return;
  }
  if (input.dataset.blogPublished != null && state.draft) {
    readInputs(document);
    const index = Number(input.dataset.blogPublished);
    const item = state.draft.items?.[index];
    if (item) {
      item.published = input.checked;
      document.querySelectorAll(`[data-blog-published="${index}"]`).forEach((el) => {
        el.checked = input.checked;
        const span = el.closest('label')?.querySelector('span');
        if (!span) return;
        span.textContent = el.closest('.blog-form-meta')
          ? 'Published on website'
          : (input.checked ? 'Published' : 'Unpublished');
      });
      showNotice(input.checked
        ? 'Post marked Published. Click Save Blogs to update the website.'
        : 'Post marked Unpublished. Click Save Blogs to hide it on the website.');
    }
    return;
  }
  if (input.dataset.servicePublished != null && state.draft) {
    readInputs(document);
    const index = Number(input.dataset.servicePublished);
    const item = state.draft.items?.[index];
    if (item) {
      item.published = input.checked;
      document.querySelectorAll(`[data-service-published="${index}"]`).forEach((el) => {
        el.checked = input.checked;
        const span = el.closest('label')?.querySelector('span');
        if (!span) return;
        span.textContent = el.closest('.blog-form-meta')
          ? 'Published on website'
          : (input.checked ? 'Published' : 'Unpublished');
      });
      showNotice(input.checked
        ? 'Service marked Published. Click Save Services to update the website.'
        : 'Service marked Unpublished. Click Save Services to hide it on the website.');
    }
    return;
  }
  if (input.dataset.catalogPublished != null && state.draft) {
    readInputs(document);
    const index = Number(input.dataset.catalogPublished);
    const item = state.draft.items?.[index];
    const label = VIEWS.find((entry) => entry[2] === `collection:${state.collection}`)?.[1] || 'Catalog';
    if (item) {
      item.published = input.checked;
      document.querySelectorAll(`[data-catalog-published="${index}"]`).forEach((el) => {
        el.checked = input.checked;
        const span = el.closest('label')?.querySelector('span');
        if (!span) return;
        span.textContent = el.closest('.blog-form-meta')
          ? 'Published on website'
          : (input.checked ? 'Published' : 'Unpublished');
      });
      showNotice(input.checked
        ? `Record marked Published. Click Save ${label} to update the website.`
        : `Record marked Unpublished. Click Save ${label} to hide it on the website.`);
    }
    return;
  }
  if (input.dataset.catalogShowYoutube != null && state.draft) {
    readInputs(document);
    const index = Number(input.dataset.catalogShowYoutube);
    const item = state.draft.items?.[index];
    const label = VIEWS.find((entry) => entry[2] === `collection:${state.collection}`)?.[1] || 'Catalog';
    if (item) {
      item.showYoutube = input.checked;
      document.querySelectorAll(`[data-catalog-show-youtube="${index}"]`).forEach((el) => {
        el.checked = input.checked;
        const span = el.closest('label')?.querySelector('span');
        if (span) {
          const text = span.textContent || '';
          const target = text.replace(/^Show |^Hide /, '') || 'website';
          span.textContent = `${input.checked ? 'Show' : 'Hide'} ${target}`;
        }
      });
      showNotice(input.checked
        ? `YouTube set to Show. Click Save ${label} to update the website.`
        : `YouTube set to Hide. Click Save ${label} to update the website.`);
    }
    return;
  }
  if (input.dataset.catalogUseYoutubeThumb != null && state.draft) {
    readInputs(document);
    const index = Number(input.dataset.catalogUseYoutubeThumb);
    const item = state.draft.items?.[index];
    const label = VIEWS.find((entry) => entry[2] === `collection:${state.collection}`)?.[1] || 'Catalog';
    if (item) {
      item.useYoutubeThumbnail = input.checked;
      document.querySelectorAll(`[data-catalog-use-youtube-thumb="${index}"]`).forEach((el) => {
        el.checked = input.checked;
        const span = el.closest('label')?.querySelector('span');
        if (span) {
          const text = span.textContent || '';
          const target = text.replace(/^Show thumbnail on |^Hide thumbnail on /, '') || 'cards';
          span.textContent = `${input.checked ? 'Show' : 'Hide'} thumbnail on ${target}`;
        }
      });
      showNotice(input.checked
        ? `YouTube thumbnail will show on cards. Extract it first if needed, then Save ${label}.`
        : `YouTube thumbnail hidden on cards. Click Save ${label}.`);
    }
    return;
  }
  if (input.dataset.coursePublished != null && state.draft) {
    readInputs(document);
    const index = Number(input.dataset.coursePublished);
    const item = state.draft.items?.[index];
    if (item) {
      item.published = input.checked;
      document.querySelectorAll(`[data-course-published="${index}"]`).forEach((el) => {
        el.checked = input.checked;
        const span = el.closest('label')?.querySelector('span');
        if (!span) return;
        span.textContent = el.closest('.blog-form-meta')
          ? 'Published on website'
          : (input.checked ? 'Published' : 'Unpublished');
      });
      showNotice(input.checked
        ? 'Course marked Published. Click Save Courses to update the website.'
        : 'Course marked Unpublished. Click Save Courses to hide it on the website.');
    }
    return;
  }
  if (input.dataset.courseShowYoutube != null && state.draft) {
    readInputs(document);
    const index = Number(input.dataset.courseShowYoutube);
    const item = state.draft.items?.[index];
    if (item) {
      item.showYoutube = input.checked;
      document.querySelectorAll(`[data-course-show-youtube="${index}"]`).forEach((el) => {
        el.checked = input.checked;
        const span = el.closest('label')?.querySelector('span');
        if (span) span.textContent = input.checked ? 'Show YouTube on course card video' : 'Hide YouTube on course card video';
      });
      showNotice(input.checked
        ? 'YouTube set to Show on course cards. Click Save Courses to update the website.'
        : 'YouTube set to Hide on course cards. Click Save Courses to update the website.');
    }
    return;
  }
  if (input.dataset.courseUseYoutubeThumb != null && state.draft) {
    readInputs(document);
    const index = Number(input.dataset.courseUseYoutubeThumb);
    const item = state.draft.items?.[index];
    if (item) {
      item.useYoutubeThumbnail = input.checked;
      document.querySelectorAll(`[data-course-use-youtube-thumb="${index}"]`).forEach((el) => {
        el.checked = input.checked;
        const span = el.closest('label')?.querySelector('span');
        if (span) span.textContent = input.checked ? 'Show thumbnail on course cards' : 'Hide thumbnail on course cards';
      });
      showNotice(input.checked
        ? 'YouTube thumbnail will show on course cards. Extract it first if needed, then Save Courses.'
        : 'YouTube thumbnail hidden on course cards. Card image will be used instead. Click Save Courses.');
    }
    return;
  }
  if (input.dataset.courseShowPrice != null && state.draft) {
    readInputs(document);
    const index = Number(input.dataset.courseShowPrice);
    const item = state.draft.items?.[index];
    if (item) {
      item.showPrice = input.checked;
      document.querySelectorAll(`[data-course-show-price="${index}"]`).forEach((el) => {
        el.checked = input.checked;
        const span = el.closest('label')?.querySelector('span');
        if (span) span.textContent = input.checked ? 'Show price' : 'Hide price';
      });
      showNotice(input.checked
        ? 'Price will show on the website. Click Save Courses.'
        : 'Price hidden on the website. Click Save Courses.');
    }
    return;
  }
  if (input.dataset.courseShowFree != null && state.draft) {
    readInputs(document);
    const index = Number(input.dataset.courseShowFree);
    const item = state.draft.items?.[index];
    if (item) {
      item.showFree = input.checked;
      document.querySelectorAll(`[data-course-show-free="${index}"]`).forEach((el) => {
        el.checked = input.checked;
        const span = el.closest('label')?.querySelector('span');
        if (span) span.textContent = input.checked ? 'Show FREE label' : 'Hide FREE label';
      });
      showNotice(input.checked
        ? 'FREE label will show on the website. Click Save Courses.'
        : 'FREE label hidden on the website. Click Save Courses.');
    }
    return;
  }
  if (input.dataset.upload && state.draft && input.files?.[0]) {
    try {
      const uploaded = await upload(input.files[0]);
      syncMediaPath(input.dataset.upload, uploaded.url);
      state.notice = 'Image uploaded. Save the page to publish it.';
      render();
    } catch (error) {
      state.error = error.message;
      render();
    }
  }
  if (input.dataset.uploadLibrary && input.files?.[0]) {
    try {
      await upload(input.files[0]);
      state.media = await api('/api/cms/media');
      state.notice = 'File uploaded to the library. You can attach it in emails and campaigns.';
      render();
    } catch (error) {
      state.error = error.message;
      render();
    }
  }
});

boot();
