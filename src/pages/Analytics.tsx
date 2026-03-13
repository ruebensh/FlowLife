import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Brain, TrendingUp, AlertCircle, CheckCircle, Lightbulb, RefreshCw, Star, Flame, Target, Activity } from 'lucide-react';
import api from '../lib/api';

interface Insight {
  type: 'success' | 'warning' | 'tip';
  title: string;
  description: string;
  metric?: string;
}

interface AIData {
  overallScore: number;
  weeklyRate: number;
  summary: string;
  insights: Insight[];
  lifeBalance: Record<string, number>;
  bestDay: string;
  weakestHabit: string;
  topRecommendation: string;
  rawStats: {
    totalHabits: number;
    totalRoutines: number;
    weeklyCompletionRate: string;
    habitCompletionsLast30Days: number;
    currentLevel: number;
    totalXP: number;
    avgMood: string;
    journalEntriesLast30Days: number;
    topStreaks: string[];
    completionsByDay: Record<string, number>;
  };
}

export function Analytics() {
  const [data, setData] = useState<AIData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchInsights = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const res = await api.get('/analytics/ai-insights');
      setData(res.data);
    } catch (error) {
      console.error('Failed to fetch insights:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { fetchInsights(); }, []);

  const insightIcon = (type: string) => {
    if (type === 'success') return <CheckCircle size={18} className="text-emerald-400" />;
    if (type === 'warning') return <AlertCircle size={18} className="text-amber-400" />;
    return <Lightbulb size={18} className="text-violet-400" />;
  };

  const insightBg = (type: string) => {
    if (type === 'success') return 'bg-emerald-500/10 border-emerald-500/20';
    if (type === 'warning') return 'bg-amber-500/10 border-amber-500/20';
    return 'bg-violet-500/10 border-violet-500/20';
  };

  const scoreColor = (score: number) => {
    if (score >= 80) return 'text-emerald-400';
    if (score >= 60) return 'text-amber-400';
    return 'text-red-400';
  };

  const days = ['Dushanba','Seshanba','Chorshanba','Payshanba','Juma','Shanba','Yakshanba'];

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-4">
        <div className="w-16 h-16 rounded-2xl bg-violet-500/20 flex items-center justify-center">
          <Brain size={32} className="text-violet-400 animate-pulse" />
        </div>
        <p className="text-zinc-400">AI ma'lumotlaringizni tahlil qilmoqda...</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-4">
        <p className="text-zinc-400">Ma'lumot yuklanmadi. Qayta urinib ko'ring.</p>
        <button onClick={() => fetchInsights()} className="px-4 py-2 bg-violet-600 text-white rounded-xl text-sm">Qayta yuklash</button>
      </div>
    );
  }

  const maxDay = data.rawStats?.completionsByDay
    ? Math.max(...Object.values(data.rawStats.completionsByDay), 1)
    : 1;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-white">Analytics</h1>
          <p className="text-zinc-400 mt-1">AI tomonidan tahlil qilingan</p>
        </div>
        <button
          onClick={() => fetchInsights(true)}
          disabled={refreshing}
          className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-zinc-300 hover:bg-white/10 transition-colors text-sm"
        >
          <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} />
          Yangilash
        </button>
      </div>

      {/* Overall Score */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-6 rounded-3xl bg-gradient-to-br from-violet-500/20 to-fuchsia-500/10 border border-violet-500/30 backdrop-blur-xl"
      >
        <div className="flex items-center gap-4 mb-4">
          <div className="w-12 h-12 rounded-2xl bg-violet-500/20 flex items-center justify-center">
            <Brain size={24} className="text-violet-400" />
          </div>
          <div>
            <p className="text-zinc-400 text-sm">AI umumiy baho</p>
            <p className={`text-4xl font-bold ${scoreColor(data.overallScore)}`}>
              {data.overallScore}<span className="text-xl text-zinc-500">/100</span>
            </p>
          </div>
        </div>
        <p className="text-zinc-300 leading-relaxed">{data.summary}</p>
        {data.topRecommendation && (
          <div className="mt-4 p-3 bg-violet-500/10 rounded-2xl border border-violet-500/20">
            <p className="text-violet-300 text-sm font-medium flex items-center gap-2">
              <Star size={14} /> Bu haftaning asosiy vazifasi
            </p>
            <p className="text-zinc-300 text-sm mt-1">{data.topRecommendation}</p>
          </div>
        )}
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Haftalik bajarish', value: data.rawStats?.weeklyCompletionRate || '0%', icon: <Target size={18} />, color: 'text-violet-400' },
          { label: 'Jami odatlar', value: data.rawStats?.totalHabits || 0, icon: <CheckCircle size={18} />, color: 'text-emerald-400' },
          { label: 'Daraja', value: `Lv ${data.rawStats?.currentLevel || 1}`, icon: <TrendingUp size={18} />, color: 'text-amber-400' },
          { label: "O'rtacha kayfiyat", value: data.rawStats?.avgMood || 'N/A', icon: <Activity size={18} />, color: 'text-pink-400' },
        ].map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="p-4 rounded-2xl bg-white/5 border border-white/10"
          >
            <div className={`${stat.color} mb-2`}>{stat.icon}</div>
            <p className="text-2xl font-bold text-white">{stat.value}</p>
            <p className="text-zinc-500 text-xs mt-1">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      {/* AI Insights */}
      {data.insights?.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
            <Brain size={20} className="text-violet-400" /> AI tavsiyalar
          </h2>
          <div className="space-y-3">
            {data.insights.map((insight, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.07 }}
                className={`p-4 rounded-2xl border ${insightBg(insight.type)} flex items-start gap-3`}
              >
                <div className="mt-0.5">{insightIcon(insight.type)}</div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <p className="text-white font-medium text-sm">{insight.title}</p>
                    {insight.metric && (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-white/10 text-zinc-300">{insight.metric}</span>
                    )}
                  </div>
                  <p className="text-zinc-400 text-sm mt-1">{insight.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Life Balance */}
      {data.lifeBalance && (
        <div className="p-6 rounded-3xl bg-white/5 border border-white/10">
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Activity size={20} className="text-teal-400" /> Hayot balansi
          </h2>
          <div className="space-y-3">
            {Object.entries(data.lifeBalance).map(([key, val]) => (
              <div key={key}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-zinc-400">{key}</span>
                  <span className="text-zinc-300 font-medium">{val}%</span>
                </div>
                <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${val}%` }}
                    transition={{ duration: 0.8, delay: 0.2 }}
                    className="h-full rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Weekly Chart */}
      {data.rawStats?.completionsByDay && (
        <div className="p-6 rounded-3xl bg-white/5 border border-white/10">
          <h2 className="text-lg font-semibold text-white mb-2 flex items-center gap-2">
            <Flame size={20} className="text-amber-400" /> Haftalik faollik
          </h2>
          {data.bestDay && (
            <p className="text-zinc-500 text-sm mb-4">Eng faol kuningiz: <span className="text-amber-400">{data.bestDay}</span></p>
          )}
          <div className="flex items-end gap-2 h-24">
            {days.map((day) => {
              const val = data.rawStats.completionsByDay[day] || 0;
              const height = maxDay > 0 ? Math.max((val / maxDay) * 88, val > 0 ? 8 : 0) : 0;
              return (
                <div key={day} className="flex-1 flex flex-col items-center gap-1">
                  <div
                    className="w-full rounded-t-lg transition-all"
                    style={{
                      height: `${height}px`,
                      background: val > 0 ? 'linear-gradient(to top, #7c3aed, #a855f7)' : 'rgba(255,255,255,0.05)'
                    }}
                  />
                  <span className="text-zinc-600 text-xs">{day.slice(0,2)}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Top Streaks */}
      {data.rawStats?.topStreaks?.length > 0 && (
        <div className="p-6 rounded-3xl bg-white/5 border border-white/10">
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Flame size={20} className="text-orange-400" /> Top streaklar
          </h2>
          <div className="space-y-2">
            {data.rawStats.topStreaks.map((s, i) => (
              <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-white/5">
                <span className="text-orange-400 font-bold text-lg">#{i + 1}</span>
                <span className="text-zinc-300 text-sm">{s}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}