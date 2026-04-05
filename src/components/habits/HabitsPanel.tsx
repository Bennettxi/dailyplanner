'use client';

import { useState } from 'react';
import { useGoals } from '../../context/GoalContext';
import type { DailyGoal } from '../../types';
import GoalItem from './GoalItem';
import GoalModal from './GoalModal';

interface HabitsPanelProps {
  currentDate: string;
}

export default function HabitsPanel({ currentDate }: HabitsPanelProps) {
  const { getGoalsForDate } = useGoals();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<DailyGoal | null>(null);

  const goals = getGoalsForDate(currentDate);
  const completedCount = goals.filter(g => g.completions[currentDate]).length;

  function handleEdit(goal: DailyGoal) {
    setEditingGoal(goal);
    setModalOpen(true);
  }

  function handleAdd() {
    setEditingGoal(null);
    setModalOpen(true);
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-200 dark:border-zinc-800">
        <div>
          <h3 className="font-bold text-zinc-900 dark:text-zinc-100">Daily Goals</h3>
          {goals.length > 0 && (
            <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-0.5">
              {completedCount}/{goals.length} completed
            </p>
          )}
        </div>
        <button
          onClick={handleAdd}
          className="p-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-blue-500 transition-colors"
          title="Add goal"
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M10 4V16M4 10H16" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          </svg>
        </button>
      </div>

      {/* Progress bar */}
      {goals.length > 0 && (
        <div className="px-4 py-2">
          <div className="h-2 rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-500"
              style={{ width: `${(completedCount / goals.length) * 100}%` }}
            />
          </div>
        </div>
      )}

      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {goals.length === 0 ? (
          <div className="text-center py-8 text-zinc-400 dark:text-zinc-500">
            <p className="text-sm">No goals for today</p>
            <button onClick={handleAdd} className="text-sm text-blue-500 hover:text-blue-600 mt-1">
              Add your first goal
            </button>
          </div>
        ) : (
          goals.map(goal => (
            <GoalItem key={goal.id} goal={goal} date={currentDate} onEdit={handleEdit} />
          ))
        )}
      </div>

      {modalOpen && (
        <GoalModal goal={editingGoal} onClose={() => { setModalOpen(false); setEditingGoal(null); }} />
      )}
    </div>
  );
}
