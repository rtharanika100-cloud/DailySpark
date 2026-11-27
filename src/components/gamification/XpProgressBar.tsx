import React from 'react';
import { Sparkles } from 'lucide-react';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { ProgressBar } from '../ui/ProgressBar';
import { LevelProgress } from '../../types/gamification';

interface XpProgressBarProps {
  levelProgress: LevelProgress;
  unlockedBadgesCount: number;
  totalBadgesCount: number;
}

export const XpProgressBar: React.FC<XpProgressBarProps> = ({
  levelProgress,
  unlockedBadgesCount,
  totalBadgesCount,
}) => {
  const remainingToNext = Math.max(
    0,
    levelProgress.xpForNextLevel - levelProgress.xpIntoLevel
  );

  return (
    <Card padding="md">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-md bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0">
            <Sparkles className="w-[17px] h-[17px]" strokeWidth={1.75} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold text-ink">
                Level {levelProgress.level}
              </h2>
              <Badge tone="primary" className="tabular-nums">
                {levelProgress.totalXp} XP
              </Badge>
            </div>
            <p className="text-xs text-ink-muted mt-0.5 tabular-nums">
              {remainingToNext} XP to Level {levelProgress.level + 1} · {unlockedBadgesCount}/
              {totalBadgesCount} badges unlocked
            </p>
          </div>
        </div>

        <div className="text-left sm:text-right tabular-nums text-xs text-ink-muted">
          <span className="font-semibold text-ink">{levelProgress.xpIntoLevel}</span>
          <span> / {levelProgress.xpForNextLevel} XP</span>
        </div>
      </div>

      <div className="mt-3.5">
        <ProgressBar
          value={levelProgress.progressPct}
          tone="primary"
          height="sm"
          label="XP progress to next level"
        />
      </div>
    </Card>
  );
};
