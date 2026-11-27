import React from 'react';
import {
  Clock,
  CheckCircle2,
  Layers,
  Flame,
  Play,
  Calendar,
} from 'lucide-react';
import { NavRoute, Quote, Task, TimerMode, UserSettings, FocusSession } from '../types';
import { DailyChallenge, LevelProgress } from '../types/gamification';
import { TimerStatus } from '../services/timerEngine';
import { FocusMetrics } from '../services/analyticsService';
import {
  formatReadableDate,
  getTimeOfDayGreeting,
} from '../services/storage';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { MetricCard } from '../components/dashboard/MetricCard';
import { DailyProgressCard } from '../components/dashboard/DailyProgressCard';
import { QuickTimerWidget } from '../components/dashboard/QuickTimerWidget';
import { TaskPreviewCard } from '../components/dashboard/TaskPreviewCard';
import { QuoteCard } from '../components/dashboard/QuoteCard';
import { FocusCompanion } from '../components/gamification/FocusCompanion';
import { XpProgressBar } from '../components/gamification/XpProgressBar';
import { DailyChallengesCard } from '../components/gamification/DailyChallengesCard';
import { StreakHistoryCard } from '../components/gamification/StreakHistoryCard';

interface DashboardPageProps {
  currentDate: Date;
  metrics: FocusMetrics;
  settings: UserSettings;
  tasks: Task[];
  sessions: FocusSession[];
  quote: Quote;
  onNextQuote: () => void;
  onNavigate: (route: NavRoute) => void;
  onToggleTask: (id: string) => void;
  onAddQuickTask: (title: string) => void;
  onStartTaskFocus: (taskId: string) => void;
  timerMode: TimerMode;
  timerStatus: TimerStatus;
  formattedCountdown: string;
  secondsRemaining: number;
  totalSeconds: number;
  activeTaskId?: string;
  onToggleTimer: () => void;
  onResetTimer: () => void;
  onSelectPresetMinutes: (minutes: number) => void;
  // Gamification props
  levelProgress: LevelProgress;
  bestStreak: number;
  dailyChallenges: DailyChallenge[];
  unlockedBadgesCount: number;
  totalBadgesCount: number;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  currentDate,
  metrics,
  settings,
  tasks,
  sessions,
  quote,
  onNextQuote,
  onNavigate,
  onToggleTask,
  onAddQuickTask,
  onStartTaskFocus,
  timerMode,
  timerStatus,
  formattedCountdown,
  secondsRemaining,
  totalSeconds,
  activeTaskId,
  onToggleTimer,
  onResetTimer,
  onSelectPresetMinutes,
  levelProgress,
  bestStreak,
  dailyChallenges,
  unlockedBadgesCount,
  totalBadgesCount,
}) => {
  const todayFocusSessions = sessions.filter(
    (s) => s.date === metrics.todayKey && s.mode === 'focus'
  );
  const activeTask = tasks.find((t) => t.id === activeTaskId);

  const greeting = getTimeOfDayGreeting();
  const formattedDate = formatReadableDate(currentDate);

  return (
    <div className="space-y-6">
      {/* Header: Personalized Greeting + Date + Minimal Companion + Primary Action */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div className="min-w-0 space-y-2.5">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted mb-1.5">
              <Calendar className="w-3.5 h-3.5 text-primary" strokeWidth={1.75} />
              <span>{formattedDate}</span>
            </div>
            <h1 className="text-2xl sm:text-[28px] font-semibold tracking-tight text-ink leading-tight">
              {greeting}, {settings.userName || 'there'}
            </h1>
            <p className="text-sm text-ink-muted mt-1">
              Make time. Find focus. Get things done.
            </p>
          </div>

          <FocusCompanion
            isTimerRunning={timerStatus === 'running'}
            dailyGoalReached={metrics.dailyGoalReached}
            todayCompletedSessions={metrics.todayCompletedSessions}
            productivityStreak={metrics.productivityStreak}
          />
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto shrink-0">
          <Button
            variant="outline"
            size="md"
            onClick={() => onNavigate('tasks')}
          >
            Review Tasks
          </Button>
          <Button
            variant="primary"
            size="md"
            leftIcon={<Play className="w-3.5 h-3.5" />}
            onClick={() => onNavigate('timer')}
          >
            {timerStatus === 'running' ? 'View Active Timer' : 'Start Focus'}
          </Button>
        </div>
      </div>

      {/* KPI Metric Strip */}
      <section
        aria-label="Today's productivity summary"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
      >
        <MetricCard
          label="Today's Focus"
          value={`${metrics.todayFocusMinutes} min`}
          sublabel={`Goal: ${metrics.dailyGoalMinutes} min daily`}
          icon={<Clock className="w-4 h-4" strokeWidth={1.75} />}
          accentTone="primary"
        />
        <MetricCard
          label="Completed Tasks"
          value={`${metrics.completedTasksCount}/${metrics.totalTasksCount}`}
          sublabel={
            metrics.totalTasksCount > 0
              ? `${metrics.taskCompletionRate}% of active list`
              : 'No tasks scheduled'
          }
          icon={<CheckCircle2 className="w-4 h-4" strokeWidth={1.75} />}
          accentTone="success"
        />
        <MetricCard
          label="Completed Sessions"
          value={metrics.todayCompletedSessions}
          sublabel="Deep work blocks logged today"
          icon={<Layers className="w-4 h-4" strokeWidth={1.75} />}
        />
        <MetricCard
          label="Productivity Streak"
          value={`${metrics.productivityStreak} ${
            metrics.productivityStreak === 1 ? 'day' : 'days'
          }`}
          sublabel={`Best streak: ${bestStreak} ${bestStreak === 1 ? 'day' : 'days'}`}
          icon={<Flame className="w-4 h-4" strokeWidth={1.75} />}
          accentTone="primary"
        />
      </section>

      {/* Daily Progress & Level Progression Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7">
          <DailyProgressCard
            todayMinutes={metrics.todayFocusMinutes}
            dailyGoalMinutes={metrics.dailyGoalMinutes}
            completedSessionsToday={metrics.todayCompletedSessions}
            onEditGoal={() => onNavigate('settings')}
          />
        </div>
        <div className="lg:col-span-5">
          <XpProgressBar
            levelProgress={levelProgress}
            unlockedBadgesCount={unlockedBadgesCount}
            totalBadgesCount={totalBadgesCount}
          />
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Task Preview + Daily Challenges + Today's Logged Sessions */}
        <div className="lg:col-span-7 space-y-6">
          <TaskPreviewCard
            tasks={tasks}
            onToggleTask={onToggleTask}
            onAddQuickTask={onAddQuickTask}
            onStartTaskFocus={onStartTaskFocus}
            onViewAllTasks={() => onNavigate('tasks')}
          />

          <DailyChallengesCard challenges={dailyChallenges} />

          <Card padding="none">
            <div className="px-5 sm:px-6 py-4 border-b border-line flex items-center justify-between">
              <h2 className="text-sm font-semibold text-ink">Today&apos;s Focus Log</h2>
              <span className="text-xs text-ink-muted tabular-nums">
                {metrics.todayCompletedSessions} sessions · {metrics.todayFocusMinutes} min
              </span>
            </div>
            <div className="divide-y divide-line">
              {todayFocusSessions.length === 0 ? (
                <div className="px-6 py-8 text-center text-xs text-ink-muted">
                  No completed focus sessions yet today. Finish a timer block to log it here.
                </div>
              ) : (
                todayFocusSessions.slice(0, 4).map((session) => (
                  <div
                    key={session.id}
                    className="px-5 sm:px-6 py-3 flex items-center justify-between gap-3 text-sm"
                  >
                    <div className="min-w-0">
                      <p className="text-ink font-medium truncate">
                        {session.taskTitle || 'Focused Work Block'}
                      </p>
                      <p className="text-xs text-ink-muted mt-0.5">
                        Completed at{' '}
                        {new Date(session.completedAt).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>
                    <span className="text-xs font-medium tabular-nums px-2 py-0.5 rounded bg-canvas border border-line text-ink shrink-0">
                      {session.durationMinutes} min
                    </span>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>

        {/* Right Column: Quick Focus Timer + Weekly Streak Calendar + Motivational Quote */}
        <div className="lg:col-span-5 space-y-6">
          <QuickTimerWidget
            mode={timerMode}
            status={timerStatus}
            formattedCountdown={formattedCountdown}
            secondsRemaining={secondsRemaining}
            totalSeconds={totalSeconds}
            activeTask={activeTask}
            onToggleRun={onToggleTimer}
            onReset={onResetTimer}
            onSelectPresetMinutes={onSelectPresetMinutes}
            onOpenFullTimer={() => onNavigate('timer')}
          />

          <StreakHistoryCard
            currentStreak={metrics.productivityStreak}
            bestStreak={bestStreak}
            weeklyDays={metrics.weeklyDays}
          />

          <QuoteCard quote={quote} onNextQuote={onNextQuote} />
        </div>
      </div>
    </div>
  );
};
