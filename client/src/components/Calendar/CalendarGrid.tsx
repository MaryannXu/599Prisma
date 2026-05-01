import React, { useMemo } from 'react';
import { CalendarEvent, Alert, RescheduleProposal } from '../../types/calendar';
import { formatDateKey, getWeekDays } from '../../utils/timeUtils';
import { getEventsForDay, computeEventLayouts } from '../../utils/eventUtils';
import TimeColumn from './TimeColumn';
import DayColumn from './DayColumn';

interface CalendarGridProps {
  weekStart: Date;
  events: CalendarEvent[];
  alerts: Alert[];
  onSlotClick: (date: string, time: string) => void;
  onEventClick: (event: CalendarEvent) => void;
}

const CalendarGrid: React.FC<CalendarGridProps> = ({
  weekStart,
  events,
  alerts,
  onSlotClick,
  onEventClick,
}) => {
  const weekDays = useMemo(() => getWeekDays(weekStart), [weekStart]);

  // Build set of grayed (conflicted) event IDs and proposed events from active alerts
  const { grayedEventIds, proposedEvents } = useMemo(() => {
    const grayed = new Set<string>();
    const proposed: CalendarEvent[] = [];

    alerts.forEach((alert) => {
      const currentProposal = alert.proposals[alert.currentProposalIndex];
      if (!currentProposal) return;

      // Gray out conflicted original events
      alert.conflictingEventIds.forEach((id) => grayed.add(id));

      // Build proposed versions of rescheduled events
      currentProposal.changes.forEach((change) => {
        const original = events.find((e) => e.id === change.eventId);
        if (original) {
          proposed.push({
            ...original,
            id: `proposed_${original.id}`,
            date: change.newDate,
            startTime: change.newStart,
            endTime: change.newEnd,
          });
        }
      });
    });

    return { grayedEventIds: Array.from(grayed), proposedEvents: proposed };
  }, [alerts, events]);

  return (
    <div className="calendar-grid">
      <TimeColumn />
      {weekDays.map((day) => {
        const dateKey = formatDateKey(day);
        const dayEvents = getEventsForDay(events, dateKey);
        const layouts = computeEventLayouts(dayEvents);

        const dayProposed = getEventsForDay(proposedEvents, dateKey);
        const proposedLayouts = computeEventLayouts(dayProposed);

        return (
          <DayColumn
            key={dateKey}
            date={day}
            layouts={layouts}
            proposedLayouts={proposedLayouts}
            grayedEventIds={grayedEventIds}
            onSlotClick={onSlotClick}
            onEventClick={onEventClick}
          />
        );
      })}
    </div>
  );
};

export default CalendarGrid;
