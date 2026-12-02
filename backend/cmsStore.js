import fs from 'fs';
import path from 'path';
import { seedCms } from './cmsSeed.js';

const FILE_NAME = 'cms.json';

let memory = null;
let etag = '"cms-0"';
let dataDirRef = '';

function filePath(dataDir) {
  return path.join(dataDir, FILE_NAME);
}

function stamp() {
  etag = `"cms-${memory.revision || 0}"`;
}

function fillMissing(target, source) {
  if (!source || typeof source !== 'object' || Array.isArray(source)) return false;
  if (!target || typeof target !== 'object' || Array.isArray(target)) return false;
  let changed = false;
  for (const key of Object.keys(source)) {
    if (target[key] === undefined || target[key] === null) {
      target[key] = source[key];
      changed = true;
    } else if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key]) && typeof target[key] === 'object' && !Array.isArray(target[key])) {
      if (fillMissing(target[key], source[key])) changed = true;
    }
  }
  return changed;
}

function persist() {
  const target = filePath(dataDirRef);
  const tmp = `${target}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(memory, null, 2));
  fs.renameSync(tmp, target);
  stamp();
}

export function loadCms(dataDir) {
  dataDirRef = dataDir;
  const target = filePath(dataDir);
  if (!fs.existsSync(target)) {
    memory = seedCms();
    fs.writeFileSync(target, JSON.stringify(memory, null, 2));
  } else {
    memory = JSON.parse(fs.readFileSync(target, 'utf8'));
  }
  if (!memory.revision) memory.revision = 1;
  const seed = seedCms();
  let changed = false;
  if (!memory.site) {
    memory.site = seed.site;
    changed = true;
  } else if (fillMissing(memory.site, seed.site)) changed = true;
  if (!memory.menus) {
    memory.menus = seed.menus;
    changed = true;
  } else if (fillMissing(memory.menus, seed.menus)) changed = true;
  if (Array.isArray(memory.menus?.header) && !memory.menus.header.some((item) => item && (item.path === '/blog' || item.id === 'blog'))) {
    const blogItem = { id: 'blog', label: 'Blog', path: '/blog', visible: true, children: [] };
    const faqAt = memory.menus.header.findIndex((item) => item && (item.path === '/faq' || item.id === 'faq'));
    if (faqAt >= 0) memory.menus.header.splice(faqAt, 0, blogItem);
    else memory.menus.header.push(blogItem);
    changed = true;
  }
  if (Array.isArray(memory.menus?.footer)) {
    const company = memory.menus.footer.find((column) => column && (column.id === 'company' || column.title === 'Company: MMR Rise'));
    if (company && Array.isArray(company.links) && !company.links.some((link) => link && link.path === '/blog')) {
      const contactAt = company.links.findIndex((link) => link && link.path === '/contact');
      const blogLink = { label: 'Blog', path: '/blog', visible: true };
      if (contactAt >= 0) company.links.splice(contactAt, 0, blogLink);
      else company.links.push(blogLink);
      changed = true;
    }
  }
  if (!memory.pages) {
    memory.pages = seed.pages;
    changed = true;
  } else {
    for (const slug of Object.keys(seed.pages)) {
      if (!memory.pages[slug]) {
        memory.pages[slug] = seed.pages[slug];
        changed = true;
      } else if (fillMissing(memory.pages[slug], seed.pages[slug])) changed = true;
    }
  }
  if (changed) persist();
  stamp();
  return memory;
}

function ready(dataDir) {
  if (!memory || dataDirRef !== dataDir) loadCms(dataDir);
  return memory;
}

export function publicPayload(dataDir) {
  const state = ready(dataDir);
  return {
    etag,
    body: {
      revision: state.revision,
      site: state.site,
      menus: state.menus,
      pages: state.pages
    }
  };
}

export function fullState(dataDir) {
  return ready(dataDir);
}

function commit(dataDir, mutator) {
  const state = ready(dataDir);
  mutator(state);
  state.revision = (state.revision || 1) + 1;
  persist();
  return state;
}

export function replaceSite(dataDir, site) {
  return commit(dataDir, (state) => {
    state.site = site;
  }).site;
}

export function replaceMenus(dataDir, menus) {
  return commit(dataDir, (state) => {
    state.menus = menus;
  }).menus;
}

export function upsertPage(dataDir, slug, page) {
  return commit(dataDir, (state) => {
    state.pages[slug] = page;
  }).pages[slug];
}

export function removePage(dataDir, slug) {
  const state = ready(dataDir);
  const current = state.pages[slug];
  if (!current) return { error: 'Page not found', status: 404 };
  if (current.builtin) return { error: 'Built-in pages stay in the website. Edit their content instead of deleting them.', status: 400 };
  commit(dataDir, (draft) => {
    delete draft.pages[slug];
  });
  return { ok: true };
}
