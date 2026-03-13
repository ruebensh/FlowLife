import { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Bell, Globe, Moon, Shield, LogOut, ChevronRight } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';
import { useTranslation } from 'react-i18next';

export function Settings() {
  const { t, i18n } = useTranslation();
  const user = useAuthStore(state => state.user);
  const logout = useAuthStore(state => state.logout);
  const [lang, setLang] = useState(i18n.language);

  const handleLangChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newLang = e.target.value;
    setLang(newLang);
    i18n.changeLanguage(newLang);
  };

  const sections = [
    {
      title: 'Account',
      items: [
        { icon: User, label: 'Profile Information', value: user?.name },
        { icon: Shield, label: 'Security & Password', value: 'Updated 2m ago' },
      ]
    },
    {
      title: 'Preferences',
      items: [
        { icon: Bell, label: 'Notifications', value: 'Enabled' },
        { icon: Globe, label: 'Language', value: lang === 'en' ? 'English' : 'O\'zbekcha', isSelect: true },
        { icon: Moon, label: 'Theme', value: 'Dark Mode' },
      ]
    }
  ];

  return (
    <div className="space-y-8 max-w-3xl mx-auto">
      <header>
        <h1 className="text-3xl font-bold text-white mb-2">Settings</h1>
        <p className="text-zinc-400">Manage your account and preferences</p>
      </header>

      <div className="p-6 rounded-3xl bg-gradient-to-r from-violet-600/20 to-fuchsia-600/20 border border-violet-500/30 backdrop-blur-xl flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center text-white font-bold text-2xl shadow-lg shadow-violet-500/20">
            {user?.name?.charAt(0) || 'U'}
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">{user?.name}</h2>
            <p className="text-zinc-400">{user?.email}</p>
          </div>
        </div>
        <div className="px-4 py-2 rounded-full bg-white/10 text-white text-sm font-medium border border-white/10">
          Free Plan
        </div>
      </div>

      <div className="space-y-6">
        {sections.map((section, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="p-6 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xl"
          >
            <h3 className="text-lg font-bold text-white mb-4">{section.title}</h3>
            <div className="space-y-2">
              {section.items.map((item, j) => (
                <div key={j} className="flex items-center justify-between p-4 rounded-2xl hover:bg-white/5 transition-colors cursor-pointer group">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-black/20 text-zinc-400 flex items-center justify-center group-hover:text-violet-400 group-hover:bg-violet-500/10 transition-colors">
                      <item.icon size={20} />
                    </div>
                    <span className="text-zinc-200 font-medium">{item.label}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    {item.isSelect ? (
                      <select 
                        value={lang}
                        onChange={handleLangChange}
                        className="bg-transparent text-zinc-400 focus:outline-none focus:ring-0 appearance-none text-right font-medium cursor-pointer hover:text-white transition-colors"
                      >
                        <option value="en" className="bg-zinc-900">English</option>
                        <option value="uz" className="bg-zinc-900">O'zbekcha</option>
                      </select>
                    ) : (
                      <span className="text-zinc-500 font-medium">{item.value}</span>
                    )}
                    <ChevronRight size={18} className="text-zinc-600 group-hover:text-zinc-400 transition-colors" />
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        ))}
      </div>

      <button 
        onClick={logout}
        className="w-full p-6 rounded-3xl bg-red-500/10 border border-red-500/20 text-red-400 font-bold hover:bg-red-500/20 transition-colors flex items-center justify-center gap-3"
      >
        <LogOut size={20} />
        Log Out
      </button>
    </div>
  );
}
