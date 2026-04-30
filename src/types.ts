export type Priority = 'low' | 'medium' | 'high';

export interface Task {
  id: string;
  title: string;
  subject: string;
  priority: Priority;
  dueDate: string;
  estimatedTime: number; // in minutes
  completed: boolean;
  createdAt: string;
}

export interface StudySession {
  id: string;
  duration: number; // in minutes
  type: 'pomodoro' | 'custom' | 'break';
  timestamp: string;
  completed: boolean;
}

export interface UserStats {
  totalStudyMinutes: number;
  tasksCompleted: number;
  streak: number;
  lastStudyDate: string | null;
  points: number;
  badges: string[];
}

export interface UserSettings {
  darkMode: boolean;
  themeColor: string;
  blockedApps: string[];
  dailyGoalMinutes: number;
}
