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
    <div className="flex items-center justify-between py-3 px-4 border-b border-border-subtle">
      <div className="flex items-center gap-2">
        <button
          onClick={() => navigate(-1)}
          className="p-1.5 rounded-lg hover:bg-accent-surface text-muted hover:text-accent transition-colors"
          aria-label="Previous day"
        >
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <path d="M11 13L7 9L11 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>

        <div className="text-center min-w-[180px]">
          <h2 className="text-lg font-bold text-foreground leading-tight">
            {WEEKDAYS[date.getDay()]}
          </h2>
          <p className="text-xs text-muted">
            {MONTHS[date.getMonth()]} {date.getDate()}, {date.getFullYear()}
          </p>
        </div>

        <button
          onClick={() => navigate(1)}
          className="p-1.5 rounded-lg hover:bg-accent-surface text-muted hover:text-accent transition-colors"
          aria-label="Next day"
        >
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <path d="M7 13L11 9L7 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
      </div>

      <div className="flex items-center gap-2">
        {!isToday && (
          <button
            onClick={goToToday}
            className="text-xs px-3 py-1.5 rounded-lg font-semibold text-white transition-all hover:opacity-90 shadow-sm"
            style={{ background: 'linear-gradient(135deg, var(--gradient-start), var(--gradient-end))' }}
          >
            Today
          </button>
        )}
      </div>
    </div>
  );
}
