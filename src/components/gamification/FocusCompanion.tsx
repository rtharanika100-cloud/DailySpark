import React from 'react';

interface FocusCompanionProps {
  isTimerRunning: boolean;
  dailyGoalReached: boolean;
  todayCompletedSessions: number;
  productivityStreak: number;
}

export const FocusCompanion: React.FC<FocusCompanionProps> = ({
  isTimerRunning,
  dailyGoalReached,
  todayCompletedSessions,
  productivityStreak,
}) => {
  const mood: 'focused' | 'pleased' | 'calm' = isTimerRunning
    ? 'focused'
    : dailyGoalReached
    ? 'pleased'
    : 'calm';

  const message = isTimerRunning
    ? 'Deep work in progress — stay with this single block.'
    : dailyGoalReached
    ? 'Daily focus goal reached. Great steady rhythm today.'
    : todayCompletedSessions > 0
    ? `${todayCompletedSessions} focus ${
        todayCompletedSessions === 1 ? 'block' : 'blocks'
      } logged today. Keep the pace gentle.`
    : productivityStreak > 0
    ? `${productivityStreak}-day streak active. Ready for today's first block.`
    : 'Start with one calm focus block whenever you are ready.';

  return (
    <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-lg bg-surface border border-line shadow-card max-w-full">
      {/* Minimal warm-ceramic companion mark */}
      <svg
        width="28"
        height="28"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
        aria-hidden="true"
      >
        {/* Subtle sprout stem */}
        <path
          d="M16 7V4.5"
          style={{ stroke: 'rgb(var(--ff-success))' }}
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M16 5.5C16 4 17.5 3 19 3.5"
          style={{ stroke: 'rgb(var(--ff-success))' }}
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        {/* Pebble body */}
        <rect
          x="5"
          y="7.5"
          width="22"
          height="20"
          rx="10"
          style={{
            fill: 'rgb(var(--ff-bg))',
            stroke: 'rgb(var(--ff-primary))',
          }}
          strokeWidth="1.75"
        />
        {/* Soft cheek dots */}
        <circle
          cx="10.5"
          cy="18.5"
          r="1.3"
          style={{ fill: 'rgb(var(--ff-accent))' }}
        />
        <circle
          cx="21.5"
          cy="18.5"
          r="1.3"
          style={{ fill: 'rgb(var(--ff-accent))' }}
        />
        {/* Minimal eyes */}
        {mood === 'pleased' ? (
          <>
            <path
              d="M11.2 15.8C11.7 15 12.8 15 13.3 15.8"
              style={{ stroke: 'rgb(var(--ff-text))' }}
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <path
              d="M18.7 15.8C19.2 15 20.3 15 20.8 15.8"
              style={{ stroke: 'rgb(var(--ff-text))' }}
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </>
        ) : (
          <>
            <circle
              cx="12.2"
              cy="15.6"
              r={mood === 'focused' ? '1.35' : '1.2'}
              style={{ fill: 'rgb(var(--ff-text))' }}
            />
            <circle
              cx="19.8"
              cy="15.6"
              r={mood === 'focused' ? '1.35' : '1.2'}
              style={{ fill: 'rgb(var(--ff-text))' }}
            />
          </>
        )}
        {/* Minimal expression */}
        {mood === 'focused' ? (
          <path
            d="M14.5 18.8H17.5"
            style={{ stroke: 'rgb(var(--ff-text))' }}
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        ) : (
          <path
            d="M13.8 18.4C14.8 19.6 17.2 19.6 18.2 18.4"
            style={{ stroke: 'rgb(var(--ff-text))' }}
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        )}
      </svg>

      <p className="text-xs text-ink-muted truncate">{message}</p>
    </div>
  );
};
