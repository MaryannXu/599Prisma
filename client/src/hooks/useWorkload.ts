import { useMemo } from 'react';
import { CalendarEvent, EventCategory, WorkloadDay } from '../types/calendar';
import { formatDateKey, timeToMinutes } from '../utils/timeUtils';

const COGNITIVE_WEIGHTS: Record<EventCategory | 'default', number> = {
  meal: 0,
  workout: 0,
  recreation: 0,
  event: 0.5,
  class: 1.0,
  meeting: 1.0,
  other: 1.0,
  lab: 1.5,
  assignment: 1.5,
  default: 1.0,
};

const OVERLOAD_THRESHOLD = 5; // weighted cognitive hours per day

export function useWorkload(events: CalendarEvent[], weekDays: Date[]): WorkloadDay[] {
  return useMemo(() => {
    return weekDays.map((day) => {
      const dateKey = formatDateKey(day);
      const dayEvents = events.filter((e) => e.date === dateKey);

      let totalHours = 0;
      let cognitiveLoad = 0;

      dayEvents.forEach((e) => {
        const durationMins = timeToMinutes(e.endTime) - timeToMinutes(e.startTime);
        const durationHours = Math.max(0, durationMins / 60);
        const weight = COGNITIVE_WEIGHTS[(e.category as EventCategory) ?? 'default'] ?? 1.0;
        totalHours += durationHours;
        cognitiveLoad += durationHours * weight;
      });

      return {
        date: dateKey,
        totalHours,
        cognitiveLoad,
        isOverloaded: cognitiveLoad > OVERLOAD_THRESHOLD,
        events: dayEvents,
      };
    });
  }, [events, weekDays]);
}
