'use client';

import { useState } from 'react';
import { useTasks } from '../../context/TaskContext';
import type { Task, DayOfWeek } from '../../types';
import { TASK_COLORS, DAY_LABELS } from '../../types';
import { cn, minutesToTime, timeToMinutes } from '../../lib/utils';

interface TaskModalProps {
  date: string;
  defaultTime: string;
  task: Task | null;
  onClose: () => void;
}

const ALL_DAYS: DayOfWeek[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

export default function TaskModal({ date, defaultTime, task, onClose }: TaskModalProps) {
  const { addTask, updateTask, deleteTask, toggleComplete } = useTasks();

  const [name, setName] = useState(task?.name ?? '');
  const [description, setDescription] = useState(task?.description ?? '');
  const [startTime, setStartTime] = useState(task?.startTime ?? defaultTime);
  const [endTime, setEndTime] = useState(task?.endTime ?? minutesToTime(timeToMinutes(defaultTime) + 60));
  const [color, setColor] = useState(task?.color ?? TASK_COLORS[0]);
  const [isRecurring, setIsRecurring] = useState(task?.isRecurring ?? false);
  const [recurringDays, setRecurringDays] = useState<DayOfWeek[]>(task?.recurringDays ?? []);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;

    if (task) {
      updateTask(task.id, { name, description, startTime, endTime, color, isRecurring, recurringDays });
    } else {
      addTask({ name, description, startTime, endTime, date, color, isRecurring, recurringDays });
    }
    onClose();
  }

  function handleDelete() {
    if (task) { deleteTask(task.id); onClose(); }
  }

  function handleDeleteAll() {
    if (task) { deleteTask(task.id, true); onClose(); }
  }

  function toggleDay(day: DayOfWeek) {
    setRecurringDays(prev => prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]);
  }

  const inputClass = 'w-full px-3 py-2 rounded-xl border border-border bg-surface-secondary text-foreground placeholder:text-muted/60 focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent transition-colors text-sm';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/30 backdrop-blur-sm animate-fade-in" onClick={onClose} />
      <div className="relative bg-surface rounded-2xl shadow-2xl border border-border w-full max-w-md mx-4 max-h-[90vh] overflow-y-auto animate-scale-in">
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-foreground">
              {task ? 'Edit Task' : 'New Task'}
            </h2>
            <button type="button" onClick={onClose} className="p-1 rounded-lg hover:bg-accent-surface text-muted transition-colors">
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <path d="M13 5L5 13M5 5L13 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
            </button>
          </div>

          <div>
            <label className="block text-xs font-semibold text-muted mb-1.5">Task Name</label>
            <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="What do you need to do?" className={inputClass} autoFocus />
          </div>

          <div>
            <label className="block text-xs font-semibold text-muted mb-1.5">Description</label>
            <textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Add details..." rows={2} className={cn(inputClass, 'resize-none')} />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-muted mb-1.5">Start Time</label>
              <input type="time" value={startTime} onChange={e => setStartTime(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted mb-1.5">End Time</label>
              <input type="time" value={endTime} onChange={e => setEndTime(e.target.value)} className={inputClass} />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-muted mb-1.5">Color</label>
            <div className="flex gap-2">
              {TASK_COLORS.map(c => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={cn(
                    'w-7 h-7 rounded-full transition-all',
                    color === c ? 'ring-2 ring-offset-2 scale-110' : 'hover:scale-105'
                  )}
                  style={{ backgroundColor: c, '--tw-ring-color': c, '--tw-ring-offset-color': 'var(--surface)' } as React.CSSProperties}
                />
              ))}
            </div>
          </div>

          <div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={isRecurring} onChange={e => setIsRecurring(e.target.checked)} className="w-4 h-4 rounded border-border text-accent focus:ring-accent" />
              <span className="text-xs font-semibold text-muted">Recurring task</span>
            </label>

            {isRecurring && (
              <div className="mt-3 flex gap-1.5">
                {ALL_DAYS.map(day => (
                  <button
                    key={day}
                    type="button"
                    onClick={() => toggleDay(day)}
                    className={cn(
                      'flex-1 py-1.5 text-[10px] font-bold rounded-lg transition-all',
                      recurringDays.includes(day)
                        ? 'text-white shadow-sm'
                        : 'bg-surface-secondary text-muted hover:bg-accent-surface hover:text-accent'
                    )}
                    style={recurringDays.includes(day) ? { background: 'linear-gradient(135deg, var(--gradient-start), var(--gradient-end))' } : undefined}
                  >
                    {DAY_LABELS[day]}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex gap-2 pt-1">
            {task && (
              <>
                <button type="button" onClick={() => { toggleComplete(task.id); onClose(); }}
                  className="px-3 py-2 text-xs rounded-xl border border-border text-muted hover:bg-accent-surface hover:text-foreground transition-colors font-medium">
                  {task.completed ? 'Undo' : 'Complete'}
                </button>
                <button type="button" onClick={handleDelete}
                  className="px-3 py-2 text-xs rounded-xl text-danger hover:bg-danger/10 transition-colors font-medium">
                  Delete
                </button>
                {task.isRecurring && (
                  <button type="button" onClick={handleDeleteAll}
                    className="px-3 py-2 text-xs rounded-xl text-danger hover:bg-danger/10 transition-colors font-medium">
                    Delete All
                  </button>
                )}
              </>
            )}
            <button type="submit"
              className="ml-auto px-5 py-2 text-xs font-bold rounded-xl text-white transition-all hover:opacity-90 shadow-sm"
              style={{ background: 'linear-gradient(135deg, var(--gradient-start), var(--gradient-end))' }}>
              {task ? 'Save' : 'Add Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
