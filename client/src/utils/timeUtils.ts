import { format, addDays, startOfWeek, parseISO } from 'date-fns';

export const CALENDAR_START_HOUR = 8; // 8 AM
export const CALENDAR_END_HOUR = 23; // 11 PM
export const HOUR_HEIGHT = 60; // px per hour

export function timeToMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

export function minutesToTime(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function timeToPixels(time: string): number {
  const minutes = timeToMinutes(time);
  const startMinutes = CALENDAR_START_HOUR * 60;
  return ((minutes - startMinutes) / 60) * HOUR_HEIGHT;
}

export function durationToPixels(startTime: string, endTime: string): number {
  const startMinutes = timeToMinutes(startTime);
  const endMinutes = timeToMinutes(endTime);
  return ((endMinutes - startMinutes) / 60) * HOUR_HEIGHT;
}

export function formatDisplayTime(time: string): string {
  const [hours, minutes] = time.split(':').map(Number);
  const period = hours >= 12 ? 'PM' : 'AM';
  const displayHour = hours % 12 || 12;
  if (minutes === 0) {
    return `${displayHour} ${period}`;
  }
  return `${displayHour}:${String(minutes).padStart(2, '0')} ${period}`;
}

export function getWeekDays(date: Date): Date[] {
  const start = startOfWeek(date, { weekStartsOn: 0 }); // Sunday
  return Array.from({ length: 7 }, (_, i) => addDays(start, i));
}

export function formatDateKey(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

export function formatMonthDay(date: Date): string {
  return format(date, 'MMM d');
}

export function formatDayOfWeek(date: Date): string {
  return format(date, 'EEE');
}

export function formatDayNumber(date: Date): string {
  return format(date, 'd');
}

export function formatMonthYear(date: Date): string {
  return format(date, 'MMMM yyyy');
}

export function isSameDay(date1: Date, date2: Date): boolean {
  return formatDateKey(date1) === formatDateKey(date2);
}

export function parseDate(dateStr: string): Date {
  return parseISO(dateStr);
}

export function getHourLabels(): string[] {
  const labels: string[] = [];
  for (let h = CALENDAR_START_HOUR; h <= CALENDAR_END_HOUR; h++) {
    const period = h >= 12 ? 'PM' : 'AM';
    const displayHour = h % 12 || 12;
    labels.push(`${displayHour} ${period}`);
  }
  return labels;
}

export function snapToFifteenMinutes(minutes: number): number {
  return Math.round(minutes / 15) * 15;
}

export function pixelsToTime(px: number): string {
  const totalMinutes = CALENDAR_START_HOUR * 60 + (px / HOUR_HEIGHT) * 60;
  const snapped = snapToFifteenMinutes(totalMinutes);
  return minutesToTime(snapped);
}
