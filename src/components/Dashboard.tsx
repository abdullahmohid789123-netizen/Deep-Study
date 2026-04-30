import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Trophy, 
  TrendingUp, 
  Sparkles, 
  ArrowRight, 
  Clock, 
  CheckCircle,
  Timer,
  CheckCircle2
} from 'lucide-react';
import { Task, UserStats, StudySession } from '../types';
import { getAIStudyAdvice } from '../services/aiService';

interface DashboardProps {
  tasks: Task[];
  stats: UserStats;
  sessions: StudySession[];
  onStartFocus: () => void;
}

export default function Dashboard({ tasks, stats, sessions, onStartFocus }: DashboardProps) {
  const [aiAdvice, setAiAdvice] = useState<{ tips: string[]; observation: string } | null>(null);
  const [loadingAI, setLoadingAI] = useState(true);

  useEffect(() => {
    async function fetchAI() {
      const advice = await getAIStudyAdvice(tasks, sessions, stats);
      setAiAdvice(advice);
      setLoadingAI(false);
    }
    fetchAI();
  }, [tasks, sessions, stats]);

  const pendingTasks = tasks.filter(t => !t.completed);
  const completedToday = tasks.filter(t => t.completed && new Date(t.createdAt).toDateString() === new Date().toDateString());
  const productivityScore = Math.min(100, Math.floor((stats.tasksCompleted * 5) + (stats.totalStudyMinutes / 10)));

  return (
    <div className="space-y-6">
      {/* AI Assistant Section */}
      <section className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-3xl p-6 text-white shadow-lg relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles size={20} className="text-blue-200" />
            <h2 className="text-lg font-display font-bold">AI Coach Insights</h2>
          </div>
          
          {loadingAI ? (
            <div className="space-y-2 animate-pulse">
              <div className="h-4 bg-white/20 rounded w-3/4"></div>
              <div className="h-4 bg-white/20 rounded w-1/2"></div>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-blue-100 text-sm leading-relaxed italic">
                "{aiAdvice?.observation}"
              </p>
              <div className="space-y-1">
                {aiAdvice?.tips.map((tip, i) => (
                  <div key={i} className="flex gap-2 text-sm items-start">
                    <div className="mt-1.5 h-1 w-1 rounded-full bg-blue-300 shrink-0" />
                    <span>{tip}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
        
        {/* Background abstract shapes */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-3xl -mr-10 -mt-10" />
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-indigo-400/20 rounded-full blur-2xl -ml-10 -mb-10" />
      </section>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-4">
        <div className="glass-card p-4 flex flex-col gap-1">
          <div className="flex items-center gap-2 text-slate-500 mb-1">
            <Clock size={16} />
            <span className="text-xs font-medium uppercase tracking-wider">Focus Time</span>
          </div>
          <p className="text-2xl font-display font-bold">
            {Math.floor(stats.totalStudyMinutes / 60)}h {stats.totalStudyMinutes % 60}m
          </p>
        </div>
        <div className="glass-card p-4 flex flex-col gap-1">
          <div className="flex items-center gap-2 text-slate-500 mb-1">
            <TrendingUp size={16} />
            <span className="text-xs font-medium uppercase tracking-wider">Efficiency</span>
          </div>
          <p className="text-2xl font-display font-bold">{productivityScore}%</p>
        </div>
      </div>

      {/* Quick Actions */}
      <section className="space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="font-display font-bold text-lg">Today's Focus</h3>
          <button 
            onClick={onStartFocus}
            className="text-blue-600 text-sm font-semibold flex items-center gap-1"
          >
            Start Timer <ArrowRight size={16} />
          </button>
        </div>
        
        <div className="glass-card p-5 flex items-center justify-between group cursor-pointer" onClick={onStartFocus}>
          <div className="flex items-center gap-4">
            <div className="bg-blue-100 text-blue-600 p-3 rounded-2xl group-hover:bg-blue-600 group-hover:text-white transition-colors">
              <Timer size={24} />
            </div>
            <div>
              <p className="font-bold">Next Session</p>
              <p className="text-xs text-slate-500">25 min Pomodoro • No distractions</p>
            </div>
          </div>
          <div className="bg-slate-100 p-2 rounded-full group-hover:translate-x-1 transition-transform">
            <ArrowRight size={20} className="text-slate-400" />
          </div>
        </div>
      </section>

      {/* Mini Task List */}
      <section className="space-y-4">
        <h3 className="font-display font-bold text-lg">Upcoming Tasks ({pendingTasks.length})</h3>
        <div className="space-y-3">
          {pendingTasks.slice(0, 3).map(task => (
            <div key={task.id} className="glass-card p-4 flex items-center gap-3">
              <CheckCircle size={20} className="text-slate-300 shrink-0" />
              <div>
                <p className="font-medium text-sm">{task.title}</p>
                <p className="text-[10px] text-slate-400">{task.subject} • Priority: {task.priority}</p>
              </div>
            </div>
          ))}
          {pendingTasks.length === 0 && (
            <div className="text-center py-8 bg-blue-50/50 rounded-2xl border border-dashed border-blue-200">
              <CheckCircle2 className="mx-auto text-blue-300 mb-2" size={32} />
              <p className="text-blue-400 text-sm font-medium">All tasks completed! Enjoy your break.</p>
            </div>
          )}
        </div>
      </section>
      
      {/* Motivation Badge */}
      <section className="glass-card p-4 flex items-center gap-4 bg-amber-50 border-amber-100">
        <div className="bg-amber-100 p-3 rounded-2xl">
          <Trophy className="text-amber-600" size={24} />
        </div>
        <div>
          <p className="font-bold text-amber-900">3-Day Streak!</p>
          <p className="text-xs text-amber-700">You're on fire! Keep it up for 4 more days for the 'Week Warrior' badge.</p>
        </div>
      </section>
    </div>
  );
}
