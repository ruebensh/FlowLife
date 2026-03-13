import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Trophy, Star, Medal, Crown, Zap } from 'lucide-react';
import api from '../lib/api';

export function Achievements() {
  const [profile, setProfile] = useState<any>(null);

  useEffect(() => {
    api.get('/gamification/profile').then(res => setProfile(res.data)).catch(() => {});
  }, []);

  const badges = [
    { id: '7_day_streak', name: '7-Day Streak', desc: 'Completed a habit for 7 days straight', icon: Flame, color: 'text-orange-400', bg: 'bg-orange-500/20' },
    { id: '30_day_streak', name: '30-Day Streak', desc: 'Completed a habit for 30 days straight', icon: Star, color: 'text-yellow-400', bg: 'bg-yellow-500/20' },
    { id: 'early_bird', name: 'Early Bird', desc: 'Completed a morning routine before 7 AM', icon: Zap, color: 'text-blue-400', bg: 'bg-blue-500/20' },
    { id: 'perfect_week', name: 'Perfect Week', desc: 'Completed all habits for a full week', icon: Crown, color: 'text-amber-400', bg: 'bg-amber-500/20' },
    { id: 'master', name: 'Master', desc: 'Reached Level 50', icon: Medal, color: 'text-fuchsia-400', bg: 'bg-fuchsia-500/20' },
  ];

  if (!profile) return null;

  const xpForNextLevel = profile.level * 100;
  const progress = (profile.xp % 100) / 100 * 100;

  return (
    <div className="space-y-8">
      <header className="text-center mb-12">
        <motion.div 
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="w-24 h-24 mx-auto rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white shadow-xl shadow-amber-500/30 mb-6 relative"
        >
          <Trophy size={48} />
          <div className="absolute -bottom-2 -right-2 w-10 h-10 rounded-full bg-zinc-900 border-4 border-zinc-950 flex items-center justify-center text-sm font-bold text-white">
            {profile.level}
          </div>
        </motion.div>
        <h1 className="text-4xl font-bold text-white mb-2">Level {profile.level}</h1>
        <p className="text-zinc-400">{profile.xp} Total XP</p>
        
        <div className="max-w-md mx-auto mt-8">
          <div className="flex justify-between text-sm font-medium mb-2">
            <span className="text-zinc-400">Progress to Level {profile.level + 1}</span>
            <span className="text-amber-400">{profile.xp % 100} / 100 XP</span>
          </div>
          <div className="h-3 rounded-full bg-white/10 overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              className="h-full bg-gradient-to-r from-amber-400 to-orange-500"
            />
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {badges.map((badge, i) => {
          // Mock unlocked status for demo
          const isUnlocked = i < 2; 
          
          return (
            <motion.div 
              key={badge.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className={`p-6 rounded-3xl border backdrop-blur-xl transition-all ${
                isUnlocked 
                  ? 'bg-white/5 border-white/10 hover:bg-white/10' 
                  : 'bg-black/20 border-white/5 opacity-50 grayscale'
              }`}
            >
              <div className={`w-14 h-14 rounded-2xl ${badge.bg} ${badge.color} flex items-center justify-center mb-6`}>
                <badge.icon size={28} />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">{badge.name}</h3>
              <p className="text-zinc-400 text-sm leading-relaxed">{badge.desc}</p>
              
              {isUnlocked && (
                <div className="mt-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 text-amber-400 text-xs font-bold uppercase tracking-wider">
                  Unlocked
                </div>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

// Need to import Flame here since it's used in badges array
import { Flame } from 'lucide-react';
