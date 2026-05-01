import React, { useState, useCallback } from 'react';
import { CalendarEvent, Alert, Theme, WeatherData } from '../../types/calendar';
import { formatDateKey, formatDisplayTime } from '../../utils/timeUtils';
import { sortEventsByTime } from '../../utils/eventUtils';
import { WeatherAlert } from '../../hooks/useWeather';
import { findWeatherSwap, SwapProposal } from '../../utils/weatherSwap';
import MiniCalendar from './MiniCalendar';
import AlertPanel from './AlertPanel';

interface SidebarProps {
  today: Date;
  events: CalendarEvent[];
  alerts: Alert[];
  pendingReschedule: { alertId: string } | null;
  theme: Theme;
  isDyslexicFont: boolean;
  isLargeFont: boolean;
  weatherAlerts: WeatherAlert[];
  weatherByDate: Record<string, WeatherData>;
  onDateClick: (date: Date) => void;
  onDismissAlert: (alertId: string) => void;
  onKeepChanges: (alertId: string) => void;
  onFindAlternate: (alertId: string) => void;
  onUndo: () => void;
  onOpenAddEvent: () => void;
  onOpenAddTask: () => void;
  onApplySwap: (proposal: SwapProposal) => void;
  onThemeChange: (t: Theme) => void;
  onDyslexicFontChange: (v: boolean) => void;
  onLargeFontChange: (v: boolean) => void;
}

const THEMES: { value: Theme; label: string; swatch: string }[] = [
  { value: 'default', label: 'Default', swatch: '#4a7fc1' },
  { value: 'pastel',  label: 'Pastel',  swatch: '#ffb3c6' },
  { value: 'vivid',   label: 'Vivid',   swatch: '#ff4444' },
];

// ── Weather alert card with inline Smart Swap ─────────────────────────────────
interface WeatherAlertCardProps {
  wa: WeatherAlert;
  allEvents: CalendarEvent[];
  weatherByDate: Record<string, WeatherData>;
  onApplySwap: (p: SwapProposal) => void;
}

