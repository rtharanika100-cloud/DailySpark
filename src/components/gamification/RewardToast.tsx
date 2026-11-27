import React from 'react';
import { Award, Flame, Sparkles, X } from 'lucide-react';
import { RewardNotification } from '../../types/gamification';

interface RewardToastProps {
  notifications: RewardNotification[];
  onDismiss: (id: string) => void;
}

export const RewardToast: React.FC<RewardToastProps> = ({
  notifications,
  onDismiss,
}) => {
  if (notifications.length === 0) return null;

  return (
    <div
      className="fixed bottom-20 md:bottom-6 right-4 sm:right-6 z-40 flex flex-col gap-2 w-[calc(100%-2rem)] max-w-xs pointer-events-none"
      aria-live="polite"
      aria-label="Progress notifications"
    >
      {notifications.map((item) => {
        const Icon =
          item.kind === 'badge'
            ? Award
            : item.kind === 'streak'
            ? Flame
            : Sparkles;

        const accentBar =
          item.kind === 'badge' || item.kind === 'level'
            ? 'bg-primary'
            : item.kind === 'streak'
            ? 'bg-status-warning'
            : 'bg-status-success';

        return (
          <div
            key={item.id}
            className="ff-fade-in pointer-events-auto relative overflow-hidden bg-surface border border-line rounded-lg shadow-elevated px-3.5 py-3 flex items-start gap-3"
          >
            <span
              className={`absolute left-0 top-0 bottom-0 w-[3px] ${accentBar}`}
              aria-hidden="true"
            />
            <span className="w-7 h-7 rounded-md bg-primary/10 border border-primary/20 text-primary flex items-center justify-center shrink-0 mt-0.5">
              <Icon className="w-3.5 h-3.5" strokeWidth={1.75} />
            </span>

            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-ink leading-snug">
                {item.title}
              </p>
              <p className="text-[11px] text-ink-muted mt-0.5 truncate">
                {item.detail}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onDismiss(item.id)}
              aria-label="Dismiss notification"
              className="p-1 rounded text-ink-muted hover:text-ink hover:bg-canvas transition-colors shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
