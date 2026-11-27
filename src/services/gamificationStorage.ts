import { GamificationState } from '../types/gamification';

const GAMIFICATION_STORAGE_KEY = 'focusflow_gamification_v1';

export const DEFAULT_GAMIFICATION_STATE: GamificationState = {
  version: 1,
  xp: 0,
  rewardedEventIds: [],
  unlockedBadges: {},
  bestStreak: 0,
  celebratedStreakMilestones: [],
};

export function loadGamificationState(): GamificationState {
  if (typeof window === 'undefined') {
    return { ...DEFAULT_GAMIFICATION_STATE };
  }

  try {
    const raw = localStorage.getItem(GAMIFICATION_STORAGE_KEY);
    if (!raw) {
      return { ...DEFAULT_GAMIFICATION_STATE };
    }

    const parsed = JSON.parse(raw) as Partial<GamificationState>;
    return {
      version: 1,
      xp: typeof parsed.xp === 'number' && parsed.xp >= 0 ? Math.floor(parsed.xp) : 0,
      rewardedEventIds: Array.isArray(parsed.rewardedEventIds)
        ? parsed.rewardedEventIds.filter((id): id is string => typeof id === 'string')
        : [],
      unlockedBadges:
        parsed.unlockedBadges && typeof parsed.unlockedBadges === 'object'
          ? parsed.unlockedBadges
          : {},
      bestStreak:
        typeof parsed.bestStreak === 'number' && parsed.bestStreak >= 0
          ? Math.floor(parsed.bestStreak)
          : 0,
      celebratedStreakMilestones: Array.isArray(parsed.celebratedStreakMilestones)
        ? parsed.celebratedStreakMilestones.filter((m): m is number => typeof m === 'number')
        : [],
    };
  } catch {
    return { ...DEFAULT_GAMIFICATION_STATE };
  }
}

export function saveGamificationState(state: GamificationState): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(GAMIFICATION_STORAGE_KEY, JSON.stringify(state));
}

export function resetGamificationState(): GamificationState {
  const fresh: GamificationState = {
    version: 1,
    xp: 0,
    rewardedEventIds: [],
    unlockedBadges: {},
    bestStreak: 0,
    celebratedStreakMilestones: [],
  };
  saveGamificationState(fresh);
  return fresh;
}
