'use client';

import MiniCalendar from './MiniCalendar';
import DailySummary from './DailySummary';

interface LeftSidebarProps {
  currentDate: string;
  onDateChange: (date: string) => void;
}

export default function LeftSidebar({ currentDate, onDateChange }: LeftSidebarProps) {
  return (
    <aside className="w-64 shrink-0 p-4 space-y-4 overflow-y-auto hidden xl:block">
      <MiniCalendar currentDate={currentDate} onDateChange={onDateChange} />
      <DailySummary currentDate={currentDate} />
    </aside>
  );
}
