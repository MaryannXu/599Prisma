import React, { useState, useEffect } from 'react';
import { CalendarEvent, EventCategory } from '../../types/calendar';
import { getCategoryColor, inferCategory } from '../../utils/eventUtils';
import { formatDisplayTime } from '../../utils/timeUtils';

interface EventModalProps {
  event?: CalendarEvent; // undefined = create mode
  defaultDate?: string;
  defaultStartTime?: string;
  onSave: (event: Omit<CalendarEvent, 'id'> | CalendarEvent) => void;
  onDelete?: (id: string) => void;
  onClose: () => void;
}

const CATEGORIES: { value: EventCategory; label: string }[] = [
  { value: 'meal', label: 'Meal' },
  { value: 'workout', label: 'Workout' },
  { value: 'class', label: 'Class' },
  { value: 'lab', label: 'Lab' },
  { value: 'assignment', label: 'Assignment' },
  { value: 'meeting', label: 'Meeting' },
  { value: 'recreation', label: 'Recreation' },
  { value: 'event', label: 'Event' },
  { value: 'other', label: 'Other' },
];

const EventModal: React.FC<EventModalProps> = ({
  event,
  defaultDate,
  defaultStartTime,
  onSave,
  onDelete,
  onClose,
}) => {
  const isEditMode = !!event;

  const [title, setTitle] = useState(event?.title || '');
  const [date, setDate] = useState(event?.date || defaultDate || '');
  const [startTime, setStartTime] = useState(event?.startTime || defaultStartTime || '09:00');
  const [endTime, setEndTime] = useState(event?.endTime || '10:00');
  const [location, setLocation] = useState(event?.location || '');
  const [isOutdoor, setIsOutdoor] = useState(event?.isOutdoor || false);
  const [category, setCategory] = useState<EventCategory>(
    event?.category || 'other'
  );
  const [error, setError] = useState('');

  // Auto-infer category from title
  useEffect(() => {
    if (!isEditMode && title) {
      setCategory(inferCategory(title));
    }
  }, [title, isEditMode]);

  const handleSave = () => {
    if (!title.trim()) {
      setError('Title is required');
      return;
    }
    if (!date) {
      setError('Date is required');
      return;
    }
    if (!startTime || !endTime) {
      setError('Start and end time are required');
      return;
    }
    if (startTime >= endTime) {
      setError('End time must be after start time');
      return;
    }

    const color = getCategoryColor(category);

    if (isEditMode && event) {
      onSave({
        ...event,
        title: title.trim(),
        date,
        startTime,
        endTime,
        location: location.trim() || undefined,
        isOutdoor,
        category,
        color,
      });
    } else {
      onSave({
        title: title.trim(),
        date,
        startTime,
        endTime,
        location: location.trim() || undefined,
        isOutdoor,
        category,
        color,
      });
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose} onKeyDown={handleKeyDown}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{isEditMode ? 'Edit Event' : 'New Event'}</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <div className="modal-body">
          {error && <div className="modal-error">{error}</div>}

          <div className="form-group">
            <label>Title *</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Event title"
              autoFocus
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label>Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as EventCategory)}
              className="form-input"
            >
              {CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>{c.label}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Date *</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="form-input"
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Start Time *</label>
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="form-input"
              />
            </div>
            <div className="form-group">
              <label>End Time *</label>
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="form-input"
              />
            </div>
          </div>

          <div className="form-group">
            <label>Location</label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Optional location"
              className="form-input"
            />
          </div>

          <div className="form-group checkbox-group">
            <label>
              <input
                type="checkbox"
                checked={isOutdoor}
                onChange={(e) => setIsOutdoor(e.target.checked)}
              />
              <span>Outdoor event</span>
            </label>
          </div>

          {isEditMode && (
            <div className="modal-note">
              <small>
                Changing the end time may trigger conflict detection and AI rescheduling suggestions.
              </small>
            </div>
          )}
        </div>

        <div className="modal-footer">
          {isEditMode && onDelete && event && (
            <button
              className="btn-delete"
              onClick={() => onDelete(event.id)}
            >
              Delete
            </button>
          )}
          <div className="modal-footer-right">
            <button className="btn-cancel" onClick={onClose}>
              Cancel
            </button>
            <button className="btn-save" onClick={handleSave}>
              {isEditMode ? 'Save Changes' : 'Create Event'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventModal;
