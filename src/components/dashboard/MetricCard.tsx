import React from 'react';
import { Card } from '../ui/Card';

interface MetricCardProps {
  label: string;
  value: string | number;
  sublabel: string;
  icon: React.ReactNode;
  accentTone?: 'default' | 'primary' | 'success' | 'warning';
}

const iconToneClasses: Record<NonNullable<MetricCardProps['accentTone']>, string> = {
  default: 'bg-canvas text-ink-muted border-line',
  primary: 'bg-primary/10 text-primary border-primary/20',
  success: 'bg-status-success/10 text-status-success border-status-success/20',
  warning: 'bg-status-warning/15 text-status-warning border-status-warning/25',
};

export const MetricCard: React.FC<MetricCardProps> = ({
  label,
  value,
  sublabel,
  icon,
  accentTone = 'default',
}) => {
  return (
    <Card padding="md" interactive>
      <div className="flex items-start justify-between gap-3">
        <span className="text-xs font-medium text-ink-muted tracking-wide uppercase">
          {label}
        </span>
        <span
          className={`w-8 h-8 rounded-md border flex items-center justify-center shrink-0 ${iconToneClasses[accentTone]}`}
        >
          {icon}
        </span>
      </div>
      <div className="mt-3 text-2xl sm:text-[28px] font-semibold text-ink tracking-tight tabular-nums leading-none">
        {value}
      </div>
      <p className="mt-2 text-xs text-ink-muted leading-relaxed">{sublabel}</p>
    </Card>
  );
};
