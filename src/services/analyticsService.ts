import { FocusSession, Task, UserSettings } from '../types';
import { toLocalDateKey } from './storage';

export interface DailyFocusPoint {
  dateKey: string;
  weekdayLabel: string;
  shortDateLabel: string;
  minutes: number;
  sessionCount: number;
  isToday: boolean;
  metGoal: boolean;
}

export interface FocusMetrics {
  todayKey: string;
  todayFocusMinutes: number;
  todayCompletedSessions: number;
  totalFocusMinutes: number;
  totalCompletedSessions: number;
  completedTasksCount: number;
  pendingTasksCount: number;
  totalTasksCount: number;
  taskCompletionRate: number;
  dailyGoalMinutes: number;
  dailyGoalProgressPct: number;
  dailyGoalRemainingMinutes: number;
  dailyGoalReached: boolean;
  productivityStreak: number;
  weeklyDays: DailyFocusPoint[];
  weeklyTotalMinutes: number;
  weeklyAverageMinutes: number;
  weeklySessionsCount: number;
  bestWeekDay: DailyFocusPoint | null;
  last14Days: DailyFocusPoint[];
}

export function getRelativeLocalDateKey(
  daysAgo: number,
  referenceDate: Date = new Date()
): string {
  const d = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate() - daysAgo
  );
  return toLocalDateKey(d);
}

/**
 * Computes consecutive calendar days with at least one completed focus session.
 * If today has no focus session yet, preserves the streak ending yesterday.
 */
export function computeStreakForDate(
  sessions: FocusSession[],
  referenceDate: Date = new Date()
): number {
  const activeDates = new Set(
    sessions
      .filter((s) => s.mode === 'focus' && s.durationMinutes > 0)
      .map((s) => s.date)
  );

  if (activeDates.size === 0) return 0;

  const todayKey = getRelativeLocalDateKey(0, referenceDate);
  let offset = activeDates.has(todayKey) ? 0 : 1;
  let streak = 0;

  while (activeDates.has(getRelativeLocalDateKey(offset, referenceDate))) {
    streak += 1;
    offset += 1;
  }

  return streak;
}

function buildDailySeries(
  daysCount: number,
  sessionsByDate: Map<string, { minutes: number; count: number }>,
  dailyGoalMinutes: number,
  referenceDate: Date
): DailyFocusPoint[] {
  return Array.from({ length: daysCount }, (_, index) => {
    const daysAgo = daysCount - 1 - index;
    const d = new Date(
      referenceDate.getFullYear(),
      referenceDate.getMonth(),
      referenceDate.getDate() - daysAgo
    );
    const dateKey = toLocalDateKey(d);
    const agg = sessionsByDate.get(dateKey) ?? { minutes: 0, count: 0 };

    return {
      dateKey,
      weekdayLabel: d.toLocaleDateString('en-US', { weekday: 'short' }),
      shortDateLabel: d.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      }),
      minutes: agg.minutes,
      sessionCount: agg.count,
      isToday: daysAgo === 0,
      metGoal: dailyGoalMinutes > 0 && agg.minutes >= dailyGoalMinutes,
    };
  });
}

/**
 * Single source of truth for Dashboard, Sidebar, and Statistics metrics.
 * Guarantees totals, daily goals, streaks, and charts never diverge.
 */
export function computeFocusMetrics(
  sessions: FocusSession[],
  tasks: Task[],
  settings: UserSettings,
  referenceDate: Date = new Date()
): FocusMetrics {
  const todayKey = toLocalDateKey(referenceDate);
  const dailyGoalMinutes = Math.max(15, settings.dailyFocusGoalMinutes);

  const focusSessions = sessions.filter(
    (s) => s.mode === 'focus' && s.durationMinutes > 0
  );

  const sessionsByDate = new Map<string, { minutes: number; count: number }>();
  let totalFocusMinutes = 0;

  for (const session of focusSessions) {
    totalFocusMinutes += session.durationMinutes;
    const current = sessionsByDate.get(session.date) ?? { minutes: 0, count: 0 };
    current.minutes += session.durationMinutes;
    current.count += 1;
    sessionsByDate.set(session.date, current);
  }

  const todayStats = sessionsByDate.get(todayKey) ?? { minutes: 0, count: 0 };
  const dailyGoalProgressPct = Math.min(
    100,
    Math.round((todayStats.minutes / dailyGoalMinutes) * 100)
  );
  const dailyGoalRemainingMinutes = Math.max(
    0,
    dailyGoalMinutes - todayStats.minutes
  );

  const completedTasksCount = tasks.filter((t) => t.completed).length;
  const totalTasksCount = tasks.length;
  const pendingTasksCount = totalTasksCount - completedTasksCount;
  const taskCompletionRate =
    totalTasksCount > 0
      ? Math.round((completedTasksCount / totalTasksCount) * 100)
      : 0;

  const weeklyDays = buildDailySeries(7, sessionsByDate, dailyGoalMinutes, referenceDate);
  const last14Days = buildDailySeries(14, sessionsByDate, dailyGoalMinutes, referenceDate);

  const weeklyTotalMinutes = weeklyDays.reduce((sum, d) => sum + d.minutes, 0);
  const weeklySessionsCount = weeklyDays.reduce((sum, d) => sum + d.sessionCount, 0);
  const weeklyAverageMinutes = Math.round(weeklyTotalMinutes / 7);

  let bestWeekDay: DailyFocusPoint | null = null;
  for (const day of weeklyDays) {
    if (day.minutes > 0 && (!bestWeekDay || day.minutes > bestWeekDay.minutes)) {
      bestWeekDay = day;
    }
  }

  return {
    todayKey,
    todayFocusMinutes: todayStats.minutes,
    todayCompletedSessions: todayStats.count,
    totalFocusMinutes,
    totalCompletedSessions: focusSessions.length,
    completedTasksCount,
    pendingTasksCount,
    totalTasksCount,
    taskCompletionRate,
    dailyGoalMinutes,
    dailyGoalProgressPct,
    dailyGoalRemainingMinutes,
    dailyGoalReached: todayStats.minutes >= dailyGoalMinutes,
    productivityStreak: computeStreakForDate(focusSessions, referenceDate),
    weeklyDays,
    weeklyTotalMinutes,
    weeklyAverageMinutes,
    weeklySessionsCount,
    bestWeekDay,
    last14Days,
  };
}

export function formatMinutesAsDuration(totalMinutes: number): string {
  if (totalMinutes < 60) return `${totalMinutes} min`;
  const hrs = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  return mins === 0 ? `${hrs}h` : `${hrs}h ${mins}m`;
}
