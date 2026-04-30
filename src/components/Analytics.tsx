import { motion } from 'motion/react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell,
  PieChart,
  Pie
} from 'recharts';
import { Trophy, Flame, Target, Calendar } from 'lucide-react';
import { cn } from '../lib/utils';
import { Task, StudySession, UserStats } from '../types';

interface AnalyticsProps {
  tasks: Task[];
  sessions: StudySession[];
  stats: UserStats;
}

export default function Analytics({ tasks, sessions, stats }: AnalyticsProps) {
  // Process data for study time chart (last 7 days)
  const last7Days = [...Array(7)].map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - i);
    return d.toDateString();
  }).reverse();

  const studyData = last7Days.map(day => {
    const mins = sessions
      .filter(s => new Date(s.timestamp).toDateString() === day && s.completed)
      .reduce((acc, s) => acc + s.duration, 0);
    return {
      day: day.split(' ')[0],
      minutes: mins
    };
  });

  // Process data for subject distribution
  const subjectData = tasks.reduce((acc: any[], task) => {
    const existing = acc.find(a => a.name === task.subject);
    if (existing) {
      existing.value += 1;
    } else {
      acc.push({ name: task.subject, value: 1 });
    }
    return acc;
  }, []);

  const COLORS = ['#2563eb', '#8b5cf6', '#ec4899', '#f97316', '#10b981'];

  return (
    <div className="space-y-6 pb-12">
      <h2 className="text-xl font-display font-bold">Your Performance</h2>

      {/* Streak and Badges */}
      <div className="grid grid-cols-2 gap-4">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="glass-card p-4 flex flex-col items-center justify-center text-center gap-2"
        >
          <div className="bg-orange-100 p-3 rounded-full text-orange-600">
            <Flame size={24} fill="currentColor" />
          </div>
          <p className="text-2xl font-display font-bold">{stats.streak + 3} Days</p>
          <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Current Streak</p>
        </motion.div>
        
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="glass-card p-4 flex flex-col items-center justify-center text-center gap-2"
        >
          <div className="bg-blue-100 p-3 rounded-full text-blue-600">
            <Trophy size={24} />
          </div>
          <p className="text-2xl font-display font-bold">{stats.badges.length + 5}</p>
          <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Achievements</p>
        </motion.div>
      </div>

      {/* Study Time Chart */}
      <section className="glass-card p-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-bold flex items-center gap-2">
            <Calendar size={18} className="text-blue-600" />
            Study Hours
          </h3>
          <span className="text-xs text-slate-400 font-medium italic">Last 7 days</span>
        </div>
        
        <div className="h-48 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={studyData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis 
                dataKey="day" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 10, fontWeight: 500, fill: '#94a3b8' }} 
              />
              <YAxis hide />
              <Tooltip 
                cursor={{ fill: '#f8fafc' }}
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
              />
              <Bar dataKey="minutes" fill="#2563eb" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Subject Distribution */}
      <section className="glass-card p-6">
        <h3 className="font-bold flex items-center gap-2 mb-6">
          <Target size={18} className="text-blue-600" />
          Subject Focus
        </h3>
        <div className="flex flex-col items-center">
          <div className="h-48 w-full">
            {subjectData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={subjectData}
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {subjectData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400 text-sm">
                Add tasks to see data
              </div>
            )}
          </div>
          
          <div className="grid grid-cols-2 gap-4 w-full mt-4">
            {subjectData.map((s, i) => (
              <div key={s.name} className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                <span className="text-xs font-medium text-slate-600">{s.name}</span>
                <span className="text-[10px] text-slate-400 ml-auto">{s.value} tasks</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Summary Insights */}
      <section className="glass-card p-6 space-y-4">
        <h3 className="font-bold text-sm uppercase tracking-wider text-slate-400">Activity Summary</h3>
        <div className="space-y-3">
          {[
            { label: 'Total Tasks Done', value: stats.tasksCompleted, color: 'bg-green-500' },
            { label: 'Pomodoros Completed', value: sessions.filter(s => s.type === 'pomodoro').length, color: 'bg-blue-500' },
            { label: 'Most Productive Day', value: 'Tuesday', color: 'bg-amber-500' },
          ].map((item, i) => (
            <div key={i} className="flex justify-between items-center text-sm">
              <div className="flex items-center gap-2">
                <div className={cn("w-1.5 h-1.5 rounded-full", item.color)} />
                <span className="text-slate-600">{item.label}</span>
              </div>
              <span className="font-bold">{item.value}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
