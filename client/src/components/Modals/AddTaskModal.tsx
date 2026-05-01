import React, { useState } from 'react';
import { TaskScheduleRequest, TaskScheduleResponse } from '../../types/calendar';

interface AddTaskModalProps {
  isScheduling: boolean;
  scheduleResult: TaskScheduleResponse | null;
  scheduleError: string | null;
  onSchedule: (req: TaskScheduleRequest) => void;
  onAccept: (result: TaskScheduleResponse) => void;
  onClose: () => void;
}

const PRIORITY_COLORS: Record<string, string> = {
  High: '#e05c5c',
  Medium: '#e0a840',
  Low: '#5caa5c',
};

const AddTaskModal: React.FC<AddTaskModalProps> = ({
  isScheduling,
  scheduleResult,
  scheduleError,
  onSchedule,
  onAccept,
  onClose,
}) => {
  const [taskTitle, setTaskTitle] = useState('');
  const [deadline, setDeadline] = useState('');
  const [estimatedHours, setEstimatedHours] = useState('');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState('');

  const handleSubmit = () => {
    if (!taskTitle.trim()) { setFormError('Task name is required'); return; }
    if (!deadline) { setFormError('Deadline is required'); return; }
    setFormError('');
    onSchedule({
      taskTitle: taskTitle.trim(),
      deadline,
      estimatedHours: estimatedHours ? parseFloat(estimatedHours) : undefined,
      notes: notes.trim() || undefined,
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose} onKeyDown={handleKeyDown}>
      <div className="modal-content modal-wide" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-header-title">
            <span className="modal-sparkle">✦</span>
            <h2>Smart Task Scheduler</h2>
          </div>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <div className="modal-body">
          {!scheduleResult ? (
            <>
              <p className="modal-subtitle">
                Enter your task and deadline — AI will estimate duration, split it into chunks, and find optimal slots.
              </p>

              {(formError || scheduleError) && (
                <div className="modal-error">{formError || scheduleError}</div>
              )}

              <div className="form-group">
                <label>Task Name *</label>
                <input
                  type="text"
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  placeholder="e.g. Write CS 599 Final Report"
                  className="form-input"
                  autoFocus
                  disabled={isScheduling}
                />
              </div>

              <div className="form-group">
                <label>Deadline *</label>
                <input
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="form-input"
                  disabled={isScheduling}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Estimated Hours <span className="label-optional">(optional)</span></label>
                  <input
                    type="number"
                    value={estimatedHours}
                    onChange={(e) => setEstimatedHours(e.target.value)}
                    placeholder="Let AI decide"
                    min="0.5"
                    max="40"
                    step="0.5"
                    className="form-input"
                    disabled={isScheduling}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Notes <span className="label-optional">(optional)</span></label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Any context for the AI scheduler..."
                  className="form-input form-textarea"
                  rows={3}
                  disabled={isScheduling}
                />
              </div>
            </>
          ) : (
            <div className="schedule-result">
              <div className="schedule-result-header">
                <div className="schedule-summary">{scheduleResult.message}</div>
                <div className="schedule-badges">
                  <span
                    className="priority-badge"
                    style={{ backgroundColor: PRIORITY_COLORS[scheduleResult.priority] }}
                  >
                    {scheduleResult.priority} Priority
                  </span>
                  <span className="hours-badge">
                    ~{scheduleResult.estimatedHours}h total
                  </span>
                </div>
              </div>

              <div className="schedule-chunks">
                <div className="chunks-label">Proposed schedule:</div>
                {scheduleResult.chunks.map((chunk, i) => (
                  <div key={i} className="chunk-card">
                    <div className="chunk-icon">📋</div>
                    <div className="chunk-info">
                      <div className="chunk-title">{chunk.title}</div>
                      <div className="chunk-time">
                        {chunk.date} · {chunk.startTime}–{chunk.endTime}
                        <span className="chunk-duration">
                          &nbsp;({Math.round((parseInt(chunk.endTime) - parseInt(chunk.startTime)) * 60 / 100 * 100) / 100 || calcDuration(chunk.startTime, chunk.endTime)}h)
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {scheduleResult.reasoning && (
                <div className="schedule-reasoning">
                  <span className="reasoning-icon">💡</span>
                  <span>{scheduleResult.reasoning}</span>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button className="btn-cancel" onClick={onClose}>
            Cancel
          </button>
          <div className="modal-footer-right">
            {!scheduleResult ? (
              <button
                className="btn-save btn-ai"
                onClick={handleSubmit}
                disabled={isScheduling}
              >
                {isScheduling ? (
                  <>
                    <span className="btn-spinner" />
                    Scheduling...
                  </>
                ) : (
                  <>✦ Schedule with AI</>
                )}
              </button>
            ) : (
              <button
                className="btn-save"
                onClick={() => onAccept(scheduleResult)}
              >
                ✓ Add to Calendar
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

function calcDuration(start: string, end: string): string {
  const [sh, sm] = start.split(':').map(Number);
  const [eh, em] = end.split(':').map(Number);
  const mins = (eh * 60 + em) - (sh * 60 + sm);
  return (mins / 60).toFixed(1);
}

export default AddTaskModal;
