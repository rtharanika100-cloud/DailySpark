import React from 'react';

type BadgeTone = 'neutral' | 'primary' | 'success' | 'warning' | 'error' | 'info';

interface BadgeProps {
  children: React.ReactNode;
  tone?: BadgeTone;
  className?: string;
}

const toneClasses: Record<BadgeTone, string> = {
  neutral: 'bg-canvas text-ink-muted border-line',
  primary: 'bg-primary/10 text-primary border-primary/25',
  success: 'bg-status-success/10 text-status-success border-status-success/25',
  warning: 'bg-status-warning/15 text-status-warning border-status-warning/30',
  error: 'bg-status-error/10 text-status-error border-status-error/25',
  info: 'bg-status-info/15 text-status-info border-status-info/30',
};

export const Badge: React.FC<BadgeProps> = ({
  children,
  tone = 'neutral',
  className = '',
}) => {
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium rounded border leading-4 ${toneClasses[tone]} ${className}`}
    >
      {children}
    </span>
  );
};
