import { FocusSession, TimerMode, UserSettings } from '../types';
import { toLocalDateKey } from './storage';

export type TimerStatus = 'idle' | 'running' | 'paused';

export interface TimerState {
  sessionId: string;
  mode: TimerMode;
  status: TimerStatus;
  durationSeconds: number;
  remainingMs: number;
  endAtMs: number | null;
  activeTaskId?: string;
  recorded: boolean;
}

const TIMER_STORAGE_KEY = 'focusflow_timer_state_v1';

export function generateSessionId(): string {
  return `ff-sess-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function getModeDurationMinutes(
  mode: TimerMode,
  settings: UserSettings
): number {
  if (mode === 'focus') return Math.max(1, settings.focusDuration);
  if (mode === 'shortBreak') return Math.max(1, settings.shortBreakDuration);
  return Math.max(1, settings.longBreakDuration);
}

export function getModeDurationSeconds(
  mode: TimerMode,
  settings: UserSettings
): number {
  return getModeDurationMinutes(mode, settings) * 60;
}

export function createIdleTimerState(
  mode: TimerMode,
  settings: UserSettings,
  activeTaskId?: string,
  customDurationSeconds?: number
): TimerState {
  const durationSeconds = customDurationSeconds ?? getModeDurationSeconds(mode, settings);
  return {
    sessionId: generateSessionId(),
    mode,
    status: 'idle',
    durationSeconds,
    remainingMs: durationSeconds * 1000,
    endAtMs: null,
    activeTaskId,
    recorded: false,
  };
}

export function saveTimerState(state: TimerState): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(TIMER_STORAGE_KEY, JSON.stringify(state));
}

export function loadPersistedTimerState(settings: UserSettings): TimerState {
  if (typeof window === 'undefined') {
    return createIdleTimerState('focus', settings);
  }

  try {
    const raw = localStorage.getItem(TIMER_STORAGE_KEY);
    if (!raw) {
      return createIdleTimerState('focus', settings);
    }

    const parsed = JSON.parse(raw) as Partial<TimerState>;
    const mode: TimerMode =
      parsed.mode === 'shortBreak' || parsed.mode === 'longBreak'
        ? parsed.mode
        : 'focus';
    const fallbackSeconds = getModeDurationSeconds(mode, settings);
    const durationSeconds =
      typeof parsed.durationSeconds === 'number' && parsed.durationSeconds > 0
        ? parsed.durationSeconds
        : fallbackSeconds;

    const status: TimerStatus =
      parsed.status === 'running' || parsed.status === 'paused'
        ? parsed.status
        : 'idle';

    const remainingMs =
      typeof parsed.remainingMs === 'number' && parsed.remainingMs >= 0
        ? parsed.remainingMs
        : durationSeconds * 1000;

    return {
      sessionId:
        typeof parsed.sessionId === 'string' && parsed.sessionId.length > 0
          ? parsed.sessionId
          : generateSessionId(),
      mode,
      status,
      durationSeconds,
      remainingMs,
      endAtMs: typeof parsed.endAtMs === 'number' ? parsed.endAtMs : null,
      activeTaskId:
        typeof parsed.activeTaskId === 'string' ? parsed.activeTaskId : undefined,
      recorded: Boolean(parsed.recorded),
    };
  } catch {
    return createIdleTimerState('focus', settings);
  }
}

export function getEffectiveRemainingMs(
  state: TimerState,
  nowMs: number = Date.now()
): number {
  if (state.status === 'running' && state.endAtMs !== null) {
    return Math.max(0, state.endAtMs - nowMs);
  }
  return Math.max(0, state.remainingMs);
}

export function getRemainingSeconds(
  state: TimerState,
  nowMs: number = Date.now()
): number {
  return Math.ceil(getEffectiveRemainingMs(state, nowMs) / 1000);
}

export function formatCountdownMMSS(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function startOrResumeTimer(
  state: TimerState,
  nowMs: number = Date.now()
): TimerState {
  if (state.status === 'running') return state;

  const baseRemainingMs =
    state.remainingMs > 0 ? state.remainingMs : state.durationSeconds * 1000;

  return {
    ...state,
    sessionId: state.recorded ? generateSessionId() : state.sessionId,
    recorded: false,
    status: 'running',
    remainingMs: baseRemainingMs,
    endAtMs: nowMs + baseRemainingMs,
  };
}

export function pauseTimer(
  state: TimerState,
  nowMs: number = Date.now()
): TimerState {
  if (state.status !== 'running') return state;

  const remainingMs = getEffectiveRemainingMs(state, nowMs);
  return {
    ...state,
    status: 'paused',
    remainingMs,
    endAtMs: null,
  };
}

export function resetTimer(
  state: TimerState,
  settings: UserSettings
): TimerState {
  const durationSeconds = getModeDurationSeconds(state.mode, settings);
  return createIdleTimerState(state.mode, settings, state.activeTaskId, durationSeconds);
}

export function switchTimerMode(
  state: TimerState,
  nextMode: TimerMode,
  settings: UserSettings
): TimerState {
  return createIdleTimerState(nextMode, settings, state.activeTaskId);
}

export function applyCustomPresetMinutes(
  state: TimerState,
  minutes: number
): TimerState {
  const clampedMinutes = Math.max(1, Math.min(180, Math.round(minutes)));
  const durationSeconds = clampedMinutes * 60;
  return {
    sessionId: generateSessionId(),
    mode: 'focus',
    status: 'idle',
    durationSeconds,
    remainingMs: durationSeconds * 1000,
    endAtMs: null,
    activeTaskId: state.activeTaskId,
    recorded: false,
  };
}

export interface ReconcileResult {
  nextState: TimerState;
  completedFocusSession: FocusSession | null;
  didFinishAnyMode: boolean;
}

/**
 * Reconciles a running timer against wall-clock timestamps.
 * Handles tab suspension, sleep, and page refresh accurately while guaranteeing
 * a finished focus session is emitted at most once.
 */
export function reconcileTimerWithClock(
  state: TimerState,
  settings: UserSettings,
  taskTitle?: string,
  nowMs: number = Date.now()
): ReconcileResult {
  if (state.status !== 'running' || state.endAtMs === null) {
    return {
      nextState: state,
      completedFocusSession: null,
      didFinishAnyMode: false,
    };
  }

  const remainingMs = state.endAtMs - nowMs;
  if (remainingMs > 0) {
    return {
      nextState: state,
      completedFocusSession: null,
      didFinishAnyMode: false,
    };
  }

  // Timer reached 00:00
  const finishedAtMs = state.endAtMs;
  const finishedAtDate = new Date(finishedAtMs);

  let completedFocusSession: FocusSession | null = null;
  if (state.mode === 'focus' && !state.recorded) {
    completedFocusSession = {
      id: state.sessionId,
      date: toLocalDateKey(finishedAtDate),
      durationMinutes: Math.max(1, Math.round(state.durationSeconds / 60)),
      mode: 'focus',
      taskId: state.activeTaskId,
      taskTitle,
      completedAt: finishedAtDate.toISOString(),
    };
  }

  // Auto-start break only if a focus session just finished naturally near real-time
  // (or transition to fresh idle state if recovered long after completion)
  if (state.mode === 'focus' && settings.autoStartBreaks) {
    const breakSeconds = getModeDurationSeconds('shortBreak', settings);
    const elapsedSinceEnd = nowMs - finishedAtMs;
    if (elapsedSinceEnd < breakSeconds * 1000) {
      const breakEndAt = finishedAtMs + breakSeconds * 1000;
      return {
        nextState: {
          sessionId: generateSessionId(),
          mode: 'shortBreak',
          status: 'running',
          durationSeconds: breakSeconds,
          remainingMs: Math.max(0, breakEndAt - nowMs),
          endAtMs: breakEndAt,
          activeTaskId: state.activeTaskId,
          recorded: false,
        },
        completedFocusSession,
        didFinishAnyMode: true,
      };
    }
  }

  const resetDurationSeconds = getModeDurationSeconds(state.mode, settings);
  return {
    nextState: createIdleTimerState(
      state.mode,
      settings,
      state.activeTaskId,
      resetDurationSeconds
    ),
    completedFocusSession,
    didFinishAnyMode: true,
  };
}
