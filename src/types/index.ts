export type DayOfWeek = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';

export interface Task {
  id: string;
  name: string;
  description: string;
  startTime: string; // HH:mm format
  endTime: string;   // HH:mm format
  date: string;      // YYYY-MM-DD format
  color: string;
  isRecurring: boolean;
  recurringDays: DayOfWeek[];
  recurringGroupId?: string; // links recurring instances
  completed: boolean;
}

export interface DailyGoal {
  id: string;
  name: string;
  description: string;
  recurrence: 'daily' | 'weekdays' | 'weekends' | 'custom';
  customDays: DayOfWeek[];
  showOnSchedule: boolean;
  scheduledTime?: string; // HH:mm if shown on schedule
  scheduledEndTime?: string;
  completions: Record<string, boolean>; // date string -> completed
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export const DAY_LABELS: Record<DayOfWeek, string> = {
  mon: 'Mon',
  tue: 'Tue',
  wed: 'Wed',
  thu: 'Thu',
  fri: 'Fri',
  sat: 'Sat',
  sun: 'Sun',
};

export const TASK_COLORS = [
  '#3b82f6', // blue
  '#ef4444', // red
  '#10b981', // green
  '#f59e0b', // amber
  '#8b5cf6', // violet
  '#ec4899', // pink
  '#06b6d4', // cyan
  '#f97316', // orange
];
