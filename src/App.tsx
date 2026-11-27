import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  FocusSession,
  NavRoute,
  Task,
  ThemeMode,
  UserSettings,
} from './types';
import {
  applyThemeToDocument,
  clearAllData,
  loadSessions,
  loadSettings,
  loadTasks,
  recordCompletedSessionUnique,
  resetSettingsToDefaults,
  saveSettings,
  saveTasks,
} from './services/storage';
import {
  CreateTaskInput,
  UpdateTaskInput,
  createTask,
  deleteTaskFromList,
  toggleTaskCompletionInList,
  updateTaskInList,
} from './services/taskService';
import { computeFocusMetrics } from './services/analyticsService';
import { getDailyQuote } from './services/quotes';
import { playCompletionChime } from './services/sound';
import { useFocusTimer } from './hooks/useFocusTimer';
import { useCurrentDate } from './hooks/useCurrentDate';
import { useGamification } from './hooks/useGamification';
import { AppShell } from './components/layout/AppShell';
import { RewardToast } from './components/gamification/RewardToast';
import { DashboardPage } from './pages/DashboardPage';
import { FocusTimerPage } from './pages/FocusTimerPage';
import { TasksPage } from './pages/TasksPage';
import { StatisticsPage } from './pages/StatisticsPage';
import { SettingsPage } from './pages/SettingsPage';

