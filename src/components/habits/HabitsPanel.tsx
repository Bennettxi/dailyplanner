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
    <>
      <div className="flex items-center justify-between px-4 py-3 border-b border-border-subtle">
        <div>
          <h3 className="font-bold text-sm text-foreground">Daily Goals</h3>
          {goals.length > 0 && (
            <p className="text-[10px] text-muted mt-0.5">
              {completedCount}/{goals.length} completed
            </p>
          )}
        </div>
        <button
          onClick={handleAdd}
          className="p-1.5 rounded-lg hover:bg-accent-surface text-accent transition-colors"
          title="Add goal"
        >
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <path d="M9 4V14M4 9H14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
        </button>
      </div>

      {/* Progress bar */}
      {goals.length > 0 && (
        <div className="px-4 py-2">
          <div className="h-1.5 rounded-full bg-accent-surface overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${(completedCount / goals.length) * 100}%`,
                background: 'linear-gradient(to right, var(--gradient-start), var(--gradient-end))',
              }}
            />
          </div>
        </div>
      )}

      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {goals.length === 0 ? (
          <div className="text-center py-10 text-muted">
            <div className="w-12 h-12 mx-auto mb-3 rounded-2xl bg-accent-surface flex items-center justify-center">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path d="M9 12L11 14L15 10" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <circle cx="12" cy="12" r="9" stroke="var(--accent)" strokeWidth="1.5"/>
              </svg>
            </div>
            <p className="text-sm font-medium">No goals for today</p>
            <button onClick={handleAdd} className="text-xs text-accent hover:text-accent-light mt-1 font-medium">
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
    </>
  );
}
