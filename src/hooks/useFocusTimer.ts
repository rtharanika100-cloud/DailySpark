import { useCallback, useEffect, useRef, useState } from 'react';
import { FocusSession, Task, TimerMode, UserSettings } from '../types';
import {
  TimerState,
  applyCustomPresetMinutes,
  createIdleTimerState,
  formatCountdownMMSS,
  getModeDurationSeconds,
  getRemainingSeconds,
  loadPersistedTimerState,
  pauseTimer,
  reconcileTimerWithClock,
  resetTimer,
  saveTimerState,
  startOrResumeTimer,
  switchTimerMode,
} from '../services/timerEngine';

interface UseFocusTimerOptions {
  settings: UserSettings;
  tasks: Task[];
  onSessionCompleted: (session: FocusSession) => void;
  onModeFinished?: (finishedMode: TimerMode) => void;
}

export function useFocusTimer({
  settings,
  tasks,
  onSessionCompleted,
  onModeFinished,
}: UseFocusTimerOptions) {
  const [timerState, setTimerState] = useState<TimerState>(() =>
    loadPersistedTimerState(settings)
  );
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  // Refs keep intervals/visibility listeners synchronous and StrictMode-safe
  const timerStateRef = useRef<TimerState>(timerState);
  timerStateRef.current = timerState;

  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  const tasksRef = useRef(tasks);
  tasksRef.current = tasks;

  const onSessionCompletedRef = useRef(onSessionCompleted);
  onSessionCompletedRef.current = onSessionCompleted;

  const onModeFinishedRef = useRef(onModeFinished);
  onModeFinishedRef.current = onModeFinished;

  const recordedIdsRef = useRef<Set<string>>(new Set());

  const commitState = useCallback((next: TimerState) => {
    timerStateRef.current = next;
    saveTimerState(next);
    setTimerState(next);
    setNowMs(Date.now());
  }, []);

  const syncWithClock = useCallback(() => {
    const currentNow = Date.now();
    setNowMs(currentNow);

    const prev = timerStateRef.current;
    if (prev.status !== 'running' || prev.endAtMs === null) {
      return;
    }

    const linkedTask = tasksRef.current.find((t) => t.id === prev.activeTaskId);
    const result = reconcileTimerWithClock(
      prev,
      settingsRef.current,
      linkedTask?.title,
      currentNow
    );

    if (!result.didFinishAnyMode) {
      return;
    }

    timerStateRef.current = result.nextState;
    saveTimerState(result.nextState);
    setTimerState(result.nextState);

    if (
      result.completedFocusSession &&
      !recordedIdsRef.current.has(result.completedFocusSession.id)
    ) {
      recordedIdsRef.current.add(result.completedFocusSession.id);
      onSessionCompletedRef.current(result.completedFocusSession);
    }

    onModeFinishedRef.current?.(prev.mode);
  }, []);

  // Reconcile immediately on mount (recovers accurately after page refresh)
  useEffect(() => {
    syncWithClock();
  }, [syncWithClock]);

  // Accurate timestamp tick + visibility/focus recovery for inactive tabs
  useEffect(() => {
    if (timerState.status !== 'running') return;

    const intervalId = window.setInterval(() => {
      syncWithClock();
    }, 250);

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        syncWithClock();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityOrFocus);
    window.addEventListener('focus', handleVisibilityOrFocus);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
      window.removeEventListener('focus', handleVisibilityOrFocus);
    };
  }, [timerState.status, syncWithClock]);

  const secondsRemaining = getRemainingSeconds(timerState, nowMs);
  const formattedCountdown = formatCountdownMMSS(secondsRemaining);

  // Reflect countdown in document title while running
  useEffect(() => {
    if (timerState.status === 'running') {
      const label = timerState.mode === 'focus' ? 'Focus' : 'Break';
      document.title = `${formattedCountdown} · ${label} — Daily Spark`;
    } else {
      document.title = 'Daily Spark — Make time. Find focus. Get things done.';
    }
  }, [timerState.status, timerState.mode, formattedCountdown]);

  const start = useCallback(() => {
    commitState(startOrResumeTimer(timerStateRef.current, Date.now()));
  }, [commitState]);

  const pause = useCallback(() => {
    const currentNow = Date.now();
    const current = timerStateRef.current;
    if (
      current.status === 'running' &&
      current.endAtMs !== null &&
      currentNow >= current.endAtMs
    ) {
      syncWithClock();
      return;
    }
    commitState(pauseTimer(current, currentNow));
  }, [commitState, syncWithClock]);

  const toggleRun = useCallback(() => {
    if (timerStateRef.current.status === 'running') {
      pause();
    } else {
      start();
    }
  }, [pause, start]);

  const reset = useCallback(() => {
    commitState(resetTimer(timerStateRef.current, settingsRef.current));
  }, [commitState]);

  const changeMode = useCallback(
    (nextMode: TimerMode) => {
      commitState(switchTimerMode(timerStateRef.current, nextMode, settingsRef.current));
    },
    [commitState]
  );

  const selectTask = useCallback(
    (taskId?: string) => {
      commitState({
        ...timerStateRef.current,
        activeTaskId: taskId,
      });
    },
    [commitState]
  );

  const startTaskFocus = useCallback(
    (taskId: string) => {
      const idle = createIdleTimerState('focus', settingsRef.current, taskId);
      commitState(startOrResumeTimer(idle, Date.now()));
    },
    [commitState]
  );

  const selectPresetMinutes = useCallback(
    (minutes: number) => {
      commitState(applyCustomPresetMinutes(timerStateRef.current, minutes));
    },
    [commitState]
  );

  const syncIdleDurationWithSettings = useCallback(
    (nextSettings: UserSettings) => {
      const prev = timerStateRef.current;
      if (prev.status !== 'idle') return;
      const durationSeconds = getModeDurationSeconds(prev.mode, nextSettings);
      const updated = createIdleTimerState(
        prev.mode,
        nextSettings,
        prev.activeTaskId,
        durationSeconds
      );
      commitState(updated);
    },
    [commitState]
  );

  const resetWithSettings = useCallback(
    (nextSettings: UserSettings, clearTask = false) => {
      const prev = timerStateRef.current;
      const nextTaskId = clearTask ? undefined : prev.activeTaskId;
      const updated = createIdleTimerState('focus', nextSettings, nextTaskId);
      commitState(updated);
    },
    [commitState]
  );

  return {
    mode: timerState.mode,
    status: timerState.status,
    isRunning: timerState.status === 'running',
    isPaused: timerState.status === 'paused',
    durationSeconds: timerState.durationSeconds,
    secondsRemaining,
    formattedCountdown,
    activeTaskId: timerState.activeTaskId,
    start,
    pause,
    toggleRun,
    reset,
    changeMode,
    selectTask,
    startTaskFocus,
    selectPresetMinutes,
    syncIdleDurationWithSettings,
    resetWithSettings,
  };
}
