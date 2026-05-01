import React from 'react';
import { Alert, CalendarEvent } from '../../types/calendar';

interface AlertPanelProps {
  alerts: Alert[];
  events: CalendarEvent[];
  onDismiss: (alertId: string) => void;
  onKeepChanges: (alertId: string) => void;
  onFindAlternate: (alertId: string) => void;
  pendingReschedule: { alertId: string } | null;
  onUndo: () => void;
}

const AlertPanel: React.FC<AlertPanelProps> = ({
  alerts,
  events,
  onDismiss,
  onKeepChanges,
  onFindAlternate,
  pendingReschedule,
  onUndo,
}) => {
  return (
    <div className="alert-panel">
      <div className="sidebar-section-title">Alerts</div>

      {pendingReschedule && (
        <div className="alert-card undo-card">
          <div className="alert-message">Rescheduling applied.</div>
          <button className="btn-undo" onClick={onUndo}>
            Undo
          </button>
        </div>
      )}

      {alerts.length === 0 && !pendingReschedule && (
        <div className="no-alerts">No alerts</div>
      )}

      {alerts.map((alert) => {
        const currentProposal = alert.proposals[alert.currentProposalIndex];
        const hasMultipleProposals = alert.proposals.length > 1;

        return (
          <div key={alert.id} className="alert-card">
            <div className="alert-header">
              <span className="alert-icon">⚠</span>
              <button
                className="alert-dismiss"
                onClick={() => onDismiss(alert.id)}
                title="Dismiss (no changes)"
              >
                ✕
              </button>
            </div>

            <div className="alert-message">{alert.message}</div>

            {alert.isLoading && (
              <div className="alert-loading">
                <div className="loading-spinner" />
                <span>Getting AI suggestions...</span>
              </div>
            )}

            {!alert.isLoading && currentProposal && (
              <div className="alert-proposal">
                <div className="proposal-label">Suggested plan:</div>
                <div className="proposal-description">{currentProposal.description}</div>

                {hasMultipleProposals && (
                  <div className="proposal-nav">
                    Plan {alert.currentProposalIndex + 1} of {alert.proposals.length}
                  </div>
                )}

                <div className="alert-actions">
                  <button
                    className="btn-alternate"
                    onClick={() => onFindAlternate(alert.id)}
                    disabled={alert.isLoading}
                  >
                    Find Alternate
                  </button>
                  <button
                    className="btn-keep"
                    onClick={() => onKeepChanges(alert.id)}
                  >
                    Keep Changes
                  </button>
                </div>
              </div>
            )}

            {!alert.isLoading && alert.proposals.length === 0 && (
              <div className="alert-no-plan">
                I couldn't find space for all displaced tasks. Please review these manually.
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default AlertPanel;
