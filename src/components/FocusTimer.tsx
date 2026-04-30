import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  X, 
  ShieldAlert, 
  Lock, 
  Unlock, 
  MessageSquare,
  Settings as SettingsIcon
} from 'lucide-react';
import ReactConfetti from 'react-confetti';
import { cn } from '../lib/utils';
import { StudySession } from '../types';

interface FocusTimerProps {
  isFocusMode: boolean;
  setIsFocusMode: (val: boolean) => void;
  addSession: (session: any) => void;
  blockedApps: string[];
}

export default function FocusTimer({ isFocusMode, setIsFocusMode, addSession, blockedApps }: FocusTimerProps) {
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [isBreak, setIsBreak] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [showOverride, setShowOverride] = useState(false);
  const [overridePassword, setOverridePassword] = useState('');
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (isRunning && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      handleComplete();
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRunning, timeLeft]);

  const handleComplete = () => {
    setIsRunning(false);
    if (!isBreak) {
      addSession({ duration: 25, type: 'pomodoro', completed: true });
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 5000);
    }
    setTimeLeft(isBreak ? 25 * 60 : 5 * 60);
    setIsBreak(!isBreak);
  };

  const handleToggle = () => {
    setIsRunning(!isRunning);
    if (!isFocusMode) setIsFocusMode(true);
  };

  const handleReset = () => {
    setIsRunning(false);
    setTimeLeft(isBreak ? 5 * 60 : 25 * 60);
  };

  const handleEndSession = () => {
    if (overridePassword === '1234') { // Example simple password
      setIsFocusMode(false);
      setIsRunning(false);
      setShowOverride(false);
    } else {
      alert("Incorrect password. Stay focused!");
    }
  };

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  if (isFocusMode) {
    return (
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="fixed inset-0 z-[100] bg-slate-950 text-white flex flex-col items-center justify-center p-8 text-center"
      >
        {showConfetti && <ReactConfetti />}
        
        <div className="absolute top-12 flex items-center gap-2 text-blue-400">
          <ShieldAlert size={20} />
          <span className="text-xs font-bold uppercase tracking-[0.2em]">Focus Mode Active</span>
        </div>

        <div className="space-y-2 mb-12">
          <h2 className="text-8xl font-display font-light timer-text tracking-tighter">
            {minutes.toString().padStart(2, '0')}:{seconds.toString().padStart(2, '0')}
          </h2>
          <p className="text-slate-400 font-medium">
            {isBreak ? "Take a breath. You earned it." : "Deep focus. No distractions allowed."}
          </p>
        </div>

        {/* Circular Progress */}
        <div className={cn(
          "relative w-72 h-72 flex items-center justify-center mb-12 rounded-full transition-all duration-1000",
          isRunning && !isBreak && "active-glow"
        )}>
          <svg className="absolute inset-0 w-full h-full -rotate-90">
            <circle 
              cx="128" cy="128" r="120" 
              fill="none" stroke="currentColor" strokeWidth="4" 
              className="text-slate-800"
            />
            <motion.circle 
              cx="128" cy="128" r="120" 
              fill="none" stroke="currentColor" strokeWidth="8" strokeLinecap="round"
              className="text-blue-500"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: timeLeft / (isBreak ? 5 * 60 : 25 * 60) }}
              transition={{ duration: 1, ease: "linear" }}
            />
          </svg>
          <button 
            onClick={handleToggle}
            className="w-24 h-24 bg-white rounded-full flex items-center justify-center text-slate-950 shadow-2xl active:scale-95 transition-transform"
          >
            {isRunning ? <Pause size={40} fill="currentColor" /> : <Play size={40} fill="currentColor" className="ml-2" />}
          </button>
        </div>

        <div className="space-y-8 w-full max-w-xs">
          <div className="bg-slate-900/50 p-4 rounded-2xl border border-slate-800">
            <div className="flex items-center gap-3 mb-3 text-red-400">
              <Lock size={16} />
              <span className="text-xs font-bold uppercase">Blocked Apps</span>
            </div>
            <div className="flex flex-wrap gap-2 justify-center">
              {blockedApps.map(app => (
                <span key={app} className="text-[10px] bg-slate-800 px-2 py-1 rounded text-slate-400">{app}</span>
              ))}
            </div>
          </div>

          <button 
            onClick={() => setShowOverride(true)}
            className="text-slate-500 text-xs font-medium underline underline-offset-4"
          >
            Emergency Override
          </button>
        </div>

        {/* Override Modal */}
        <AnimatePresence>
          {showOverride && (
            <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
              <motion.div 
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="absolute inset-0 bg-black/80 backdrop-blur-sm"
              />
              <motion.div 
                initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
                className="relative bg-slate-900 border border-slate-800 p-6 rounded-3xl w-full max-w-sm text-left shadow-2xl"
              >
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-bold flex items-center gap-2 text-white">
                    <Unlock size={20} className="text-amber-500" />
                    Bypass Focus
                  </h3>
                  <button onClick={() => setShowOverride(false)}><X size={20} /></button>
                </div>
                <p className="text-sm text-slate-400 mb-6 leading-relaxed">
                  Focusing is the key to achievement. Only bypass in case of a real emergency. Enter your override password.
                </p>
                <div className="space-y-4">
                  <input 
                    type="password" 
                    placeholder="Enter password (hint: 1234)" 
                    className="w-full bg-slate-800 border border-slate-700 p-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 text-white"
                    value={overridePassword}
                    onChange={(e) => setOverridePassword(e.target.value)}
                  />
                  <div className="flex gap-3">
                    <button onClick={() => setShowOverride(false)} className="flex-1 bg-slate-800 py-3 rounded-xl font-bold">Stay Focused</button>
                    <button onClick={handleEndSession} className="flex-1 bg-amber-600 py-3 rounded-xl font-bold">End Now</button>
                  </div>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Blocking Message (Fixed at bottom) */}
        <motion.div 
          initial={{ y: 100 }} animate={{ y: 0 }}
          className="fixed bottom-12 left-0 right-0 flex justify-center px-8"
        >
          <div className="bg-blue-600 p-4 rounded-2xl flex items-center gap-3 shadow-2xl max-w-sm">
            <MessageSquare size={20} />
            <p className="text-sm font-medium">Stay focused. Your study session is active.</p>
          </div>
        </motion.div>
      </motion.div>
    );
  }

  return (
    <div className="h-full flex flex-col items-center justify-center space-y-12 pb-24">
      <div className="text-center space-y-4">
        <h2 className="text-sm font-bold uppercase tracking-[0.2em] text-slate-400">Control Your Focus</h2>
        <div className="flex justify-center gap-8 items-center">
          <button 
            onClick={() => setTimeLeft(25 * 60)} 
            className={cn("px-4 py-2 rounded-full text-sm font-bold", timeLeft === 25*60 ? "bg-blue-600 text-white" : "text-slate-500")}
          >
            Pomodoro
          </button>
          <button 
            onClick={() => setTimeLeft(50 * 60)} 
             className={cn("px-4 py-2 rounded-full text-sm font-bold", timeLeft === 50*60 ? "bg-blue-600 text-white" : "text-slate-500")}
          >
            Deep Study
          </button>
        </div>
      </div>

      <div className="relative w-72 h-72 flex items-center justify-center">
        <svg className="absolute inset-0 w-full h-full -rotate-90">
          <circle cx="144" cy="144" r="130" fill="none" stroke="currentColor" strokeWidth="2" className="text-slate-200" />
          <motion.circle 
            cx="144" cy="144" r="130" 
            fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round"
            className="text-blue-600"
            animate={{ pathLength: timeLeft / (25 * 60) }} // Approximate
          />
        </svg>
        <div className="text-center relative z-10">
          <h3 className="text-7xl font-display font-bold text-slate-900">
            {minutes.toString().padStart(2, '0')}:{seconds.toString().padStart(2, '0')}
          </h3>
          <p className="text-slate-400 font-medium mt-1">minutes remaining</p>
        </div>
      </div>

      <div className="flex items-center gap-6">
        <button 
          onClick={handleReset}
          className="p-4 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 transition-colors"
        >
          <RotateCcw size={24} />
        </button>
        <button 
          onClick={handleToggle}
          className="w-20 h-20 bg-blue-600 rounded-full flex items-center justify-center text-white shadow-xl shadow-blue-200 active:scale-95 transition-all"
        >
          {isRunning ? <Pause size={32} fill="currentColor" /> : <Play size={32} fill="currentColor" className="ml-1" />}
        </button>
        <button 
          className="p-4 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 transition-colors"
        >
          <SettingsIcon size={24} />
        </button>
      </div>

      <div className="bg-slate-100/50 p-4 rounded-2xl border border-slate-200 max-w-xs text-center">
        <p className="text-xs text-slate-500 leading-relaxed">
          Starting the timer will activate <b>Focus Mode</b>, blocking distracting apps and websites.
        </p>
      </div>
    </div>
  );
}
