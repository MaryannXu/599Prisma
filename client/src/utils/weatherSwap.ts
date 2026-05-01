import { addDays, startOfWeek, format, parseISO } from 'date-fns';
import { CalendarEvent, WeatherData } from '../types/calendar';
import { timeToMinutes } from './timeUtils';

export interface SwapProposal {
  outdoorEvent: CalendarEvent;
  newDate: string;
  newWeather: WeatherData;
  displacedEvents: CalendarEvent[]; // events moved from newDate → original rainy day
}

const FLEXIBLE_CATEGORIES = new Set(['assignment', 'lab', 'recreation', 'other']);
const FIXED_CATEGORIES    = new Set(['class', 'meeting', 'event']);

function overlaps(
  aStart: number, aEnd: number,
  bStart: number, bEnd: number
): boolean {
  return aStart < bEnd && aEnd > bStart;
}

export function findWeatherSwap(
  outdoorEvent: CalendarEvent,
  allEvents: CalendarEvent[],
  weatherByDate: Record<string, WeatherData>
): SwapProposal | null {
  const eventDate = parseISO(outdoorEvent.date);
  const weekStart = startOfWeek(eventDate, { weekStartsOn: 0 });
  const weekKeys = Array.from({ length: 7 }, (_, i) =>
    format(addDays(weekStart, i), 'yyyy-MM-dd')
  );

  // Good-weather days = rain < 40%, not the same as the rainy day
  const goodDays = weekKeys.filter((dk) => {
    if (dk === outdoorEvent.date) return false;
    const w = weatherByDate[dk];
    return w && w.rainProbability < 40;
  });

  const oStart = timeToMinutes(outdoorEvent.startTime);
  const oEnd   = timeToMinutes(outdoorEvent.endTime);

  for (const goodDay of goodDays) {
    const dayEvents = allEvents.filter(
      (e) => e.date === goodDay && e.id !== outdoorEvent.id
    );

    // Events whose time overlaps with the outdoor event's window
    const overlapping = dayEvents.filter((e) => {
      const eStart = timeToMinutes(e.startTime);
      const eEnd   = timeToMinutes(e.endTime);
      return overlaps(oStart, oEnd, eStart, eEnd);
    });

    // Skip this day if any fixed event is in the way
    const hasFixed = overlapping.some((e) =>
      FIXED_CATEGORIES.has(e.category ?? '')
    );
    if (hasFixed) continue;

    const displaced = overlapping.filter((e) =>
      FLEXIBLE_CATEGORIES.has(e.category ?? '')
    );

    return {
      outdoorEvent,
      newDate: goodDay,
      newWeather: weatherByDate[goodDay],
      displacedEvents: displaced,
    };
  }

  return null;
}
