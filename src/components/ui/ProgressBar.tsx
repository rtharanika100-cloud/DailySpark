import React from 'react';

interface ProgressBarProps {
  value: number; // 0 to 100
  tone?: 'primary' | 'success' | 'accent';
  height?: 'sm' | 'md';
  className?: string;
  label?: string;
}

const fillColors = {
  primary: 'bg-primary',
  success: 'bg-status-success',
  accent: 'bg-primary-soft',
};

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  tone = 'primary',
  height = 'md',
  className = '',
  label,
}) => {
  const clamped = Math.max(0, Math.min(100, value));
  const barHeight = height === 'sm' ? 'h-1.5' : 'h-2';

  return (
    <div
      className={`w-full bg-track rounded-sm overflow-hidden ${barHeight} ${className}`}
      role="progressbar"
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label ?? 'Progress'}
    >
      <div
        className={`h-full rounded-sm transition-all duration-300 ease-out ${fillColors[tone]}`}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
};
