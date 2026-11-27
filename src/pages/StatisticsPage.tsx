import React from 'react';
import { Clock, Flame, CheckCircle2, Layers } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { MetricCard } from '../components/dashboard/MetricCard';
import { ProgressBar } from '../components/ui/ProgressBar';
import { DailyProgressCard } from '../components/dashboard/DailyProgressCard';
import { WeeklyFocusChart } from '../components/statistics/WeeklyFocusChart';
import { StreakHistoryCard } from '../components/gamification/StreakHistoryCard';
import { BadgesGrid } from '../components/gamification/BadgesGrid';
import { NavRoute, Task, TaskPriority } from '../types';
import { AchievementBadge } from '../types/gamification';
import { FocusMetrics, formatMinutesAsDuration } from '../services/analyticsService';

interface StatisticsPageProps {
  metrics: FocusMetrics;
  tasks: Task[];
  bestStreak: number;
  badges: AchievementBadge[];
  onNavigate: (route: NavRoute) => void;
}

const PRIORITY_ROWS: { key: TaskPriority; label: string }[] = [
  { key: 'high', label: 'High Priority' },
  { key: 'medium', label: 'Medium Priority' },
  { key: 'low', label: 'Low Priority' },
];

export const StatisticsPage: React.FC<StatisticsPageProps> = ({
  metrics,
  tasks,
  bestStreak,
  badges,
  onNavigate,
}) => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-ink">
          Statistics
        </h1>
        <p className="text-sm text-ink-muted mt-1">
          Real-time metrics calculated from your recorded focus sessions and completed tasks.
        </p>
      </div>

      {/* Primary Metrics Strip */}
      <section
        aria-label="Statistics overview"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
      >
        <MetricCard
          label="Today's Focus Time"
          value={formatMinutesAsDuration(metrics.todayFocusMinutes)}
          sublabel={`All-time total: ${formatMinutesAsDuration(metrics.totalFocusMinutes)}`}
          icon={<Clock className="w-4 h-4" strokeWidth={1.75} />}
          accentTone="primary"
        />
        <MetricCard
          label="Completed Sessions"
          value={metrics.todayCompletedSessions}
          sublabel={`${metrics.totalCompletedSessions} total sessions recorded`}
          icon={<Layers className="w-4 h-4" strokeWidth={1.75} />}
        />
        <MetricCard
          label="Completed Tasks"
          value={`${metrics.completedTasksCount}/${metrics.totalTasksCount}`}
          sublabel={
            metrics.totalTasksCount > 0
              ? `${metrics.taskCompletionRate}% completion rate`
              : 'No tasks created yet'
          }
          icon={<CheckCircle2 className="w-4 h-4" strokeWidth={1.75} />}
          accentTone="success"
        />
        <MetricCard
          label="Productivity Streak"
          value={`${metrics.productivityStreak} ${
            metrics.productivityStreak === 1 ? 'day' : 'days'
          }`}
          sublabel={`Best streak: ${bestStreak} ${bestStreak === 1 ? 'day' : 'days'}`}
          icon={<Flame className="w-4 h-4" strokeWidth={1.75} />}
          accentTone="primary"
        />
      </section>

      {/* Daily Goal Progress */}
      <DailyProgressCard
        todayMinutes={metrics.todayFocusMinutes}
        dailyGoalMinutes={metrics.dailyGoalMinutes}
        completedSessionsToday={metrics.todayCompletedSessions}
        onEditGoal={() => onNavigate('settings')}
      />

      {/* Weekly Chart + Consistency & Task Priority Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-6">
          <WeeklyFocusChart
            days={metrics.weeklyDays}
            dailyGoalMinutes={metrics.dailyGoalMinutes}
            weeklyTotalMinutes={metrics.weeklyTotalMinutes}
            weeklyAverageMinutes={metrics.weeklyAverageMinutes}
            weeklySessionsCount={metrics.weeklySessionsCount}
            bestWeekDay={metrics.bestWeekDay}
          />
        </div>

        <div className="lg:col-span-5 space-y-6">
          <StreakHistoryCard
            currentStreak={metrics.productivityStreak}
            bestStreak={bestStreak}
            weeklyDays={metrics.weeklyDays}
          />

          {/* 14-Day Rhythm */}
          <Card padding="md">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h2 className="text-sm font-semibold text-ink">14-Day Rhythm</h2>
                <p className="text-xs text-ink-muted mt-0.5">
                  Daily focus minutes over the past two weeks
                </p>
              </div>
              <span className="text-[11px] text-ink-muted tabular-nums">
                {metrics.last14Days.filter((d) => d.minutes > 0).length}/14 active
              </span>
            </div>

            <div className="grid grid-cols-7 gap-2">
              {metrics.last14Days.map((day) => {
                let cellClass = 'bg-canvas border-line text-ink-muted';
                if (day.minutes >= metrics.dailyGoalMinutes) {
                  cellClass = 'bg-primary border-primary text-white';
                } else if (day.minutes >= Math.round(metrics.dailyGoalMinutes * 0.5)) {
                  cellClass = 'bg-primary-soft border-primary-soft text-white';
                } else if (day.minutes > 0) {
                  cellClass = 'bg-primary-soft/25 border-primary-soft/45 text-ink';
                }

                return (
                  <div
                    key={day.dateKey}
                    title={`${day.weekdayLabel}, ${day.shortDateLabel}: ${day.minutes} min`}
                    className={`h-9 rounded border flex items-center justify-center text-[11px] font-medium tabular-nums ${
                      day.isToday ? 'ring-1 ring-primary ring-offset-1 ring-offset-surface' : ''
                    } ${cellClass}`}
                  >
                    {day.minutes > 0 ? day.minutes : '·'}
                  </div>
                );
              })}
            </div>
          </Card>

          {/* Task Completion Breakdown */}
          <Card padding="md">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-ink">Tasks by Priority</h2>
              <span className="text-xs text-ink-muted tabular-nums">
                {metrics.taskCompletionRate}% complete
              </span>
            </div>

            {tasks.length === 0 ? (
              <p className="text-xs text-ink-muted">
                No tasks added yet. Completed tasks will update priority statistics automatically.
              </p>
            ) : (
              <div className="space-y-3.5">
                {PRIORITY_ROWS.map(({ key, label }) => {
                  const group = tasks.filter((t) => t.priority === key);
                  const done = group.filter((t) => t.completed).length;
                  const pct =
                    group.length > 0 ? Math.round((done / group.length) * 100) : 0;
                  return (
                    <div key={key}>
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="font-medium text-ink">{label}</span>
                        <span className="text-ink-muted tabular-nums">
                          {done}/{group.length} completed
                        </span>
                      </div>
                      <ProgressBar
                        value={pct}
                        tone={
                          group.length > 0 && done === group.length ? 'success' : 'accent'
                        }
                        height="sm"
                        label={`${label} completion`}
                      />
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </div>
      </div>

      {/* Achievement Badges */}
      <BadgesGrid badges={badges} />
    </div>
  );
};
