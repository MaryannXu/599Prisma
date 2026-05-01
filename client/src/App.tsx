import { useState, useMemo, useCallback, useEffect } from 'react';
import { CalendarEvent, Theme, TaskScheduleResponse } from './types/calendar';
import { useCalendar } from './hooks/useCalendar';
import { useRescheduling } from './hooks/useRescheduling';
import { useAutoSchedule } from './hooks/useAutoSchedule';
import { useWorkload } from './hooks/useWorkload';
import { useWeather } from './hooks/useWeather';
import { getWeekDays } from './utils/timeUtils';
import { getCategoryColor, inferCategory } from './utils/eventUtils';
import CalendarHeader from './components/Calendar/CalendarHeader';
import CalendarGrid from './components/Calendar/CalendarGrid';
import Sidebar from './components/Sidebar/Sidebar';
import EventModal from './components/Modals/EventModal';
import AddTaskModal from './components/Modals/AddTaskModal';

const TODAY = new Date('2026-04-08');

function App() {
  const {
    events,
    currentWeekStart,
    view,
    setView,
    addEvent,
    updateEvent,
    deleteEvent,
    setEvents,
    navigateWeek,
    goToToday,
  } = useCalendar();

  const {
    alerts,
    pendingReschedule,
    checkAndHandleConflicts,
    dismissAlert,
    keepChanges,
    undoPendingReschedule,
    findAlternatePlan,
  } = useRescheduling();

  const {
    isScheduling,
    scheduleResult,
    scheduleError,
    scheduleTask,
    clearResult,
  } = useAutoSchedule();

  // UI state
  const [modalMode, setModalMode] = useState<'create' | 'edit' | 'task' | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [newEventDefaults, setNewEventDefaults] = useState<{ date: string; time: string } | null>(null);

  // Theme / accessibility
  const [theme, setTheme] = useState<Theme>('default');
  const [isDyslexicFont, setIsDyslexicFont] = useState(false);
  const [isLargeFont, setIsLargeFont] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    document.body.classList.toggle('font-dyslexic', isDyslexicFont);
  }, [isDyslexicFont]);

  useEffect(() => {
    document.body.classList.toggle('font-large', isLargeFont);
  }, [isLargeFont]);

  const weekDays = useMemo(() => getWeekDays(currentWeekStart), [currentWeekStart]);
  const workloadByDay = useWorkload(events, weekDays);
  const { weatherByDate, weatherAlerts } = useWeather(weekDays, events);

  // Calendar interactions
  const handleSlotClick = useCallback((date: string, time: string) => {
    setNewEventDefaults({ date, time });
    setSelectedEvent(null);
    setModalMode('create');
  }, []);

  const handleEventClick = useCallback((event: CalendarEvent) => {
    setSelectedEvent(event);
    setModalMode('edit');
  }, []);

  const handleModalClose = useCallback(() => {
    setModalMode(null);
    setSelectedEvent(null);
    setNewEventDefaults(null);
    clearResult();
  }, [clearResult]);

  const handleSaveEvent = useCallback(
    async (eventData: Omit<CalendarEvent, 'id'> | CalendarEvent) => {
      if (modalMode === 'create') {
        const category = (eventData as any).category || inferCategory(eventData.title);
        addEvent({ ...eventData, category, color: getCategoryColor(category) });
        handleModalClose();
      } else if (modalMode === 'edit' && selectedEvent) {
        const updated = { ...selectedEvent, ...eventData } as CalendarEvent;
        const endTimeExtended = updated.endTime !== selectedEvent.endTime && updated.endTime > selectedEvent.endTime;
        updateEvent(selectedEvent.id, updated);
        if (endTimeExtended) {
          const updatedEvents = events.map((e) => (e.id === updated.id ? updated : e));
          await checkAndHandleConflicts(updated, updatedEvents);
        }
        handleModalClose();
      }
    },
    [modalMode, selectedEvent, events, addEvent, updateEvent, checkAndHandleConflicts, handleModalClose]
  );

  const handleDeleteEvent = useCallback(
    (id: string) => { deleteEvent(id); handleModalClose(); },
    [deleteEvent, handleModalClose]
  );

  // Smart Task scheduling
  const handleAcceptSchedule = useCallback(
    (result: TaskScheduleResponse) => {
      result.chunks.forEach((chunk) => {
        const category = inferCategory(chunk.title);
        addEvent({
          title: chunk.title,
          date: chunk.date,
          startTime: chunk.startTime,
          endTime: chunk.endTime,
          category,
          color: getCategoryColor(category),
        });
      });
      handleModalClose();
    },
    [addEvent, handleModalClose]
  );

  // Sidebar alert handlers
  const handleKeepChanges = useCallback(
    (alertId: string) => keepChanges(alertId, events, setEvents),
    [keepChanges, events, setEvents]
  );

  const handleUndo = useCallback(
    () => undoPendingReschedule(events, setEvents),
    [undoPendingReschedule, events, setEvents]
  );

  const handleFindAlternate = useCallback(
    (alertId: string) => findAlternatePlan(alertId, events),
    [findAlternatePlan, events]
  );

  // Weather swap handler
  const handleApplySwap = useCallback(
    (proposal: import('./utils/weatherSwap').SwapProposal) => {
      const updated = events.map((e) => {
        if (e.id === proposal.outdoorEvent.id) return { ...e, date: proposal.newDate };
        const displaced = proposal.displacedEvents.find((d) => d.id === e.id);
        if (displaced) return { ...e, date: proposal.outdoorEvent.date };
        return e;
      });
      setEvents(updated);
    },
    [events, setEvents]
  );

  // Overload warnings
  const overloadedDays = workloadByDay.filter((d) => d.isOverloaded);

  return (
    <div className="app">
      <Sidebar
        today={TODAY}
        events={events}
        alerts={alerts}
        pendingReschedule={pendingReschedule}
        theme={theme}
        isDyslexicFont={isDyslexicFont}
        isLargeFont={isLargeFont}
        weatherAlerts={weatherAlerts}
        weatherByDate={weatherByDate}
        onDateClick={() => {}}
        onDismissAlert={dismissAlert}
        onKeepChanges={handleKeepChanges}
        onFindAlternate={handleFindAlternate}
        onUndo={handleUndo}
        onOpenAddEvent={() => { setModalMode('create'); setSelectedEvent(null); setNewEventDefaults(null); }}
        onOpenAddTask={() => { clearResult(); setModalMode('task'); }}
        onApplySwap={handleApplySwap}
        onThemeChange={setTheme}
        onDyslexicFontChange={setIsDyslexicFont}
        onLargeFontChange={setIsLargeFont}
      />

      <div className="main-area">
        {view === 'week' ? (
          <>
            <CalendarHeader
              weekDays={weekDays}
              today={TODAY}
              currentWeekStart={currentWeekStart}
              view={view}
              workloadByDay={workloadByDay}
              weatherByDate={weatherByDate}
              onNavigate={navigateWeek}
              onToday={goToToday}
              onViewChange={setView}
            />

            {overloadedDays.length > 0 && (
              <div className="overload-banner">
                ⚠ Heavy load on {overloadedDays.map((d) => d.date).join(', ')} — consider redistributing tasks.
              </div>
            )}

            <div className="calendar-scroll">
              <CalendarGrid
                weekStart={currentWeekStart}
                events={events}
                alerts={alerts}
                onSlotClick={handleSlotClick}
                onEventClick={handleEventClick}
              />
            </div>
          </>
        ) : (
          <div className="coming-soon">
            <CalendarHeader
              weekDays={weekDays}
              today={TODAY}
              currentWeekStart={currentWeekStart}
              view={view}
              workloadByDay={workloadByDay}
              weatherByDate={weatherByDate}
              onNavigate={navigateWeek}
              onToday={goToToday}
              onViewChange={setView}
            />
            <div className="coming-soon-message">
              <div className="coming-soon-icon">🗓</div>
              <h2>{view.charAt(0).toUpperCase() + view.slice(1)} View</h2>
              <p>Coming soon! Switch to Week view for full functionality.</p>
            </div>
          </div>
        )}
      </div>

      {/* Event create/edit modal */}
      {(modalMode === 'create' || modalMode === 'edit') && (
        <EventModal
          event={modalMode === 'edit' ? selectedEvent ?? undefined : undefined}
          defaultDate={newEventDefaults?.date}
          defaultStartTime={newEventDefaults?.time}
          onSave={handleSaveEvent}
          onDelete={modalMode === 'edit' ? handleDeleteEvent : undefined}
          onClose={handleModalClose}
        />
      )}

      {/* Smart Task scheduling modal */}
      {modalMode === 'task' && (
        <AddTaskModal
          isScheduling={isScheduling}
          scheduleResult={scheduleResult}
          scheduleError={scheduleError}
          onSchedule={(req) => scheduleTask(req, events)}
          onAccept={handleAcceptSchedule}
          onClose={handleModalClose}
        />
      )}
    </div>
  );
}

export default App;
