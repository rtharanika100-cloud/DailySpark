import { FocusSession, Task, UserSettings } from '../types';
import {
  AchievementBadge,
  BadgeId,
  DailyChallenge,
  GamificationState,
  LevelProgress,
  RewardNotification,
} from '../types/gamification';
import { FocusMetrics } from './analyticsService';
import { toLocalDateKey } from './storage';

export const STREAK_MILESTONES = [3, 7, 14, 30] as const;

export function xpRequiredForLevelStep(level: number): number {
  return 100 + Math.max(0, level - 1) * 40;
}

export function computeLevelProgress(totalXp: number): LevelProgress {
  const safeXp = Math.max(0, Math.floor(totalXp));
  let level = 1;
  let remaining = safeXp;
  let needed = xpRequiredForLevelStep(level);

  while (remaining >= needed) {
    remaining -= needed;
    level += 1;
    needed = xpRequiredForLevelStep(level);
  }

  return {
    level,
    totalXp: safeXp,
    xpIntoLevel: remaining,
    xpForNextLevel: needed,
    progressPct: Math.min(100, Math.round((remaining / needed) * 100)),
  };
}

export function computeHistoricalBestStreak(sessions: FocusSession[]): number {
  const uniqueDates = Array.from(
    new Set(
      sessions
        .filter((s) => s.mode === 'focus' && s.durationMinutes > 0)
        .map((s) => s.date)
    )
  ).sort();

  if (uniqueDates.length === 0) return 0;

  let best = 1;
  let current = 1;

  for (let i = 1; i < uniqueDates.length; i += 1) {
    const [py, pm, pd] = uniqueDates[i - 1].split('-').map(Number);
    const [cy, cm, cd] = uniqueDates[i].split('-').map(Number);
    const prevDate = new Date(py, pm - 1, pd);
    const currDate = new Date(cy, cm - 1, cd);
    const diffDays = Math.round(
      (currDate.getTime() - prevDate.getTime()) / (24 * 60 * 60 * 1000)
    );

    if (diffDays === 1) {
      current += 1;
      if (current > best) best = current;
    } else if (diffDays > 1) {
      current = 1;
    }
  }

  return best;
}

export function computeDailyChallenges(
  sessions: FocusSession[],
  tasks: Task[],
  settings: UserSettings,
  dateKey: string
): DailyChallenge[] {
  const todaySessions = sessions.filter(
    (s) => s.date === dateKey && s.mode === 'focus' && s.durationMinutes > 0
  );
  const todayMinutes = todaySessions.reduce((sum, s) => sum + s.durationMinutes, 0);

  const todayCompletedTasks = tasks.filter((t) => {
    if (!t.completed || !t.completedAt) return false;
    const completedDate = new Date(t.completedAt);
    if (Number.isNaN(completedDate.getTime())) return false;
    return toLocalDateKey(completedDate) === dateKey;
  }).length;

  const minuteTarget = Math.min(
    60,
    Math.max(25, Math.round(settings.dailyFocusGoalMinutes / 2))
  );

  return [
    {
      id: 'focus_blocks',
      title: 'Deep Work Rhythm',
      description: 'Complete 2 focus timer sessions today',
      current: Math.min(2, todaySessions.length),
      target: 2,
      completed: todaySessions.length >= 2,
      xpReward: 25,
      unitLabel: 'sessions',
    },
    {
      id: 'focus_minutes',
      title: 'Focused Time Block',
      description: `Log ${minuteTarget} focus minutes today`,
      current: Math.min(minuteTarget, todayMinutes),
      target: minuteTarget,
      completed: todayMinutes >= minuteTarget,
      xpReward: 30,
      unitLabel: 'min',
    },
    {
      id: 'tasks_done',
      title: 'Daily Finisher',
      description: 'Complete 2 tasks today',
      current: Math.min(2, todayCompletedTasks),
      target: 2,
      completed: todayCompletedTasks >= 2,
      xpReward: 20,
      unitLabel: 'tasks',
    },
  ];
}

