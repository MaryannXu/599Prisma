import React from 'react';
import { CalendarEvent } from '../../types/calendar';
import { timeToPixels, durationToPixels, formatDisplayTime } from '../../utils/timeUtils';

interface EventBlockProps {
  event: CalendarEvent;
  column: number;
  totalColumns: number;
  onClick: (event: CalendarEvent) => void;
  isDashed?: boolean;
  isGrayed?: boolean;
  isProposed?: boolean;
}

const EventBlock: React.FC<EventBlockProps> = ({
  event,
  column,
  totalColumns,
  onClick,
  isDashed = false,
  isGrayed = false,
  isProposed = false,
}) => {
  const top = timeToPixels(event.startTime);
  const height = Math.max(durationToPixels(event.startTime, event.endTime), 20);
  const widthPct = 100 / totalColumns;
  const leftPct = column * widthPct;

  const categoryClass = isGrayed
    ? 'event-cat-grayed'
    : `event-cat-${event.category || 'other'}`;

  const style: React.CSSProperties = {
    position: 'absolute',
    top: `${top}px`,
    height: `${height}px`,
    left: `calc(${leftPct}% + 2px)`,
    width: `calc(${widthPct}% - 4px)`,
    borderRadius: '4px',
    padding: '3px 5px',
    overflow: 'hidden',
    cursor: 'pointer',
    boxSizing: 'border-box',
    fontSize: '11px',
    fontWeight: 500,
    lineHeight: 1.3,
    zIndex: isDashed ? 5 : 4,
    border: isDashed ? '2px dashed rgba(0,0,0,0.35)' : undefined,
    opacity: isGrayed ? 0.55 : 1,
    transition: 'opacity 0.2s, filter 0.2s',
  };

  return (
    <div
      className={`event-block ${categoryClass}`}
      style={style}
      onClick={(e) => {
        e.stopPropagation();
        onClick(event);
      }}
      title={`${event.title}\n${formatDisplayTime(event.startTime)} – ${formatDisplayTime(event.endTime)}${event.location ? '\n' + event.location : ''}`}
    >
      <div className="event-block-title">
        {isProposed && <span style={{ fontSize: '9px', marginRight: 2 }}>→</span>}
        {event.isOutdoor && <span style={{ fontSize: '9px', marginRight: 2 }}>🌿</span>}
        {event.title}
      </div>
      {height > 30 && (
        <div className="event-block-time">
          {formatDisplayTime(event.startTime)} – {formatDisplayTime(event.endTime)}
        </div>
      )}
      {height > 45 && event.location && (
        <div className="event-block-location">
          {event.location}
        </div>
      )}
    </div>
  );
};

export default EventBlock;
