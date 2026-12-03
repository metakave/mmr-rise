const state = {
  token: sessionStorage.getItem('mmr_cms_token') || '',
  view: 'menus',
  bundle: null,
  draft: null,
  pageSlug: 'home',
  collection: 'services',
  inbox: 'contacts',
  inboxItems: [],
  media: [],
  notice: '',
  error: '',
  busy: false,
  password: '',
  scrollToEnd: false,
  openEditors: new Set(),
  courseCategories: []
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
  'speaking', 'media', 'contact', 'faq', 'about-mmr', 'about-rise', 'techrise',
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
    inbox: state.inbox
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
  } catch {
    sessionStorage.removeItem(NAV_KEY);
  }
}

async function ensureCollection(name) {
  if (!state.bundle.collections) state.bundle.collections = {};
  if (state.bundle.collections[name] != null) return state.bundle.collections[name];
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
    const raw = clone(await ensureCollection(state.collection));
    state.draft = Array.isArray(raw) ? { items: raw } : raw;
    if (state.collection === 'courses') {
      state.courseCategories = normalizeCourseCategoryList(await ensureCollection('course-categories'));
    }
  } else if (state.view === 'inbox') {
    const box = await api(`/api/cms/inbox/${state.inbox}`);
    state.inboxItems = box.items || [];
  } else if (state.view === 'images') {
    state.media = await api('/api/cms/media');
  }
}

