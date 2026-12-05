import fs from 'fs';
import path from 'path';

const cache = new Map();
const pendingWrites = new Map();

function keyFor(dataDir, filename) {
  return path.join(dataDir, filename);
}

function flushKey(key) {
  const entry = pendingWrites.get(key);
  if (!entry) return;
  clearTimeout(entry.timer);
  pendingWrites.delete(key);
  const tmp = `${key}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(entry.data, null, 2));
  fs.renameSync(tmp, key);
  try {
    const stat = fs.statSync(key);
    cache.set(key, { mtimeMs: stat.mtimeMs, value: entry.data });
  } catch {
    cache.set(key, { mtimeMs: Date.now(), value: entry.data });
  }
}

export function flushJsonCache(dataDir, filename) {
  if (filename) flushKey(keyFor(dataDir, filename));
  else {
    for (const key of [...pendingWrites.keys()]) {
      if (!dataDir || key.startsWith(dataDir + path.sep) || key === dataDir) flushKey(key);
    }
  }
}

export function readJsonCached(dataDir, filename, fallback = null) {
  const key = keyFor(dataDir, filename);
  if (pendingWrites.has(key)) return pendingWrites.get(key).data;
  try {
    const stat = fs.statSync(key);
    const hit = cache.get(key);
    if (hit && hit.mtimeMs === stat.mtimeMs) return hit.value;
    const value = JSON.parse(fs.readFileSync(key, 'utf8'));
    cache.set(key, { mtimeMs: stat.mtimeMs, value });
    return value;
  } catch {
    cache.delete(key);
    return fallback;
  }
}

export function writeJsonCached(dataDir, filename, data, options = {}) {
  const key = keyFor(dataDir, filename);
  const deferMs = Math.max(0, Number(options.deferMs) || 0);
  cache.set(key, { mtimeMs: -1, value: data });

  if (deferMs > 0) {
    const existing = pendingWrites.get(key);
    if (existing) clearTimeout(existing.timer);
    const timer = setTimeout(() => flushKey(key), deferMs);
    if (typeof timer.unref === 'function') timer.unref();
    pendingWrites.set(key, { timer, data });
    return;
  }

  if (pendingWrites.has(key)) {
    clearTimeout(pendingWrites.get(key).timer);
    pendingWrites.delete(key);
  }
  const tmp = `${key}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2));
  fs.renameSync(tmp, key);
  try {
    const stat = fs.statSync(key);
    cache.set(key, { mtimeMs: stat.mtimeMs, value: data });
  } catch {
    cache.set(key, { mtimeMs: Date.now(), value: data });
  }
}

export function invalidateJsonCache(dataDir, filename) {
  const key = keyFor(dataDir, filename);
  if (pendingWrites.has(key)) {
    clearTimeout(pendingWrites.get(key).timer);
    pendingWrites.delete(key);
  }
  cache.delete(key);
}
