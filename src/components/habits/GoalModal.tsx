'use client';

import { useState } from 'react';
import { useGoals } from '../../context/GoalContext';
import type { DailyGoal, DayOfWeek } from '../../types';
import { DAY_LABELS } from '../../types';
import { cn } from '../../lib/utils';

interface GoalModalProps {
  goal: DailyGoal | null;
  onClose: () => void;
}

const ALL_DAYS: DayOfWeek[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

export default function GoalModal({ goal, onClose }: GoalModalProps) {
  const { addGoal, updateGoal, deleteGoal } = useGoals();

  const [name, setName] = useState(goal?.name ?? '');
  const [description, setDescription] = useState(goal?.description ?? '');
  const [recurrence, setRecurrence] = useState<DailyGoal['recurrence']>(goal?.recurrence ?? 'daily');
  const [customDays, setCustomDays] = useState<DayOfWeek[]>(goal?.customDays ?? []);
  const [showOnSchedule, setShowOnSchedule] = useState(goal?.showOnSchedule ?? false);
  const [scheduledTime, setScheduledTime] = useState(goal?.scheduledTime ?? '09:00');
  const [scheduledEndTime, setScheduledEndTime] = useState(goal?.scheduledEndTime ?? '10:00');

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;

    const data = {
      name,
      description,
      recurrence,
      customDays,
      showOnSchedule,
      scheduledTime: showOnSchedule ? scheduledTime : undefined,
      scheduledEndTime: showOnSchedule ? scheduledEndTime : undefined,
    };

    if (goal) {
      updateGoal(goal.id, data);
    } else {
      addGoal(data);
    }
    onClose();
  }

  function handleDelete() {
    if (goal) {
      deleteGoal(goal.id);
      onClose();
    }
  }

  function toggleDay(day: DayOfWeek) {
    setCustomDays(prev =>
      prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl w-full max-w-md mx-4 max-h-[90vh] overflow-y-auto animate-scale-in">
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
              {goal ? 'Edit Goal' : 'New Daily Goal'}
            </h2>
            <button type="button" onClick={onClose} className="p-1 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-400">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path d="M15 5L5 15M5 5L15 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              </svg>
            </button>
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">Goal Name</label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="e.g., Drink 8 glasses of water"
              className="w-full px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-transparent text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              autoFocus
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">Description</label>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Optional details..."
              rows={2}
              className="w-full px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-transparent text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
          </div>

          {/* Recurrence */}
          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">Recurrence</label>
            <div className="grid grid-cols-2 gap-2">
              {(['daily', 'weekdays', 'weekends', 'custom'] as const).map(r => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRecurrence(r)}
                  className={cn(
                    'px-3 py-2 text-sm rounded-lg transition-colors capitalize',
                    recurrence === r
                      ? 'bg-blue-500 text-white'
                      : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700'
                  )}
                >
                  {r}
                </button>
              ))}
            </div>

            {recurrence === 'custom' && (
              <div className="mt-3 flex gap-1.5">
                {ALL_DAYS.map(day => (
                  <button
                    key={day}
                    type="button"
                    onClick={() => toggleDay(day)}
                    className={cn(
                      'flex-1 py-1.5 text-xs font-medium rounded-lg transition-colors',
                      customDays.includes(day)
                        ? 'bg-blue-500 text-white'
                        : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700'
                    )}
                  >
                    {DAY_LABELS[day]}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Show on Schedule */}
          <div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={showOnSchedule}
                onChange={e => setShowOnSchedule(e.target.checked)}
                className="w-4 h-4 rounded border-zinc-300 text-blue-500 focus:ring-blue-500"
              />
              <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Show on daily schedule</span>
            </label>

            {showOnSchedule && (
              <div className="mt-3 grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-zinc-500 mb-1">Start Time</label>
                  <input
                    type="time"
                    value={scheduledTime}
                    onChange={e => setScheduledTime(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-transparent text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-500 mb-1">End Time</label>
                  <input
                    type="time"
                    value={scheduledEndTime}
                    onChange={e => setScheduledEndTime(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-transparent text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            )}
          </div>

          <div className="flex gap-2 pt-2">
            {goal && (
              <button
                type="button"
                onClick={handleDelete}
                className="px-3 py-2 text-sm rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-950 transition-colors"
              >
                Delete
              </button>
            )}
            <button
              type="submit"
              className="ml-auto px-5 py-2 text-sm font-medium rounded-lg bg-blue-500 text-white hover:bg-blue-600 transition-colors"
            >
              {goal ? 'Save' : 'Add Goal'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
