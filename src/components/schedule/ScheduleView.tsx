'use client';

import { useState, useEffect, useRef } from 'react';
import { useTasks } from '../../context/TaskContext';
import type { Task } from '../../types';
import { formatDate } from '../../lib/utils';
import DateNav from './DateNav';
import TimeSlot from './TimeSlot';
import TaskModal from '../modal/TaskModal';

const START_HOUR = 6;
const END_HOUR = 23;

export default function ScheduleView() {
  const [currentDate, setCurrentDate] = useState(() => formatDate(new Date()));
  const [modalOpen, setModalOpen] = useState(false);
  const [modalTime, setModalTime] = useState('09:00');
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const { getTasksForDate } = useTasks();
  const scrollRef = useRef<HTMLDivElement>(null);

  const tasks = getTasksForDate(currentDate);
  const hours = Array.from({ length: END_HOUR - START_HOUR + 1 }, (_, i) => START_HOUR + i);

  useEffect(() => {
    // Scroll to current hour on load
    if (scrollRef.current) {
      const now = new Date();
      const currentHour = now.getHours();
      const targetHour = Math.max(currentHour - 1, START_HOUR);
      const slotHeight = 64;
      scrollRef.current.scrollTop = (targetHour - START_HOUR) * slotHeight;
    }
  }, []);

  function handleSlotClick(time: string) {
    setModalTime(time);
    setEditingTask(null);
    setModalOpen(true);
  }

  function handleTaskClick(task: Task) {
    setEditingTask(task);
    setModalTime(task.startTime);
    setModalOpen(true);
  }

  return (
    <div className="flex flex-col h-full">
      <DateNav currentDate={currentDate} onDateChange={setCurrentDate} />

      <div ref={scrollRef} className="flex-1 overflow-y-auto border-t border-zinc-200 dark:border-zinc-800">
        {/* Current time indicator */}
        <NowIndicator startHour={START_HOUR} currentDate={currentDate} />

        {hours.map(hour => (
          <TimeSlot
            key={hour}
            hour={hour}
            tasks={tasks}
            onSlotClick={handleSlotClick}
            onTaskClick={handleTaskClick}
          />
        ))}
      </div>

      {modalOpen && (
        <TaskModal
          date={currentDate}
          defaultTime={modalTime}
          task={editingTask}
          onClose={() => { setModalOpen(false); setEditingTask(null); }}
        />
      )}
    </div>
  );
}

function NowIndicator({ startHour, currentDate }: { startHour: number; currentDate: string }) {
  const [now, setNow] = useState(new Date());
  const isToday = formatDate(now) === currentDate;

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(interval);
  }, []);

  if (!isToday) return null;

  const minutes = now.getHours() * 60 + now.getMinutes();
  const startMinutes = startHour * 60;
  const top = ((minutes - startMinutes) / 60) * 64;

  if (top < 0) return null;

  return (
    <div className="absolute left-0 right-0 z-10 pointer-events-none" style={{ top: `${top}px` }}>
      <div className="flex items-center">
        <div className="w-2.5 h-2.5 rounded-full bg-red-500 -ml-1" />
        <div className="flex-1 h-[2px] bg-red-500" />
      </div>
    </div>
  );
}
