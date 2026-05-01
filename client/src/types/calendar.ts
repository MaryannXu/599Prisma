export interface CalendarEvent {
  id: string;
  title: string;
  date: string; // ISO date string YYYY-MM-DD
  startTime: string; // "HH:MM" 24-hour
  endTime: string; // "HH:MM" 24-hour
  location?: string;
  isOutdoor?: boolean;
  color?: string;
  category?: EventCategory;
}

export interface TaskScheduleRequest {
  taskTitle: string;
  deadline: string; // YYYY-MM-DD
  estimatedHours?: number;
  notes?: string;
  priority?: 'High' | 'Medium' | 'Low';
}

export interface TaskChunk {
  title: string;
  date: string;
  startTime: string;
  endTime: string;
  chunkNumber: number;
  totalChunks: number;
}

export interface TaskScheduleResponse {
  priority: 'High' | 'Medium' | 'Low';
  estimatedHours: number;
  chunks: TaskChunk[];
  reasoning: string;
  message: string;
}

export interface WeatherData {
  date: string; // YYYY-MM-DD
  condition: 'sunny' | 'cloudy' | 'partly-cloudy' | 'rainy' | 'stormy' | 'snowy';
  description: string;
  rainProbability: number; // 0-100
  emoji: string;
}

export type Theme = 'default' | 'pastel' | 'vivid';

export interface WorkloadDay {
  date: string;
  totalHours: number;
  cognitiveLoad: number;
  isOverloaded: boolean;
  events: CalendarEvent[];
}

export type EventCategory =
  | 'meal'
  | 'workout'
  | 'class'
  | 'lab'
  | 'assignment'
  | 'meeting'
  | 'recreation'
  | 'event'
  | 'other';

export type CalendarView = 'week' | 'day' | 'month';

export interface EventChange {
  eventId: string;
  newStart: string; // "HH:MM"
  newEnd: string; // "HH:MM"
  newDate: string; // YYYY-MM-DD
}

export interface RescheduleProposal {
  id: string;
  description: string;
  changes: EventChange[];
}

export interface RescheduleResponse {
  proposals: RescheduleProposal[];
  message: string;
}

export interface Alert {
  id: string;
  overrunEventId: string;
  conflictingEventIds: string[];
  proposals: RescheduleProposal[];
  currentProposalIndex: number;
  message: string;
  isLoading: boolean;
}

export interface PendingReschedule {
  alertId: string;
  proposal: RescheduleProposal;
  originalEvents: CalendarEvent[];
}
