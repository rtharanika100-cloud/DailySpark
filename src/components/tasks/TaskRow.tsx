import React, { useState } from 'react';
import {
  Check,
  Pencil,
  Trash2,
  Play,
  Calendar,
  X,
} from 'lucide-react';
import { Task, TaskPriority } from '../../types';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { formatTaskCreatedDate } from '../../services/taskService';
import { UpdateTaskInput } from '../../services/taskService';

interface TaskRowProps {
  task: Task;
  onToggle: (id: string) => void;
  onEdit: (id: string, updates: UpdateTaskInput) => void;
  onDelete: (id: string) => void;
  onFocus: (id: string) => void;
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

export const TaskRow: React.FC<TaskRowProps> = ({
  task,
  onToggle,
  onEdit,
  onDelete,
  onFocus,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [draftTitle, setDraftTitle] = useState(task.title);
  const [draftDescription, setDraftDescription] = useState(task.description);
  const [draftPriority, setDraftPriority] = useState<TaskPriority>(task.priority);

  const openEditor = () => {
    setDraftTitle(task.title);
    setDraftDescription(task.description);
    setDraftPriority(task.priority);
    setIsEditing(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftTitle.trim()) return;
    onEdit(task.id, {
      title: draftTitle,
      description: draftDescription,
      priority: draftPriority,
    });
    setIsEditing(false);
  };

  if (isEditing) {
    return (
      <form
        onSubmit={handleSave}
        className="px-5 py-4 bg-canvas/60 space-y-3"
      >
        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={draftTitle}
            onChange={(e) => setDraftTitle(e.target.value)}
            placeholder="Task title"
            aria-label="Edit task title"
            autoFocus
            className="flex-1 h-9 px-3 rounded-md bg-surface border border-line text-sm text-ink focus:outline-none focus:border-primary"
          />
          <select
            value={draftPriority}
            onChange={(e) => setDraftPriority(e.target.value as TaskPriority)}
            aria-label="Edit task priority"
            className="h-9 px-3 rounded-md bg-surface border border-line text-xs font-medium text-ink focus:outline-none focus:border-primary"
          >
            <option value="high">High priority</option>
            <option value="medium">Medium priority</option>
            <option value="low">Low priority</option>
          </select>
        </div>

        <textarea
          value={draftDescription}
          onChange={(e) => setDraftDescription(e.target.value)}
          placeholder="Add notes or context (optional)"
          aria-label="Edit task description"
          rows={2}
          className="w-full px-3 py-2 rounded-md bg-surface border border-line text-xs text-ink placeholder:text-ink-muted/75 focus:outline-none focus:border-primary resize-none"
        />

        <div className="flex items-center justify-end gap-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            leftIcon={<X className="w-3.5 h-3.5" />}
            onClick={() => setIsEditing(false)}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="sm"
            disabled={!draftTitle.trim()}
            leftIcon={<Check className="w-3.5 h-3.5" />}
          >
            Save changes
          </Button>
        </div>
      </form>
    );
  }

  return (
    <div className="group px-5 py-4 flex items-start justify-between gap-4 hover:bg-canvas/45 transition-colors">
      <div className="flex items-start gap-3.5 min-w-0 flex-1">
        <button
          type="button"
          onClick={() => onToggle(task.id)}
          aria-label={
            task.completed
              ? `Mark "${task.title}" as pending`
              : `Mark "${task.title}" as completed`
          }
          className={`mt-0.5 w-[19px] h-[19px] rounded-[5px] border flex items-center justify-center shrink-0 transition-colors duration-150 ${
            task.completed
              ? 'bg-primary border-primary text-white'
              : 'border-ink-muted/45 bg-surface hover:border-primary'
          }`}
        >
          {task.completed && <Check className="w-3 h-3" strokeWidth={2.5} />}
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p
              className={`text-sm leading-snug break-words ${
                task.completed
                  ? 'line-through text-ink-muted'
                  : 'text-ink font-medium'
              }`}
            >
              {task.title}
            </p>
            <Badge tone={PRIORITY_TONES[task.priority]}>
              {PRIORITY_LABELS[task.priority]}
            </Badge>
          </div>

          {task.description && (
            <p
              className={`mt-1 text-xs leading-relaxed break-words ${
                task.completed ? 'text-ink-muted/75' : 'text-ink-muted'
              }`}
            >
              {task.description}
            </p>
          )}

          <div className="mt-2 flex flex-wrap items-center gap-2.5 text-[11px] text-ink-muted">
            <span className="inline-flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              Created {formatTaskCreatedDate(task.createdAt)}
            </span>
            {task.completedSessions > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {task.completedSessions} focus{' '}
                  {task.completedSessions === 1 ? 'session' : 'sessions'}
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1 shrink-0">
        {!task.completed && (
          <button
            type="button"
            onClick={() => onFocus(task.id)}
            title="Start focus session on this task"
            aria-label={`Start focus session for ${task.title}`}
            className="p-1.5 rounded border border-line bg-surface text-ink-muted hover:text-primary hover:border-primary/40 transition-colors"
          >
            <Play className="w-3.5 h-3.5" />
          </button>
        )}
        <button
          type="button"
          onClick={openEditor}
          title="Edit task"
          aria-label={`Edit ${task.title}`}
          className="p-1.5 rounded border border-transparent text-ink-muted hover:text-ink hover:bg-canvas transition-colors"
        >
          <Pencil className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => onDelete(task.id)}
          title="Delete task"
          aria-label={`Delete ${task.title}`}
          className="p-1.5 rounded border border-transparent text-ink-muted hover:text-status-error hover:bg-status-error/10 transition-colors"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