export function evaluateAchievementBadges(
  state: GamificationState,
  sessions: FocusSession[],
  tasks: Task[],
  metrics: FocusMetrics,
  bestStreak: number
): AchievementBadge[] {
  const totalFocusSessions = sessions.filter(
    (s) => s.mode === 'focus' && s.durationMinutes > 0
  ).length;
  const totalCompletedTasks = tasks.filter((t) => t.completed).length;
  const effectiveBestStreak = Math.max(
    bestStreak,
    metrics.productivityStreak,
    state.bestStreak
  );

  const specs: Array<{
    id: BadgeId;
    title: string;
    description: string;
    condition: boolean;
    progressText: string;
  }> = [
    {
      id: 'focus_starter',
      title: 'Focus Starter',
      description: 'Complete your first focus session',
      condition: totalFocusSessions >= 1,
      progressText: `${Math.min(1, totalFocusSessions)}/1 session`,
    },
    {
      id: 'first_task',
      title: 'First Task',
      description: 'Complete your first task',
      condition: totalCompletedTasks >= 1,
      progressText: `${Math.min(1, totalCompletedTasks)}/1 task`,
    },
    {
      id: 'five_sessions',
      title: 'Steady Momentum',
      description: 'Complete 5 focus sessions',
      condition: totalFocusSessions >= 5,
      progressText: `${Math.min(5, totalFocusSessions)}/5 sessions`,
    },
    {
      id: 'ten_tasks',
      title: 'Task Champion',
      description: 'Complete 10 tasks',
      condition: totalCompletedTasks >= 10,
      progressText: `${Math.min(10, totalCompletedTasks)}/10 tasks`,
    },
    {
      id: 'three_day_streak',
      title: '3-Day Streak',
      description: 'Focus 3 consecutive days',
      condition: effectiveBestStreak >= 3,
      progressText: `${Math.min(3, effectiveBestStreak)}/3 days`,
    },
    {
      id: 'seven_day_streak',
      title: '7-Day Streak',
      description: 'Focus 7 consecutive days',
      condition: effectiveBestStreak >= 7,
      progressText: `${Math.min(7, effectiveBestStreak)}/7 days`,
    },
    {
      id: 'goal_keeper',
      title: 'Goal Keeper',
      description: 'Reach your daily focus goal',
      condition: metrics.dailyGoalReached,
      progressText: metrics.dailyGoalReached ? 'Goal met' : `${metrics.dailyGoalProgressPct}% today`,
    },
    {
      id: 'focus_master',
      title: 'Focus Master',
      description: 'Complete 10 focus sessions',
      condition: totalFocusSessions >= 10,
      progressText: `${Math.min(10, totalFocusSessions)}/10 sessions`,
    },
  ];

  return specs.map((spec) => {
    const unlockedAt = state.unlockedBadges[spec.id];
    const unlocked = Boolean(unlockedAt) || spec.condition;
    return {
      id: spec.id,
      title: spec.title,
      description: spec.description,
      unlocked,
      unlockedAt,
      progressText: unlocked ? 'Unlocked' : spec.progressText,
    };
  });
}

export interface GamificationUpdateResult {
  nextState: GamificationState;
  notifications: RewardNotification[];
}

function createNoticeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function applySessionXpReward(
  prevState: GamificationState,
  session: FocusSession
): GamificationUpdateResult {
  if (session.mode !== 'focus' || session.durationMinutes <= 0) {
    return { nextState: prevState, notifications: [] };
  }

  const eventKey = `session:${session.id}`;
  if (prevState.rewardedEventIds.includes(eventKey)) {
    return { nextState: prevState, notifications: [] };
  }

  const xpDelta = Math.max(10, Math.round(session.durationMinutes));
  const prevLevel = computeLevelProgress(prevState.xp).level;
  const nextXp = prevState.xp + xpDelta;
  const nextLevel = computeLevelProgress(nextXp).level;

  const notifications: RewardNotification[] = [
    {
      id: createNoticeId('xp-session'),
      kind: 'xp',
      title: `+${xpDelta} XP`,
      detail: 'Focus session completed',
      xpDelta,
    },
  ];

  if (nextLevel > prevLevel) {
    notifications.push({
      id: createNoticeId('level'),
      kind: 'level',
      title: `Level ${nextLevel} reached`,
      detail: 'Consistent focus is compounding.',
    });
  }

  return {
    nextState: {
      ...prevState,
      xp: nextXp,
      rewardedEventIds: [...prevState.rewardedEventIds, eventKey],
    },
    notifications,
  };
}

