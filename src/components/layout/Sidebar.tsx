import React from 'react';
import {
  LayoutDashboard,
  Timer,
  CheckSquare,
  BarChart3,
  Settings,
  LucideIcon,
} from 'lucide-react';
import { NavRoute } from '../../types';
import { BrandMark } from '../../assets/BrandMark';
import { ProgressBar } from '../ui/ProgressBar';

export interface NavItem {
  id: NavRoute;
  label: string;
  icon: LucideIcon;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'timer', label: 'Focus Timer', icon: Timer },
  { id: 'tasks', label: 'Tasks', icon: CheckSquare },
  { id: 'statistics', label: 'Statistics', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

interface SidebarProps {
  activeRoute: NavRoute;
  onNavigate: (route: NavRoute) => void;
  todayMinutes: number;
  dailyGoalMinutes: number;
  isTimerRunning: boolean;
  formattedTimerRemaining: string;
  level: number;
  xp: number;
  levelProgressPct: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeRoute,
  onNavigate,
  todayMinutes,
  dailyGoalMinutes,
  isTimerRunning,
  formattedTimerRemaining,
  level,
  xp,
  levelProgressPct,
}) => {
  const goalPct =
    dailyGoalMinutes > 0 ? Math.min(100, Math.round((todayMinutes / dailyGoalMinutes) * 100)) : 0;

  return (
    <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 bg-surface border-r border-line min-h-screen sticky top-0 h-screen select-none">
      {/* Brand Header */}
      <div className="px-6 pt-6 pb-5 border-b border-line">
        <div className="flex items-center gap-3">
          <BrandMark size={30} />
          <div>
            <span className="block text-[15px] font-semibold tracking-[0.06em] text-ink leading-none">
              DAILY SPARK
            </span>
            <span className="block text-[11px] text-ink-muted mt-1 leading-tight">
              Make time. Find focus.
            </span>
          </div>
        </div>
      </div>

      {/* Primary Navigation */}
      <nav className="flex-1 px-3 py-5 space-y-1" aria-label="Main navigation">
        <div className="px-3 pb-2 text-[11px] font-medium uppercase tracking-wider text-ink-muted">
          Workspace
        </div>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeRoute === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`group relative w-full flex items-center justify-between px-3 py-2.5 rounded-md text-sm font-medium transition-colors duration-150 ${
                isActive
                  ? 'bg-canvas text-ink'
                  : 'text-ink-muted hover:text-ink hover:bg-canvas/60'
              }`}
            >
              {isActive && (
                <span
                  className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r bg-primary"
                  aria-hidden="true"
                />
              )}
              <span className="flex items-center gap-3">
                <Icon
                  className={`w-[18px] h-[18px] transition-colors ${
                    isActive
                      ? 'text-primary'
                      : 'text-ink-muted group-hover:text-ink'
                  }`}
                  strokeWidth={isActive ? 2 : 1.75}
                />
                <span>{item.label}</span>
              </span>
              {item.id === 'timer' && isTimerRunning && (
                <span className="text-[11px] font-medium tabular-nums px-1.5 py-0.5 rounded bg-primary/10 text-primary">
                  {formattedTimerRemaining}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom Daily Goal & Level Summary */}
      <div className="p-4 m-3 rounded-lg bg-canvas border border-line space-y-3.5">
        <div>
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="font-medium text-ink">Daily Focus Goal</span>
            <span className="tabular-nums text-ink-muted font-medium">{goalPct}%</span>
          </div>
          <ProgressBar
            value={goalPct}
            tone={goalPct >= 100 ? 'success' : 'primary'}
            height="sm"
            label="Sidebar daily focus goal progress"
          />
          <div className="mt-1.5 flex items-center justify-between text-[11px] text-ink-muted tabular-nums">
            <span>{todayMinutes} min logged</span>
            <span>Target {dailyGoalMinutes}m</span>
          </div>
        </div>

        <div className="pt-3 border-t border-line">
          <div className="flex items-center justify-between text-[11px] mb-1.5">
            <span className="font-semibold text-ink">Level {level}</span>
            <span className="tabular-nums text-primary font-medium">{xp} XP</span>
          </div>
          <ProgressBar
            value={levelProgressPct}
            tone="accent"
            height="sm"
            label="Sidebar level progress"
          />
        </div>
      </div>
    </aside>
  );
};
