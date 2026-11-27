import React from 'react';
import {
  Award,
  CalendarCheck,
  CheckCircle2,
  Flame,
  ListChecks,
  Lock,
  Play,
  Target,
  Zap,
  LucideIcon,
} from 'lucide-react';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { AchievementBadge, BadgeId } from '../../types/gamification';

interface BadgesGridProps {
  badges: AchievementBadge[];
}

const BADGE_ICONS: Record<BadgeId, LucideIcon> = {
  focus_starter: Play,
  first_task: CheckCircle2,
  five_sessions: Zap,
  ten_tasks: ListChecks,
  three_day_streak: Flame,
  seven_day_streak: CalendarCheck,
  goal_keeper: Target,
  focus_master: Award,
};

export const BadgesGrid: React.FC<BadgesGridProps> = ({ badges }) => {
  const unlockedCount = badges.filter((b) => b.unlocked).length;

  return (
    <Card padding="md">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-4 border-b border-line">
        <div>
          <h2 className="text-sm font-semibold text-ink">Achievement Badges</h2>
          <p className="text-xs text-ink-muted mt-0.5">
            Earned automatically from real focus sessions, streaks, and completed tasks
          </p>
        </div>
        <Badge tone="primary" className="tabular-nums self-start sm:self-center">
          {unlockedCount} / {badges.length} unlocked
        </Badge>
      </div>

      <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {badges.map((badge) => {
          const Icon = BADGE_ICONS[badge.id];
          return (
            <div
              key={badge.id}
              className={`p-3.5 rounded-lg border transition-colors ${
                badge.unlocked
                  ? 'bg-surface border-primary/30'
                  : 'bg-canvas/60 border-line opacity-80'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <span
                  className={`w-8 h-8 rounded-md border flex items-center justify-center shrink-0 ${
                    badge.unlocked
                      ? 'bg-primary/10 border-primary/25 text-primary'
                      : 'bg-surface border-line text-ink-muted'
                  }`}
                >
                  <Icon className="w-4 h-4" strokeWidth={1.75} />
                </span>
                {!badge.unlocked && (
                  <Lock className="w-3.5 h-3.5 text-ink-muted/70 shrink-0" strokeWidth={1.75} />
                )}
              </div>

              <h3 className="mt-3 text-xs font-semibold text-ink">
                {badge.title}
              </h3>
              <p className="mt-1 text-[11px] text-ink-muted leading-relaxed">
                {badge.description}
              </p>

              <div className="mt-3 pt-2 border-t border-line/70 flex items-center justify-between text-[10px] font-medium">
                <span
                  className={
                    badge.unlocked ? 'text-status-success' : 'text-ink-muted tabular-nums'
                  }
                >
                  {badge.progressText}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
};
