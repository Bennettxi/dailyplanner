'use client';

import { useMemo } from 'react';
import { cn, parseDate, formatDate } from '../../lib/utils';

interface MiniCalendarProps {
  currentDate: string;
  onDateChange: (date: string) => void;
}

export default function MiniCalendar({ currentDate, onDateChange }: MiniCalendarProps) {
  const selected = parseDate(currentDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const { weeks, monthLabel } = useMemo(() => {
    const year = selected.getFullYear();
    const month = selected.getMonth();
    const first = new Date(year, month, 1);
    const last = new Date(year, month + 1, 0);
    const startDay = first.getDay();

    const days: (Date | null)[] = [];
    for (let i = 0; i < startDay; i++) days.push(null);
    for (let d = 1; d <= last.getDate(); d++) days.push(new Date(year, month, d));
    while (days.length % 7 !== 0) days.push(null);

    const weeks: (Date | null)[][] = [];
    for (let i = 0; i < days.length; i += 7) weeks.push(days.slice(i, i + 7));

    const monthLabel = `${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][month]} ${year}`;
    return { weeks, monthLabel };
  }, [selected]);

  function navigateMonth(offset: number) {
    const d = parseDate(currentDate);
    d.setMonth(d.getMonth() + offset);
    onDateChange(formatDate(d));
  }

  return (
    <div className="glass p-4">
      <div className="flex items-center justify-between mb-3">
        <button onClick={() => navigateMonth(-1)} className="p-1 rounded-md hover:bg-accent-surface text-muted hover:text-accent transition-colors">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M10 12L6 8L10 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
        </button>
        <span className="text-sm font-semibold text-foreground">{monthLabel}</span>
        <button onClick={() => navigateMonth(1)} className="p-1 rounded-md hover:bg-accent-surface text-muted hover:text-accent transition-colors">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M6 12L10 8L6 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
        </button>
      </div>

      <div className="grid grid-cols-7 gap-0.5 text-center">
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
          <div key={i} className="text-[10px] font-medium text-muted py-1">{d}</div>
        ))}
        {weeks.flat().map((day, i) => {
          if (!day) return <div key={`e-${i}`} />;
          const dateStr = formatDate(day);
          const isSelected = dateStr === currentDate;
          const isToday = day.toDateString() === today.toDateString();

          return (
            <button
              key={dateStr}
              onClick={() => onDateChange(dateStr)}
              className={cn(
                'w-7 h-7 rounded-lg text-xs font-medium transition-all mx-auto flex items-center justify-center',
                isSelected
                  ? 'bg-gradient-to-br from-[var(--gradient-start)] to-[var(--gradient-end)] text-white shadow-sm'
                  : isToday
                    ? 'ring-1 ring-accent text-accent font-bold hover:bg-accent-surface'
                    : 'text-foreground hover:bg-accent-surface'
              )}
            >
              {day.getDate()}
            </button>
          );
        })}
      </div>
    </div>
  );
}