const WeatherAlertCard: React.FC<WeatherAlertCardProps> = ({
  wa, allEvents, weatherByDate, onApplySwap,
}) => {
  const [proposal, setProposal] = useState<SwapProposal | null | 'none'>(null);

  const handleSmartSwap = useCallback(() => {
    const p = findWeatherSwap(wa.event, allEvents, weatherByDate);
    setProposal(p ?? 'none');
  }, [wa.event, allEvents, weatherByDate]);

  const handleAccept = useCallback(() => {
    if (proposal && proposal !== 'none') {
      onApplySwap(proposal);
      setProposal(null);
    }
  }, [proposal, onApplySwap]);

  // Format a date string like "2026-04-11" → "Sat Apr 11"
  const fmtDate = (d: string) => {
    const dt = new Date(d + 'T12:00:00');
    return dt.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  };

  return (
    <div className="weather-alert-card">
      <div className="weather-alert-top">
        <span className="weather-alert-icon">{wa.weather.emoji}</span>
        <div className="weather-alert-info">
          <div className="weather-alert-title">
            {wa.weather.description} · {fmtDate(wa.date)}
          </div>
          <div className="weather-alert-body">
            "{wa.event.title}" is outdoor — consider rescheduling.
          </div>
        </div>
      </div>

      {proposal === null && (
        <button className="btn-smart-swap" onClick={handleSmartSwap}>
          ✦ Smart Swap
        </button>
      )}

      {proposal === 'none' && (
        <div className="swap-no-slot">
          No available slot found this week.
        </div>
      )}

      {proposal && proposal !== 'none' && (
        <div className="swap-proposal">
          <div className="swap-proposal-title">Proposed swap:</div>
          <div className="swap-move">
            <span className="swap-arrow">→</span>
            <span>
              Move <strong>{proposal.outdoorEvent.title}</strong> to{' '}
              <strong>{fmtDate(proposal.newDate)}</strong>{' '}
              {proposal.newWeather.emoji}
            </span>
          </div>
          {proposal.displacedEvents.map((e) => (
            <div className="swap-move" key={e.id}>
              <span className="swap-arrow">→</span>
              <span>
                Move <strong>{e.title}</strong> ({formatDisplayTime(e.startTime)}–{formatDisplayTime(e.endTime)}) to{' '}
                <strong>{fmtDate(wa.date)}</strong>
              </span>
            </div>
          ))}
          <div className="swap-actions">
            <button className="btn-swap-dismiss" onClick={() => setProposal(null)}>
              Cancel
            </button>
            <button className="btn-swap-accept" onClick={handleAccept}>
              Accept Swap
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

// ── Main Sidebar ──────────────────────────────────────────────────────────────
const Sidebar: React.FC<SidebarProps> = ({
  today,
  events,
  alerts,
  pendingReschedule,
  theme,
  isDyslexicFont,
  isLargeFont,
  weatherAlerts,
  weatherByDate,
  onDateClick,
  onDismissAlert,
  onKeepChanges,
  onFindAlternate,
  onUndo,
  onOpenAddEvent,
  onOpenAddTask,
  onApplySwap,
  onThemeChange,
  onDyslexicFontChange,
  onLargeFontChange,
}) => {
  const [showSettings, setShowSettings] = useState(false);
  const todayKey = formatDateKey(today);
  const todayEvents = sortEventsByTime(events.filter((e) => e.date === todayKey));

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <span className="logo-text">Prisma</span>
        <span className="logo-sub">Calendar</span>
      </div>

      <MiniCalendar today={today} selectedDate={today} onDateClick={onDateClick} />

      {/* Create buttons */}
      <div className="sidebar-create-area">
        <button className="btn-create-event" onClick={onOpenAddEvent}>
          + Event
        </button>
        <button className="btn-create-task" onClick={onOpenAddTask}>
          ✦ Smart Task
        </button>
      </div>

      {/* Weather alerts with swap */}
      {weatherAlerts.length > 0 && (
        <div className="sidebar-section weather-alert-section">
          <div className="sidebar-section-title">Weather Alert</div>
          {weatherAlerts.map((wa, i) => (
            <WeatherAlertCard
              key={i}
              wa={wa}
              allEvents={events}
              weatherByDate={weatherByDate}
              onApplySwap={onApplySwap}
            />
          ))}
        </div>
      )}

      {/* Today's events */}
      <div className="sidebar-section">
        <div className="sidebar-section-title">Today</div>
        {todayEvents.length === 0 ? (
          <div className="sidebar-empty">No events today</div>
        ) : (
          <div className="today-events">
            {todayEvents.map((event) => (
              <div key={event.id} className="today-event-item">
                <div
                  className="today-event-dot"
                  style={{ backgroundColor: event.color || '#a0b4c8' }}
                />
                <div className="today-event-info">
                  <div className="today-event-title">{event.title}</div>
                  <div className="today-event-time">
                    {formatDisplayTime(event.startTime)} – {formatDisplayTime(event.endTime)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <AlertPanel
        alerts={alerts}
        events={events}
        onDismiss={onDismissAlert}
        onKeepChanges={onKeepChanges}
        onFindAlternate={onFindAlternate}
        pendingReschedule={pendingReschedule}
        onUndo={onUndo}
      />

      {/* Settings */}
      <div className="sidebar-settings">
        <button
          className="settings-toggle"
          onClick={() => setShowSettings((v) => !v)}
        >
          <span>⚙ Settings</span>
          <span className="settings-chevron">{showSettings ? '▲' : '▼'}</span>
        </button>

        {showSettings && (
          <div className="settings-body">
            <div className="settings-group">
              <div className="settings-group-label">Theme</div>
              <div className="theme-swatches">
                {THEMES.map((t) => (
                  <button
                    key={t.value}
                    className={`theme-swatch-btn ${theme === t.value ? 'active' : ''}`}
                    onClick={() => onThemeChange(t.value)}
                    title={t.label}
                  >
                    <span className="theme-swatch-dot" style={{ backgroundColor: t.swatch }} />
                    <span className="theme-swatch-label">{t.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="settings-group">
              <div className="settings-group-label">Accessibility</div>
              <label className="settings-toggle-row">
                <input
                  type="checkbox"
                  checked={isDyslexicFont}
                  onChange={(e) => onDyslexicFontChange(e.target.checked)}
                />
                <span>Dyslexic-friendly font</span>
              </label>
              <label className="settings-toggle-row">
                <input
                  type="checkbox"
                  checked={isLargeFont}
                  onChange={(e) => onLargeFontChange(e.target.checked)}
                />
                <span>Larger text</span>
              </label>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
