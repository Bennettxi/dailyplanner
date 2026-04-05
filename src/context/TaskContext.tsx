'use client';

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import type { Task, DayOfWeek } from '../types';
import { generateId, formatDate, getDayOfWeek } from '../lib/utils';

interface TaskContextType {
  tasks: Task[];
  getTasksForDate: (date: string) => Task[];
  addTask: (task: Omit<Task, 'id' | 'completed'>) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string, deleteAll?: boolean) => void;
  toggleComplete: (id: string) => void;
}

const TaskContext = createContext<TaskContextType | null>(null);

export function TaskProvider({ children }: { children: ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem('dailyplanner_tasks');
    if (stored) setTasks(JSON.parse(stored));
  }, []);

  useEffect(() => {
    if (tasks.length > 0 || localStorage.getItem('dailyplanner_tasks')) {
      localStorage.setItem('dailyplanner_tasks', JSON.stringify(tasks));
    }
  }, [tasks]);

  const getTasksForDate = useCallback((date: string) => {
    const dateObj = new Date(date + 'T00:00:00');
    const dayOfWeek = getDayOfWeek(dateObj);

    return tasks.filter(task => {
      if (task.date === date) return true;
      if (task.isRecurring && task.recurringDays.includes(dayOfWeek)) {
        const taskDate = new Date(task.date + 'T00:00:00');
        return dateObj >= taskDate;
      }
      return false;
    });
  }, [tasks]);

  const addTask = useCallback((taskData: Omit<Task, 'id' | 'completed'>) => {
    const newTask: Task = {
      ...taskData,
      id: generateId(),
      completed: false,
      recurringGroupId: taskData.isRecurring ? generateId() : undefined,
    };
    setTasks(prev => [...prev, newTask]);
  }, []);

  const updateTask = useCallback((id: string, updates: Partial<Task>) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, ...updates } : t));
  }, []);

  const deleteTask = useCallback((id: string, deleteAll = false) => {
    setTasks(prev => {
      if (deleteAll) {
        const task = prev.find(t => t.id === id);
        if (task?.recurringGroupId) {
          return prev.filter(t => t.recurringGroupId !== task.recurringGroupId);
        }
      }
      return prev.filter(t => t.id !== id);
    });
  }, []);

  const toggleComplete = useCallback((id: string) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  }, []);

  return (
    <TaskContext.Provider value={{ tasks, getTasksForDate, addTask, updateTask, deleteTask, toggleComplete }}>
      {children}
    </TaskContext.Provider>
  );
}

export function useTasks() {
  const ctx = useContext(TaskContext);
  if (!ctx) throw new Error('useTasks must be used within TaskProvider');
  return ctx;
}
