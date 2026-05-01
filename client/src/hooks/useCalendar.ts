import { useState, useCallback } from 'react';
import { CalendarEvent, CalendarView } from '../types/calendar';
import { generateId, getCategoryColor } from '../utils/eventUtils';

// Week of April 5-11, 2026
const MON = '2026-04-06';
const TUE = '2026-04-07';
const WED = '2026-04-08';
const THU = '2026-04-09';
const FRI = '2026-04-10';
const SAT = '2026-04-11';

const INITIAL_EVENTS: CalendarEvent[] = [
  // Monday
  { id: generateId(), title: 'Breakfast', date: MON, startTime: '08:00', endTime: '09:00', category: 'meal', color: getCategoryColor('meal') },
  { id: generateId(), title: 'Lab Work', date: MON, startTime: '09:00', endTime: '11:00', category: 'lab', color: getCategoryColor('lab') },
  { id: generateId(), title: 'CS 500 Class', date: MON, startTime: '12:00', endTime: '14:00', category: 'class', color: getCategoryColor('class') },
  { id: generateId(), title: 'Lunch', date: MON, startTime: '14:00', endTime: '14:30', category: 'meal', color: getCategoryColor('meal') },
  { id: generateId(), title: 'Workout', date: MON, startTime: '17:00', endTime: '18:30', category: 'workout', color: getCategoryColor('workout') },
  { id: generateId(), title: 'CS 599 Assignment (Chunk 1)', date: MON, startTime: '19:00', endTime: '22:00', category: 'assignment', color: getCategoryColor('assignment') },
  { id: generateId(), title: 'Dinner', date: MON, startTime: '22:00', endTime: '23:00', category: 'meal', color: getCategoryColor('meal') },

  // Tuesday
  { id: generateId(), title: 'Breakfast', date: TUE, startTime: '08:00', endTime: '09:00', category: 'meal', color: getCategoryColor('meal') },
  { id: generateId(), title: 'Viterbi Career Fair', date: TUE, startTime: '09:00', endTime: '14:00', category: 'event', color: getCategoryColor('event') },
  { id: generateId(), title: 'Lunch', date: TUE, startTime: '14:00', endTime: '14:30', category: 'meal', color: getCategoryColor('meal') },
  { id: generateId(), title: 'Workout', date: TUE, startTime: '17:00', endTime: '18:30', category: 'workout', color: getCategoryColor('workout') },
  { id: generateId(), title: 'CS 599 Assignment (Chunk 2)', date: TUE, startTime: '19:00', endTime: '22:00', category: 'assignment', color: getCategoryColor('assignment') },
  { id: generateId(), title: 'Dinner', date: TUE, startTime: '22:00', endTime: '23:00', category: 'meal', color: getCategoryColor('meal') },

  // Wednesday
  { id: generateId(), title: 'Breakfast', date: WED, startTime: '08:00', endTime: '09:00', category: 'meal', color: getCategoryColor('meal') },
  { id: generateId(), title: 'Lab Work', date: WED, startTime: '09:00', endTime: '11:00', category: 'lab', color: getCategoryColor('lab') },
  { id: generateId(), title: 'CS 500 Class', date: WED, startTime: '12:00', endTime: '14:00', category: 'class', color: getCategoryColor('class') },
  { id: generateId(), title: 'Lunch', date: WED, startTime: '14:00', endTime: '14:30', category: 'meal', color: getCategoryColor('meal') },
  { id: generateId(), title: 'Group Project Meeting', date: WED, startTime: '14:40', endTime: '17:00', category: 'meeting', color: getCategoryColor('meeting') },
  { id: generateId(), title: 'Workout', date: WED, startTime: '17:00', endTime: '18:30', category: 'workout', color: getCategoryColor('workout') },
  { id: generateId(), title: 'Recreation Time', date: WED, startTime: '19:00', endTime: '22:00', category: 'recreation', color: getCategoryColor('recreation') },
  { id: generateId(), title: 'Dinner', date: WED, startTime: '22:00', endTime: '23:00', category: 'meal', color: getCategoryColor('meal') },

  // Thursday
  { id: generateId(), title: 'Breakfast', date: THU, startTime: '08:00', endTime: '09:00', category: 'meal', color: getCategoryColor('meal') },
  { id: generateId(), title: 'CS 599 Class', date: THU, startTime: '12:00', endTime: '14:00', category: 'class', color: getCategoryColor('class') },
  { id: generateId(), title: 'Lunch', date: THU, startTime: '14:00', endTime: '14:30', category: 'meal', color: getCategoryColor('meal') },
  { id: generateId(), title: 'Workout', date: THU, startTime: '17:00', endTime: '18:30', category: 'workout', color: getCategoryColor('workout') },
  { id: generateId(), title: 'Dinner', date: THU, startTime: '22:00', endTime: '23:00', category: 'meal', color: getCategoryColor('meal') },

  // Friday
  { id: generateId(), title: 'Breakfast', date: FRI, startTime: '08:00', endTime: '09:00', category: 'meal', color: getCategoryColor('meal') },
  { id: generateId(), title: 'Los Angeles Zoo Visit', date: FRI, startTime: '09:00', endTime: '14:00', category: 'event', color: getCategoryColor('event'), isOutdoor: true, location: 'Los Angeles Zoo, CA' },
  { id: generateId(), title: 'Lunch', date: FRI, startTime: '14:00', endTime: '14:30', category: 'meal', color: getCategoryColor('meal') },
  { id: generateId(), title: 'Workout', date: FRI, startTime: '17:00', endTime: '18:30', category: 'workout', color: getCategoryColor('workout') },
  { id: generateId(), title: 'Dinner', date: FRI, startTime: '22:00', endTime: '23:00', category: 'meal', color: getCategoryColor('meal') },

  // Saturday
  { id: generateId(), title: 'CS 500 Assignment', date: SAT, startTime: '09:00', endTime: '13:00', category: 'assignment', color: getCategoryColor('assignment') },
];

