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

  const hasOverlap = slotTasks.length > 1;

  return (
    <div
      className="group flex border-b border-border-subtle h-16 hover:bg-accent-glow transition-colors cursor-pointer"
      onClick={() => onSlotClick(timeStr)}
    >
      <div className="w-[72px] shrink-0 py-2 px-3 text-[11px] text-muted font-semibold border-r border-border-subtle select-none tabular-nums">
        {formatTime(timeStr)}
      </div>
      <div className={cn(
        'flex-1 py-1 px-2 relative flex gap-1 overflow-hidden',
        hasOverlap ? 'flex-row' : 'flex-col'
      )}>
        {slotTasks.map(task => {
          const durationStr = `${formatTime(task.startTime)} – ${formatTime(task.endTime)}`;

          return (
            <button
              key={task.id}
              onClick={(e) => { e.stopPropagation(); onTaskClick(task); }}
              className={cn(
                'text-left rounded-lg px-3 py-1.5 text-sm transition-all hover:shadow-md min-w-0',
                hasOverlap ? 'flex-1' : '',
                task.completed && 'opacity-40 line-through'
              )}
              style={{
                backgroundColor: task.color + '18',
                borderLeft: `3px solid ${task.color}`,
              }}
            >
              <div className="font-medium text-foreground text-xs truncate">{task.name}</div>
              <div className="text-[10px] text-muted truncate">{durationStr}{task.isRecurring ? ' · recurring' : ''}</div>
            </button>
          );
        })}
        {slotTasks.length === 0 && (
          <div className="text-[10px] text-muted/40 py-2 opacity-0 group-hover:opacity-100 transition-opacity select-none">
            + Add task
          </div>
        )}
      </div>
    </div>
  );
}
