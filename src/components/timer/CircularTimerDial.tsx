import React from 'react';
import { Coffee, Focus } from 'lucide-react';
import { TimerMode } from '../../types';
import { TimerStatus } from '../../services/timerEngine';

interface CircularTimerDialProps {
  mode: TimerMode;
  status: TimerStatus;
  formattedTime: string;
  secondsRemaining: number;
  totalSeconds: number;
  subtitle: string;
}

const MODE_LABELS: Record<TimerMode, string> = {
  focus: 'Focus',
  shortBreak: 'Short Break',
  longBreak: 'Long Break',
};

const MODE_STROKES: Record<TimerMode, string> = {
  focus: 'rgb(var(--ff-primary))',
  shortBreak: 'rgb(var(--ff-success))',
  longBreak: 'rgb(var(--ff-info))',
};

export const CircularTimerDial: React.FC<CircularTimerDialProps> = ({
  mode,
  status,
  formattedTime,
  secondsRemaining,
  totalSeconds,
  subtitle,
}) => {
  const size = 276;
  const center = size / 2;
  const radius = 118;
  const circumference = 2 * Math.PI * radius;

  const progress =
    totalSeconds > 0
      ? Math.max(0, Math.min(1, (totalSeconds - secondsRemaining) / totalSeconds))
      : 0;
  const strokeDashoffset = circumference * (1 - progress);

  return (
    <div className="relative w-[276px] h-[276px] mx-auto flex items-center justify-center select-none">
      <svg
        className="w-full h-full -rotate-90"
        viewBox={`0 0 ${size} ${size}`}
        aria-hidden="true"
      >
        {/* Warm stone base ring */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          style={{ stroke: 'rgb(var(--ff-border))' }}
          strokeWidth="6"
        />
        {/* Subtle inner hairline */}
        <circle
          cx={center}
          cy={center}
          r={radius - 10}
          fill="none"
          style={{ stroke: 'rgb(var(--ff-track))' }}
          strokeWidth="1"
        />
        {/* Terracotta / mode progress arc */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke={MODE_STROKES[mode]}
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          className="transition-[stroke-dashoffset] duration-200 ease-linear"
        />
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-8">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-ink-muted">
          {mode === 'focus' ? (
            <Focus className="w-3.5 h-3.5 text-primary" strokeWidth={1.75} />
          ) : (
            <Coffee className="w-3.5 h-3.5 text-status-success" strokeWidth={1.75} />
          )}
          {MODE_LABELS[mode]}
        </span>

        <div
          className="mt-2 text-[52px] font-semibold tracking-tight text-ink tabular-nums leading-none"
          aria-live="off"
        >
          {formattedTime}
        </div>

        <div className="mt-2.5 inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-canvas border border-line text-[11px] font-medium text-ink-muted">
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              status === 'running'
                ? 'bg-primary'
                : status === 'paused'
                ? 'bg-status-warning'
                : 'bg-ink-muted/40'
            }`}
          />
          {status === 'running'
            ? 'In progress'
            : status === 'paused'
            ? 'Paused'
            : 'Ready'}
        </div>

        <p className="mt-2 text-xs text-ink-muted max-w-[185px] truncate">
          {subtitle}
        </p>
      </div>
    </div>
  );
};
