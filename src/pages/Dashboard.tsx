import { useEffect, useState } from 'react';
import { useAuthStore } from '../store/useAuthStore';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import api from '../lib/api';
import { Trophy, Flame, Target, Sparkles } from 'lucide-react';

export function Dashboard() {
  const { t } = useTranslation();
  const user = useAuthStore(state => state.user);
  const [quote, setQuote] = useState('');
  const [profile, setProfile] = useState<any>(null);
  const [habits, setHabits] = useState<any[]>([]);

  useEffect(() => {
    api.get('/ai/quote').then(res => setQuote(res.data.quote)).catch(() => {});
    api.get('/gamification/profile').then(res => setProfile(res.data)).catch(() => {});
    api.get('/habits').then(res => setHabits(res.data)).catch(() => {});
  }, []);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const completedToday = habits.filter(h => 
    h.completions.some((c: any) => new Date(c.date).getTime() === today.getTime())
  ).length;

  const progress = habits.length > 0 ? (completedToday / habits.length) * 100 : 0;

  return (
    <div className="space-y-8">
      <header className="flex justify-between items-end">
        <div>
          <p className="text-zinc-400 font-medium mb-1">{format(new Date(), 'EEEE, MMMM d')}</p>
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-zinc-400">
            {t('welcome', { name: user?.name?.split(' ')[0] || 'User' })}
          </h1>
        </div>
        {profile && (
          <div className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-2xl p-3 backdrop-blur-md">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center text-amber-400">
              <Trophy size={20} />
            </div>
            <div>
              <p className="text-xs text-zinc-400 font-medium uppercase tracking-wider">Level {profile.level}</p>
              <p className="text-sm font-bold text-amber-400">{profile.xp} XP</p>
            </div>
          </div>
        )}
      </header>

      {quote && (
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-6 rounded-3xl bg-gradient-to-r from-violet-500/10 to-fuchsia-500/10 border border-violet-500/20 relative overflow-hidden"
        >
          <Sparkles className="absolute top-4 right-4 text-violet-400/30" size={40} />
          <p className="text-lg font-medium text-violet-200 italic relative z-10">"{quote}"</p>
          <p className="text-sm text-violet-400 mt-2 font-medium">— FlowLife AI</p>
        </motion.div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-6 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xl">
          <div className="flex items-center gap-3 mb-6">
            <Target className="text-teal-400" />
            <h2 className="text-xl font-semibold">Today's Progress</h2>
          </div>
          
          <div className="flex items-center justify-center py-4">
            <div className="relative w-40 h-40 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90">
                <circle cx="80" cy="80" r="70" className="stroke-zinc-800" strokeWidth="12" fill="none" />
                <circle 
                  cx="80" cy="80" r="70" 
                  className="stroke-teal-500 transition-all duration-1000 ease-out" 
                  strokeWidth="12" 
                  fill="none" 
                  strokeDasharray="439.8" 
                  strokeDashoffset={439.8 - (439.8 * progress) / 100}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute text-center">
                <span className="text-3xl font-bold">{completedToday}</span>
                <span className="text-zinc-500 text-xl">/{habits.length}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="p-6 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xl">
          <div className="flex items-center gap-3 mb-6">
            <Flame className="text-orange-400" />
            <h2 className="text-xl font-semibold">Active Habits</h2>
          </div>
          
          <div className="space-y-3">
            {habits.slice(0, 4).map(habit => {
              const isDone = habit.completions.some((c: any) => new Date(c.date).getTime() === today.getTime());
              return (
                <div key={habit.id} className="flex items-center justify-between p-3 rounded-xl bg-black/20 border border-white/5">
                  <div className="flex items-center gap-3">
                    <div className={`w-3 h-3 rounded-full ${isDone ? 'bg-teal-500 shadow-[0_0_10px_rgba(20,184,166,0.5)]' : 'bg-zinc-700'}`} />
                    <span className={isDone ? 'text-zinc-400 line-through' : 'text-zinc-200'}>{habit.name}</span>
                  </div>
                  <div className="flex items-center gap-1 text-orange-400 text-sm font-medium">
                    <Flame size={14} />
                    {habit.streak}
                  </div>
                </div>
              );
            })}
            {habits.length === 0 && (
              <p className="text-zinc-500 text-center py-4">No habits created yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
