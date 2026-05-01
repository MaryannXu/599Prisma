import { useState, useCallback } from 'react';
import { CalendarEvent, Alert, RescheduleProposal, PendingReschedule } from '../types/calendar';
import { findConflicts, generateId } from '../utils/eventUtils';

interface UseReschedulingReturn {
  alerts: Alert[];
  pendingReschedule: PendingReschedule | null;
  checkAndHandleConflicts: (
    updatedEvent: CalendarEvent,
    allEvents: CalendarEvent[]
  ) => Promise<void>;
  dismissAlert: (alertId: string) => void;
  keepChanges: (
    alertId: string,
    events: CalendarEvent[],
    setEvents: (events: CalendarEvent[]) => void
  ) => void;
  undoPendingReschedule: (
    events: CalendarEvent[],
    setEvents: (events: CalendarEvent[]) => void
  ) => void;
  findAlternatePlan: (alertId: string, allEvents: CalendarEvent[]) => Promise<void>;
  clearPendingReschedule: () => void;
}

export function useRescheduling(): UseReschedulingReturn {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [pendingReschedule, setPendingReschedule] = useState<PendingReschedule | null>(null);

  const checkAndHandleConflicts = useCallback(
    async (updatedEvent: CalendarEvent, allEvents: CalendarEvent[]) => {
      const conflicts = findConflicts(updatedEvent, allEvents);
      if (conflicts.length === 0) return;

      const alertId = generateId();
      const newAlert: Alert = {
        id: alertId,
        overrunEventId: updatedEvent.id,
        conflictingEventIds: conflicts.map((c) => c.id),
        proposals: [],
        currentProposalIndex: 0,
        message: `"${updatedEvent.title}" now overlaps with ${conflicts.length} event(s). Fetching rescheduling suggestions...`,
        isLoading: true,
      };

      setAlerts((prev) => [newAlert, ...prev]);

      try {
        const weekEvents = allEvents.filter((e) => e.id !== updatedEvent.id);

        const response = await fetch('/api/reschedule', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            overrunEvent: updatedEvent,
            conflictingEvents: conflicts,
            allEvents: weekEvents,
          }),
        });

        if (!response.ok) {
          throw new Error(`Server error: ${response.status}`);
        }

        const data = await response.json();

        setAlerts((prev) =>
          prev.map((a) =>
            a.id === alertId
              ? {
                  ...a,
                  proposals: data.proposals,
                  message: data.message,
                  isLoading: false,
                }
              : a
          )
        );
      } catch (err) {
        console.error('Rescheduling error:', err);
        setAlerts((prev) =>
          prev.map((a) =>
            a.id === alertId
              ? {
                  ...a,
                  proposals: [],
                  message:
                    "Couldn't connect to the AI assistant. Please review conflicts manually.",
                  isLoading: false,
                }
              : a
          )
        );
      }
    },
    []
  );

  const dismissAlert = useCallback((alertId: string) => {
    setAlerts((prev) => prev.filter((a) => a.id !== alertId));
  }, []);

  const keepChanges = useCallback(
    (
      alertId: string,
      events: CalendarEvent[],
      setEvents: (events: CalendarEvent[]) => void
    ) => {
      const alert = alerts.find((a) => a.id === alertId);
      if (!alert || alert.proposals.length === 0) {
        dismissAlert(alertId);
        return;
      }

      const proposal = alert.proposals[alert.currentProposalIndex];
      if (!proposal) {
        dismissAlert(alertId);
        return;
      }

      // Save originals for undo
      const affectedIds = proposal.changes.map((c) => c.eventId);
      const originalEvents = events.filter((e) => affectedIds.includes(e.id));

      // Apply changes
      const updatedEvents = events.map((e) => {
        const change = proposal.changes.find((c) => c.eventId === e.id);
        if (change) {
          return {
            ...e,
            date: change.newDate,
            startTime: change.newStart,
            endTime: change.newEnd,
          };
        }
        return e;
      });

      setEvents(updatedEvents);
      setPendingReschedule({
        alertId,
        proposal,
        originalEvents,
      });
      setAlerts((prev) => prev.filter((a) => a.id !== alertId));
    },
    [alerts, dismissAlert]
  );

  const undoPendingReschedule = useCallback(
    (events: CalendarEvent[], setEvents: (events: CalendarEvent[]) => void) => {
      if (!pendingReschedule) return;

      const { originalEvents } = pendingReschedule;
      const affectedIds = originalEvents.map((e) => e.id);

      const revertedEvents = events.map((e) => {
        const original = originalEvents.find((o) => o.id === e.id);
        return original || e;
      });

      setEvents(revertedEvents);
      setPendingReschedule(null);
    },
    [pendingReschedule]
  );

  const findAlternatePlan = useCallback(
    async (alertId: string, allEvents: CalendarEvent[]) => {
      const alert = alerts.find((a) => a.id === alertId);
      if (!alert) return;

      const overrunEvent = allEvents.find((e) => e.id === alert.overrunEventId);
      const conflictingEvents = allEvents.filter((e) =>
        alert.conflictingEventIds.includes(e.id)
      );

      if (!overrunEvent) return;

      setAlerts((prev) =>
        prev.map((a) =>
          a.id === alertId ? { ...a, isLoading: true } : a
        )
      );

      try {
        const response = await fetch('/api/reschedule', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            overrunEvent,
            conflictingEvents,
            allEvents,
            excludeProposals: alert.proposals,
          }),
        });

        if (!response.ok) {
          throw new Error(`Server error: ${response.status}`);
        }

        const data = await response.json();

        setAlerts((prev) =>
          prev.map((a) =>
            a.id === alertId
              ? {
                  ...a,
                  proposals: [...a.proposals, ...data.proposals],
                  currentProposalIndex: a.proposals.length,
                  message: data.message,
                  isLoading: false,
                }
              : a
          )
        );
      } catch (err) {
        console.error('Find alternate error:', err);
        setAlerts((prev) =>
          prev.map((a) =>
            a.id === alertId ? { ...a, isLoading: false } : a
          )
        );
      }
    },
    [alerts]
  );

  const clearPendingReschedule = useCallback(() => {
    setPendingReschedule(null);
  }, []);

  return {
    alerts,
    pendingReschedule,
    checkAndHandleConflicts,
    dismissAlert,
    keepChanges,
    undoPendingReschedule,
    findAlternatePlan,
    clearPendingReschedule,
  };
}
