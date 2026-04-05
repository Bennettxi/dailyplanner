'use client';

import { useTasks } from '../../context/TaskContext';
import { useGoals } from '../../context/GoalContext';
import { formatTime } from '../../lib/utils';

interface DailySummaryProps {
  currentDate: string;
}

export default function DailySummary({ currentDate }: DailySummaryProps) {
  const { getTasksForDate } = useTasks();
  const { getGoalsForDate } = useGoals();

  const tasks = getTasksForDate(currentDate);
  const goals = getGoalsForDate(currentDate);
  const completedGoals = goals.filter(g => g.completions[currentDate]).length;
  const completedTasks = tasks.filter(t => t.completed).length;

  const nextTask = tasks
    .filter(t => !t.completed)
    .sort((a, b) => a.startTime.localeCompare(b.startTime))[0];

  return (
    <div className="glass p-4 space-y-4">
      <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">Today&apos;s Overview</h3>

      <div className="grid grid-cols-2 gap-2">
        <div className="rounded-xl bg-accent-surface p-3 text-center">
          <div className="text-2xl font-bold text-accent">{tasks.length}</div>
          <div className="text-[10px] font-medium text-muted mt-0.5">Tasks</div>
        </div>
        <div className="rounded-xl bg-accent-surface p-3 text-center">
          <div className="text-2xl font-bold text-success">{completedGoals}/{goals.length}</div>
          <div className="text-[10px] font-medium text-muted mt-0.5">Goals</div>
        </div>
      </div>

      {nextTask && (
        <div className="rounded-xl border border-border-subtle p-3">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-muted mb-1.5">Up Next</div>
          <div className="text-sm font-medium text-foreground">{nextTask.name}</div>
          <div className="text-xs text-muted mt-0.5">
            {formatTime(nextTask.startTime)} – {formatTime(nextTask.endTime)}
          </div>
        </div>
      )}

      {tasks.length > 0 && (
        <div>
          <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-muted mb-1.5">
            <span>Task Progress</span>
            <span>{completedTasks}/{tasks.length}</span>
          </div>
          <div className="h-1.5 rounded-full bg-accent-surface overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${tasks.length > 0 ? (completedTasks / tasks.length) * 100 : 0}%`,
                background: `linear-gradient(to right, var(--gradient-start), var(--gradient-end))`,
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
