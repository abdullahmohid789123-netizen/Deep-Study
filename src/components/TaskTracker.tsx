import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  Trash2, 
  Calendar, 
  Clock, 
  Tag, 
  AlertCircle,
  X,
  CheckCircle2
} from 'lucide-react';
import { cn } from '../lib/utils';
import { Task, Priority } from '../types';

interface TaskTrackerProps {
  tasks: Task[];
  onAddTask: (task: any) => void;
  onToggleTask: (id: string) => void;
}

export default function TaskTracker({ tasks, onAddTask, onToggleTask }: TaskTrackerProps) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newSubject, setNewSubject] = useState('');
  const [newPriority, setNewPriority] = useState<Priority>('medium');
  const [newEstimate, setNewEstimate] = useState('30');
  const [newDate, setNewDate] = useState(new Date().toISOString().split('T')[0]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    
    onAddTask({
      title: newTitle,
      subject: newSubject || 'General',
      priority: newPriority,
      dueDate: newDate,
      estimatedTime: parseInt(newEstimate)
    });

    setNewTitle('');
    setNewSubject('');
    setShowAddModal(false);
  };

  const progress = tasks.length > 0 
    ? (tasks.filter(t => t.completed).length / tasks.length) * 100 
    : 0;

  return (
    <div className="pb-10">
      {/* Progress Section */}
      <div className="glass-card p-6 mb-6">
        <div className="flex justify-between items-end mb-4">
          <div>
            <h2 className="text-xl font-display font-bold">Task Progress</h2>
            <p className="text-xs text-slate-500">{tasks.filter(t => t.completed).length} of {tasks.length} tasks completed</p>
          </div>
          <span className="text-2xl font-display font-bold text-blue-600">{Math.round(progress)}%</span>
        </div>
        <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            className="progress-fill"
          />
        </div>
      </div>

      <div className="flex justify-between items-center mb-4">
        <h3 className="font-display font-bold text-lg">My Tasks</h3>
        <button 
          onClick={() => setShowAddModal(true)}
          className="bg-blue-600 text-white p-2 rounded-xl"
        >
          <Plus size={20} />
        </button>
      </div>

      <div className="space-y-4">
        {tasks.map((task) => (
          <motion.div
            layout
            key={task.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className={cn(
              "glass-card p-4 flex items-center gap-4 transition-all",
              task.completed && "opacity-60 grayscale-[0.5]"
            )}
          >
            <button 
              onClick={() => onToggleTask(task.id)}
              className={cn(
                "w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors",
                task.completed ? "bg-green-500 border-green-500" : "border-slate-300"
              )}
            >
              {task.completed && <CheckCircle2 size={16} className="text-white" />}
            </button>
            
            <div className="flex-1 min-w-0">
              <h4 className={cn("font-bold text-sm truncate", task.completed && "line-through text-slate-500")}>
                {task.title}
              </h4>
              <div className="flex gap-2 mt-1">
                <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md font-medium">
                  {task.subject}
                </span>
                <span className={cn(
                  "text-[10px] px-2 py-0.5 rounded-md font-bold uppercase",
                  task.priority === 'high' ? "bg-red-50 text-red-600" : 
                  task.priority === 'medium' ? "bg-amber-50 text-amber-600" : "bg-green-50 text-green-600"
                )}>
                  {task.priority}
                </span>
                <span className="text-[10px] text-slate-400 flex items-center gap-1">
                  <Clock size={10} /> {task.estimatedTime}m
                </span>
              </div>
            </div>
          </motion.div>
        ))}

        {tasks.length === 0 && (
          <div className="text-center py-12">
            <p className="text-slate-400 text-sm">No tasks added yet. Start by adding one!</p>
          </div>
        )}
      </div>

      {/* Add Task Modal */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
              onClick={() => setShowAddModal(false)}
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative w-full max-w-sm glass-card p-6 shadow-2xl bg-white"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-display font-bold">New Task</h3>
                <button onClick={() => setShowAddModal(false)} className="text-slate-400">
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block">Title</label>
                  <input 
                    autoFocus
                    placeholder="e.g. Read Physics Chapter 4"
                    className="input-field"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                  />
                </div>
                
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block">Subject</label>
                  <input 
                    placeholder="e.g. Science"
                    className="input-field"
                    value={newSubject}
                    onChange={(e) => setNewSubject(e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block">Priority</label>
                    <select 
                      className="input-field"
                      value={newPriority}
                      onChange={(e) => setNewPriority(e.target.value as Priority)}
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block">Est. Time (min)</label>
                    <input 
                      type="number"
                      className="input-field"
                      value={newEstimate}
                      onChange={(e) => setNewEstimate(e.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block">Due Date</label>
                  <input 
                    type="date"
                    className="input-field"
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                  />
                </div>

                <button type="submit" className="btn-primary w-full py-4 text-lg">
                  Create Task
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