export interface UseCalendarReturn {
  events: CalendarEvent[];
  currentWeekStart: Date;
  view: CalendarView;
  setView: (v: CalendarView) => void;
  addEvent: (event: Omit<CalendarEvent, 'id'>) => CalendarEvent;
  updateEvent: (id: string, updates: Partial<CalendarEvent>) => void;
  deleteEvent: (id: string) => void;
  setEvents: (events: CalendarEvent[]) => void;
  navigateWeek: (direction: 1 | -1) => void;
  goToToday: () => void;
}

export function useCalendar(): UseCalendarReturn {
  const [events, setEvents] = useState<CalendarEvent[]>(INITIAL_EVENTS);
  const [currentWeekStart, setCurrentWeekStart] = useState<Date>(
    new Date('2026-04-05') // Start at the week with sample data
  );
  const [view, setView] = useState<CalendarView>('week');

  const addEvent = useCallback((eventData: Omit<CalendarEvent, 'id'>): CalendarEvent => {
    const newEvent: CalendarEvent = {
      ...eventData,
      id: generateId(),
    };
    setEvents((prev) => [...prev, newEvent]);
    return newEvent;
  }, []);

  const updateEvent = useCallback((id: string, updates: Partial<CalendarEvent>) => {
    setEvents((prev) =>
      prev.map((e) => (e.id === id ? { ...e, ...updates } : e))
    );
  }, []);

  const deleteEvent = useCallback((id: string) => {
    setEvents((prev) => prev.filter((e) => e.id !== id));
  }, []);

  const navigateWeek = useCallback((direction: 1 | -1) => {
    setCurrentWeekStart((prev) => {
      const d = new Date(prev);
      d.setDate(d.getDate() + direction * 7);
      return d;
    });
  }, []);

  const goToToday = useCallback(() => {
    const today = new Date('2026-04-08'); // April 8, 2026
    const dayOfWeek = today.getDay();
    const sunday = new Date(today);
    sunday.setDate(today.getDate() - dayOfWeek);
    setCurrentWeekStart(sunday);
  }, []);

  return {
    events,
    currentWeekStart,
    view,
    setView,
    addEvent,
    updateEvent,
    deleteEvent,
    setEvents,
    navigateWeek,
    goToToday,
  };
}
