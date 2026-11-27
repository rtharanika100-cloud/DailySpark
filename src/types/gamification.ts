export type BadgeId =
  | 'focus_starter'
  | 'first_task'
  | 'five_sessions'
  | 'ten_tasks'
  | 'three_day_streak'
  | 'seven_day_streak'
  | 'goal_keeper'
  | 'focus_master';

export interface GamificationState {
  version: 1;
  xp: number;
  rewardedEventIds: string[];
  unlockedBadges: Partial<Record<BadgeId, string>>;
  bestStreak: number;
  celebratedStreakMilestones: number[];
}

export interface LevelProgress {
  level: number;
  totalXp: number;
  xpIntoLevel: number;
  xpForNextLevel: number;
  progressPct: number;
}

export interface DailyChallenge {
  id: 'focus_blocks' | 'focus_minutes' | 'tasks_done';
  title: string;
  description: string;
  current: number;
  target: number;
  completed: boolean;
  xpReward: number;
  unitLabel: string;
}

export interface AchievementBadge {
  id: BadgeId;
  title: string;
  description: string;
  unlocked: boolean;
  unlockedAt?: string;
  progressText: string;
}

export type RewardNotificationKind = 'xp' | 'level' | 'badge' | 'streak';

export interface RewardNotification {
  id: string;
  kind: RewardNotificationKind;
  title: string;
  detail: string;
  xpDelta?: number;
}
