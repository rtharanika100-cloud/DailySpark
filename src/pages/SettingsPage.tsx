import React, { useEffect, useState } from 'react';
import {
  Save,
  RotateCcw,
  Trash2,
  Download,
  Check,
  Sun,
  Moon,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { FocusSession, Task, ThemeMode, UserSettings } from '../types';
import { TimerStatus } from '../services/timerEngine';
import {
  isSoundNotificationSupported,
  playCompletionChime,
} from '../services/sound';
import {
  SETTINGS_LIMITS,
  validateSettingsDraft,
} from '../services/settingsValidation';

interface SettingsPageProps {
  settings: UserSettings;
  timerStatus: TimerStatus;
  tasks: Task[];
  sessions: FocusSession[];
  onSaveSettings: (next: UserSettings) => void;
  onChangeTheme: (theme: ThemeMode) => void;
  onToggleSoundImmediate: (enabled: boolean) => void;
  onResetSettingsDefaults: () => void;
  onClearAllData: () => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  settings,
  timerStatus,
  tasks,
  sessions,
  onSaveSettings,
  onChangeTheme,
  onToggleSoundImmediate,
  onResetSettingsDefaults,
  onClearAllData,
}) => {
  const [userName, setUserName] = useState(settings.userName);
  const [dailyGoalStr, setDailyGoalStr] = useState(
    String(settings.dailyFocusGoalMinutes)
  );
  const [focusStr, setFocusStr] = useState(String(settings.focusDuration));
  const [shortBreakStr, setShortBreakStr] = useState(
    String(settings.shortBreakDuration)
  );
  const [longBreakStr, setLongBreakStr] = useState(
    String(settings.longBreakDuration)
  );
  const [autoStartBreaks, setAutoStartBreaks] = useState(settings.autoStartBreaks);
  const [savedNotice, setSavedNotice] = useState(false);
  const [soundTestStatus, setSoundTestStatus] = useState<string | null>(null);

  // Sync form fields when settings change externally (e.g., reset defaults or timer page edit)
  useEffect(() => {
    setUserName(settings.userName);
    setDailyGoalStr(String(settings.dailyFocusGoalMinutes));
    setFocusStr(String(settings.focusDuration));
    setShortBreakStr(String(settings.shortBreakDuration));
    setLongBreakStr(String(settings.longBreakDuration));
    setAutoStartBreaks(settings.autoStartBreaks);
  }, [settings]);

  const validation = validateSettingsDraft({
    userName,
    dailyFocusGoalMinutes: dailyGoalStr,
    focusDuration: focusStr,
    shortBreakDuration: shortBreakStr,
    longBreakDuration: longBreakStr,
  });

  const soundSupported = isSoundNotificationSupported();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validation.isValid || !validation.parsed) return;

    onSaveSettings({
      ...settings,
      ...validation.parsed,
      autoStartBreaks,
    });
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2200);
  };

  const handleTestSound = () => {
    if (!soundSupported) {
      setSoundTestStatus('Web Audio is not supported in this browser.');
      return;
    }
    const played = playCompletionChime();
    setSoundTestStatus(
      played ? 'Chime played.' : 'Audio playback was blocked by the browser.'
    );
    window.setTimeout(() => setSoundTestStatus(null), 2500);
  };

  const handleExport = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      settings,
      tasks,
      sessions,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `daily-spark-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-ink">
          Settings
        </h1>
        <p className="text-sm text-ink-muted mt-1">
          Configure timer intervals, daily goals, sound notifications, and appearance.
        </p>
      </div>

      {/* Appearance / Theme Selector */}
      <Card padding="md">
        <div className="pb-3 border-b border-line">
          <h2 className="text-sm font-semibold text-ink">Appearance</h2>
          <p className="text-xs text-ink-muted mt-0.5">
            Choose between the warm terracotta light palette or coordinated espresso dark theme.
          </p>
        </div>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <button
            type="button"
            onClick={() => onChangeTheme('light')}
            aria-pressed={settings.theme === 'light'}
            className={`text-left p-3.5 rounded-lg border transition-colors ${
              settings.theme === 'light'
                ? 'border-primary bg-primary/5'
                : 'border-line bg-canvas/50 hover:border-line-hover'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-sm font-medium text-ink">
                <Sun className="w-4 h-4 text-primary" />
                Light Theme
              </span>
              {settings.theme === 'light' && (
                <span className="w-5 h-5 rounded-full bg-primary text-white flex items-center justify-center">
                  <Check className="w-3 h-3" strokeWidth={2.5} />
                </span>
              )}
            </div>
            <p className="mt-1.5 text-xs text-ink-muted">
              Warm linen &amp; terracotta workspace
            </p>
            <div className="mt-3 flex items-center gap-1.5" aria-hidden="true">
              <span className="w-5 h-5 rounded border border-[#EAE0D5] bg-[#F8F3EC]" />
              <span className="w-5 h-5 rounded border border-[#EAE0D5] bg-[#FFFFFF]" />
              <span className="w-5 h-5 rounded border border-transparent bg-[#A65F48]" />
              <span className="w-5 h-5 rounded border border-transparent bg-[#D39A7F]" />
            </div>
          </button>

          <button
            type="button"
            onClick={() => onChangeTheme('dark')}
            aria-pressed={settings.theme === 'dark'}
            className={`text-left p-3.5 rounded-lg border transition-colors ${
              settings.theme === 'dark'
                ? 'border-primary bg-primary/10'
                : 'border-line bg-canvas/50 hover:border-line-hover'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-sm font-medium text-ink">
                <Moon className="w-4 h-4 text-primary" />
                Dark Theme
              </span>
              {settings.theme === 'dark' && (
                <span className="w-5 h-5 rounded-full bg-primary text-white flex items-center justify-center">
                  <Check className="w-3 h-3" strokeWidth={2.5} />
                </span>
              )}
            </div>
            <p className="mt-1.5 text-xs text-ink-muted">
              Coordinated warm espresso &amp; clay
            </p>
            <div className="mt-3 flex items-center gap-1.5" aria-hidden="true">
              <span className="w-5 h-5 rounded border border-[#382F2A] bg-[#191513]" />
              <span className="w-5 h-5 rounded border border-[#382F2A] bg-[#231D1A]" />
              <span className="w-5 h-5 rounded border border-transparent bg-[#C87A60]" />
              <span className="w-5 h-5 rounded border border-transparent bg-[#D9A48B]" />
            </div>
          </button>
        </div>
      </Card>

      {/* Validated Durations, Goal & Profile Form */}
      <form onSubmit={handleSubmit} className="space-y-6" noValidate>
        <Card padding="md">
          <div className="pb-3 border-b border-line flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-ink">
                Focus Durations &amp; Daily Goal
              </h2>
              <p className="text-xs text-ink-muted mt-0.5">
                Changes synchronize with the Focus Timer automatically.
              </p>
            </div>
          </div>

          {timerStatus !== 'idle' && (
            <div className="mt-4 px-3.5 py-2.5 rounded-md bg-canvas border border-line text-xs text-ink-muted">
              A timer session is currently {timerStatus}. Updated durations will apply on the next reset or new session.
            </div>
          )}

          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Focus Duration */}
            <div>
              <label
                htmlFor="focus-duration"
                className="block text-xs font-medium text-ink-muted mb-1.5"
              >
                Focus Duration ({SETTINGS_LIMITS.focusDuration.min}–{SETTINGS_LIMITS.focusDuration.max} min)
              </label>
              <input
                id="focus-duration"
                type="number"
                min={SETTINGS_LIMITS.focusDuration.min}
                max={SETTINGS_LIMITS.focusDuration.max}
                value={focusStr}
                onChange={(e) => setFocusStr(e.target.value)}
                aria-invalid={Boolean(validation.errors.focusDuration)}
                className={`w-full h-10 px-3 rounded-md bg-canvas border text-sm text-ink tabular-nums focus:outline-none ${
                  validation.errors.focusDuration
                    ? 'border-status-error'
                    : 'border-line focus:border-primary'
                }`}
              />
              {validation.errors.focusDuration && (
                <p className="mt-1 text-[11px] text-status-error">
                  {validation.errors.focusDuration}
                </p>
              )}
            </div>

            {/* Short Break Duration */}
            <div>
              <label
                htmlFor="short-break"
                className="block text-xs font-medium text-ink-muted mb-1.5"
              >
                Short Break Duration ({SETTINGS_LIMITS.shortBreakDuration.min}–{SETTINGS_LIMITS.shortBreakDuration.max} min)
              </label>
              <input
                id="short-break"
                type="number"
                min={SETTINGS_LIMITS.shortBreakDuration.min}
                max={SETTINGS_LIMITS.shortBreakDuration.max}
                value={shortBreakStr}
                onChange={(e) => setShortBreakStr(e.target.value)}
                aria-invalid={Boolean(validation.errors.shortBreakDuration)}
                className={`w-full h-10 px-3 rounded-md bg-canvas border text-sm text-ink tabular-nums focus:outline-none ${
                  validation.errors.shortBreakDuration
                    ? 'border-status-error'
                    : 'border-line focus:border-primary'
                }`}
              />
              {validation.errors.shortBreakDuration && (
                <p className="mt-1 text-[11px] text-status-error">
                  {validation.errors.shortBreakDuration}
                </p>
              )}
            </div>

            {/* Long Break Duration */}
            <div>
              <label
                htmlFor="long-break"
                className="block text-xs font-medium text-ink-muted mb-1.5"
              >
                Long Break Duration ({SETTINGS_LIMITS.longBreakDuration.min}–{SETTINGS_LIMITS.longBreakDuration.max} min)
              </label>
              <input
                id="long-break"
                type="number"
                min={SETTINGS_LIMITS.longBreakDuration.min}
                max={SETTINGS_LIMITS.longBreakDuration.max}
                value={longBreakStr}
                onChange={(e) => setLongBreakStr(e.target.value)}
                aria-invalid={Boolean(validation.errors.longBreakDuration)}
                className={`w-full h-10 px-3 rounded-md bg-canvas border text-sm text-ink tabular-nums focus:outline-none ${
                  validation.errors.longBreakDuration
                    ? 'border-status-error'
                    : 'border-line focus:border-primary'
                }`}
              />
              {validation.errors.longBreakDuration && (
                <p className="mt-1 text-[11px] text-status-error">
                  {validation.errors.longBreakDuration}
                </p>
              )}
            </div>

            {/* Daily Focus Goal */}
            <div>
              <label
                htmlFor="daily-goal"
                className="block text-xs font-medium text-ink-muted mb-1.5"
              >
                Daily Focus Goal ({SETTINGS_LIMITS.dailyFocusGoalMinutes.min}–{SETTINGS_LIMITS.dailyFocusGoalMinutes.max} min)
              </label>
              <input
                id="daily-goal"
                type="number"
                min={SETTINGS_LIMITS.dailyFocusGoalMinutes.min}
                max={SETTINGS_LIMITS.dailyFocusGoalMinutes.max}
                step={5}
                value={dailyGoalStr}
                onChange={(e) => setDailyGoalStr(e.target.value)}
                aria-invalid={Boolean(validation.errors.dailyFocusGoalMinutes)}
                className={`w-full h-10 px-3 rounded-md bg-canvas border text-sm text-ink tabular-nums focus:outline-none ${
                  validation.errors.dailyFocusGoalMinutes
                    ? 'border-status-error'
                    : 'border-line focus:border-primary'
                }`}
              />
              {validation.errors.dailyFocusGoalMinutes && (
                <p className="mt-1 text-[11px] text-status-error">
                  {validation.errors.dailyFocusGoalMinutes}
                </p>
              )}
            </div>
          </div>

          {/* Profile Name */}
          <div className="mt-4 pt-4 border-t border-line max-w-sm">
            <label
              htmlFor="settings-name"
              className="block text-xs font-medium text-ink-muted mb-1.5"
            >
              Display Name (used in Dashboard greeting)
            </label>
            <input
              id="settings-name"
              type="text"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              aria-invalid={Boolean(validation.errors.userName)}
              className={`w-full h-10 px-3 rounded-md bg-canvas border text-sm text-ink focus:outline-none ${
                validation.errors.userName
                  ? 'border-status-error'
                  : 'border-line focus:border-primary'
              }`}
            />
            {validation.errors.userName && (
              <p className="mt-1 text-[11px] text-status-error">
                {validation.errors.userName}
              </p>
            )}
          </div>

          {/* Toggles */}
          <div className="mt-5 pt-4 border-t border-line space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-2.5">
                {settings.soundEnabled ? (
                  <Volume2 className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                ) : (
                  <VolumeX className="w-4 h-4 text-ink-muted mt-0.5 shrink-0" />
                )}
                <div>
                  <span className="block text-sm font-medium text-ink">
                    Notification Sound
                  </span>
                  <span className="block text-xs text-ink-muted">
                    {soundSupported
                      ? 'Play a gentle acoustic chime when a focus or break timer finishes'
                      : 'Web Audio notifications are unsupported in this browser'}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleTestSound}
                  disabled={!soundSupported}
                >
                  Test sound
                </Button>
                <button
                  type="button"
                  role="switch"
                  aria-checked={settings.soundEnabled}
                  aria-label="Toggle notification sound"
                  disabled={!soundSupported}
                  onClick={() => onToggleSoundImmediate(!settings.soundEnabled)}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:opacity-50 ${
                    settings.soundEnabled
                      ? 'bg-primary border-primary'
                      : 'bg-track border-line'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-card transition duration-150 ${
                      settings.soundEnabled ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>

            {soundTestStatus && (
              <p className="text-xs text-ink-muted pl-6">{soundTestStatus}</p>
            )}

            <div className="flex items-center justify-between gap-4 pt-2 border-t border-line/70">
              <div>
                <span className="block text-sm font-medium text-ink">
                  Auto-Start Breaks
                </span>
                <span className="block text-xs text-ink-muted">
                  Automatically start a short break right after a focus session completes
                </span>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={autoStartBreaks}
                aria-label="Toggle auto-start breaks"
                onClick={() => setAutoStartBreaks((prev) => !prev)}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
                  autoStartBreaks
                    ? 'bg-primary border-primary'
                    : 'bg-track border-line'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-card transition duration-150 ${
                    autoStartBreaks ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>

          <div className="mt-6 flex items-center gap-3">
            <Button
              type="submit"
              variant="primary"
              size="md"
              disabled={!validation.isValid}
              leftIcon={
                savedNotice ? (
                  <Check className="w-4 h-4" />
                ) : (
                  <Save className="w-4 h-4" />
                )
              }
            >
              {savedNotice ? 'Preferences Saved' : 'Save Preferences'}
            </Button>
          </div>
        </Card>
      </form>

      {/* Local Storage & Backup */}
      <Card padding="md">
        <h2 className="text-sm font-semibold text-ink pb-3 border-b border-line">
          Local Storage &amp; Backup
        </h2>
        <p className="text-xs text-ink-muted mt-3 leading-relaxed">
          All Daily Spark tasks, recorded sessions, and settings are stored privately in your
          browser&apos;s <code className="text-ink">localStorage</code>.
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button
            variant="outline"
            size="md"
            onClick={handleExport}
            leftIcon={<Download className="w-4 h-4 text-ink-muted" />}
          >
            Export JSON
          </Button>
          <Button
            variant="secondary"
            size="md"
            onClick={() => {
              onResetSettingsDefaults();
              setSavedNotice(false);
            }}
            leftIcon={<RotateCcw className="w-4 h-4 text-ink-muted" />}
          >
            Reset Default Settings
          </Button>
          <Button
            variant="danger"
            size="md"
            onClick={onClearAllData}
            leftIcon={<Trash2 className="w-4 h-4" />}
          >
            Clear All Data
          </Button>
        </div>
      </Card>
    </div>
  );
};
