import React from 'react';
import { NavRoute } from '../../types';
import { Sidebar } from './Sidebar';
import { MobileNav } from './MobileNav';

interface AppShellProps {
  activeRoute: NavRoute;
  onNavigate: (route: NavRoute) => void;
  todayMinutes: number;
  dailyGoalMinutes: number;
  isTimerRunning: boolean;
  formattedTimerRemaining: string;
  level: number;
  xp: number;
  levelProgressPct: number;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  activeRoute,
  onNavigate,
  todayMinutes,
  dailyGoalMinutes,
  isTimerRunning,
  formattedTimerRemaining,
  level,
  xp,
  levelProgressPct,
  children,
}) => {
  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col lg:flex-row">
      <Sidebar
        activeRoute={activeRoute}
        onNavigate={onNavigate}
        todayMinutes={todayMinutes}
        dailyGoalMinutes={dailyGoalMinutes}
        isTimerRunning={isTimerRunning}
        formattedTimerRemaining={formattedTimerRemaining}
        level={level}
        xp={xp}
        levelProgressPct={levelProgressPct}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <MobileNav
          activeRoute={activeRoute}
          onNavigate={onNavigate}
          isTimerRunning={isTimerRunning}
          formattedTimerRemaining={formattedTimerRemaining}
        />

        <main className="flex-1 w-full max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-10 pt-6 pb-24 md:pb-10 lg:py-9">
          {children}
        </main>
      </div>
    </div>
  );
};
