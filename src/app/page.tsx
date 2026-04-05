'use client';

import { useState } from 'react';
import ScheduleView from '../components/schedule/ScheduleView';
import HabitsPanel from '../components/habits/HabitsPanel';
import ChatBot from '../components/chatbot/ChatBot';
import { formatDate, cn } from '../lib/utils';

type Tab = 'schedule' | 'goals';

export default function Home() {
  const [currentDate] = useState(() => formatDate(new Date()));
  const [activeTab, setActiveTab] = useState<Tab>('schedule');

  return (
    <div className="flex flex-col h-screen">
      {/* Header */}
      <header className="shrink-0 border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-blue-500 flex items-center justify-center">
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <rect x="2" y="3" width="14" height="13" rx="2" stroke="white" strokeWidth="1.5"/>
                <path d="M2 7H16" stroke="white" strokeWidth="1.5"/>
                <path d="M6 1V5" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
                <path d="M12 1V5" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
            </div>
            <h1 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">Daily Planner</h1>
          </div>

          {/* Mobile tab switcher */}
          <div className="flex lg:hidden bg-zinc-100 dark:bg-zinc-800 rounded-lg p-1">
            <button
              onClick={() => setActiveTab('schedule')}
              className={cn(
                'px-3 py-1.5 text-sm font-medium rounded-md transition-colors',
                activeTab === 'schedule'
                  ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-zinc-100 shadow-sm'
                  : 'text-zinc-500 dark:text-zinc-400'
              )}
            >
              Schedule
            </button>
            <button
              onClick={() => setActiveTab('goals')}
              className={cn(
                'px-3 py-1.5 text-sm font-medium rounded-md transition-colors',
                activeTab === 'goals'
                  ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-zinc-100 shadow-sm'
                  : 'text-zinc-500 dark:text-zinc-400'
              )}
            >
              Goals
            </button>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 flex overflow-hidden">
        {/* Schedule - always visible on desktop, toggleable on mobile */}
        <div className={cn(
          'flex-1 overflow-hidden relative',
          activeTab !== 'schedule' && 'hidden lg:block'
        )}>
          <ScheduleView />
        </div>

        {/* Goals sidebar - always visible on desktop, toggleable on mobile */}
        <div className={cn(
          'w-full lg:w-80 lg:border-l border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950',
          activeTab !== 'goals' && 'hidden lg:block'
        )}>
          <HabitsPanel currentDate={currentDate} />
        </div>
      </main>

      <ChatBot />
    </div>
  );
}
