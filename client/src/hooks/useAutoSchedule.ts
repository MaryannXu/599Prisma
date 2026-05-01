import { useState, useCallback } from 'react';
import { TaskScheduleRequest, TaskScheduleResponse, CalendarEvent } from '../types/calendar';

interface UseAutoScheduleReturn {
  isScheduling: boolean;
  scheduleResult: TaskScheduleResponse | null;
  scheduleError: string | null;
  scheduleTask: (req: TaskScheduleRequest, existingEvents: CalendarEvent[]) => Promise<void>;
  clearResult: () => void;
}

export function useAutoSchedule(): UseAutoScheduleReturn {
  const [isScheduling, setIsScheduling] = useState(false);
  const [scheduleResult, setScheduleResult] = useState<TaskScheduleResponse | null>(null);
  const [scheduleError, setScheduleError] = useState<string | null>(null);

  const scheduleTask = useCallback(async (req: TaskScheduleRequest, existingEvents: CalendarEvent[]) => {
    setIsScheduling(true);
    setScheduleError(null);
    setScheduleResult(null);

    try {
      const response = await fetch('/api/schedule', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          taskTitle: req.taskTitle,
          deadline: req.deadline,
          estimatedHours: req.estimatedHours,
          notes: req.notes,
          currentDate: '2026-04-08', // Demo fixed date
          existingEvents: existingEvents.map((e) => ({
            title: e.title,
            date: e.date,
            startTime: e.startTime,
            endTime: e.endTime,
            category: e.category,
          })),
        }),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || 'Failed to generate schedule');
      }

      const result: TaskScheduleResponse = await response.json();
      setScheduleResult(result);
    } catch (err: any) {
      setScheduleError(err.message || 'Scheduling failed. Please try again.');
    } finally {
      setIsScheduling(false);
    }
  }, []);

  const clearResult = useCallback(() => {
    setScheduleResult(null);
    setScheduleError(null);
  }, []);

  return { isScheduling, scheduleResult, scheduleError, scheduleTask, clearResult };
}
