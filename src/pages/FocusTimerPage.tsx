import React, { useEffect, useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Link2,
  SlidersHorizontal,
  Check,
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { CircularTimerDial } from '../components/timer/CircularTimerDial';
import { FocusRunner } from '../components/timer/FocusRunner';
import { FocusSession, Task, TimerMode, UserSettings } from '../types';
import { TimerStatus } from '../services/timerEngine';
import { SETTINGS_LIMITS, validateSettingsDraft } from '../services/settingsValidation';

interface FocusTimerPageProps {
  todayKey: string;
  mode: TimerMode;
  status: TimerStatus;
  formattedCountdown: string;
  secondsRemaining: number;
  totalSeconds: number;
  tasks: Task[];
  activeTaskId?: string;
  sessions: FocusSession[];
  settings: UserSettings;
  onChangeMode: (mode: TimerMode) => void;
  onToggleRun: () => void;
  onReset: () => void;
  onSelectTask: (taskId?: string) => void;
  onUpdateDurations: (durations: {
    focusDuration: number;
    shortBreakDuration: number;
    longBreakDuration: number;
  }) => void;
}

const MODE_META: Record<TimerMode, { label: string; description: string }> = {
  focus: {
    label: 'Focus',
    description: 'Single-task uninterrupted work block',
  },
  shortBreak: {
    label: 'Short Break',
    description: 'Step away and reset your attention',
  },
  longBreak: {
    label: 'Long Break',
    description: 'Extended restorative recovery pause',
  },
};

export const FocusTimerPage: React.FC<FocusTimerPageProps> = ({
  todayKey,
  mode,
  status,
  formattedCountdown,
  secondsRemaining,
  totalSeconds,
  tasks,
  activeTaskId,
  sessions,
  settings,
  onChangeMode,
  onToggleRun,
  onReset,
  onSelectTask,
  onUpdateDurations,
}) => {
  const [showCustomize, setShowCustomize] = useState(false);
  const [focusMinsStr, setFocusMinsStr] = useState(String(settings.focusDuration));
  const [shortBreakMinsStr, setShortBreakMinsStr] = useState(
    String(settings.shortBreakDuration)
  );
  const [longBreakMinsStr, setLongBreakMinsStr] = useState(
    String(settings.longBreakDuration)
  );
  const [savedFeedback, setSavedFeedback] = useState(false);

  useEffect(() => {
    setFocusMinsStr(String(settings.focusDuration));
    setShortBreakMinsStr(String(settings.shortBreakDuration));
    setLongBreakMinsStr(String(settings.longBreakDuration));
  }, [settings.focusDuration, settings.shortBreakDuration, settings.longBreakDuration]);

  const durationValidation = validateSettingsDraft({
    userName: settings.userName || 'User',
    dailyFocusGoalMinutes: String(settings.dailyFocusGoalMinutes),
    focusDuration: focusMinsStr,
    shortBreakDuration: shortBreakMinsStr,
    longBreakDuration: longBreakMinsStr,
  });

  const activeTask = tasks.find((t) => t.id === activeTaskId);
  const selectableTasks = tasks.filter((t) => !t.completed || t.id === activeTaskId);

  const todaySessions = sessions.filter(
    (s) => s.date === todayKey && s.mode === 'focus'
  );

  const modeDurations: Record<TimerMode, number> = {
    focus: settings.focusDuration,
    shortBreak: settings.shortBreakDuration,
    longBreak: settings.longBreakDuration,
  };

  const handleApplyDurations = (e: React.FormEvent) => {
    e.preventDefault();
    if (!durationValidation.isValid || !durationValidation.parsed) return;
    onUpdateDurations({
      focusDuration: durationValidation.parsed.focusDuration,
      shortBreakDuration: durationValidation.parsed.shortBreakDuration,
      longBreakDuration: durationValidation.parsed.longBreakDuration,
    });
    setSavedFeedback(true);
    window.setTimeout(() => setSavedFeedback(false), 1800);
  };

  const handleRestoreDefaults = () => {
    setFocusMinsStr('25');
    setShortBreakMinsStr('5');
    setLongBreakMinsStr('15');
    onUpdateDurations({
      focusDuration: 25,
      shortBreakDuration: 5,
      longBreakDuration: 15,
    });
    setSavedFeedback(true);
    window.setTimeout(() => setSavedFeedback(false), 1800);
  };

  const primaryButtonLabel =
    status === 'running'
      ? 'Pause'
      : status === 'paused'
      ? 'Resume'
      : 'Start Focus';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            Focus Timer
          </h1>
          <p className="text-sm text-ink-muted mt-1">
            Timestamp-accurate sessions that persist across refreshes and tab switches.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          leftIcon={<SlidersHorizontal className="w-3.5 h-3.5 text-ink-muted" />}
          onClick={() => {
            setFocusMinsStr(String(settings.focusDuration));
            setShortBreakMinsStr(String(settings.shortBreakDuration));
            setLongBreakMinsStr(String(settings.longBreakDuration));
            setShowCustomize((prev) => !prev);
          }}
        >
          {showCustomize ? 'Hide Durations' : 'Customize Durations'}
        </Button>
      </div>

      {/* Inline Duration Customizer */}
      {showCustomize && (
        <Card padding="md">
          <form
            onSubmit={handleApplyDurations}
            className="flex flex-col md:flex-row md:items-end justify-between gap-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 flex-1">
              <div>
                <label
                  htmlFor="custom-focus-mins"
                  className="block text-xs font-medium text-ink-muted mb-1.5"
                >
                  Focus (min)
                </label>
                <input
                  id="custom-focus-mins"
                  type="number"
                  min={SETTINGS_LIMITS.focusDuration.min}
                  max={SETTINGS_LIMITS.focusDuration.max}
                  value={focusMinsStr}
                  onChange={(e) => setFocusMinsStr(e.target.value)}
                  className={`w-full h-9 px-3 rounded-md bg-canvas border text-sm text-ink tabular-nums focus:outline-none ${
                    durationValidation.errors.focusDuration
                      ? 'border-status-error'
                      : 'border-line focus:border-primary'
                  }`}
                />
                {durationValidation.errors.focusDuration && (
                  <p className="mt-1 text-[11px] text-status-error">
                    {durationValidation.errors.focusDuration}
                  </p>
                )}
              </div>
              <div>
                <label
                  htmlFor="custom-short-mins"
                  className="block text-xs font-medium text-ink-muted mb-1.5"
                >
                  Short Break (min)
                </label>
                <input
                  id="custom-short-mins"
                  type="number"
                  min={SETTINGS_LIMITS.shortBreakDuration.min}
                  max={SETTINGS_LIMITS.shortBreakDuration.max}
                  value={shortBreakMinsStr}
                  onChange={(e) => setShortBreakMinsStr(e.target.value)}
                  className={`w-full h-9 px-3 rounded-md bg-canvas border text-sm text-ink tabular-nums focus:outline-none ${
                    durationValidation.errors.shortBreakDuration
                      ? 'border-status-error'
                      : 'border-line focus:border-primary'
                  }`}
                />
                {durationValidation.errors.shortBreakDuration && (
                  <p className="mt-1 text-[11px] text-status-error">
                    {durationValidation.errors.shortBreakDuration}
                  </p>
                )}
              </div>
              <div>
                <label
                  htmlFor="custom-long-mins"
                  className="block text-xs font-medium text-ink-muted mb-1.5"
                >
                  Long Break (min)
                </label>
                <input
                  id="custom-long-mins"
                  type="number"
                  min={SETTINGS_LIMITS.longBreakDuration.min}
                  max={SETTINGS_LIMITS.longBreakDuration.max}
                  value={longBreakMinsStr}
                  onChange={(e) => setLongBreakMinsStr(e.target.value)}
                  className={`w-full h-9 px-3 rounded-md bg-canvas border text-sm text-ink tabular-nums focus:outline-none ${
                    durationValidation.errors.longBreakDuration
                      ? 'border-status-error'
                      : 'border-line focus:border-primary'
                  }`}
                />
                {durationValidation.errors.longBreakDuration && (
                  <p className="mt-1 text-[11px] text-status-error">
                    {durationValidation.errors.longBreakDuration}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleRestoreDefaults}
              >
                Defaults (25/5/15)
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={!durationValidation.isValid}
                leftIcon={savedFeedback ? <Check className="w-3.5 h-3.5" /> : undefined}
              >
                {savedFeedback ? 'Applied' : 'Apply'}
              </Button>
            </div>
          </form>
          {status !== 'idle' && (
            <p className="mt-3 text-[11px] text-ink-muted">
              A session is currently active; updated durations will take effect on the next reset or new session.
            </p>
          )}
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Timer Surface */}
        <Card padding="lg" className="lg:col-span-7">
          {/* Mode Switcher */}
          <div className="flex flex-wrap items-center justify-center gap-1.5 p-1 rounded-md bg-canvas border border-line w-fit mx-auto">
            {(['focus', 'shortBreak', 'longBreak'] as TimerMode[]).map((m) => {
              const active = mode === m;
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => onChangeMode(m)}
                  className={`px-3.5 py-1.5 rounded text-xs font-medium transition-colors tabular-nums ${
                    active
                      ? 'bg-surface text-ink shadow-card border border-line'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  {MODE_META[m].label} · {modeDurations[m]}m
                </button>
              );
            })}
          </div>

          {/* Precision Circular Dial */}
          <div className="mt-8 mb-5">
            <CircularTimerDial
              mode={mode}
              status={status}
              formattedTime={formattedCountdown}
              secondsRemaining={secondsRemaining}
              totalSeconds={totalSeconds}
              subtitle={
                activeTask ? activeTask.title : MODE_META[mode].description
              }
            />
          </div>

          {/* Isolated Running Companion */}
          <div className="mb-7">
            <FocusRunner
              status={status}
              secondsRemaining={secondsRemaining}
              mode={mode}
            />
          </div>

          {/* Controls */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Button
              variant="primary"
              size="lg"
              className="min-w-[152px]"
              onClick={onToggleRun}
              leftIcon={
                status === 'running' ? (
                  <Pause className="w-4 h-4" />
                ) : (
                  <Play className="w-4 h-4" />
                )
              }
            >
              {primaryButtonLabel}
            </Button>

            <Button
              variant="outline"
              size="lg"
              onClick={onReset}
              disabled={status === 'idle' && secondsRemaining === totalSeconds}
              leftIcon={<RotateCcw className="w-4 h-4 text-ink-muted" />}
            >
              Reset
            </Button>
          </div>

          <p className="mt-4 text-center text-[11px] text-ink-muted">
            {mode === 'focus'
              ? 'Only completed focus sessions that reach 00:00 are recorded.'
              : 'Break intervals are restorative and are not counted toward focus minutes.'}
          </p>

          {/* Task Link Selector */}
          <div className="mt-6 pt-5 border-t border-line">
            <label
              htmlFor="timer-task-select"
              className="flex items-center gap-1.5 text-xs font-medium text-ink-muted mb-2"
            >
              <Link2 className="w-3.5 h-3.5" />
              <span>Link session to a task</span>
            </label>
            <select
              id="timer-task-select"
              value={activeTaskId ?? ''}
              onChange={(e) => onSelectTask(e.target.value || undefined)}
              className="w-full h-10 px-3 rounded-md bg-canvas border border-line text-sm text-ink focus:outline-none focus:border-primary"
            >
              <option value="">General focus session (unlinked)</option>
              {selectableTasks.map((task) => (
                <option key={task.id} value={task.id}>
                  {task.title} ({task.priority} priority{task.completed ? ' · completed' : ''})
                </option>
              ))}
            </select>
          </div>
        </Card>

        {/* Right Side: Today's Recorded Sessions */}
        <Card padding="none" className="lg:col-span-5">
          <div className="px-5 py-4 border-b border-line flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-ink">Completed Today</h2>
              <p className="text-xs text-ink-muted mt-0.5">
                Verified focus sessions logged today
              </p>
            </div>
            <Badge tone="primary" className="tabular-nums">
              {todaySessions.length} {todaySessions.length === 1 ? 'block' : 'blocks'}
            </Badge>
          </div>

          <div className="divide-y divide-line max-h-[420px] overflow-y-auto">
            {todaySessions.length === 0 ? (
              <div className="px-6 py-12 text-center">
                <p className="text-sm text-ink-muted">No completed sessions yet today.</p>
                <p className="text-xs text-ink-muted mt-1">
                  Start a focus timer and complete it to record your first session.
                </p>
              </div>
            ) : (
              todaySessions.map((sess) => (
                <div
                  key={sess.id}
                  className="px-5 py-3.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-ink truncate">
                      {sess.taskTitle || 'Focused Work Block'}
                    </p>
                    <p className="text-xs text-ink-muted mt-0.5">
                      Finished at{' '}
                      {new Date(sess.completedAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                  <Badge tone="neutral" className="tabular-nums shrink-0">
                    {sess.durationMinutes} min
                  </Badge>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};
