import { Task, TaskFilter, TaskPriority } from '../types';

export interface CreateTaskInput {
  title: string;
  description?: string;
  priority: TaskPriority;
}

export interface UpdateTaskInput {
  title: string;
  description: string;
  priority: TaskPriority;
}

export function generateTaskId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `task-${crypto.randomUUID()}`;
  }
  return `task-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function createTask(input: CreateTaskInput): Task {
  return {
    id: generateTaskId(),
    title: input.title.trim(),
    description: (input.description ?? '').trim(),
    priority: input.priority,
    completed: false,
    createdAt: new Date().toISOString(),
    completedSessions: 0,
  };
}

export function updateTaskInList(
  tasks: Task[],
  taskId: string,
  updates: UpdateTaskInput
): Task[] {
  const trimmedTitle = updates.title.trim();
  if (!trimmedTitle) return tasks;

  return tasks.map((task) =>
    task.id === taskId
      ? {
          ...task,
          title: trimmedTitle,
          description: updates.description.trim(),
          priority: updates.priority,
        }
      : task
  );
}

export function toggleTaskCompletionInList(tasks: Task[], taskId: string): Task[] {
  return tasks.map((task) => {
    if (task.id !== taskId) return task;
    const nextCompleted = !task.completed;
    return {
      ...task,
      completed: nextCompleted,
      completedAt: nextCompleted ? new Date().toISOString() : undefined,
    };
  });
}

export function deleteTaskFromList(tasks: Task[], taskId: string): Task[] {
  return tasks.filter((task) => task.id !== taskId);
}

export function filterTasks(
  tasks: Task[],
  filter: TaskFilter,
  searchQuery: string = ''
): Task[] {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  return tasks.filter((task) => {
    if (filter === 'pending' && task.completed) return false;
    if (filter === 'completed' && !task.completed) return false;

    if (normalizedQuery) {
      const matchesTitle = task.title.toLowerCase().includes(normalizedQuery);
      const matchesDesc = task.description.toLowerCase().includes(normalizedQuery);
      return matchesTitle || matchesDesc;
    }

    return true;
  });
}

export function formatTaskCreatedDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}
