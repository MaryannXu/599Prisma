import React from 'react';
import { CalendarEvent } from '../../types/calendar';
import { EventLayout } from '../../utils/eventUtils';
import {
  CALENDAR_START_HOUR,
  CALENDAR_END_HOUR,
  HOUR_HEIGHT,
  pixelsToTime,
  formatDateKey,
} from '../../utils/timeUtils';
import EventBlock from './EventBlock';

interface DayColumnProps {
  date: Date;
  layouts: EventLayout[];
  proposedLayouts?: EventLayout[];
  grayedEventIds?: string[];
  onSlotClick: (date: string, time: string) => void;
  onEventClick: (event: CalendarEvent) => void;
}

const TOTAL_HOURS = CALENDAR_END_HOUR - CALENDAR_START_HOUR + 1;

const DayColumn: React.FC<DayColumnProps> = ({
  date,
  layouts,
  proposedLayouts = [],
  grayedEventIds = [],
  onSlotClick,
  onEventClick,
}) => {
  const dateKey = formatDateKey(date);
  const totalHeight = TOTAL_HOURS * HOUR_HEIGHT;

  const handleColumnClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const y = e.clientY - rect.top;
    const time = pixelsToTime(y);
    onSlotClick(dateKey, time);
  };

  return (
    <div
      className="day-column"
      style={{ height: `${totalHeight}px`, position: 'relative' }}
      onClick={handleColumnClick}
    >
      {/* Hour grid lines */}
      {Array.from({ length: TOTAL_HOURS }, (_, i) => (
        <div
          key={i}
          className="hour-line"
          style={{ top: `${i * HOUR_HEIGHT}px` }}
        />
      ))}

      {/* Grayed-out (conflicted original) event positions */}
      {layouts
        .filter((l) => grayedEventIds.includes(l.event.id))
        .map((layout) => (
          <EventBlock
            key={`gray-${layout.event.id}`}
            event={layout.event}
            column={layout.column}
            totalColumns={layout.totalColumns}
            onClick={onEventClick}
            isGrayed={true}
          />
        ))}

      {/* Normal events (skip grayed ones) */}
      {layouts
        .filter((l) => !grayedEventIds.includes(l.event.id))
        .map((layout) => (
          <EventBlock
            key={layout.event.id}
            event={layout.event}
            column={layout.column}
            totalColumns={layout.totalColumns}
            onClick={onEventClick}
            isDashed={false}
          />
        ))}

      {/* Proposed (dashed) events */}
      {proposedLayouts.map((layout) => (
        <EventBlock
          key={`proposed-${layout.event.id}`}
          event={layout.event}
          column={layout.column}
          totalColumns={layout.totalColumns}
          onClick={onEventClick}
          isDashed={true}
          isProposed={true}
        />
      ))}
    </div>
  );
};

export default DayColumn;
