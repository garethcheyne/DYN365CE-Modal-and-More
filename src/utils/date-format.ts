/**
 * Date display for date fields.
 *
 * Patterns use the .NET tokens Dynamics 365 uses for its own date settings:
 *   d, dd        day of month (1, 01)
 *   ddd, dddd    day name (Tue, Tuesday)
 *   M, MM        month number (1, 01)
 *   MMM, MMMM    month name (Dec, December)
 *   yy, yyyy     year (26, 2026)
 *   'text'       literal text
 * Anything else is copied as it is.
 *
 * Inside Dynamics 365 the default pattern, first day of week and names come
 * from the user's settings (Xrm userSettings.dateFormattingInfo). Elsewhere they
 * come from the browser locale.
 */

export interface DateDisplaySettings {
  shortPattern: string;
  longPattern: string;
  firstDayOfWeek: number;
  monthNames: string[];
  shortMonthNames: string[];
  dayNames: string[];
  shortDayNames: string[];
}

const EN_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const EN_DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

let cachedSettings: DateDisplaySettings | null = null;

function findXrm(): any {
  const candidates: any[] = [];
  try { candidates.push((window as any).Xrm); } catch { /* cross-origin */ }
  try { candidates.push((window.parent as any)?.Xrm); } catch { /* cross-origin */ }
  try { candidates.push((window.top as any)?.Xrm); } catch { /* cross-origin */ }
  return candidates.find(x => x?.Utility?.getGlobalContext);
}

function names(list: unknown, fallback: string[], count: number): string[] {
  return Array.isArray(list) && list.length >= count && list.slice(0, count).every(n => typeof n === 'string' && n)
    ? list.slice(0, count) as string[]
    : fallback;
}

