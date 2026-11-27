export type NavRoute = 'dashboard' | 'timer' | 'tasks' | 'statistics' | 'settings';

export type TaskPriority = 'high' | 'medium' | 'low';

export type TaskFilter = 'all' | 'pending' | 'completed';

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: TaskPriority;
  completed: boolean;
  createdAt: string; // ISO date string
  completedAt?: string; // ISO date string when marked completed
  completedSessions: number;
}

export type TimerMode = 'focus' | 'shortBreak' | 'longBreak';

export interface FocusSession {
  id: string;
  date: string; // YYYY-MM-DD local date key
  durationMinutes: number;
  mode: TimerMode;
  taskId?: string;
  taskTitle?: string;
  completedAt: string; // ISO timestamp
}

export type ThemeMode = 'light' | 'dark';

export interface UserSettings {
  userName: string;
  dailyFocusGoalMinutes: number;
  focusDuration: number;
  shortBreakDuration: number;
  longBreakDuration: number;
  autoStartBreaks: boolean;
  soundEnabled: boolean;
  theme: ThemeMode;
}

export interface Quote {
  text: string;
  author: string;
}
