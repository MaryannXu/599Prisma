import React from 'react';
import { WorkloadDay } from '../../types/calendar';

interface WorkloadBarProps {
  workload: WorkloadDay;
}

const MAX_LOAD = 8; // cognitive hours for "full" bar

const WorkloadBar: React.FC<WorkloadBarProps> = ({ workload }) => {
  const pct = Math.min((workload.cognitiveLoad / MAX_LOAD) * 100, 100);
  const color = workload.isOverloaded
    ? 'var(--workload-high)'
    : pct > 40
    ? 'var(--workload-mid)'
    : 'var(--workload-low)';

  return (
    <div className="workload-bar-wrap" title={`Cognitive load: ${workload.cognitiveLoad.toFixed(1)}h${workload.isOverloaded ? ' ⚠ Overloaded' : ''}`}>
      <div
        className="workload-bar-fill"
        style={{ width: `${pct}%`, backgroundColor: color }}
      />
    </div>
  );
};

export default WorkloadBar;
