import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FocusSession, Task, UserSettings } from '../types';
import {
  GamificationState,
  RewardNotification,
} from '../types/gamification';
import { FocusMetrics } from '../services/analyticsService';
import {
  loadGamificationState,
  resetGamificationState,
  saveGamificationState,
} from '../services/gamificationStorage';
import {
  applySessionXpReward,
  applyTaskCompletionXpReward,
  computeDailyChallenges,
  computeLevelProgress,
  evaluateAchievementBadges,
  reconcileGamificationProgress,
} from '../services/gamificationEngine';

interface UseGamificationOptions {
  sessions: FocusSession[];
  tasks: Task[];
  settings: UserSettings;
  metrics: FocusMetrics;
}

export function useGamification({
  sessions,
  tasks,
  settings,
  metrics,
}: UseGamificationOptions) {
  const [state, setState] = useState<GamificationState>(() =>
    loadGamificationState()
  );
  const [notifications, setNotifications] = useState<RewardNotification[]>([]);

  const stateRef = useRef<GamificationState>(state);
  stateRef.current = state;

  const initializedRef = useRef(false);

  const enqueueNotifications = useCallback((items: RewardNotification[]) => {
    if (items.length === 0) return;
    setNotifications((prev) => [...prev, ...items].slice(-3));

    items.forEach((item) => {
      window.setTimeout(() => {
        setNotifications((prev) => prev.filter((n) => n.id !== item.id));
      }, 4500);
    });
  }, []);

  const dismissNotification = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const commitState = useCallback((next: GamificationState) => {
    stateRef.current = next;
    saveGamificationState(next);
    setState(next);
  }, []);

  // Reconcile daily challenges, badges, and streak milestones from real data
  useEffect(() => {
    const suppress = !initializedRef.current;
    initializedRef.current = true;

    const result = reconcileGamificationProgress(
      stateRef.current,
      sessions,
      tasks,
      settings,
      metrics,
      suppress
    );

    if (result.nextState !== stateRef.current) {
      commitState(result.nextState);
    }

    if (result.notifications.length > 0) {
      enqueueNotifications(result.notifications);
    }
  }, [sessions, tasks, settings, metrics, commitState, enqueueNotifications]);

  const rewardFocusSession = useCallback(
    (session: FocusSession) => {
      const result = applySessionXpReward(stateRef.current, session);
      if (result.nextState !== stateRef.current) {
        commitState(result.nextState);
      }
      enqueueNotifications(result.notifications);
    },
    [commitState, enqueueNotifications]
  );

  const rewardTaskCompletion = useCallback(
    (task: Task) => {
      const result = applyTaskCompletionXpReward(stateRef.current, task);
      if (result.nextState !== stateRef.current) {
        commitState(result.nextState);
      }
      enqueueNotifications(result.notifications);
    },
    [commitState, enqueueNotifications]
  );

  const resetGamification = useCallback(() => {
    const fresh = resetGamificationState();
    stateRef.current = fresh;
    setState(fresh);
    setNotifications([]);
  }, []);

  const levelProgress = useMemo(
    () => computeLevelProgress(state.xp),
    [state.xp]
  );

  const dailyChallenges = useMemo(
    () => computeDailyChallenges(sessions, tasks, settings, metrics.todayKey),
    [sessions, tasks, settings, metrics.todayKey]
  );

  const bestStreak = Math.max(state.bestStreak, metrics.productivityStreak);

  const badges = useMemo(
    () =>
      evaluateAchievementBadges(
        state,
        sessions,
        tasks,
        metrics,
        bestStreak
      ),
    [state, sessions, tasks, metrics, bestStreak]
  );

  const unlockedBadgesCount = useMemo(
    () => badges.filter((b) => b.unlocked).length,
    [badges]
  );

  return {
    xp: state.xp,
    levelProgress,
    bestStreak,
    dailyChallenges,
    badges,
    unlockedBadgesCount,
    notifications,
    dismissNotification,
    rewardFocusSession,
    rewardTaskCompletion,
    resetGamification,
  };
}
