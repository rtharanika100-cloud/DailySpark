import { FocusSession, Task, ThemeMode, UserSettings } from '../types';

const STORAGE_KEYS = {
  TASKS: 'focusflow_tasks_v1',
  SESSIONS: 'focusflow_sessions_v1',
  SETTINGS: 'focusflow_settings_v1',
  INITIALIZED: 'focusflow_initialized_v1',
} as const;

export const DEFAULT_SETTINGS: UserSettings = {
  userName: 'Alex',
  dailyFocusGoalMinutes: 120,
  focusDuration: 25,
  shortBreakDuration: 5,
  longBreakDuration: 15,
  autoStartBreaks: false,
  soundEnabled: true,
  theme: 'light',
};

export function applyThemeToDocument(theme: ThemeMode): void {
  if (typeof document === 'undefined') return;
  document.documentElement.dataset.theme = theme;
}

export function toLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function offsetDateKey(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return toLocalDateKey(d);
}

export function getTimeOfDayGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function formatReadableDate(date: Date = new Date()): string {
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

function ensureInitialized(): void {
  if (typeof window === 'undefined') return;
  const isInit = localStorage.getItem(STORAGE_KEYS.INITIALIZED);
  if (!isInit) {
    localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify([]));
    localStorage.setItem(STORAGE_KEYS.SESSIONS, JSON.stringify([]));
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(DEFAULT_SETTINGS));
    localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
  }
}

export function loadTasks(): Task[] {
  ensureInitialized();
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.TASKS);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Array<Partial<Task>>;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is Partial<Task> & { id: string; title: string } =>
        typeof item?.id === 'string' && typeof item?.title === 'string'
      )
      .map((item) => ({
        id: item.id,
        title: item.title,
        description: typeof item.description === 'string' ? item.description : '',
        priority:
          item.priority === 'high' || item.priority === 'low' ? item.priority : 'medium',
        completed: Boolean(item.completed),
        createdAt:
          typeof item.createdAt === 'string' ? item.createdAt : new Date().toISOString(),
        completedAt: typeof item.completedAt === 'string' ? item.completedAt : undefined,
        completedSessions:
          typeof item.completedSessions === 'number' ? item.completedSessions : 0,
      }));
  } catch {
    return [];
  }
}

export function saveTasks(tasks: Task[]): void {
  localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
}

export function loadSessions(): FocusSession[] {
  ensureInitialized();
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SESSIONS);
    return raw ? (JSON.parse(raw) as FocusSession[]) : [];
  } catch {
    return [];
  }
}

export function saveSessions(sessions: FocusSession[]): void {
  localStorage.setItem(STORAGE_KEYS.SESSIONS, JSON.stringify(sessions));
}

/**
 * Persists a newly completed session idempotently by session ID,
 * guaranteeing duplicate recordings never occur even across reloads or StrictMode.
 */
export function recordCompletedSessionUnique(session: FocusSession): FocusSession[] {
  const existing = loadSessions();
  if (existing.some((item) => item.id === session.id)) {
    return existing;
  }
  const updated = [session, ...existing];
  saveSessions(updated);
  return updated;
}

export function loadSettings(): UserSettings {
  ensureInitialized();
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<UserSettings>;
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: UserSettings): void {
  localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
}

export function resetSettingsToDefaults(): UserSettings {
  const defaults = { ...DEFAULT_SETTINGS };
  saveSettings(defaults);
  return defaults;
}

export function clearAllData(): {
  tasks: Task[];
  sessions: FocusSession[];
  settings: UserSettings;
} {
  const tasks: Task[] = [];
  const sessions: FocusSession[] = [];
  const settings = { ...DEFAULT_SETTINGS };
  saveTasks(tasks);
  saveSessions(sessions);
  saveSettings(settings);
  localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
  return { tasks, sessions, settings };
}

export function calculateProductivityStreak(sessions: FocusSession[]): number {
  const focusDays = new Set(
    sessions.filter((s) => s.mode === 'focus' && s.durationMinutes > 0).map((s) => s.date)
  );
  if (focusDays.size === 0) return 0;

  let streak = 0;
  let offset = focusDays.has(offsetDateKey(0)) ? 0 : 1;

  while (focusDays.has(offsetDateKey(offset))) {
    streak += 1;
    offset += 1;
  }

  return streak;
}
