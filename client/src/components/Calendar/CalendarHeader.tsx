import React from 'react';
import { WorkloadDay, WeatherData } from '../../types/calendar';
import { formatDayOfWeek, formatDayNumber, formatMonthYear, isSameDay, formatDateKey } from '../../utils/timeUtils';
import WorkloadBar from './WorkloadBar';

interface CalendarHeaderProps {
  weekDays: Date[];
  today: Date;
  currentWeekStart: Date;
  view: string;
  workloadByDay: WorkloadDay[];
  weatherByDate: Record<string, WeatherData>;
  onNavigate: (dir: 1 | -1) => void;
  onToday: () => void;
  onViewChange: (v: 'week' | 'day' | 'month') => void;
}

const CalendarHeader: React.FC<CalendarHeaderProps> = ({
  weekDays,
  today,
  currentWeekStart,
  view,
  workloadByDay,
  weatherByDate,
  onNavigate,
  onToday,
  onViewChange,
}) => {
  const monthLabel = formatMonthYear(currentWeekStart);
  const workloadMap: Record<string, WorkloadDay> = {};
  workloadByDay.forEach((w) => { workloadMap[w.date] = w; });

  return (
    <div className="calendar-header">
      <div className="calendar-header-top">
        <div className="calendar-nav">
          <button className="nav-btn" onClick={onToday}>Today</button>
          <button className="nav-btn icon-btn" onClick={() => onNavigate(-1)}>&#8249;</button>
          <button className="nav-btn icon-btn" onClick={() => onNavigate(1)}>&#8250;</button>
          <span className="month-label">{monthLabel}</span>
        </div>
        <div className="view-toggle">
          {(['day', 'week', 'month'] as const).map((v) => (
            <button
              key={v}
              className={`view-btn ${view === v ? 'active' : ''}`}
              onClick={() => onViewChange(v)}
            >
              {v.charAt(0).toUpperCase() + v.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="calendar-day-headers">
        <div className="time-gutter-header" />
        {weekDays.map((day) => {
          const dateKey = formatDateKey(day);
          const isToday = isSameDay(day, today);
          const weather = weatherByDate[dateKey];
          const workload = workloadMap[dateKey];

          return (
            <div
              key={dateKey}
              className={`day-header-cell ${isToday ? 'today' : ''}`}
            >
              <div className="day-header-top">
                <span className="day-name">{formatDayOfWeek(day)}</span>
                {weather && (
                  <span
                    className="weather-icon"
                    title={`${weather.description} · ${weather.rainProbability}% rain`}
                  >
                    {weather.emoji}
                  </span>
                )}
              </div>
              <span className={`day-number ${isToday ? 'today-circle' : ''}`}>
                {formatDayNumber(day)}
              </span>
              {workload && (
                <div className="day-header-workload">
                  <WorkloadBar workload={workload} />
                  {workload.isOverloaded && (
                    <span className="overload-badge" title="Heavy cognitive load today">⚠</span>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default CalendarHeader;
