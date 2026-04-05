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
        'flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all',
        isCompleted
          ? 'bg-success/8'
          : 'bg-surface-secondary hover:bg-accent-glow'
      )}
    >
      <button
        onClick={() => toggleGoalCompletion(goal.id, date)}
        className={cn(
          'w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all shrink-0',
          isCompleted
            ? 'bg-success border-success text-white'
            : 'border-border hover:border-accent'
        )}
      >
        {isCompleted && (
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <path d="M2.5 6L5 8.5L9.5 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        )}
      </button>

      <div className="flex-1 min-w-0">
        <div className={cn(
          'font-medium text-xs',
          isCompleted ? 'line-through text-muted' : 'text-foreground'
        )}>
          {goal.name}
        </div>
        {goal.description && (
          <div className="text-[10px] text-muted truncate">{goal.description}</div>
        )}
      </div>

      {streak > 0 && (
        <div className="flex items-center gap-0.5 text-[10px] font-bold text-amber-500 shrink-0" title={`${streak} day streak`}>
          <span>🔥</span>
          <span>{streak}</span>
        </div>
      )}

      <button
        onClick={() => onEdit(goal)}
        className="p-1 rounded-lg hover:bg-accent-surface text-muted shrink-0 opacity-0 group-hover:opacity-100 transition-opacity"
      >
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
          <circle cx="7" cy="3.5" r="0.75" fill="currentColor"/>
          <circle cx="7" cy="7" r="0.75" fill="currentColor"/>
          <circle cx="7" cy="10.5" r="0.75" fill="currentColor"/>
        </svg>
      </button>
    </div>
  );
}
