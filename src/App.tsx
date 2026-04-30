import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LayoutDashboard, 
  CheckCircle2, 
  Timer, 
  BarChart3, 
  Settings as SettingsIcon,
  Plus
} from 'lucide-react';
import { cn } from './lib/utils';
import { Task, StudySession, UserStats, UserSettings } from './types';

// Components (We will create these next)
import Dashboard from './components/Dashboard';
import TaskTracker from './components/TaskTracker';
import FocusTimer from './components/FocusTimer';
import Analytics from './components/Analytics';
import Settings from './components/Settings';

export default function App() {
  const [activeTab, setActiveTab] = useState<'home' | 'tasks' | 'focus' | 'analytics' | 'settings'>('home');
  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem('study_tasks');
    return saved ? JSON.parse(saved) : [];
  });
  const [sessions, setSessions] = useState<StudySession[]>(() => {
    const saved = localStorage.getItem('study_sessions');
    return saved ? JSON.parse(saved) : [];
  });
  const [stats, setStats] = useState<UserStats>(() => {
    const saved = localStorage.getItem('study_stats');
    return saved ? JSON.parse(saved) : {
      totalStudyMinutes: 0,
      tasksCompleted: 0,
      streak: 0,
      lastStudyDate: null,
      points: 0,
      badges: []
    };
  });
  const [settings, setSettings] = useState<UserSettings>(() => {
    const saved = localStorage.getItem('study_settings');
    return saved ? JSON.parse(saved) : {
      darkMode: false,
      themeColor: '#2563eb',
      blockedApps: ['Instagram', 'YouTube', 'TikTok', 'Facebook'],
      dailyGoalMinutes: 120
    };
  });

  const [isFocusMode, setIsFocusMode] = useState(false);

  // Persistence
  useEffect(() => localStorage.setItem('study_tasks', JSON.stringify(tasks)), [tasks]);
  useEffect(() => localStorage.setItem('study_sessions', JSON.stringify(sessions)), [sessions]);
  useEffect(() => localStorage.setItem('study_stats', JSON.stringify(stats)), [stats]);
  useEffect(() => localStorage.setItem('study_settings', JSON.stringify(settings)), [settings]);

  const addTask = (task: Omit<Task, 'id' | 'createdAt' | 'completed'>) => {
    const newTask: Task = {
      ...task,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      completed: false
    };
    setTasks(prev => [newTask, ...prev]);
  };

  const toggleTask = (id: string) => {
    setTasks(prev => prev.map(t => {
      if (t.id === id) {
        const completed = !t.completed;
        if (completed) {
          setStats(s => ({ ...s, tasksCompleted: s.tasksCompleted + 1, points: s.points + 10 }));
        }
        return { ...t, completed };
      }
      return t;
    }));
  };

  const addSession = (session: Omit<StudySession, 'id' | 'timestamp'>) => {
    const newSession: StudySession = {
      ...session,
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString()
    };
    setSessions(prev => [newSession, ...prev]);
    if (session.completed) {
      setStats(s => ({
        ...s,
        totalStudyMinutes: s.totalStudyMinutes + session.duration,
        points: s.points + Math.floor(session.duration / 5)
      }));
    }
  };

  const navItems = [
    { id: 'home', icon: LayoutDashboard, label: 'Home' },
    { id: 'tasks', icon: CheckCircle2, label: 'Tasks' },
    { id: 'focus', icon: Timer, label: 'Focus' },
    { id: 'analytics', icon: BarChart3, label: 'Stats' },
    { id: 'settings', icon: SettingsIcon, label: 'Settings' },
  ];

  if (isFocusMode) {
    return (
      <FocusTimer 
        isFocusMode={isFocusMode} 
        setIsFocusMode={setIsFocusMode} 
        addSession={addSession}
        blockedApps={settings.blockedApps}
      />
    );
  }

  return (
    <div className={cn("min-h-screen pb-24 flex flex-col dot-grid", settings.darkMode && "dark bg-slate-950 text-white")}>
      <header className="p-8 pb-2 flex justify-between items-center bg-transparent">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center text-white font-bold text-2xl rotate-3 shadow-lg">S</div>
          <div>
            <h1 className="text-2xl font-display font-bold text-slate-900 dark:text-white tracking-tight">Study Focus</h1>
            <p className="text-sm text-slate-500 font-medium">Ready for results?</p>
          </div>
        </div>
        <div className="flex gap-4 items-center">
          <div className="glass-card px-4 py-2 flex items-center gap-2">
            <span className="text-orange-500 text-lg">🔥</span>
            <span className="font-bold text-sm">{stats.streak + 3} Day Streak</span>
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="h-full overflow-y-auto px-6 py-4"
          >
            {activeTab === 'home' && (
              <Dashboard 
                tasks={tasks} 
                stats={stats} 
                sessions={sessions} 
                onStartFocus={() => setActiveTab('focus')} 
              />
            )}
            {activeTab === 'tasks' && (
              <TaskTracker 
                tasks={tasks} 
                onAddTask={addTask} 
                onToggleTask={toggleTask} 
              />
            )}
            {activeTab === 'focus' && (
              <FocusTimer 
                isFocusMode={isFocusMode} 
                setIsFocusMode={setIsFocusMode} 
                addSession={addSession}
                blockedApps={settings.blockedApps}
              />
            )}
            {activeTab === 'analytics' && (
              <Analytics tasks={tasks} sessions={sessions} stats={stats} />
            )}
            {activeTab === 'settings' && (
              <Settings settings={settings} setSettings={setSettings} />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 glass-card mx-4 mb-4 p-2 flex justify-around items-center z-50">
        {navItems.map(({ id, icon: Icon, label }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id as any)}
            className={cn(
              "flex flex-col items-center gap-1 p-2 rounded-xl transition-all relative",
              activeTab === id ? "text-blue-600 bg-blue-50 dark:bg-blue-900/20" : "text-slate-400"
            )}
          >
            <Icon size={24} />
            <span className="text-[10px] font-medium uppercase tracking-wider">{label}</span>
            {activeTab === id && (
              <motion.div
                layoutId="navItem"
                className="absolute inset-0 bg-blue-100/50 dark:bg-blue-600/10 rounded-xl -z-10"
              />
            )}
          </button>
        ))}
      </nav>
    </div>
  );
}
