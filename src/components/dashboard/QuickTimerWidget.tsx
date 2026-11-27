import React from 'react';
import { Play, Pause, RotateCcw, ArrowUpRight, Clock } from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Task, TimerMode } from '../../types';
import { TimerStatus } from '../../services/timerEngine';

interface QuickTimerWidgetProps {
  mode: TimerMode;
  status: TimerStatus;
  formattedCountdown: string;
  secondsRemaining: number;
  totalSeconds: number;
  activeTask?: Task;
  onToggleRun: () => void;
  onReset: () => void;
  onSelectPresetMinutes: (minutes: number) => void;
  onOpenFullTimer: () => void;
}

const MODE_LABELS: Record<TimerMode, string> = {
  focus: 'Focus Session',
  shortBreak: 'Short Break',
  longBreak: 'Long Break',
};

export const QuickTimerWidget: React.FC<QuickTimerWidgetProps> = ({
  mode,
  status,
  formattedCountdown,
  secondsRemaining,
  totalSeconds,
  activeTask,
  onToggleRun,
  onReset,
  onSelectPresetMinutes,
  onOpenFullTimer,
}) => {
  const isRunning = status === 'running';
  const elapsedPct =
    totalSeconds > 0
      ? Math.min(100, Math.round(((totalSeconds - secondsRemaining) / totalSeconds) * 100))
      : 0;

  const buttonLabel =
    status === 'running'
      ? 'Pause'
      : status === 'paused'
      ? 'Resume'
      : 'Start Focus';

  return (
    <Card padding="md">
      <div className="flex items-center justify-between gap-2 pb-4 border-b border-line">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-primary" strokeWidth={1.75} />
          <h2 className="text-sm font-semibold text-ink">Quick Focus Timer</h2>
        </div>
        <button
          type="button"
          onClick={onOpenFullTimer}
          className="inline-flex items-center gap-1 text-xs font-medium text-ink-muted hover:text-primary transition-colors"
        >
          <span>Full view</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="py-5 text-center">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-canvas border border-line text-[11px] font-medium text-ink-muted">
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              status === 'running'
                ? 'bg-primary'
                : status === 'paused'
                ? 'bg-status-warning'
                : 'bg-ink-muted/50'
            }`}
          />
          {MODE_LABELS[mode]}
          {status === 'paused' ? ' · Paused' : ''}
        </div>

        <div className="mt-3 text-4xl sm:text-[44px] font-semibold tracking-tight text-ink tabular-nums leading-none">
          {formattedCountdown}
        </div>

        <p className="mt-2.5 text-xs text-ink-muted truncate px-2">
          {activeTask ? `Focusing on: ${activeTask.title}` : 'No task linked — open session'}
        </p>

        {/* Subtle progress hairline */}
        <div className="mt-4 h-1 w-full bg-track rounded-sm overflow-hidden">
          <div
            className="h-full bg-primary transition-all duration-200"
            style={{ width: `${elapsedPct}%` }}
          />
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Button
          variant="primary"
          size="md"
          className="flex-1"
          onClick={onToggleRun}
          leftIcon={
            isRunning ? (
              <Pause className="w-4 h-4" />
            ) : (
              <Play className="w-4 h-4" />
            )
          }
        >
          {buttonLabel}
        </Button>
        <Button
          variant="outline"
          size="md"
          onClick={onReset}
          disabled={status === 'idle' && secondsRemaining === totalSeconds}
          aria-label="Reset timer"
          title="Reset timer"
        >
          <RotateCcw className="w-4 h-4 text-ink-muted" />
        </Button>
      </div>

      <div className="mt-4 pt-3.5 border-t border-line flex items-center justify-between gap-2">
        <span className="text-[11px] font-medium text-ink-muted">Quick presets</span>
        <div className="flex items-center gap-1.5">
          {[15, 25, 50].map((mins) => {
            const isSelected = mode === 'focus' && totalSeconds === mins * 60;
            return (
              <button
                key={mins}
                type="button"
                onClick={() => onSelectPresetMinutes(mins)}
                className={`px-2 py-1 text-[11px] font-medium tabular-nums rounded border transition-colors ${
                  isSelected
                    ? 'border-primary/40 bg-primary/10 text-primary'
                    : 'border-line bg-canvas text-ink-muted hover:text-ink hover:border-line-hover'
                }`}
              >
                {mins}m
              </button>
            );
          })}
        </div>
      </div>
    </Card>
  );
};
