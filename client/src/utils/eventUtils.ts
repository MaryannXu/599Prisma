import { CalendarEvent, EventCategory } from '../types/calendar';
import { timeToMinutes } from './timeUtils';

export const CATEGORY_COLORS: Record<EventCategory | 'default', string> = {
  meal: '#c8c8c8',
  workout: '#c4a882',
  class: '#8fa8c8',
  lab: '#c48fa0',
  assignment: '#c48fa0',
  meeting: '#9f8fc4',
  recreation: '#b8a882',
  event: '#c4bc8f',
  other: '#a0b8a0',
  default: '#a0b4c8',
};

export function getCategoryColor(category?: EventCategory): string {
  if (!category) return CATEGORY_COLORS.default;
  return CATEGORY_COLORS[category] || CATEGORY_COLORS.default;
}

export function doEventsOverlap(a: CalendarEvent, b: CalendarEvent): boolean {
  if (a.date !== b.date) return false;
  if (a.id === b.id) return false;
  const aStart = timeToMinutes(a.startTime);
  const aEnd = timeToMinutes(a.endTime);
  const bStart = timeToMinutes(b.startTime);
  const bEnd = timeToMinutes(b.endTime);
  return aStart < bEnd && aEnd > bStart;
}

export function findConflicts(
  event: CalendarEvent,
  allEvents: CalendarEvent[]
): CalendarEvent[] {
  return allEvents.filter(
    (e) => e.id !== event.id && doEventsOverlap(event, e)
  );
}

export function generateId(): string {
  return `evt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

export function getEventsForDay(
  events: CalendarEvent[],
  dateKey: string
): CalendarEvent[] {
  return events.filter((e) => e.date === dateKey);
}

export function sortEventsByTime(events: CalendarEvent[]): CalendarEvent[] {
  return [...events].sort((a, b) => {
    const aMin = timeToMinutes(a.startTime);
    const bMin = timeToMinutes(b.startTime);
    return aMin - bMin;
  });
}

export function inferCategory(title: string): EventCategory {
  const lower = title.toLowerCase();
  if (
    lower.includes('breakfast') ||
    lower.includes('lunch') ||
    lower.includes('dinner') ||
    lower.includes('meal')
  ) {
    return 'meal';
  }
  if (lower.includes('workout') || lower.includes('gym') || lower.includes('exercise')) {
    return 'workout';
  }
  if (lower.includes('class') || lower.includes('lecture') || lower.includes('cs ')) {
    return 'class';
  }
  if (lower.includes('lab')) {
    return 'lab';
  }
  if (lower.includes('assignment') || lower.includes('homework')) {
    return 'assignment';
  }
  if (lower.includes('meeting') || lower.includes('project')) {
    return 'meeting';
  }
  if (lower.includes('recreation') || lower.includes('recreational')) {
    return 'recreation';
  }
  if (lower.includes('fair') || lower.includes('visit') || lower.includes('zoo')) {
    return 'event';
  }
  return 'other';
}

// Compute column offsets for overlapping events in a day
export interface EventLayout {
  event: CalendarEvent;
  column: number;
  totalColumns: number;
}

export function computeEventLayouts(events: CalendarEvent[]): EventLayout[] {
  const sorted = sortEventsByTime(events);
  const layouts: EventLayout[] = sorted.map((e) => ({
    event: e,
    column: 0,
    totalColumns: 1,
  }));

  // Group overlapping events
  for (let i = 0; i < sorted.length; i++) {
    const group: number[] = [i];
    for (let j = i + 1; j < sorted.length; j++) {
      if (doEventsOverlap(sorted[i], sorted[j])) {
        group.push(j);
      }
    }
    if (group.length > 1) {
      group.forEach((idx, col) => {
        layouts[idx].column = col;
        layouts[idx].totalColumns = group.length;
      });
    }
  }

  return layouts;
}
