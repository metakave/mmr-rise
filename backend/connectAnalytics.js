import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_FILE = path.join(__dirname, 'data', 'connect-analytics.json');

const ALLOWED_EVENTS = new Set([
  'page_view',
  'tab_message',
  'tab_booking',
  'message_submit',
  'booking_submit'
]);

let memory = null;
let writeTimer = null;

function emptyState() {
  return {
    totals: {
      page_view: 0,
      tab_message: 0,
      tab_booking: 0,
      message_submit: 0,
      booking_submit: 0
    },
    daily: {},
    recent: []
  };
}

function readState() {
  if (memory) return memory;
  try {
    if (!fs.existsSync(DATA_FILE)) {
      memory = emptyState();
      return memory;
    }
    const raw = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    const base = emptyState();
    memory = {
      totals: { ...base.totals, ...(raw.totals || {}) },
      daily: raw.daily && typeof raw.daily === 'object' ? raw.daily : {},
      recent: Array.isArray(raw.recent) ? raw.recent : []
    };
    return memory;
  } catch {
    memory = emptyState();
    return memory;
  }
}

function flushState() {
  if (!memory) return;
  if (writeTimer) {
    clearTimeout(writeTimer);
    writeTimer = null;
  }
  const tmp = `${DATA_FILE}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(memory, null, 2));
  fs.renameSync(tmp, DATA_FILE);
}

function scheduleWrite() {
  if (writeTimer) clearTimeout(writeTimer);
  writeTimer = setTimeout(() => {
    writeTimer = null;
    try {
      flushState();
    } catch (err) {
      console.warn('connect-analytics write skipped:', err.message);
    }
  }, 500);
  if (typeof writeTimer.unref === 'function') writeTimer.unref();
}

function dayKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function trackConnectEvent(event, meta = {}) {
  const name = String(event || '').trim();
  if (!ALLOWED_EVENTS.has(name)) {
    return { error: `Unknown event. Use: ${[...ALLOWED_EVENTS].join(', ')}` };
  }
  const state = readState();
  const stamp = new Date().toISOString();
  const day = dayKey();
  state.totals[name] = (state.totals[name] || 0) + 1;
  if (!state.daily[day]) {
    state.daily[day] = {
      page_view: 0,
      tab_message: 0,
      tab_booking: 0,
      message_submit: 0,
      booking_submit: 0
    };
  }
  state.daily[day][name] = (state.daily[day][name] || 0) + 1;
  state.recent.unshift({
    event: name,
    at: stamp,
    source: String(meta.source || 'connect').trim() || 'connect',
    label: String(meta.label || '').trim()
  });
  if (state.recent.length > 40) state.recent.length = 40;
  scheduleWrite();
  return { ok: true, totals: state.totals };
}

export function getConnectStats() {
  const state = readState();
  const views = state.totals.page_view || 0;
  const messages = state.totals.message_submit || 0;
  const bookings = state.totals.booking_submit || 0;
  const conversions = messages + bookings;
  const rate = views > 0 ? Math.round((conversions / views) * 1000) / 10 : 0;
  const messageRate = views > 0 ? Math.round((messages / views) * 1000) / 10 : 0;
  const bookingRate = views > 0 ? Math.round((bookings / views) * 1000) / 10 : 0;
  const days = Object.keys(state.daily).sort().slice(-14).map((day) => ({
    day,
    ...state.daily[day]
  }));
  return {
    totals: state.totals,
    conversion: {
      views,
      messages,
      bookings,
      conversions,
      rate,
      messageRate,
      bookingRate
    },
    last14Days: days,
    recent: state.recent
  };
}

process.on('exit', () => {
  try { flushState(); } catch {}
});
process.on('SIGINT', () => {
  try { flushState(); } catch {}
});
process.on('SIGTERM', () => {
  try { flushState(); } catch {}
});