/** Builds a numeric pattern such as d/MM/yyyy from the browser locale. */
function patternFromLocale(): string {
  try {
    const parts = new Intl.DateTimeFormat(undefined, { day: 'numeric', month: '2-digit', year: 'numeric' })
      .formatToParts(new Date(2026, 11, 9));
    return parts.map(p => {
      if (p.type === 'day') return p.value.length === 2 ? 'dd' : 'd';
      if (p.type === 'month') return p.value.length === 2 ? 'MM' : 'M';
      if (p.type === 'year') return 'yyyy';
      return p.value.replace(/[dMy']/g, ch => `'${ch}'`);
    }).join('');
  } catch {
    return 'yyyy-MM-dd';
  }
}

function localeNames(month: 'long' | 'short' | null, weekday: 'long' | 'short' | null): string[] {
  try {
    if (month) {
      const fmt = new Intl.DateTimeFormat(undefined, { month });
      return Array.from({ length: 12 }, (_, i) => fmt.format(new Date(2026, i, 1)));
    }
    const fmt = new Intl.DateTimeFormat(undefined, { weekday: weekday! });
    // 2026-12-20 is a Sunday
    return Array.from({ length: 7 }, (_, i) => fmt.format(new Date(2026, 11, 20 + i)));
  } catch {
    if (month) return month === 'long' ? EN_MONTHS : EN_MONTHS.map(m => m.slice(0, 3));
    return weekday === 'long' ? EN_DAYS : EN_DAYS.map(d => d.slice(0, 3));
  }
}

/** The current user's date settings (Dynamics 365 when available, else the browser locale). */
export function getDateDisplaySettings(): DateDisplaySettings {
  if (cachedSettings) return cachedSettings;

  let info: any = null;
  try {
    info = findXrm()?.Utility.getGlobalContext()?.userSettings?.dateFormattingInfo ?? null;
  } catch {
    info = null;
  }

  const settings: DateDisplaySettings = {
    shortPattern: typeof info?.ShortDatePattern === 'string' && info.ShortDatePattern ? info.ShortDatePattern : patternFromLocale(),
    longPattern: typeof info?.LongDatePattern === 'string' && info.LongDatePattern ? info.LongDatePattern : 'dddd, d MMMM yyyy',
    firstDayOfWeek: Number.isInteger(info?.FirstDayOfWeek) && info.FirstDayOfWeek >= 0 && info.FirstDayOfWeek <= 6 ? info.FirstDayOfWeek : 0,
    monthNames: names(info?.MonthNames, localeNames('long', null), 12),
    shortMonthNames: names(info?.AbbreviatedMonthNames, localeNames('short', null), 12),
    dayNames: names(info?.DayNames, localeNames(null, 'long'), 7),
    shortDayNames: names(info?.AbbreviatedDayNames, localeNames(null, 'short'), 7),
  };

  // Only cache what came from Dynamics 365; the locale fallback is cheap to rebuild.
  if (info) cachedSettings = settings;
  return settings;
}

/** Resolves a field's dateFormat: 'short' / 'long' / undefined use the user's settings. */
export function resolveDatePattern(dateFormat: string | undefined, settings: DateDisplaySettings = getDateDisplaySettings()): string {
  if (!dateFormat || dateFormat === 'short') return settings.shortPattern;
  if (dateFormat === 'long') return settings.longPattern;
  return dateFormat;
}

type Token = { kind: 'token'; value: string } | { kind: 'literal'; value: string };

function tokenize(pattern: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  while (i < pattern.length) {
    const ch = pattern[i];
    if (ch === "'") {
      const end = pattern.indexOf("'", i + 1);
      const text = end === -1 ? pattern.slice(i + 1) : pattern.slice(i + 1, end);
      tokens.push({ kind: 'literal', value: text });
      i = end === -1 ? pattern.length : end + 1;
      continue;
    }
    if (ch === 'd' || ch === 'M' || ch === 'y') {
      let j = i;
      while (j < pattern.length && pattern[j] === ch) j++;
      let run = pattern.slice(i, j);
      if (ch === 'd' && run.length > 4) run = 'dddd';
      if (ch === 'M' && run.length > 4) run = 'MMMM';
      if (ch === 'y') run = run.length <= 2 ? 'yy' : 'yyyy';
      tokens.push({ kind: 'token', value: run });
      i = j;
      continue;
    }
    tokens.push({ kind: 'literal', value: ch });
    i++;
  }
  return tokens;
}

const pad2 = (n: number) => String(n).padStart(2, '0');

/** Formats a date with a pattern such as d/MM/yyyy or dd MMM yyyy. */
export function formatDateWithPattern(date: Date | null | undefined, pattern: string, settings: DateDisplaySettings = getDateDisplaySettings()): string {
  if (!date || isNaN(date.getTime())) return '';
  return tokenize(pattern).map(t => {
    if (t.kind === 'literal') return t.value;
    switch (t.value) {
      case 'd': return String(date.getDate());
      case 'dd': return pad2(date.getDate());
      case 'ddd': return settings.shortDayNames[date.getDay()];
      case 'dddd': return settings.dayNames[date.getDay()];
      case 'M': return String(date.getMonth() + 1);
      case 'MM': return pad2(date.getMonth() + 1);
      case 'MMM': return settings.shortMonthNames[date.getMonth()];
      case 'MMMM': return settings.monthNames[date.getMonth()];
      case 'yy': return pad2(date.getFullYear() % 100);
      default: return String(date.getFullYear());
    }
  }).join('');
}

/**
 * Parses typed text using the order of day, month and year in the pattern.
 * Accepts any separators, one- or two-digit days and months, two- or four-digit
 * years, and month names. Returns null when the text is not a real date.
 */
export function parseDateWithPattern(text: string, pattern: string, settings: DateDisplaySettings = getDateDisplaySettings()): Date | null {
  const input = (text || '').trim();
  if (!input) return null;

  const order = tokenize(pattern)
    .filter((t): t is { kind: 'token'; value: string } => t.kind === 'token' && !t.value.startsWith('ddd'))
    .map(t => t.value[0]);
  const parts = input.split(/[^0-9A-Za-z\u00C0-\uFFFF]+/).filter(Boolean);

  // Drop day names typed in (e.g. "Tue 29 Dec 2026")
  const allDayNames = [...settings.dayNames, ...settings.shortDayNames].map(n => n.toLowerCase());
  const values = parts.filter(p => !allDayNames.includes(p.toLowerCase()));
  if (values.length < 3 || order.length < 3) return null;

  let day = NaN, month = NaN, year = NaN;
  order.slice(0, 3).forEach((kind, index) => {
    const raw = values[index];
    if (kind === 'd') day = Number(raw);
    if (kind === 'y') {
      const y = Number(raw);
      year = raw.length <= 2 ? 2000 + y : y;
    }
    if (kind === 'M') {
      if (/^\d+$/.test(raw)) {
        month = Number(raw);
      } else {
        const lower = raw.toLowerCase();
        const found = [...settings.monthNames, ...settings.shortMonthNames]
          .findIndex(n => n.toLowerCase() === lower || n.toLowerCase().startsWith(lower));
        month = found === -1 ? NaN : (found % 12) + 1;
      }
    }
  });

  if (![day, month, year].every(Number.isFinite)) return null;
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day ? date : null;
}

/** Reads a date field value: a Date, or a string such as 2026-12-29 (taken as a local date). */
export function toLocalDate(value: unknown): Date | null {
  if (value instanceof Date) return isNaN(value.getTime()) ? null : value;
  if (typeof value === 'string' && value) {
    const isoDate = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
    if (isoDate) return new Date(Number(isoDate[1]), Number(isoDate[2]) - 1, Number(isoDate[3]));
    const parsed = new Date(value);
    return isNaN(parsed.getTime()) ? null : parsed;
  }
  return null;
}
