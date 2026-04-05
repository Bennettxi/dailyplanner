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
    const data = { name, description, recurrence, customDays, showOnSchedule, scheduledTime: showOnSchedule ? scheduledTime : undefined, scheduledEndTime: showOnSchedule ? scheduledEndTime : undefined };
    if (goal) { updateGoal(goal.id, data); } else { addGoal(data); }
    onClose();
  }

  function handleDelete() {
    if (goal) { deleteGoal(goal.id); onClose(); }
  }

  function toggleDay(day: DayOfWeek) {
    setCustomDays(prev => prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]);
  }

  const inputClass = 'w-full px-3 py-2 rounded-xl border border-border bg-surface-secondary text-foreground placeholder:text-muted/60 focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent transition-colors text-sm';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/30 backdrop-blur-sm animate-fade-in" onClick={onClose} />
      <div className="relative bg-surface rounded-2xl shadow-2xl border border-border w-full max-w-md mx-4 max-h-[90vh] overflow-y-auto animate-scale-in">
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-foreground">{goal ? 'Edit Goal' : 'New Daily Goal'}</h2>
            <button type="button" onClick={onClose} className="p-1 rounded-lg hover:bg-accent-surface text-muted transition-colors">
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M13 5L5 13M5 5L13 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
            </button>
          </div>

          <div>
            <label className="block text-xs font-semibold text-muted mb-1.5">Goal Name</label>
            <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="e.g., Drink 8 glasses of water" className={inputClass} autoFocus />
          </div>

          <div>
            <label className="block text-xs font-semibold text-muted mb-1.5">Description</label>
            <textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Optional details..." rows={2} className={cn(inputClass, 'resize-none')} />
          </div>

          <div>
            <label className="block text-xs font-semibold text-muted mb-2">Recurrence</label>
            <div className="grid grid-cols-4 gap-1.5">
              {(['daily', 'weekdays', 'weekends', 'custom'] as const).map(r => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRecurrence(r)}
                  className={cn(
                    'px-2 py-1.5 text-[10px] font-bold rounded-lg transition-all capitalize',
                    recurrence === r
                      ? 'text-white shadow-sm'
                      : 'bg-surface-secondary text-muted hover:bg-accent-surface hover:text-accent'
                  )}
                  style={recurrence === r ? { background: 'linear-gradient(135deg, var(--gradient-start), var(--gradient-end))' } : undefined}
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
                      'flex-1 py-1.5 text-[10px] font-bold rounded-lg transition-all',
                      customDays.includes(day)
                        ? 'text-white shadow-sm'
                        : 'bg-surface-secondary text-muted hover:bg-accent-surface hover:text-accent'
                    )}
                    style={customDays.includes(day) ? { background: 'linear-gradient(135deg, var(--gradient-start), var(--gradient-end))' } : undefined}
                  >
                    {DAY_LABELS[day]}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={showOnSchedule} onChange={e => setShowOnSchedule(e.target.checked)} className="w-4 h-4 rounded border-border text-accent focus:ring-accent" />
              <span className="text-xs font-semibold text-muted">Show on daily schedule</span>
            </label>
            {showOnSchedule && (
              <div className="mt-3 grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] text-muted mb-1">Start Time</label>
                  <input type="time" value={scheduledTime} onChange={e => setScheduledTime(e.target.value)} className={inputClass} />
                </div>
                <div>
                  <label className="block text-[10px] text-muted mb-1">End Time</label>
                  <input type="time" value={scheduledEndTime} onChange={e => setScheduledEndTime(e.target.value)} className={inputClass} />
                </div>
              </div>
            )}
          </div>

          <div className="flex gap-2 pt-1">
            {goal && (
              <button type="button" onClick={handleDelete} className="px-3 py-2 text-xs rounded-xl text-danger hover:bg-danger/10 transition-colors font-medium">
                Delete
              </button>
            )}
            <button type="submit"
              className="ml-auto px-5 py-2 text-xs font-bold rounded-xl text-white transition-all hover:opacity-90 shadow-sm"
              style={{ background: 'linear-gradient(135deg, var(--gradient-start), var(--gradient-end))' }}>
              {goal ? 'Save' : 'Add Goal'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
