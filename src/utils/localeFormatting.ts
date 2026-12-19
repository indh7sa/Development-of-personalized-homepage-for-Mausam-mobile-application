import { getLanguageMeta, type AppLanguageCode } from '../i18n/languages';

/**
 * Formats numbers according to the selected app language locale while falling back safely.
 */
export function formatLocalizedNumber(
  value: number,
  language: AppLanguageCode,
  options?: Intl.NumberFormatOptions,
): string {
  const { localeTag } = getLanguageMeta(language);
  try {
    return new Intl.NumberFormat(localeTag, options).format(value);
  } catch {
    return String(value);
  }
}

/**
 * Formats an Open-Meteo ISO local timestamp (e.g. "2026-12-15T14:30") using locale conventions.
 */
export function formatLocalizedTime(
  isoDateTime: string,
  language: AppLanguageCode,
  includeMinutes = false,
): string {
  const [datePart, timePart] = isoDateTime.split('T');
  if (!datePart || !timePart) {
    return isoDateTime;
  }

  const [year, month, day] = datePart.split('-').map(Number);
  const [hourStr, minuteStr = '00'] = timePart.split(':');
  const hour = Number(hourStr);
  const minute = Number(minuteStr.slice(0, 2));

  if ([year, month, day, hour, minute].some(Number.isNaN)) {
    return isoDateTime;
  }

  const { localeTag } = getLanguageMeta(language);
  try {
    const utcDate = new Date(Date.UTC(year, month - 1, day, hour, minute));
    return new Intl.DateTimeFormat(localeTag, {
      timeZone: 'UTC',
      hour: 'numeric',
      minute: includeMinutes ? '2-digit' : undefined,
      hour12: true,
    }).format(utcDate);
  } catch {
    const period = hour >= 12 ? 'PM' : 'AM';
    const hour12 = hour % 12 === 0 ? 12 : hour % 12;
    return includeMinutes ? `${hour12}:${String(minute).padStart(2, '0')} ${period}` : `${hour12} ${period}`;
  }
}

/**
 * Formats an Open-Meteo YYYY-MM-DD date string using the active locale's weekday and short month.
 */
export function formatLocalizedDailyDate(
  isoDate: string,
  index: number,
  language: AppLanguageCode,
  todayLabel: string,
): { day: string; dateLabel: string } {
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) {
    return { day: index === 0 ? todayLabel : isoDate, dateLabel: '' };
  }

  const [year, month, dayNum] = parts;
  const utcDate = new Date(Date.UTC(year, month - 1, dayNum));
  const { localeTag } = getLanguageMeta(language);

  try {
    const weekday = new Intl.DateTimeFormat(localeTag, {
      timeZone: 'UTC',
      weekday: 'short',
    }).format(utcDate);
    const dateLabel = new Intl.DateTimeFormat(localeTag, {
      timeZone: 'UTC',
      month: 'short',
      day: 'numeric',
    }).format(utcDate);

    return {
      day: index === 0 ? todayLabel : weekday,
      dateLabel,
    };
  } catch {
    return {
      day: index === 0 ? todayLabel : isoDate,
      dateLabel: `${month}/${dayNum}`,
    };
  }
}
