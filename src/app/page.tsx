'use client';

import { useState, useCallback } from 'react';
import ScheduleView from '../components/schedule/ScheduleView';
import HabitsPanel from '../components/habits/HabitsPanel';
import LeftSidebar from '../components/sidebar/LeftSidebar';
import ChatBot from '../components/chatbot/ChatBot';
import { formatDate, cn } from '../lib/utils';

type Tab = 'schedule' | 'goals';

export default function Home() {
  const [currentDate, setCurrentDate] = useState(() => formatDate(new Date()));
  const [activeTab, setActiveTab] = useState<Tab>('schedule');

  const handleDateChange = useCallback((date: string) => {
    setCurrentDate(date);
  }, []);

  return (
    <div className="flex flex-col h-screen bg-background">
      {/* Header */}
      <header className="shrink-0 bg-surface border-b border-border">
        <div className="px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, var(--gradient-start), var(--gradient-end))' }}>
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <rect x="2" y="3" width="14" height="13" rx="2" stroke="white" strokeWidth="1.5"/>
                <path d="M2 7H16" stroke="white" strokeWidth="1.5"/>
                <path d="M6 1V5" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
                <path d="M12 1V5" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
            </div>
            <div>
              <h1 className="text-base font-bold text-foreground tracking-tight">Daily Planner</h1>
              <p className="text-[11px] text-muted -mt-0.5">Plan your day, build your habits</p>
            </div>
          </div>

          {/* Mobile tab switcher */}
          <div className="flex lg:hidden bg-surface-secondary rounded-xl p-1 border border-border-subtle">
            <button
              onClick={() => setActiveTab('schedule')}
              className={cn(
                'px-3 py-1.5 text-sm font-medium rounded-lg transition-all',
                activeTab === 'schedule'
                  ? 'bg-surface text-foreground shadow-sm'
                  : 'text-muted hover:text-foreground'
              )}
            >
              Schedule
            </button>
            <button
              onClick={() => setActiveTab('goals')}
              className={cn(
                'px-3 py-1.5 text-sm font-medium rounded-lg transition-all',
                activeTab === 'goals'
                  ? 'bg-surface text-foreground shadow-sm'
                  : 'text-muted hover:text-foreground'
              )}
            >
              Goals
            </button>
          </div>
        </div>
      </header>

      {/* Main content — 3 column layout */}
      <main className="flex-1 flex overflow-hidden">
        {/* Left sidebar — mini calendar & summary */}
        <LeftSidebar currentDate={currentDate} onDateChange={handleDateChange} />

        {/* Center — schedule */}
        <div className={cn(
          'flex-1 overflow-hidden p-4 min-w-0',
          activeTab !== 'schedule' && 'hidden lg:block'
        )}>
          <div className="glass h-full flex flex-col overflow-hidden">
            <ScheduleView currentDate={currentDate} onDateChange={handleDateChange} />
          </div>
        </div>

        {/* Right sidebar — goals */}
        <div className={cn(
          'w-full lg:w-80 shrink-0 p-4 pl-0 hidden lg:block',
          activeTab === 'goals' && '!block p-4'
        )}>
          <div className="glass h-full flex flex-col overflow-hidden">
            <HabitsPanel currentDate={currentDate} />
          </div>
        </div>
      </main>

      <ChatBot />
    </div>
  );
}
