'use client';

import type { Task } from '../../types';
import { formatTime, timeToMinutes, cn } from '../../lib/utils';

interface TimeSlotProps {
  hour: number;
  tasks: Task[];
  onSlotClick: (time: string) => void;
  onTaskClick: (task: Task) => void;
}

export default function TimeSlot({ hour, tasks, onSlotClick, onTaskClick }: TimeSlotProps) {
  const timeStr = `${hour.toString().padStart(2, '0')}:00`;
  const slotStart = hour * 60;
  const slotEnd = (hour + 1) * 60;

  const slotTasks = tasks.filter(task => {
    const taskStart = timeToMinutes(task.startTime);
    const taskEnd = timeToMinutes(task.endTime);
    return taskStart < slotEnd && taskEnd > slotStart;
  });

  return (
    <div
      className="group flex border-b border-zinc-200 dark:border-zinc-800 min-h-[64px] hover:bg-zinc-50 dark:hover:bg-zinc-900/50 transition-colors cursor-pointer"
      onClick={() => onSlotClick(timeStr)}
    >
      <div className="w-20 shrink-0 py-2 px-3 text-sm text-zinc-400 dark:text-zinc-500 font-medium border-r border-zinc-200 dark:border-zinc-800 select-none">
        {formatTime(timeStr)}
      </div>
      <div className="flex-1 py-1 px-2 relative flex flex-col gap-1">
        {slotTasks.map(task => {
          const taskStart = timeToMinutes(task.startTime);
          const taskEnd = timeToMinutes(task.endTime);
          const durationStr = `${formatTime(task.startTime)} – ${formatTime(task.endTime)}`;

          return (
            <button
              key={task.id}
              onClick={(e) => { e.stopPropagation(); onTaskClick(task); }}
              className={cn(
                'text-left rounded-lg px-3 py-2 text-sm transition-all hover:scale-[1.01] hover:shadow-md',
                task.completed && 'opacity-50 line-through'
              )}
              style={{
                backgroundColor: task.color + '20',
                borderLeft: `3px solid ${task.color}`,
                color: 'inherit',
              }}
            >
              <div className="font-medium">{task.name}</div>
              <div className="text-xs opacity-70">{durationStr}</div>
              {task.isRecurring && (
                <span className="text-xs opacity-50 ml-1">↻</span>
              )}
            </button>
          );
        })}
        {slotTasks.length === 0 && (
          <div className="text-xs text-zinc-300 dark:text-zinc-700 py-2 opacity-0 group-hover:opacity-100 transition-opacity select-none">
            + Add task
          </div>
        )}
      </div>
    </div>
  );
}
