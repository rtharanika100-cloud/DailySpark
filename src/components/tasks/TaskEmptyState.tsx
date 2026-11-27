import React from 'react';
import { CheckSquare, Plus, Search } from 'lucide-react';
import { TaskFilter } from '../../types';
import { Button } from '../ui/Button';

interface TaskEmptyStateProps {
  hasAnyTasks: boolean;
  filter: TaskFilter;
  searchQuery: string;
  onClearFilters: () => void;
  onFocusNewTaskInput?: () => void;
}

export const TaskEmptyState: React.FC<TaskEmptyStateProps> = ({
  hasAnyTasks,
  filter,
  searchQuery,
  onClearFilters,
  onFocusNewTaskInput,
}) => {
  const isFiltered = hasAnyTasks && (filter !== 'all' || searchQuery.trim().length > 0);

  return (
    <div className="px-6 py-14 text-center">
      <div className="w-12 h-12 mx-auto rounded-lg bg-canvas border border-line flex items-center justify-center text-primary">
        {isFiltered ? (
          <Search className="w-5 h-5" strokeWidth={1.75} />
        ) : (
          <CheckSquare className="w-5 h-5" strokeWidth={1.75} />
        )}
      </div>

      <h3 className="mt-4 text-sm font-semibold text-ink">
        {!hasAnyTasks
          ? 'Your task workspace is clear'
          : searchQuery.trim()
          ? 'No tasks match your search'
          : filter === 'pending'
          ? 'All caught up — no pending tasks'
          : 'No completed tasks yet'}
      </h3>

      <p className="mt-1.5 text-xs text-ink-muted max-w-sm mx-auto leading-relaxed">
        {!hasAnyTasks
          ? 'Add your first priority above with a clear description and priority level to organize your day.'
          : searchQuery.trim()
          ? 'Try a different keyword or clear the search filter to view your list.'
          : filter === 'pending'
          ? 'Every task on your list has been completed. Add a new task whenever you are ready.'
          : 'Check off a pending task to see your completed work tracked here.'}
      </p>

      <div className="mt-5 flex items-center justify-center gap-2">
        {isFiltered ? (
          <Button variant="outline" size="sm" onClick={onClearFilters}>
            Show all tasks
          </Button>
        ) : (
          onFocusNewTaskInput && (
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Plus className="w-3.5 h-3.5" />}
              onClick={onFocusNewTaskInput}
            >
              Create first task
            </Button>
          )
        )}
      </div>
    </div>
  );
};
