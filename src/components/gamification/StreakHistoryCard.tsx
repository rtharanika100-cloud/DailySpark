import React from 'react';
import { Flame, Check } from 'lucide-react';
import { Card } from '../ui/Card';
import { DailyFocusPoint } from '../../services/analyticsService';

interface StreakHistoryCardProps {
  currentStreak: number;
  bestStreak: number;
  weeklyDays: DailyFocusPoint[];
}

export const StreakHistoryCard: React.FC<StreakHistoryCardProps> = ({
  currentStreak,
  bestStreak,
  weeklyDays,
}) => {
  return (
    <Card padding="md">
      <div className="flex items-center justify-between gap-3 pb-4 border-b border-line">
        <div className="flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-md bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0">
            <Flame className="w-4 h-4" strokeWidth={1.75} />
          </span>
          <div>
            <h2 className="text-sm font-semibold text-ink">Daily Streak</h2>
            <p className="text-xs text-ink-muted mt-0.5 tabular-nums">
              Current: <span className="font-medium text-ink">{currentStreak}</span>{' '}
              {currentStreak === 1 ? 'day' : 'days'} · Best:{' '}
              <span className="font-medium text-ink">{bestStreak}</span>{' '}
              {bestStreak === 1 ? 'day' : 'days'}
            </p>
          </div>
        </div>
      </div>

      {/* Simple 7-day Weekly Activity Calendar */}
      <div className="mt-4">
        <div className="flex items-center justify-between text-[11px] text-ink-muted mb-2.5">
          <span>Weekly activity</span>
          <span className="tabular-nums">
            {weeklyDays.filter((d) => d.minutes > 0).length}/7 active days
          </span>
        </div>

        <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
          {weeklyDays.map((day) => {
            const active = day.minutes > 0;
            return (
              <div
                key={day.dateKey}
                title={`${day.weekdayLabel}, ${day.shortDateLabel}: ${day.minutes} min`}
                className="flex flex-col items-center gap-1.5"
              >
                <span
                  className={`text-[10px] font-medium ${
                    day.isToday ? 'text-primary font-semibold' : 'text-ink-muted'
                  }`}
                >
                  {day.weekdayLabel.slice(0, 2)}
                </span>
                <div
                  className={`w-full h-9 rounded-md border flex items-center justify-center transition-colors ${
                    active
                      ? 'bg-primary/10 border-primary/35 text-primary'
                      : 'bg-canvas border-line text-ink-muted/40'
                  } ${
                    day.isToday
                      ? 'ring-1 ring-primary/40 ring-offset-1 ring-offset-surface'
                      : ''
                  }`}
                >
                  {active ? (
                    <Check className="w-3.5 h-3.5" strokeWidth={2.25} />
                  ) : (
                    <span className="w-1 h-1 rounded-full bg-current" />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </Card>
  );
};
