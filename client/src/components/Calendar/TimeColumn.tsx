import React from 'react';
import { CALENDAR_START_HOUR, CALENDAR_END_HOUR, HOUR_HEIGHT } from '../../utils/timeUtils';

const TimeColumn: React.FC = () => {
  const hours: number[] = [];
  for (let h = CALENDAR_START_HOUR; h <= CALENDAR_END_HOUR; h++) {
    hours.push(h);
  }

  return (
    <div className="time-column">
      {hours.map((h) => {
        const period = h >= 12 ? 'PM' : 'AM';
        const displayHour = h % 12 || 12;
        const label = `${displayHour} ${period}`;
        return (
          <div
            key={h}
            className="time-label"
            style={{ height: `${HOUR_HEIGHT}px` }}
          >
            <span>{label}</span>
          </div>
        );
      })}
    </div>
  );
};

export default TimeColumn;
