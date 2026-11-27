import React, { useRef, useState } from 'react';
import { Plus, Search } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { TaskRow } from '../components/tasks/TaskRow';
import { TaskEmptyState } from '../components/tasks/TaskEmptyState';
import { Task, TaskFilter, TaskPriority } from '../types';
import {
  CreateTaskInput,
  UpdateTaskInput,
  filterTasks,
} from '../services/taskService';

interface TasksPageProps {
  tasks: Task[];
  onAddTask: (payload: CreateTaskInput) => void;
  onEditTask: (id: string, updates: UpdateTaskInput) => void;
  onToggleTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
  onFocusTask: (id: string) => void;
}

const FILTER_TABS: { id: TaskFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'pending', label: 'Pending' },
  { id: 'completed', label: 'Completed' },
];

export const TasksPage: React.FC<TasksPageProps> = ({
  tasks,
  onAddTask,
  onEditTask,
  onToggleTask,
  onDeleteTask,
  onFocusTask,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [filter, setFilter] = useState<TaskFilter>('all');
  const [search, setSearch] = useState('');

  const titleInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    onAddTask({
      title: trimmed,
      description,
      priority,
    });
    setTitle('');
    setDescription('');
    setPriority('medium');
  };

  const pendingCount = tasks.filter((t) => !t.completed).length;
  const completedCount = tasks.filter((t) => t.completed).length;
  const tabCounts: Record<TaskFilter, number> = {
    all: tasks.length,
    pending: pendingCount,
    completed: completedCount,
  };

  const filteredTasks = filterTasks(tasks, filter, search);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">Tasks</h1>
          <p className="text-sm text-ink-muted mt-1">
            Capture priorities, add context, and track completion across your day.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-ink-muted tabular-nums">
          <span>{pendingCount} pending</span>
          <span aria-hidden="true">·</span>
          <span>{completedCount} completed</span>
        </div>
      </div>

      {/* Add Task Form */}
      <Card padding="md">
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              ref={titleInputRef}
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What needs your focused attention?"
              className="flex-1 h-10 px-3.5 rounded-md bg-canvas border border-line text-sm text-ink placeholder:text-ink-muted/75 focus:outline-none focus:border-primary"
              aria-label="Task title"
            />
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as TaskPriority)}
              aria-label="Task priority"
              className="h-10 px-3 rounded-md border border-line bg-canvas text-xs font-medium text-ink focus:outline-none focus:border-primary"
            >
              <option value="high">High priority</option>
              <option value="medium">Medium priority</option>
              <option value="low">Low priority</option>
            </select>
            <Button
              type="submit"
              variant="primary"
              size="md"
              className="h-10 shrink-0"
              leftIcon={<Plus className="w-4 h-4" />}
              disabled={!title.trim()}
            >
              Add Task
            </Button>
          </div>

          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Add a brief description or acceptance note (optional)..."
            rows={2}
            aria-label="Task description"
            className="w-full px-3.5 py-2 rounded-md bg-canvas border border-line text-xs text-ink placeholder:text-ink-muted/75 focus:outline-none focus:border-primary resize-none"
          />
        </form>
      </Card>

      {/* Filter Tabs & Task List */}
      <Card padding="none">
        <div className="px-5 py-3.5 border-b border-line flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div
            className="inline-flex items-center gap-1 p-1 rounded-md bg-canvas border border-line w-fit"
            role="tablist"
            aria-label="Filter tasks by status"
          >
            {FILTER_TABS.map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(tab.id)}
                  className={`px-3 py-1 rounded text-xs font-medium transition-colors tabular-nums ${
                    active
                      ? 'bg-surface text-ink shadow-card border border-line'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  {tab.label} ({tabCounts[tab.id]})
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title or notes..."
              className="w-full h-8 pl-8 pr-3 rounded-md bg-canvas border border-line text-xs text-ink placeholder:text-ink-muted/75 focus:outline-none focus:border-primary"
              aria-label="Search tasks"
            />
          </div>
        </div>

        <div className="divide-y divide-line">
          {filteredTasks.length === 0 ? (
            <TaskEmptyState
              hasAnyTasks={tasks.length > 0}
              filter={filter}
              searchQuery={search}
              onClearFilters={() => {
                setFilter('all');
                setSearch('');
              }}
              onFocusNewTaskInput={() => titleInputRef.current?.focus()}
            />
          ) : (
            filteredTasks.map((task) => (
              <TaskRow
                key={task.id}
                task={task}
                onToggle={onToggleTask}
                onEdit={onEditTask}
                onDelete={onDeleteTask}
                onFocus={onFocusTask}
              />
            ))
          )}
        </div>
      </Card>
    </div>
  );
};
