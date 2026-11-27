import React from 'react';
import { Card } from '../ui/Card';
import { DailyFocusPoint, formatMinutesAsDuration } from '../../services/analyticsService';

interface WeeklyFocusChartProps {
  days: DailyFocusPoint[];
  dailyGoalMinutes: number;
  weeklyTotalMinutes: number;
  weeklyAverageMinutes: number;
  weeklySessionsCount: number;
  bestWeekDay: DailyFocusPoint | null;
}

export const WeeklyFocusChart: React.FC<WeeklyFocusChartProps> = ({
  days,
  dailyGoalMinutes,
  weeklyTotalMinutes,
  weeklyAverageMinutes,
  weeklySessionsCount,
  bestWeekDay,
}) => {
  const maxDayMinutes = Math.max(0, ...days.map((d) => d.minutes));
  const rawCeiling = Math.max(dailyGoalMinutes, maxDayMinutes, 30);
  // Round ceiling up to nearest 15-minute increment for clean scale ticks
  const chartCeiling = Math.ceil(rawCeiling / 15) * 15;
  const midTick = Math.round(chartCeiling / 2);
  const goalLinePct = Math.min(100, Math.round((dailyGoalMinutes / chartCeiling) * 100));

  return (
    <Card padding="md">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-4 border-b border-line">
        <div>
          <h2 className="text-sm font-semibold text-ink">Weekly Focus Chart</h2>
          <p className="text-xs text-ink-muted mt-0.5">
            Last 7 calendar days compared against your {dailyGoalMinutes}m daily goal
          </p>
        </div>

        <div className="flex items-center gap-4 text-[11px] text-ink-muted">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-primary" />
            Today
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-primary-soft" />
            Previous days
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 border-t border-dashed border-primary" />
            Goal
          </span>
        </div>
      </div>

      {/* Chart Plot */}
      <div className="mt-6 flex gap-3">
        {/* Y-Axis Scale */}
        <div className="hidden sm:flex flex-col justify-between h-52 pb-10 pt-2 text-[10px] text-ink-muted tabular-nums text-right w-9 shrink-0 select-none">
          <span>{chartCeiling}m</span>
          <span>{midTick}m</span>
          <span>0m</span>
        </div>

        {/* Bars & Gridlines */}
        <div className="flex-1 min-w-0">
          <div className="relative h-52 flex items-end justify-between gap-1.5 sm:gap-3 pt-5 pb-1 border-b border-line">
            {/* Midline guide */}
            <div
              className="absolute inset-x-0 border-t border-line/60 pointer-events-none"
              style={{ bottom: '50%' }}
              aria-hidden="true"
            />

            {/* Daily Goal Line */}
            <div
              className="absolute inset-x-0 border-t border-dashed border-primary/70 pointer-events-none z-10"
              style={{ bottom: `${goalLinePct}%` }}
              aria-hidden="true"
            >
              <span className="absolute -top-4 right-0 text-[10px] font-medium text-primary tabular-nums bg-surface px-1 rounded">
                Goal {dailyGoalMinutes}m
              </span>
            </div>

            {days.map((day) => {
              const barPct =
                day.minutes > 0
                  ? Math.max(4, Math.round((day.minutes / chartCeiling) * 100))
                  : 0;

              return (
                <div
                  key={day.dateKey}
                  className="group flex-1 flex flex-col items-center h-full justify-end min-w-0"
                  title={`${day.weekdayLabel}, ${day.shortDateLabel}: ${day.minutes} min (${day.sessionCount} ${
                    day.sessionCount === 1 ? 'session' : 'sessions'
                  })`}
                >
                  <span
                    className={`mb-1.5 text-[10px] sm:text-[11px] tabular-nums transition-colors ${
                      day.minutes > 0
                        ? 'font-medium text-ink'
                        : 'text-ink-muted/70'
                    }`}
                  >
                    {day.minutes > 0 ? `${day.minutes}m` : '0m'}
                  </span>

                  <div className="w-full max-w-[40px] flex-1 flex items-end justify-center">
                    {day.minutes > 0 ? (
                      <div
                        className={`w-full rounded-t transition-all duration-300 ${
                          day.isToday
                            ? 'bg-primary group-hover:bg-primary-hover'
                            : 'bg-primary-soft group-hover:bg-primary/80'
                        }`}
                        style={{ height: `${barPct}%` }}
                      />
                    ) : (
                      <div className="w-full h-[3px] rounded-sm bg-track" />
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* X-Axis Labels */}
          <div className="mt-2.5 flex items-start justify-between gap-1.5 sm:gap-3">
            {days.map((day) => (
              <div key={day.dateKey} className="flex-1 text-center min-w-0">
                <span
                  className={`block text-xs truncate ${
                    day.isToday ? 'font-semibold text-primary' : 'font-medium text-ink'
                  }`}
                >
                  {day.weekdayLabel}
                </span>
                <span className="block text-[10px] text-ink-muted truncate mt-0.5">
                  {day.shortDateLabel}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Weekly Totals Summary Strip */}
      <div className="mt-5 pt-4 border-t border-line grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div>
          <span className="block text-[11px] text-ink-muted">Weekly Total</span>
          <span className="mt-0.5 block text-sm font-semibold text-ink tabular-nums">
            {formatMinutesAsDuration(weeklyTotalMinutes)}
          </span>
        </div>
        <div>
          <span className="block text-[11px] text-ink-muted">Daily Average</span>
          <span className="mt-0.5 block text-sm font-semibold text-ink tabular-nums">
            {weeklyAverageMinutes} min
          </span>
        </div>
        <div>
          <span className="block text-[11px] text-ink-muted">Weekly Sessions</span>
          <span className="mt-0.5 block text-sm font-semibold text-ink tabular-nums">
            {weeklySessionsCount}
          </span>
        </div>
        <div>
          <span className="block text-[11px] text-ink-muted">Best Day</span>
          <span className="mt-0.5 block text-sm font-semibold text-ink tabular-nums">
            {bestWeekDay
              ? `${bestWeekDay.weekdayLabel} · ${bestWeekDay.minutes}m`
              : '—'}
          </span>
        </div>
      </div>
    </Card>
  );
};