const VIEWS = [
  ['content', 'Menus', 'menus'],
  ['content', 'Site & buttons', 'site'],
  ['content', 'Pages', 'pages'],
  ['content', 'Blogs', 'collection:blogs'],
  ['catalog', 'Services', 'collection:services'],
  ['catalog', 'Courses', 'collection:courses'],
  ['catalog', 'Speaking topics', 'collection:speaking'],
  ['catalog', 'Media items', 'collection:media'],
  ['catalog', 'FAQs', 'collection:faqs'],
  ['catalog', 'Coaching products', 'collection:products'],
  ['catalog', 'Training programs', 'collection:training-portfolio'],
  ['catalog', 'Founder profile', 'collection:profile'],
  ['library', 'Images', 'images'],
  ['inbox', 'Messages & bookings', 'inbox']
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
  let current = root;
  for (let i = 0; i < parts.length - 1; i += 1) current = current[parts[i]];
  current[parts[parts.length - 1]] = value;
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

function isImageField(key, value) {
  if (typeof value !== 'string') return false;
  return /(logo|image|portrait|photo|^src$)/i.test(String(key)) || value.startsWith('/uploads/') || /\.(png|jpe?g|webp|gif|svg)(\?.*)?$/i.test(value);
}

function fieldControl(path, value, key) {
  if (typeof value === 'boolean') {
    return `<label class="row"><input type="checkbox" data-path="${esc(path)}" ${value ? 'checked' : ''}> ${esc(labelOf(key))}</label>`;
  }
  if (typeof value === 'number') {
    return `<label>${esc(labelOf(key))}<input class="field" type="number" data-path="${esc(path)}" value="${esc(value)}"></label>`;
  }
  if (typeof value === 'string' && isImageField(key, value)) {
    return `<label>${esc(labelOf(key))}
      <input class="field" data-path="${esc(path)}" value="${esc(value)}" placeholder="logo.png or /uploads/photo.jpg">
      <input type="file" accept="image/*" data-upload="${esc(path)}" style="margin-top:6px">
    </label>${value ? `<img src="${esc(value)}" alt="" style="height:64px;margin-top:8px;border-radius:8px">` : ''}`;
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
    return `<div class="card"><div class="muted">${esc(labelOf(key))}</div><div class="grid-2">
      <label>Button text<input class="field" data-path="${esc(path)}.label" value="${esc(value.label)}"></label>
      <label>Link<input class="field" data-path="${esc(path)}.${hrefKey}" value="${esc(value[hrefKey] || '')}" placeholder="/contact or https://"></label>
    </div></div>`;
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

function menuEditor() {
  const menus = state.draft;
  const header = (menus.header || []).map((item, index) => `<details class="card" open>
    <summary>${esc(item.label || 'Menu item')}</summary>
    <div class="stack" style="margin-top:10px">
      <div class="grid-2">
        <label>Label<input class="field" data-path="header.${index}.label" value="${esc(item.label || '')}"></label>
        <label>Link<input class="field" data-path="header.${index}.path" value="${esc(item.path || '')}" placeholder="/services or leave empty for a dropdown"></label>
      </div>
      <label class="row"><input type="checkbox" data-path="header.${index}.visible" ${item.visible !== false ? 'checked' : ''}> Show in the menu</label>
      <div class="muted">Dropdown links</div>
      ${(item.children || []).map((child, childIndex) => `<div class="card">
        <div class="grid-2">
          <label>Label<input class="field" data-path="header.${index}.children.${childIndex}.label" value="${esc(child.label || '')}"></label>
          <label>Link<input class="field" data-path="header.${index}.children.${childIndex}.path" value="${esc(child.path || '')}"></label>
        </div>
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
      ${(col.links || []).map((link, linkIndex) => `<div class="row">
        <input class="field" data-path="footer.${index}.links.${linkIndex}.label" value="${esc(link.label || '')}" placeholder="Label">
        <input class="field" data-path="footer.${index}.links.${linkIndex}.path" value="${esc(link.path || '')}" placeholder="/page">
        ${removeButton('Remove', `footer.${index}.links`, linkIndex, 'Remove this footer link? Click Save menus afterwards to update the website.')}
      </div>`).join('')}
      <div class="row">
        <button type="button" class="btn ghost small" data-action="add-footer-link" data-index="${index}">Add link</button>
        ${removeButton('Remove column', 'footer', index, 'Remove this footer column and all of its links? Click Save menus afterwards to update the website.')}
      </div>
    </div>
  </details>`).join('');

  return `${toolbar('Menus', 'Change the header and footer. Hidden items stay saved but do not show on the website.')}
    <div class="row" style="margin-bottom:12px">
      <button class="btn accent" data-action="save-menus">Save menus</button>
      <button class="btn ghost" data-action="add-header">Add header item</button>
      <button class="btn ghost" data-action="add-footer">Add footer column</button>
    </div>
    <h3>Header</h3>${header}<h3>Footer</h3>${footer}`;
}

function pageHref(slug) {
  if (slug === 'home') return '/';
  if (slug === 'payment') return '/payment/success';
  return `/${slug}`;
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
      <strong>${esc(page.hero?.title || page.title || page.seoTitle || slug)}</strong>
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
  const blocks = page.layout === 'blocks' ? blockEditor(page.blocks || [], 'blocks') : '';
  const body = page.layout === 'blocks'
    ? ''
    : editorHtml(Object.fromEntries(Object.entries(page).filter(([key]) => !['extraBlocks', 'seoTitle', 'seoDescription', 'builtin', 'layout', 'slug'].includes(key))), '', 'page');
  return `${toolbar(page.hero?.title || slug, `Address: ${pageHref(slug)}`)}
    <div class="row" style="margin-bottom:12px">
      <button class="btn accent" data-action="save-page">Save page</button>
      <a class="btn ghost" href="${esc((state.bundle.publicSiteUrl || 'http://localhost:4200') + pageHref(slug))}" target="_blank" rel="noopener">Open on website</a>
      <button class="btn ghost" data-action="back-pages">All pages</button>
      ${page.builtin ? '' : '<button type="button" class="btn danger" data-action="delete-page" data-confirm-message="Delete this custom page permanently? This cannot be undone." data-confirm-label="Delete page">Delete page</button>'}
    </div>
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
  return editorHtml(rest, `items.${index}`, String(index));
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
        ${courseFields(item, index)}
        ${removeButton('Remove record', 'items', index, 'Remove this course? Click Save afterwards to update the website.')}
      </div>
    </details>
  </div>`;
}

function youtubeMediaInputs(index, item, kind) {
  const youtubeUrl = String(item.youtubeUrl || '');
  const youtubeThumbnail = String(item.youtubeThumbnail || '');
  const showYoutube = item.showYoutube === true;
  const useYoutubeThumbnail = item.useYoutubeThumbnail === true;
  const showAttr = kind === 'service' ? 'data-service-show-youtube' : 'data-course-show-youtube';
  const thumbAttr = kind === 'service' ? 'data-service-use-youtube-thumb' : 'data-course-use-youtube-thumb';
  const heroHint = kind === 'service' ? 'services detail hero' : 'course card video';
  const cardHint = kind === 'service' ? 'homepage service cards' : 'course cards';
  return `<div class="card stack" style="padding:12px">
    <label class="blog-toggle" title="When shown, the YouTube video appears on the website">
      <input type="checkbox" data-path="items.${index}.showYoutube" ${showAttr}="${index}" ${showYoutube ? 'checked' : ''}>
      <span>${showYoutube ? `Show YouTube on ${heroHint}` : `Hide YouTube on ${heroHint}`}</span>
    </label>
    <label>YouTube video link
      <span class="muted">Paste a full YouTube URL. Shown only when the toggle above is on.</span>
      <input class="field" data-path="items.${index}.youtubeUrl" value="${esc(youtubeUrl)}" placeholder="https://www.youtube.com/watch?v=...">
    </label>
    <div class="row" style="flex-wrap:wrap;gap:8px;align-items:center">
      <button type="button" class="btn ghost small" data-action="extract-youtube-thumb" data-index="${index}">Extract thumbnail</button>
      <span class="muted">Stores the YouTube cover image in the library</span>
    </div>
    <label class="blog-toggle" title="When shown, cards use the extracted YouTube thumbnail">
      <input type="checkbox" data-path="items.${index}.useYoutubeThumbnail" ${thumbAttr}="${index}" ${useYoutubeThumbnail ? 'checked' : ''}>
      <span>${useYoutubeThumbnail ? `Show thumbnail on ${cardHint}` : `Hide thumbnail on ${cardHint}`}</span>
    </label>
    <label>Stored YouTube thumbnail
      <input class="field" data-path="items.${index}.youtubeThumbnail" value="${esc(youtubeThumbnail)}" placeholder="/uploads/youtube-thumb.jpg" readonly>
      ${youtubeThumbnail ? `<img src="${esc(youtubeThumbnail)}" alt="" style="height:72px;margin-top:8px;border-radius:8px;object-fit:cover">` : '<span class="muted">No thumbnail extracted yet.</span>'}
    </label>
  </div>`;
}

function serviceImageInputs(index, item) {
  const card = String(item.image || '');
  const hero = String(item.heroImage || '');
  return `<div class="grid-2">
    <label>Card image
      <span class="muted">Homepage service cards</span>
      <input class="field" data-path="items.${index}.image" value="${esc(card)}" placeholder="/uploads/card.jpg">
      <input type="file" accept="image/*" data-upload="items.${index}.image" style="margin-top:6px">
      ${card ? `<img src="${esc(card)}" alt="" style="height:72px;margin-top:8px;border-radius:8px;object-fit:cover">` : ''}
    </label>
    <label>Hero image
      <span class="muted">Services detail section</span>
      <input class="field" data-path="items.${index}.heroImage" value="${esc(hero)}" placeholder="/uploads/hero.jpg">
      <input type="file" accept="image/*" data-upload="items.${index}.heroImage" style="margin-top:6px">
      ${hero ? `<img src="${esc(hero)}" alt="" style="height:72px;margin-top:8px;border-radius:8px;object-fit:cover">` : ''}
    </label>
  </div>
  ${youtubeMediaInputs(index, item, 'service')}`;
}

function courseMediaInputs(index, item) {
  const card = String(item.image || '');
  return `<div class="grid-2">
    <label>Card image
      <span class="muted">Course cards on the website</span>
      <input class="field" data-path="items.${index}.image" value="${esc(card)}" placeholder="/uploads/course.jpg">
      <input type="file" accept="image/*" data-upload="items.${index}.image" style="margin-top:6px">
      ${card ? `<img src="${esc(card)}" alt="" style="height:72px;margin-top:8px;border-radius:8px;object-fit:cover">` : ''}
    </label>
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
          <span class="muted">${esc(item.date || '')}${item.slug ? ` · /blog/${esc(item.slug)}` : ''}</span>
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
    return `<div class="card blog-card">
      <div class="blog-list-row">
        <div class="blog-list-main">
          <strong>${esc(item.title || 'Untitled')}</strong>
          <span class="muted">${esc(item.badge || '')}${item.id ? ` · #${esc(item.id)}` : ''}</span>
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
          ${serviceImageInputs(index, item)}
          ${serviceFields(item, index)}
          ${removeButton('Remove record', 'items', index, 'Remove this service? Click Save afterwards to update the website.')}
        </div>
      </details>
    </div>`;
  }).join('');
  return `${toolbar('Services', 'Publish toggles website visibility. Upload card/hero images, paste a YouTube link for the hero, and optionally extract a thumbnail for homepage cards. Save, then refresh the website.')}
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

function collectionEditor() {
  if (state.collection === 'blogs') return blogCollectionEditor();
  if (state.collection === 'services') return servicesCollectionEditor();
  if (state.collection === 'courses') return coursesCollectionEditor();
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
  const tiles = state.media.map((file) => `<div class="card"><img src="${esc(file.url)}" alt="" style="width:100%;height:120px;object-fit:contain;background:#f7f9fc"><div class="muted">${esc(file.url)}</div><button class="btn ghost small" data-action="copy" data-url="${esc(file.url)}">Copy address</button></div>`).join('');
  return `${toolbar('Images', 'Upload a logo, portrait, or section image, then paste the address into any image field.')}
    <label class="card">Upload image<input type="file" accept="image/*" data-upload-library></label>
    <div class="pages">${tiles || '<p class="note">No uploads yet. The website still uses logo.png and mukhlasur-rahaman.jpg from the public site.</p>'}</div>`;
}

function inboxView() {
  const boxes = ['contacts', 'bookings', 'enrollments', 'orders', 'newsletter', 'speaking-requests'];
  const tabs = boxes.map((box) => `<button class="btn ${state.inbox === box ? 'accent' : 'ghost'} small" data-action="inbox" data-box="${box}">${esc(labelOf(box))}</button>`).join('');
  const rows = state.inboxItems.map((item) => {
    const bits = ['id', 'name', 'clientName', 'studentName', 'email', 'clientEmail', 'subject', 'status', 'createdAt', 'date', 'title'].filter((key) => item[key]);
    return `<tr>${bits.map((key) => `<td><strong>${esc(labelOf(key))}:</strong> ${esc(item[key])}</td>`).join('')}</tr>`;
  }).join('');
  return `${toolbar('Messages & bookings', 'Incoming forms. This list is read-only so a click cannot change a booking by accident.')}
    <div class="inbox-tabs">${tabs}</div>
    <div class="card" style="overflow:auto"><table>${rows || '<tr><td>Nothing here yet.</td></tr>'}</table></div>`;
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
      if (!['menus', 'site', 'pages', 'page', 'collection', 'images', 'inbox'].includes(state.view)) {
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
  if (document.getElementById('cms-confirm')) return;
  const node = event.target.closest('[data-action]');
  if (!node || !state.bundle) return;
  if (node.tagName === 'FORM') return;
  const action = node.dataset.action;
  if (['save-menus', 'save-site', 'save-page', 'save-collection', 'add-header', 'add-footer', 'add-child', 'add-footer-link', 'add-string', 'add-object', 'add-block', 'add-collection-item', 'remove', 'up', 'down', 'extract-youtube-thumb', 'add-course-category', 'remove-course-category'].includes(action)) {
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
        const raw = clone(await ensureCollection(state.collection));
        state.draft = Array.isArray(raw) ? { items: raw } : raw;
        if (state.collection === 'courses') {
          state.courseCategories = normalizeCourseCategoryList(clone(await ensureCollection('course-categories')));
        }
      } else if (view === 'images') {
        state.view = 'images';
        state.media = await api('/api/cms/media');
      } else if (view === 'inbox') {
        state.view = 'inbox';
        const box = await api(`/api/cms/inbox/${state.inbox}`);
        state.inboxItems = box.items || [];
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
      state.draft = clone(saved.page);
      state.notice = 'Page saved.';
    }
    if (action === 'save-collection') {
      const items = Array.isArray(state.draft?.items) ? state.draft.items : state.draft;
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
      state.draft = Array.isArray(saved.items) ? { items: clone(saved.items) } : clone(saved.items);
      state.notice = state.collection === 'courses' ? 'Courses and categories saved.' : 'Catalog saved.';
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
          published: true,
          views: 0
        });
        state.notice = 'Service added at the bottom. Upload images or add a YouTube link, then click Save.';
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
      const box = await api(`/api/cms/inbox/${state.inbox}`);
      state.inboxItems = box.items || [];
      saveNav();
    }
    if (action === 'copy') {
      await navigator.clipboard.writeText(node.dataset.url);
      state.notice = 'Image address copied.';
    }
    if (action === 'extract-youtube-thumb') {
      const index = Number(node.dataset.index);
      const item = state.draft?.items?.[index];
      const openKey = state.collection === 'courses' ? `course-${index}` : `service-${index}`;
      const saveLabel = state.collection === 'courses' ? 'Save Courses' : 'Save Services';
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
          state.notice = `YouTube thumbnail extracted and stored. Turn on “Show thumbnail on card” if you want it on cards, then ${saveLabel}.`;
          state.error = '';
          state.media = await api('/api/cms/media').catch(() => state.media);
        }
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
  if (input.dataset.serviceShowYoutube != null && state.draft) {
    readInputs(document);
    const index = Number(input.dataset.serviceShowYoutube);
    const item = state.draft.items?.[index];
    if (item) {
      item.showYoutube = input.checked;
      document.querySelectorAll(`[data-service-show-youtube="${index}"]`).forEach((el) => {
        el.checked = input.checked;
        const span = el.closest('label')?.querySelector('span');
        if (span) span.textContent = input.checked ? 'Show YouTube on hero' : 'Hide YouTube on hero';
      });
      showNotice(input.checked
        ? 'YouTube set to Show on hero. Click Save Services to update the website.'
        : 'YouTube set to Hide on hero. Click Save Services to update the website.');
    }
    return;
  }
  if (input.dataset.serviceUseYoutubeThumb != null && state.draft) {
    readInputs(document);
    const index = Number(input.dataset.serviceUseYoutubeThumb);
    const item = state.draft.items?.[index];
    if (item) {
      item.useYoutubeThumbnail = input.checked;
      document.querySelectorAll(`[data-service-use-youtube-thumb="${index}"]`).forEach((el) => {
        el.checked = input.checked;
        const span = el.closest('label')?.querySelector('span');
        if (span) span.textContent = input.checked ? 'Show thumbnail on card' : 'Hide thumbnail on card';
      });
      showNotice(input.checked
        ? 'YouTube thumbnail will show on the homepage card. Extract it first if needed, then Save Services.'
        : 'YouTube thumbnail hidden on the homepage card. Card image will be used instead. Click Save Services.');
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
      setPath(state.draft, input.dataset.upload, uploaded.url);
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
      state.notice = 'Image uploaded.';
      render();
    } catch (error) {
      state.error = error.message;
      render();
    }
  }
});

boot();
