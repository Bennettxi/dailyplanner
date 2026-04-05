'use client';

import { useState, useRef, useEffect } from 'react';
import { useTasks } from '../../context/TaskContext';
import type { ChatMessage } from '../../types';
import { TASK_COLORS } from '../../types';
import { generateId, cn, formatDate } from '../../lib/utils';

export default function ChatBot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: 'Hi! Tell me about tasks you need to schedule. For example: "I have a meeting tomorrow at 2pm" or "Remind me to exercise every weekday at 7am"',
      timestamp: new Date().toISOString(),
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { addTask, getTasksForDate } = useTasks();

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function handleSend() {
    if (!input.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      id: generateId(),
      role: 'user',
      content: input.trim(),
      timestamp: new Date().toISOString(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const today = formatDate(new Date());
      const existingTasks = getTasksForDate(today);

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages.filter(m => m.id !== 'welcome'), userMessage].map(m => ({
            role: m.role,
            content: m.content,
          })),
          existingTasks: existingTasks.map(t => ({
            name: t.name,
            startTime: t.startTime,
            endTime: t.endTime,
          })),
        }),
      });

      const data = await res.json();

      if (data.task) {
        addTask({
          name: data.task.task_name,
          description: data.task.description || '',
          startTime: data.task.start_time,
          endTime: data.task.end_time,
          date: data.task.date,
          color: TASK_COLORS[Math.floor(Math.random() * TASK_COLORS.length)],
          isRecurring: data.task.is_recurring || false,
          recurringDays: data.task.recurring_days || [],
        });
      }

      const assistantMessage: ChatMessage = {
        id: generateId(),
        role: 'assistant',
        content: data.message,
        timestamp: new Date().toISOString(),
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch {
      setMessages(prev => [...prev, {
        id: generateId(),
        role: 'assistant',
        content: 'Sorry, something went wrong. Please try again.',
        timestamp: new Date().toISOString(),
      }]);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <>
      {/* FAB */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          'fixed bottom-6 right-6 w-13 h-13 rounded-2xl shadow-lg flex items-center justify-center transition-all z-40 hover:scale-105',
          isOpen
            ? 'bg-surface border border-border text-muted'
            : 'text-white hover:opacity-90'
        )}
        style={!isOpen ? { background: 'linear-gradient(135deg, var(--gradient-start), var(--gradient-end))' } : undefined}
      >
        {isOpen ? (
          <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
            <path d="M16 6L6 16M6 6L16 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          </svg>
        ) : (
          <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
            <path d="M19 10.5a7.38 7.38 0 01-.8 3.4 7.5 7.5 0 01-6.7 4.1 7.38 7.38 0 01-3.4-.8L3 19l1.8-5.1a7.38 7.38 0 01-.8-3.4A7.5 7.5 0 018.1 3.4 7.38 7.38 0 0111.5 3h.4A7.48 7.48 0 0119 10.1v.4z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        )}
      </button>

      {/* Chat panel */}
      {isOpen && (
        <div className="fixed bottom-22 right-6 w-96 max-h-[480px] bg-surface rounded-2xl shadow-2xl border border-border flex flex-col z-40 animate-slide-up-fade overflow-hidden">
          {/* Header */}
          <div className="px-4 py-3 border-b border-border-subtle" style={{ background: 'linear-gradient(135deg, var(--gradient-start), var(--gradient-end))' }}>
            <h3 className="font-bold text-white text-sm">Schedule Assistant</h3>
            <p className="text-[10px] text-white/70">Tell me what you need to schedule</p>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 min-h-[180px]">
            {messages.map(msg => (
              <div key={msg.id} className={cn('flex', msg.role === 'user' ? 'justify-end' : 'justify-start')}>
                <div className={cn(
                  'max-w-[80%] px-3 py-2 rounded-2xl text-xs leading-relaxed',
                  msg.role === 'user'
                    ? 'text-white rounded-br-md'
                    : 'bg-surface-secondary text-foreground rounded-bl-md border border-border-subtle'
                )}
                  style={msg.role === 'user' ? { background: 'linear-gradient(135deg, var(--gradient-start), var(--gradient-end))' } : undefined}
                >
                  {msg.content}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-surface-secondary px-4 py-2 rounded-2xl rounded-bl-md border border-border-subtle">
                  <div className="flex gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-accent animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-1.5 h-1.5 rounded-full bg-accent animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-1.5 h-1.5 rounded-full bg-accent animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-3 border-t border-border-subtle">
            <div className="flex gap-2">
              <input
                type="text"
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSend()}
                placeholder="e.g., Doctor's appt Friday at 3pm"
                className="flex-1 px-3 py-2 rounded-xl border border-border bg-surface-secondary text-xs text-foreground placeholder:text-muted/60 focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent transition-colors"
              />
              <button
                onClick={handleSend}
                disabled={isLoading || !input.trim()}
                className="px-3 py-2 rounded-xl text-white disabled:opacity-40 disabled:cursor-not-allowed transition-all hover:opacity-90"
                style={{ background: 'linear-gradient(135deg, var(--gradient-start), var(--gradient-end))' }}
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M14 2L7 9M14 2L10 14L7 9M14 2L2 6L7 9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
