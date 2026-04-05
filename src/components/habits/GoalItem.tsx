'use client';

import { useGoals } from '../../context/GoalContext';
import type { DailyGoal } from '../../types';
import { cn } from '../../lib/utils';

interface GoalItemProps {
  goal: DailyGoal;
  date: string;
  onEdit: (goal: DailyGoal) => void;
}

export default function GoalItem({ goal, date, onEdit }: GoalItemProps) {
  const { toggleGoalCompletion, getStreak } = useGoals();
  const isCompleted = goal.completions[date] ?? false;
  const streak = getStreak(goal.id, date);

  return (
    <div
      className={cn(
        'flex items-center gap-3 px-4 py-3 rounded-xl transition-all',
        isCompleted
          ? 'bg-emerald-50 dark:bg-emerald-950/30'
          : 'bg-zinc-50 dark:bg-zinc-800/50 hover:bg-zinc-100 dark:hover:bg-zinc-800'
      )}
    >
      <button
        onClick={() => toggleGoalCompletion(goal.id, date)}
        className={cn(
          'w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all shrink-0',
          isCompleted
            ? 'bg-emerald-500 border-emerald-500 text-white'
            : 'border-zinc-300 dark:border-zinc-600 hover:border-emerald-400'
        )}
      >
        {isCompleted && (
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M3 7L6 10L11 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        )}
      </button>

      <div className="flex-1 min-w-0">
        <div className={cn(
          'font-medium text-sm',
          isCompleted && 'line-through text-zinc-400 dark:text-zinc-500'
        )}>
          {goal.name}
        </div>
        {goal.description && (
          <div className="text-xs text-zinc-400 dark:text-zinc-500 truncate">{goal.description}</div>
        )}
      </div>

      {streak > 0 && (
        <div className="flex items-center gap-1 text-xs font-medium text-amber-500 shrink-0" title={`${streak} day streak`}>
          <span>🔥</span>
          <span>{streak}</span>
        </div>
      )}

      <button
        onClick={() => onEdit(goal)}
        className="p-1 rounded-lg hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-400 shrink-0"
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <circle cx="8" cy="4" r="1" fill="currentColor"/>
          <circle cx="8" cy="8" r="1" fill="currentColor"/>
          <circle cx="8" cy="12" r="1" fill="currentColor"/>
        </svg>
      </button>
    </div>
  );
}
