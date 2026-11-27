import React, { useState } from 'react';
import { Check, Plus, ArrowRight, Play, CheckSquare } from 'lucide-react';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Task, TaskPriority } from '../../types';
import { formatTaskCreatedDate } from '../../services/taskService';

interface TaskPreviewCardProps {
  tasks: Task[];
  onToggleTask: (id: string) => void;
  onAddQuickTask: (title: string) => void;
  onStartTaskFocus: (taskId: string) => void;
  onViewAllTasks: () => void;
}

const PRIORITY_TONES: Record<TaskPriority, 'error' | 'warning' | 'info'> = {
  high: 'error',
  medium: 'warning',
  low: 'info',
};

const PRIORITY_LABELS: Record<TaskPriority, string> = {
  high: 'High',
  medium: 'Medium',
  low: 'Low',
};

export const TaskPreviewCard: React.FC<TaskPreviewCardProps> = ({
  tasks,
  onToggleTask,
  onAddQuickTask,
  onStartTaskFocus,
  onViewAllTasks,
}) => {
  const [draftTitle, setDraftTitle] = useState('');

  // Show pending tasks first, then recent completed tasks, up to 5
  const sortedPreview = [...tasks]
    .sort((a, b) => Number(a.completed) - Number(b.completed))
    .slice(0, 5);

  const pendingCount = tasks.filter((t) => !t.completed).length;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draftTitle.trim();
    if (!trimmed) return;
    onAddQuickTask(trimmed);
    setDraftTitle('');
  };

  return (
    <Card padding="none">
      <div className="px-5 sm:px-6 py-4 border-b border-line flex items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-ink">Task Preview</h2>
          <p className="text-xs text-ink-muted mt-0.5">
            {tasks.length === 0
              ? 'No tasks created yet'
              : pendingCount === 0
              ? 'All tasks completed'
              : `${pendingCount} pending in your queue`}
          </p>
        </div>
        <button
          type="button"
          onClick={onViewAllTasks}
          className="inline-flex items-center gap-1 text-xs font-medium text-ink-muted hover:text-primary transition-colors"
        >
          <span>Manage tasks</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Quick Add Row */}
      <form
        onSubmit={handleSubmit}
        className="px-5 sm:px-6 py-3 border-b border-line bg-canvas/45 flex items-center gap-2.5"
      >
        <Plus className="w-4 h-4 text-ink-muted shrink-0" />
        <input
          type="text"
          value={draftTitle}
          onChange={(e) => setDraftTitle(e.target.value)}
          placeholder="Add a quick task and press Enter..."
          className="flex-1 bg-transparent text-sm text-ink placeholder:text-ink-muted/75 focus:outline-none"
          aria-label="Add a quick task"
        />
        {draftTitle.trim().length > 0 && (
          <button
            type="submit"
            className="text-xs font-medium px-2.5 py-1 rounded bg-primary text-white hover:bg-primary-hover transition-colors"
          >
            Add
          </button>
        )}
      </form>

      {/* Task Rows */}
      <div className="divide-y divide-line">
        {sortedPreview.length === 0 ? (
          <div className="px-6 py-10 text-center">
            <div className="w-10 h-10 mx-auto rounded-lg bg-canvas border border-line flex items-center justify-center text-primary">
              <CheckSquare className="w-4 h-4" strokeWidth={1.75} />
            </div>
            <p className="mt-3 text-sm font-medium text-ink">No tasks yet</p>
            <p className="text-xs text-ink-muted mt-1">
              Add a priority above or open the Tasks page to include notes and priority levels.
            </p>
          </div>
        ) : (
          sortedPreview.map((task) => (
            <div
              key={task.id}
              className="group px-5 sm:px-6 py-3.5 flex items-center justify-between gap-3 hover:bg-canvas/45 transition-colors"
            >
              <div className="flex items-start gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => onToggleTask(task.id)}
                  aria-label={
                    task.completed
                      ? `Mark "${task.title}" pending`
                      : `Mark "${task.title}" completed`
                  }
                  className={`mt-0.5 w-[18px] h-[18px] rounded-[5px] border flex items-center justify-center shrink-0 transition-colors ${
                    task.completed
                      ? 'bg-primary border-primary text-white'
                      : 'border-ink-muted/45 bg-surface hover:border-primary'
                  }`}
                >
                  {task.completed && <Check className="w-3 h-3" strokeWidth={2.5} />}
                </button>

                <div className="min-w-0">
                  <p
                    className={`text-sm leading-snug truncate ${
                      task.completed
                        ? 'line-through text-ink-muted'
                        : 'text-ink font-medium'
                    }`}
                  >
                    {task.title}
                  </p>
                  <p className="mt-0.5 text-[11px] text-ink-muted truncate">
                    {task.description
                      ? task.description
                      : `Created ${formatTaskCreatedDate(task.createdAt)}`}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <Badge tone={PRIORITY_TONES[task.priority]}>
                  {PRIORITY_LABELS[task.priority]}
                </Badge>
                {!task.completed && (
                  <button
                    type="button"
                    onClick={() => onStartTaskFocus(task.id)}
                    title="Focus on this task"
                    aria-label={`Start focus timer for ${task.title}`}
                    className="opacity-0 group-hover:opacity-100 focus:opacity-100 p-1.5 rounded border border-line bg-surface text-ink-muted hover:text-primary hover:border-primary/40 transition-all"
                  >
                    <Play className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </Card>
  );
};
