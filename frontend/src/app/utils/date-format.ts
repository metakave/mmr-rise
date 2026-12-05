export function parseDateParts(value: string | Date | null | undefined): {
  year: number;
  month: number;
  day: number;
  hours?: number;
  minutes?: number;
  hasTime?: boolean;
} | null {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return {
      year: value.getFullYear(),
      month: value.getMonth() + 1,
      day: value.getDate(),
      hours: value.getHours(),
      minutes: value.getMinutes(),
      hasTime: true
    };
  }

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

export function formatDisplayDate(
  value: string | Date | null | undefined,
  options: boolean | { withTime?: boolean } = {}
): string {
  const withTime = typeof options === 'boolean' ? options : !!options.withTime;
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

export function toIsoDate(value: string | Date | null | undefined): string {
  const parts = parseDateParts(value);
  if (!parts) return '';
  return `${parts.year}-${String(parts.month).padStart(2, '0')}-${String(parts.day).padStart(2, '0')}`;
}
