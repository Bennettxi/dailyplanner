'use client';

import { parseDate } from '../../lib/utils';

interface DateNavProps {
  currentDate: string;
  onDateChange: (date: string) => void;
}

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export default function DateNav({ currentDate, onDateChange }: DateNavProps) {
  const date = parseDate(currentDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const isToday = date.toDateString() === today.toDateString();

  function navigate(offset: number) {
    const d = parseDate(currentDate);
    d.setDate(d.getDate() + offset);
    onDateChange(d.toISOString().split('T')[0]);
  }

  function goToToday() {
    onDateChange(today.toISOString().split('T')[0]);
  }

  return (
    <div className="flex items-center justify-between py-4 px-2">
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate(-1)}
          className="p-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors text-zinc-600 dark:text-zinc-400"
          aria-label="Previous day"
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M12.5 15L7.5 10L12.5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>

        <div className="text-center min-w-[200px]">
          <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
            {WEEKDAYS[date.getDay()]}
          </h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            {MONTHS[date.getMonth()]} {date.getDate()}, {date.getFullYear()}
          </p>
        </div>

        <button
          onClick={() => navigate(1)}
          className="p-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors text-zinc-600 dark:text-zinc-400"
          aria-label="Next day"
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M7.5 15L12.5 10L7.5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
      </div>

      <div className="flex items-center gap-2">
        {!isToday && (
          <button
            onClick={goToToday}
            className="text-sm px-3 py-1.5 rounded-lg bg-blue-500 text-white hover:bg-blue-600 transition-colors font-medium"
          >
            Today
          </button>
        )}
        <input
          type="date"
          value={currentDate}
          onChange={(e) => onDateChange(e.target.value)}
          className="text-sm px-2 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-transparent text-zinc-600 dark:text-zinc-400 cursor-pointer"
        />
      </div>
    </div>
  );
}
