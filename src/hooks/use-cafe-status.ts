import { useEffect, useState } from 'react';
import type { Locale } from '@/types/menu';

interface CafeStatus {
  isOpen: boolean;
  label: string;
  detail: string;
  todayIndex: number;
}

const WEEKDAY_MAP: Record<string, number> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

/**
 * Opening minutes (from 00:00) verified from Google Maps:
 * - Sun–Thu: 5:30 AM – 12:00 AM
 * - Fri:     12:30 PM – 12:00 AM
 * - Sat:     1:00 PM – 12:00 AM
 */
function getOpenMinutes(dayIndex: number): number {
  if (dayIndex === 5) return 12 * 60 + 30; // Friday 12:30 PM
  if (dayIndex === 6) return 13 * 60; // Saturday 1:00 PM
  return 5 * 60 + 30; // Sun–Thu 5:30 AM
}

function formatOpenLabel(dayIndex: number, locale: Locale): string {
  if (dayIndex === 5) return locale === 'ar' ? '١٢:٣٠ م' : '12:30 PM';
  if (dayIndex === 6) return locale === 'ar' ? '١:٠٠ م' : '1:00 PM';
  return locale === 'ar' ? '٥:٣٠ ص' : '5:30 AM';
}

export function useCafeStatus(locale: Locale): CafeStatus {
  const compute = (): CafeStatus => {
    const now = new Date();
    let dayIndex = now.getDay();
    let hour = now.getHours();
    let minute = now.getMinutes();

    try {
      const parts = new Intl.DateTimeFormat('en-US', {
        timeZone: 'Asia/Riyadh',
        weekday: 'short',
        hour: 'numeric',
        minute: 'numeric',
        hour12: false,
      }).formatToParts(now);

      const wk = parts.find((p) => p.type === 'weekday')?.value ?? '';
      if (wk in WEEKDAY_MAP) dayIndex = WEEKDAY_MAP[wk];
      hour = Number(parts.find((p) => p.type === 'hour')?.value ?? hour);
      minute = Number(parts.find((p) => p.type === 'minute')?.value ?? minute);
      if (hour === 24) hour = 0;
    } catch {
      // Fallback to device local time
    }

    const nowMinutes = hour * 60 + minute;
    const openMinutes = getOpenMinutes(dayIndex);
    const closeMinutes = 24 * 60;
    const isOpen = nowMinutes >= openMinutes && nowMinutes < closeMinutes;
    const closingSoon = isOpen && closeMinutes - nowMinutes <= 60;

    if (locale === 'ar') {
      if (closingSoon) {
        return { isOpen: true, label: 'يغلق قريباً', detail: 'يغلق ١٢:٠٠ ص', todayIndex: dayIndex };
      }
      return isOpen
        ? { isOpen: true, label: 'مفتوح الآن', detail: 'حتى ١٢:٠٠ ص', todayIndex: dayIndex }
        : {
            isOpen: false,
            label: 'مغلق الآن',
            detail: `يفتح ${formatOpenLabel(dayIndex, 'ar')}`,
            todayIndex: dayIndex,
          };
    }

    if (closingSoon) {
      return { isOpen: true, label: 'Closing soon', detail: 'Closes 12:00 AM', todayIndex: dayIndex };
    }
    return isOpen
      ? { isOpen: true, label: 'Open now', detail: 'Until 12:00 AM', todayIndex: dayIndex }
      : {
          isOpen: false,
          label: 'Closed now',
          detail: `Opens ${formatOpenLabel(dayIndex, 'en')}`,
          todayIndex: dayIndex,
        };
  };

  const [status, setStatus] = useState<CafeStatus>(compute);

  useEffect(() => {
    setStatus(compute());
    const timer = window.setInterval(() => setStatus(compute()), 60_000);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locale]);

  return status;
}
