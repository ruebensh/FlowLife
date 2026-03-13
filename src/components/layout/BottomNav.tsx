import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { 
  LayoutDashboard, 
  CheckSquare, 
  ListTodo, 
  MessageSquare, 
  Leaf,
  Loader,
  Trophy,
  Moon,
  Menu
} from 'lucide-react';

export function BottomNav() {
  const { t } = useTranslation();

  const links = [
    { to: '/app/dashboard', icon: LayoutDashboard, label: 'dashboard' },
    { to: '/app/habits', icon: CheckSquare, label: 'habits' },
    { to: '/app/routines', icon: ListTodo, label: 'routines' },
    { to: '/app/ai-coach', icon: MessageSquare, label: 'ai_coach' },
    { to: '/app/nutrition', icon: Leaf, label: 'Nutrition' },
    { to: '/app/analytics', icon: Loader, label: 'analytics' },
    { to: '/app/prayer-times', icon: Moon, label: 'prayer_times' },
    { to: '/app/achievements', icon: Trophy, label: 'achievements' },
    { to: '/app/settings', icon: Menu, label: 'settings' },
  ];

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 bg-zinc-900/80 backdrop-blur-xl border-t border-white/10 p-2 z-50">
      <nav className="flex justify-around items-center">
        {links.map((link) => {
          const Icon = link.icon;
          return (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `group flex flex-col items-center gap-1 p-2 rounded-xl transition-all duration-200 ${
                  isActive 
                    ? 'text-violet-400 active' 
                    : 'text-zinc-500 hover:text-zinc-300'
                }`
              }
            >
              <Icon size={24} className="group-[.active]:scale-110 transition-transform" />
              <span className="text-[10px] font-medium">{t(link.label)}</span>
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
}