export function App() {
  const [route, setRoute] = useState<NavRoute>('dashboard');
  const [tasks, setTasks] = useState<Task[]>(() => loadTasks());
  const [sessions, setSessions] = useState<FocusSession[]>(() => loadSessions());
  const [settings, setSettings] = useState<UserSettings>(() => loadSettings());
  const [quoteOffset, setQuoteOffset] = useState(0);

  // Apply Light or Dark theme across the entire document
  useEffect(() => {
    applyThemeToDocument(settings.theme);
  }, [settings.theme]);

  // Midnight & date-change synchronization
  const { currentDate, dateKey } = useCurrentDate();

  // Canonical metrics shared across Sidebar, Dashboard, Statistics, and Gamification
  const metrics = useMemo(
    () => computeFocusMetrics(sessions, tasks, settings, currentDate),
    // dateKey ensures recomputation cleanly when midnight passes
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [sessions, tasks, settings, dateKey]
  );

  const gamification = useGamification({
    sessions,
    tasks,
    settings,
    metrics,
  });

  const rewardFocusSessionRef = useRef(gamification.rewardFocusSession);
  rewardFocusSessionRef.current = gamification.rewardFocusSession;

  const handleSessionCompleted = useCallback((session: FocusSession) => {
    const persisted = recordCompletedSessionUnique(session);
    setSessions(persisted);
    rewardFocusSessionRef.current(session);

    if (session.taskId) {
      setTasks((prev) => {
        const updated = prev.map((t) =>
          t.id === session.taskId
            ? { ...t, completedSessions: t.completedSessions + 1 }
            : t
        );
        saveTasks(updated);
        return updated;
      });
    }
  }, []);

  const handleModeFinished = useCallback(() => {
    if (settings.soundEnabled) {
      playCompletionChime();
    }
  }, [settings.soundEnabled]);

  const timer = useFocusTimer({
    settings,
    tasks,
    onSessionCompleted: handleSessionCompleted,
    onModeFinished: handleModeFinished,
  });

  // Task CRUD Actions
  const handleToggleTask = (id: string) => {
    const target = tasks.find((t) => t.id === id);
    const willComplete = target ? !target.completed : false;

    setTasks((prev) => {
      const updated = toggleTaskCompletionInList(prev, id);
      saveTasks(updated);
      return updated;
    });

    if (target && willComplete) {
      gamification.rewardTaskCompletion({
        ...target,
        completed: true,
        completedAt: new Date().toISOString(),
      });
    }

    if (willComplete && timer.status === 'idle' && timer.activeTaskId === id) {
      timer.selectTask(undefined);
    }
  };

  const handleAddTask = (payload: CreateTaskInput) => {
    const newTask = createTask(payload);
    setTasks((prev) => {
      const updated = [newTask, ...prev];
      saveTasks(updated);
      return updated;
    });
  };

  const handleEditTask = (id: string, updates: UpdateTaskInput) => {
    setTasks((prev) => {
      const updated = updateTaskInList(prev, id, updates);
      saveTasks(updated);
      return updated;
    });
  };

  const handleAddQuickTask = (title: string) => {
    handleAddTask({
      title,
      description: '',
      priority: 'medium',
    });
  };

  const handleDeleteTask = (id: string) => {
    setTasks((prev) => {
      const updated = deleteTaskFromList(prev, id);
      saveTasks(updated);
      return updated;
    });
    if (timer.activeTaskId === id) {
      timer.selectTask(undefined);
    }
  };

  const handleStartTaskFocus = (taskId: string) => {
    timer.startTaskFocus(taskId);
    setRoute('timer');
  };

  // Settings, Theme & Duration Sync
  const handleSaveSettings = (next: UserSettings) => {
    setSettings(next);
    saveSettings(next);
    applyThemeToDocument(next.theme);
    timer.syncIdleDurationWithSettings(next);
  };

  const handleChangeTheme = (theme: ThemeMode) => {
    setSettings((prev) => {
      const next = { ...prev, theme };
      saveSettings(next);
      applyThemeToDocument(theme);
      return next;
    });
  };

  const handleToggleSoundImmediate = (soundEnabled: boolean) => {
    setSettings((prev) => {
      const next = { ...prev, soundEnabled };
      saveSettings(next);
      return next;
    });
  };

  const handleUpdateDurations = (durations: {
    focusDuration: number;
    shortBreakDuration: number;
    longBreakDuration: number;
  }) => {
    handleSaveSettings({
      ...settings,
      ...durations,
    });
  };

  const handleResetSettingsDefaults = () => {
    const defaults = resetSettingsToDefaults();
    setSettings(defaults);
    applyThemeToDocument(defaults.theme);
    timer.syncIdleDurationWithSettings(defaults);
  };

  const handleClearAllData = () => {
    const cleared = clearAllData();
    setTasks(cleared.tasks);
    setSessions(cleared.sessions);
    setSettings(cleared.settings);
    applyThemeToDocument(cleared.settings.theme);
    timer.resetWithSettings(cleared.settings, true);
    gamification.resetGamification();
  };

  const quote = getDailyQuote(quoteOffset, currentDate);

  return (
    <>
      <AppShell
        activeRoute={route}
        onNavigate={setRoute}
        todayMinutes={metrics.todayFocusMinutes}
        dailyGoalMinutes={metrics.dailyGoalMinutes}
        isTimerRunning={timer.isRunning}
        formattedTimerRemaining={timer.formattedCountdown}
        level={gamification.levelProgress.level}
        xp={gamification.xp}
        levelProgressPct={gamification.levelProgress.progressPct}
      >
        {route === 'dashboard' && (
          <DashboardPage
            currentDate={currentDate}
            metrics={metrics}
            settings={settings}
            tasks={tasks}
            sessions={sessions}
            quote={quote}
            onNextQuote={() => setQuoteOffset((prev) => prev + 1)}
            onNavigate={setRoute}
            onToggleTask={handleToggleTask}
            onAddQuickTask={handleAddQuickTask}
            onStartTaskFocus={handleStartTaskFocus}
            timerMode={timer.mode}
            timerStatus={timer.status}
            formattedCountdown={timer.formattedCountdown}
            secondsRemaining={timer.secondsRemaining}
            totalSeconds={timer.durationSeconds}
            activeTaskId={timer.activeTaskId}
            onToggleTimer={timer.toggleRun}
            onResetTimer={timer.reset}
            onSelectPresetMinutes={timer.selectPresetMinutes}
            levelProgress={gamification.levelProgress}
            bestStreak={gamification.bestStreak}
            dailyChallenges={gamification.dailyChallenges}
            unlockedBadgesCount={gamification.unlockedBadgesCount}
            totalBadgesCount={gamification.badges.length}
          />
        )}

        {route === 'timer' && (
          <FocusTimerPage
            todayKey={metrics.todayKey}
            mode={timer.mode}
            status={timer.status}
            formattedCountdown={timer.formattedCountdown}
            secondsRemaining={timer.secondsRemaining}
            totalSeconds={timer.durationSeconds}
            tasks={tasks}
            activeTaskId={timer.activeTaskId}
            sessions={sessions}
            settings={settings}
            onChangeMode={timer.changeMode}
            onToggleRun={timer.toggleRun}
            onReset={timer.reset}
            onSelectTask={timer.selectTask}
            onUpdateDurations={handleUpdateDurations}
          />
        )}

        {route === 'tasks' && (
          <TasksPage
            tasks={tasks}
            onAddTask={handleAddTask}
            onEditTask={handleEditTask}
            onToggleTask={handleToggleTask}
            onDeleteTask={handleDeleteTask}
            onFocusTask={handleStartTaskFocus}
          />
        )}

        {route === 'statistics' && (
          <StatisticsPage
            metrics={metrics}
            tasks={tasks}
            bestStreak={gamification.bestStreak}
            badges={gamification.badges}
            onNavigate={setRoute}
          />
        )}

        {route === 'settings' && (
          <SettingsPage
            settings={settings}
            timerStatus={timer.status}
            tasks={tasks}
            sessions={sessions}
            onSaveSettings={handleSaveSettings}
            onChangeTheme={handleChangeTheme}
            onToggleSoundImmediate={handleToggleSoundImmediate}
            onResetSettingsDefaults={handleResetSettingsDefaults}
            onClearAllData={handleClearAllData}
          />
        )}
      </AppShell>

      <RewardToast
        notifications={gamification.notifications}
        onDismiss={gamification.dismissNotification}
      />
    </>
  );
}

export default App;
