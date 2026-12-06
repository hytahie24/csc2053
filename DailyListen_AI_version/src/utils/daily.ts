// AI-generated (Claude) - DailyListen AI-assisted version. Not hand-coded; see README.md.
import { FEATURED_BOOK_IDS, LAUNCH_DATE } from '@/data/featuredBooks';

const MS_PER_DAY = 24 * 60 * 60 * 1000;

// Whole days between the launch date and `date`, using the phone's local calendar day.
// Date.UTC is used so daylight-saving changes never shift the count.
export function dayNumber(date: Date): number {
  const launch = Date.UTC(LAUNCH_DATE.getFullYear(), LAUNCH_DATE.getMonth(), LAUNCH_DATE.getDate());
  const day = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  return Math.floor((day - launch) / MS_PER_DAY);
}

// The featured book id for a given date. Everyone gets the same book on the same day.
export function bookIdForDate(date: Date): string {
  const n = dayNumber(date);
  const count = FEATURED_BOOK_IDS.length;
  const index = ((n % count) + count) % count; // keeps the index positive
  return FEATURED_BOOK_IDS[index];
}

export type FeaturedDay = { date: Date; bookId: string };

// Previous featured days, newest first, never earlier than the launch date.
export function previousDays(today: Date, maxDays = 30): FeaturedDay[] {
  const days: FeaturedDay[] = [];
  for (let i = 1; i <= maxDays; i++) {
    const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i);
    if (dayNumber(date) < 0) break;
    days.push({ date, bookId: bookIdForDate(date) });
  }
  return days;
}

export function formatDate(date: Date): string {
  return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

// 3725 -> "1:02:05", 125 -> "2:05"
export function formatTime(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds || 0));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const mm = h > 0 ? String(m).padStart(2, '0') : String(m);
  return `${h > 0 ? h + ':' : ''}${mm}:${String(sec).padStart(2, '0')}`;
}
