import React from 'react';
import { TimerMode } from '../../types';
import { TimerStatus } from '../../services/timerEngine';
import './FocusRunner.css';

interface FocusRunnerProps {
  status: TimerStatus;
  secondsRemaining: number;
  mode: TimerMode;
}

export const FocusRunner: React.FC<FocusRunnerProps> = ({
  status,
  secondsRemaining,
  mode,
}) => {
  const isActivelyRunning = status === 'running' && secondsRemaining > 0;
  const isPaused = status === 'paused' && secondsRemaining > 0;

  const stateClass = isActivelyRunning
    ? 'ff-runner--running'
    : isPaused
    ? 'ff-runner--paused'
    : 'ff-runner--idle';

  const statusText = isActivelyRunning
    ? mode === 'focus'
      ? 'Moving steadily forward'
      : 'Taking a calm break'
    : isPaused
    ? 'Paused mid-stride'
    : 'Ready to begin';

  return (
    <div className="flex justify-center">
      <div
        className={`ff-runner-stage ${stateClass}`}
        aria-hidden="true"
      >
        <div className="ff-runner-track">
          <svg
            width="44"
            height="36"
            viewBox="0 0 44 36"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Subtle ground line */}
            <line
              x1="4"
              y1="32"
              x2="40"
              y2="32"
              strokeWidth="1.4"
              strokeLinecap="round"
              className="ff-runner-ground"
            />

            {/* Minimal terracotta & warm-ceramic character */}
            <g className="ff-runner-figure">
              {/* Back arm */}
              <path
                d="M21 15L17.5 19.5"
                style={{ stroke: 'rgb(var(--ff-accent))' }}
                strokeWidth="2"
                strokeLinecap="round"
                className="ff-runner-arm-back"
              />

              {/* Back leg */}
              <path
                d="M21 21.5L19 29.5"
                style={{ stroke: 'rgb(var(--ff-text-secondary))' }}
                strokeWidth="2.1"
                strokeLinecap="round"
                className="ff-runner-leg-back"
              />

              {/* Trailing terracotta ribbon/scarf accent */}
              <path
                d="M18.5 13.5C15.5 13.5 13.5 14.5 11.8 15.8"
                style={{ stroke: 'rgb(var(--ff-primary))' }}
                strokeWidth="2"
                strokeLinecap="round"
                className="ff-runner-scarf"
              />

              {/* Torso */}
              <rect
                x="18.2"
                y="13"
                width="5.6"
                height="9.2"
                rx="2.8"
                style={{
                  fill: 'rgb(var(--ff-primary))',
                }}
              />

              {/* Head */}
              <circle
                cx="21.5"
                cy="8.6"
                r="4.2"
                style={{
                  fill: 'rgb(var(--ff-surface))',
                  stroke: 'rgb(var(--ff-text))',
                }}
                strokeWidth="1.5"
              />

              {/* Single minimal forward eye */}
              <circle
                cx="23.1"
                cy="8.4"
                r="0.85"
                style={{ fill: 'rgb(var(--ff-text))' }}
              />

              {/* Front leg */}
              <path
                d="M21 21.5L23 29.5"
                style={{ stroke: 'rgb(var(--ff-text))' }}
                strokeWidth="2.1"
                strokeLinecap="round"
                className="ff-runner-leg-front"
              />

              {/* Front arm */}
              <path
                d="M21 15L24.8 19"
                style={{ stroke: 'rgb(var(--ff-text))' }}
                strokeWidth="2"
                strokeLinecap="round"
                className="ff-runner-arm-front"
              />
            </g>
          </svg>
        </div>

        <span className="text-[11px] font-medium text-ink-muted whitespace-nowrap">
          {statusText}
        </span>
      </div>
    </div>
  );
};
