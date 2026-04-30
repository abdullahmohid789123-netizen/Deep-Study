import { motion } from 'motion/react';
import { 
  Moon, 
  Sun, 
  Palette, 
  Bell, 
  Shield, 
  Cloud, 
  LogOut,
  AppWindow,
  Target,
  ChevronRight,
  Info
} from 'lucide-react';
import { UserSettings } from '../types';
import { cn } from '../lib/utils';

interface SettingsProps {
  settings: UserSettings;
  setSettings: (settings: UserSettings) => void;
}

export default function Settings({ settings, setSettings }: SettingsProps) {
  const toggleDarkMode = () => {
    setSettings({ ...settings, darkMode: !settings.darkMode });
  };

  const menuItems = [
    { 
      group: 'Appearance',
      items: [
        { 
          id: 'dark-mode', 
          icon: settings.darkMode ? Moon : Sun, 
          label: 'Dark Mode', 
          action: toggleDarkMode,
          value: settings.darkMode ? 'On' : 'Off'
        },
        { 
          id: 'accent-color', 
          icon: Palette, 
          label: 'Theme Color', 
          value: 'Default Blue'
        },
      ]
    },
    {
      group: 'Productivity',
      items: [
        { 
          id: 'blocked-apps', 
          icon: Shield, 
          label: 'Blocked Apps', 
          value: `${settings.blockedApps.length} active`
        },
        { 
          id: 'study-goals', 
          icon: Target, 
          label: 'Daily Goals', 
          value: `${settings.dailyGoalMinutes} mins`
        },
        { 
          id: 'notifications', 
          icon: Bell, 
          label: 'Smart Reminders', 
          value: 'Enabled'
        },
      ]
    },
    {
      group: 'Data',
      items: [
        { 
          id: 'cloud-backup', 
          icon: Cloud, 
          label: 'Backup to Cloud', 
          value: 'Last: 2h ago'
        },
        { 
          id: 'about', 
          icon: Info, 
          label: 'App Version', 
          value: 'v1.0.4'
        },
      ]
    }
  ];

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col items-center gap-4 py-6">
        <div className="w-20 h-20 bg-blue-600 rounded-3xl flex items-center justify-center text-white shadow-xl rotate-3">
          <AppWindow size={40} />
        </div>
        <div className="text-center">
          <h2 className="text-2xl font-display font-bold">Study Focus</h2>
          <p className="text-sm text-slate-500">Focusing since April 2026</p>
        </div>
      </div>

      <div className="space-y-6">
        {menuItems.map((group) => (
          <div key={group.group} className="space-y-3">
            <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] px-2">{group.group}</h3>
            <div className="glass-card overflow-hidden">
              {group.items.map((item, i) => (
                <button
                  key={item.id}
                  onClick={item.action}
                  className={cn(
                    "w-full px-6 py-4 flex items-center justify-between hover:bg-slate-50 transition-colors text-left",
                    i !== group.items.length - 1 && "border-b border-slate-100"
                  )}
                >
                  <div className="flex items-center gap-4">
                    <div className="bg-slate-100 p-2 rounded-xl text-slate-600">
                      <item.icon size={20} />
                    </div>
                    <span className="font-medium text-sm text-slate-700">{item.label}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-400">{item.value}</span>
                    <ChevronRight size={16} className="text-slate-300" />
                  </div>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      <button className="w-full py-4 text-red-500 font-bold text-sm bg-red-50 rounded-2xl flex items-center justify-center gap-2 border border-red-100">
        <LogOut size={18} />
        Logout Session
      </button>

      <p className="text-center text-[10px] text-slate-400 font-medium">
        Made for Students with ❤️ by Google AI Studio
      </p>
    </div>
  );
}
