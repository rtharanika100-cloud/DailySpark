import React from 'react';
import { Target, CheckCircle2 } from 'lucide-react';
import { Card } from '../ui/Card';
import { ProgressBar } from '../ui/ProgressBar';
import { Badge } from '../ui/Badge';

interface DailyProgressCardProps {
  todayMinutes: number;
  dailyGoalMinutes: number;
  completedSessionsToday: number;
  onEditGoal: () => void;
}

export const DailyProgressCard: React.FC<DailyProgressCardProps> = ({
  todayMinutes,
  dailyGoalMinutes,
  completedSessionsToday,
  onEditGoal,
}) => {
  const safeGoal = Math.max(15, dailyGoalMinutes);
  const percent = Math.min(100, Math.round((todayMinutes / safeGoal) * 100));
  const remaining = Math.max(0, safeGoal - todayMinutes);
  const goalReached = todayMinutes >= safeGoal;

  return (
    <Card padding="md">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-md bg-canvas border border-line flex items-center justify-center text-primary shrink-0">
            <Target className="w-[18px] h-[18px]" strokeWidth={1.75} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold text-ink">Daily Progress</h2>
              {goalReached ? (
                <Badge tone="success">
                  <CheckCircle2 className="w-3 h-3" />
                  Goal reached
                </Badge>
              ) : (
                <Badge tone="neutral">{percent}% complete</Badge>
              )}
            </div>
            <p className="text-xs text-ink-muted mt-0.5 tabular-nums">
              {goalReached
                ? `Exceeded your ${safeGoal} min daily focus goal across ${completedSessionsToday} sessions.`
                : `${remaining} min remaining to reach your ${safeGoal} min daily focus goal.`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 self-start sm:self-center">
          <div className="text-left sm:text-right tabular-nums">
            <span className="text-lg font-semibold text-ink">{todayMinutes}</span>
            <span className="text-xs text-ink-muted"> / {safeGoal} min</span>
          </div>
          <button
            type="button"
            onClick={onEditGoal}
            className="text-xs font-medium text-ink-muted hover:text-primary transition-colors underline underline-offset-4 decoration-line hover:decoration-primary"
          >
            Adjust goal
          </button>
        </div>
      </div>

      <div className="mt-4">
        <ProgressBar
          value={percent}
          tone={goalReached ? 'success' : 'primary'}
          height="md"
          label="Daily focus progress"
        />
        <div className="mt-2 flex justify-between text-[11px] text-ink-muted tabular-nums">
          <span>0m</span>
          <span>{Math.round(safeGoal * 0.25)}m</span>
          <span>{Math.round(safeGoal * 0.5)}m</span>
          <span>{Math.round(safeGoal * 0.75)}m</span>
          <span>{safeGoal}m</span>
        </div>
      </div>
    </Card>
  );
};
