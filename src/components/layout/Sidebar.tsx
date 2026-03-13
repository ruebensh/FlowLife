import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { 
  LayoutDashboard, 
  CheckSquare, 
  ListTodo, 
  LineChart, 
  MessageSquare, 
  Trophy, 
  Book, 
  Moon, 
  Settings,
  LogOut,
  Salad
} from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';

export function Sidebar() {
  const { t } = useTranslation();
  const logout = useAuthStore(state => state.logout);

  const links = [
    { to: '/app/dashboard', icon: LayoutDashboard, label: 'dashboard' },
    { to: '/app/habits', icon: CheckSquare, label: 'habits' },
    { to: '/app/routines', icon: ListTodo, label: 'routines' },
    { to: '/app/analytics', icon: LineChart, label: 'analytics' },
    { to: '/app/ai-coach', icon: MessageSquare, label: 'ai_coach' },
    { to: '/app/achievements', icon: Trophy, label: 'gamification' },
    { to: '/app/journal', icon: Book, label: 'journal' },
    { to: '/app/prayer-times', icon: Moon, label: 'prayer_times' },
    { to: '/app/nutrition', icon: Salad, label: 'Ovqatlanish' },
    { to: '/app/settings', icon: Settings, label: 'settings' },
  ];

  return (
    <div className="hidden md:flex flex-col w-64 bg-white/10 backdrop-blur-xl border-r border-white/10 h-screen p-4">
      <div className="flex items-center gap-3 px-2 mb-8">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center text-white font-bold">
          FL
        </div>
        <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-violet-400 to-fuchsia-400">
          FlowLife
        </span>
      </div>

      <nav className="flex-1 space-y-1">
        {links.map((link) => {
          const Icon = link.icon;
          return (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 ${
                  isActive 
                    ? 'bg-violet-500/20 text-violet-300 font-medium' 
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-white/5'
                }`
              }
            >
              <Icon size={20} />
              <span>{link.label.startsWith('/') ? link.label : t(link.label) || link.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <button 
        onClick={logout}
        className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-zinc-400 hover:text-red-400 hover:bg-red-500/10 transition-colors mt-auto"
      >
        <LogOut size={20} />
        <span>{t('logout')}</span>
      </button>
    </div>
  );
}
