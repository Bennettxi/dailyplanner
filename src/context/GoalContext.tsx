'use client';

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import type { DailyGoal } from '../types';
import { generateId, getDayOfWeek, isWeekday } from '../lib/utils';

interface GoalContextType {
  goals: DailyGoal[];
  getGoalsForDate: (date: string) => DailyGoal[];
  addGoal: (goal: Omit<DailyGoal, 'id' | 'completions' | 'createdAt'>) => void;
  updateGoal: (id: string, updates: Partial<DailyGoal>) => void;
  deleteGoal: (id: string) => void;
  toggleGoalCompletion: (id: string, date: string) => void;
  getStreak: (id: string, currentDate: string) => number;
}

const GoalContext = createContext<GoalContextType | null>(null);

export function GoalProvider({ children }: { children: ReactNode }) {
  const [goals, setGoals] = useState<DailyGoal[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem('dailyplanner_goals');
    if (stored) setGoals(JSON.parse(stored));
  }, []);

  useEffect(() => {
    if (goals.length > 0 || localStorage.getItem('dailyplanner_goals')) {
      localStorage.setItem('dailyplanner_goals', JSON.stringify(goals));
    }
  }, [goals]);

  const isGoalActiveOnDate = useCallback((goal: DailyGoal, dateStr: string): boolean => {
    const date = new Date(dateStr + 'T00:00:00');
    switch (goal.recurrence) {
      case 'daily': return true;
      case 'weekdays': return isWeekday(date);
      case 'weekends': return !isWeekday(date);
      case 'custom': return goal.customDays.includes(getDayOfWeek(date));
      default: return false;
    }
  }, []);

  const getGoalsForDate = useCallback((date: string) => {
    return goals.filter(g => isGoalActiveOnDate(g, date));
  }, [goals, isGoalActiveOnDate]);

  const addGoal = useCallback((goalData: Omit<DailyGoal, 'id' | 'completions' | 'createdAt'>) => {
    const newGoal: DailyGoal = {
      ...goalData,
      id: generateId(),
      completions: {},
      createdAt: new Date().toISOString(),
    };
    setGoals(prev => [...prev, newGoal]);
  }, []);

  const updateGoal = useCallback((id: string, updates: Partial<DailyGoal>) => {
    setGoals(prev => prev.map(g => g.id === id ? { ...g, ...updates } : g));
  }, []);

  const deleteGoal = useCallback((id: string) => {
    setGoals(prev => prev.filter(g => g.id !== id));
  }, []);

  const toggleGoalCompletion = useCallback((id: string, date: string) => {
    setGoals(prev => prev.map(g => {
      if (g.id !== id) return g;
      const completions = { ...g.completions };
      completions[date] = !completions[date];
      return { ...g, completions };
    }));
  }, []);

  const getStreak = useCallback((id: string, currentDate: string) => {
    const goal = goals.find(g => g.id === id);
    if (!goal) return 0;

    let streak = 0;
    const date = new Date(currentDate + 'T00:00:00');

    while (true) {
      const dateStr = date.toISOString().split('T')[0];
      if (!isGoalActiveOnDate(goal, dateStr)) {
        date.setDate(date.getDate() - 1);
        continue;
      }
      if (goal.completions[dateStr]) {
        streak++;
        date.setDate(date.getDate() - 1);
      } else {
        break;
      }
    }
    return streak;
  }, [goals, isGoalActiveOnDate]);

  return (
    <GoalContext.Provider value={{ goals, getGoalsForDate, addGoal, updateGoal, deleteGoal, toggleGoalCompletion, getStreak }}>
      {children}
    </GoalContext.Provider>
  );
}

export function useGoals() {
  const ctx = useContext(GoalContext);
  if (!ctx) throw new Error('useGoals must be used within GoalProvider');
  return ctx;
}
