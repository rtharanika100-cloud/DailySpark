import React from 'react';
import { CheckCircle2, Clock, Layers, CheckSquare } from 'lucide-react';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { ProgressBar } from '../ui/ProgressBar';
import { DailyChallenge } from '../../types/gamification';

interface DailyChallengesCardProps {
  challenges: DailyChallenge[];
}

const CHALLENGE_ICONS: Record<DailyChallenge['id'], React.ReactNode> = {
  focus_blocks: <Layers className="w-3.5 h-3.5" strokeWidth={1.75} />,
  focus_minutes: <Clock className="w-3.5 h-3.5" strokeWidth={1.75} />,
  tasks_done: <CheckSquare className="w-3.5 h-3.5" strokeWidth={1.75} />,
};

export const DailyChallengesCard: React.FC<DailyChallengesCardProps> = ({
  challenges,
}) => {
  const completedCount = challenges.filter((c) => c.completed).length;

  return (
    <Card padding="none">
      <div className="px-5 py-4 border-b border-line flex items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-ink">Daily Challenges</h2>
          <p className="text-xs text-ink-muted mt-0.5">
            Resets automatically at local midnight
          </p>
        </div>
        <Badge
          tone={completedCount === challenges.length ? 'success' : 'neutral'}
          className="tabular-nums"
        >
          {completedCount}/{challenges.length} done
        </Badge>
      </div>

      <div className="divide-y divide-line">
        {challenges.map((challenge) => {
          const pct = Math.min(
            100,
            Math.round((challenge.current / challenge.target) * 100)
          );
          return (
            <div key={challenge.id} className="px-5 py-3.5 space-y-2">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5 min-w-0">
                  <span
                    className={`mt-0.5 w-7 h-7 rounded border flex items-center justify-center shrink-0 ${
                      challenge.completed
                        ? 'bg-status-success/10 border-status-success/25 text-status-success'
                        : 'bg-canvas border-line text-ink-muted'
                    }`}
                  >
                    {challenge.completed ? (
                      <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={2} />
                    ) : (
                      CHALLENGE_ICONS[challenge.id]
                    )}
                  </span>
                  <div className="min-w-0">
                    <p
                      className={`text-xs font-semibold truncate ${
                        challenge.completed ? 'text-ink-muted' : 'text-ink'
                      }`}
                    >
                      {challenge.title}
                    </p>
                    <p className="text-[11px] text-ink-muted mt-0.5">
                      {challenge.description}
                    </p>
                  </div>
                </div>

                <Badge
                  tone={challenge.completed ? 'success' : 'primary'}
                  className="tabular-nums shrink-0"
                >
                  {challenge.completed ? 'Earned' : `+${challenge.xpReward} XP`}
                </Badge>
              </div>

              <div className="flex items-center gap-3 pl-9">
                <ProgressBar
                  value={pct}
                  tone={challenge.completed ? 'success' : 'primary'}
                  height="sm"
                  label={challenge.title}
                />
                <span className="text-[11px] text-ink-muted tabular-nums shrink-0">
                  {challenge.current}/{challenge.target} {challenge.unitLabel}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
};