export function applyTaskCompletionXpReward(
  prevState: GamificationState,
  task: Task
): GamificationUpdateResult {
  if (!task.completed) {
    return { nextState: prevState, notifications: [] };
  }

  const eventKey = `task:${task.id}`;
  if (prevState.rewardedEventIds.includes(eventKey)) {
    return { nextState: prevState, notifications: [] };
  }

  const xpDelta =
    task.priority === 'high' ? 20 : task.priority === 'medium' ? 15 : 10;
  const prevLevel = computeLevelProgress(prevState.xp).level;
  const nextXp = prevState.xp + xpDelta;
  const nextLevel = computeLevelProgress(nextXp).level;

  const notifications: RewardNotification[] = [
    {
      id: createNoticeId('xp-task'),
      kind: 'xp',
      title: `+${xpDelta} XP`,
      detail: `Task completed: ${task.title}`,
      xpDelta,
    },
  ];

  if (nextLevel > prevLevel) {
    notifications.push({
      id: createNoticeId('level'),
      kind: 'level',
      title: `Level ${nextLevel} reached`,
      detail: 'Steady progress across your tasks.',
    });
  }

  return {
    nextState: {
      ...prevState,
      xp: nextXp,
      rewardedEventIds: [...prevState.rewardedEventIds, eventKey],
    },
    notifications,
  };
}

export function reconcileGamificationProgress(
  prevState: GamificationState,
  sessions: FocusSession[],
  tasks: Task[],
  settings: UserSettings,
  metrics: FocusMetrics,
  suppressNotifications = false
): GamificationUpdateResult {
  let workingState: GamificationState = {
    ...prevState,
    rewardedEventIds: [...prevState.rewardedEventIds],
    unlockedBadges: { ...prevState.unlockedBadges },
    celebratedStreakMilestones: [...prevState.celebratedStreakMilestones],
  };

  const notifications: RewardNotification[] = [];

  // 1. Update best streak from real session history
  const historicalBest = computeHistoricalBestStreak(sessions);
  const nextBestStreak = Math.max(
    workingState.bestStreak,
    metrics.productivityStreak,
    historicalBest
  );
  workingState.bestStreak = nextBestStreak;

  // 2. Award daily challenge XP once per challenge per local date
  const challenges = computeDailyChallenges(
    sessions,
    tasks,
    settings,
    metrics.todayKey
  );
  for (const ch of challenges) {
    if (!ch.completed) continue;
    const challengeKey = `challenge:${metrics.todayKey}:${ch.id}`;
    if (!workingState.rewardedEventIds.includes(challengeKey)) {
      const prevLevel = computeLevelProgress(workingState.xp).level;
      workingState.xp += ch.xpReward;
      workingState.rewardedEventIds.push(challengeKey);
      const nextLevel = computeLevelProgress(workingState.xp).level;

      if (!suppressNotifications) {
        notifications.push({
          id: createNoticeId(`challenge-${ch.id}`),
          kind: 'xp',
          title: `+${ch.xpReward} XP · Challenge complete`,
          detail: ch.title,
          xpDelta: ch.xpReward,
        });
        if (nextLevel > prevLevel) {
          notifications.push({
            id: createNoticeId('level-challenge'),
            kind: 'level',
            title: `Level ${nextLevel} reached`,
            detail: 'Daily challenge pushed you forward.',
          });
        }
      }
    }
  }

  // 3. Unlock earned achievement badges idempotently
  const evaluatedBadges = evaluateAchievementBadges(
    workingState,
    sessions,
    tasks,
    metrics,
    nextBestStreak
  );
  const nowIso = new Date().toISOString();

  for (const badge of evaluatedBadges) {
    if (badge.unlocked && !workingState.unlockedBadges[badge.id]) {
      workingState.unlockedBadges[badge.id] = nowIso;
      if (!suppressNotifications) {
        notifications.push({
          id: createNoticeId(`badge-${badge.id}`),
          kind: 'badge',
          title: `Badge unlocked: ${badge.title}`,
          detail: badge.description,
        });
      }
    }
  }

  // 4. Celebrate streak milestones once per milestone tier
  for (const milestone of STREAK_MILESTONES) {
    if (
      metrics.productivityStreak >= milestone &&
      !workingState.celebratedStreakMilestones.includes(milestone)
    ) {
      workingState.celebratedStreakMilestones.push(milestone);
      if (!suppressNotifications) {
        notifications.push({
          id: createNoticeId(`streak-${milestone}`),
          kind: 'streak',
          title: `${milestone}-Day Focus Streak`,
          detail: 'Quiet consistency makes the difference.',
        });
      }
    }
  }

  const didChange =
    workingState.xp !== prevState.xp ||
    workingState.bestStreak !== prevState.bestStreak ||
    workingState.rewardedEventIds.length !== prevState.rewardedEventIds.length ||
    Object.keys(workingState.unlockedBadges).length !==
      Object.keys(prevState.unlockedBadges).length ||
    workingState.celebratedStreakMilestones.length !==
      prevState.celebratedStreakMilestones.length;

  return {
    nextState: didChange ? workingState : prevState,
    notifications,
  };
}
