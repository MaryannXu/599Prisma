import React, { useState } from 'react';
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addDays,
  addMonths,
  subMonths,
  isSameDay,
  isSameMonth,
} from 'date-fns';

interface MiniCalendarProps {
  today: Date;
  selectedDate: Date;
  onDateClick: (date: Date) => void;
}

const MiniCalendar: React.FC<MiniCalendarProps> = ({ today, selectedDate, onDateClick }) => {
  const [viewMonth, setViewMonth] = useState(new Date(today));

  const monthStart = startOfMonth(viewMonth);
  const monthEnd = endOfMonth(viewMonth);
  const calStart = startOfWeek(monthStart, { weekStartsOn: 0 });
  const calEnd = endOfWeek(monthEnd, { weekStartsOn: 0 });

  const weeks: Date[][] = [];
  let current = calStart;
  while (current <= calEnd) {
    const week: Date[] = [];
    for (let i = 0; i < 7; i++) {
      week.push(current);
      current = addDays(current, 1);
    }
    weeks.push(week);
  }

  const dayNames = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

  return (
    <div className="mini-calendar">
      <div className="mini-cal-header">
        <button
          className="mini-nav-btn"
          onClick={() => setViewMonth(subMonths(viewMonth, 1))}
        >
          ‹
        </button>
        <span className="mini-month-label">{format(viewMonth, 'MMMM yyyy')}</span>
        <button
          className="mini-nav-btn"
          onClick={() => setViewMonth(addMonths(viewMonth, 1))}
        >
          ›
        </button>
      </div>
      <div className="mini-cal-grid">
        {dayNames.map((d, i) => (
          <div key={i} className="mini-day-name">
            {d}
          </div>
        ))}
        {weeks.flat().map((day, idx) => {
          const isToday = isSameDay(day, today);
          const isSelected = isSameDay(day, selectedDate);
          const isCurrentMonth = isSameMonth(day, viewMonth);
          return (
            <div
              key={idx}
              className={`mini-day ${isToday ? 'mini-today' : ''} ${isSelected ? 'mini-selected' : ''} ${!isCurrentMonth ? 'mini-other-month' : ''}`}
              onClick={() => onDateClick(day)}
            >
              {format(day, 'd')}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default MiniCalendar;
