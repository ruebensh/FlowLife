import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Sparkles, Activity, Brain, Trophy, Moon, ListTodo } from 'lucide-react';

export function Landing() {
  const features = [
    { icon: Activity, title: 'Habit Tracking', desc: 'Build lasting habits with completion rings and streaks.' },
    { icon: ListTodo, title: 'Routine Planner', desc: 'Structure your day with timed routines.' },
    { icon: Brain, title: 'AI Coach', desc: 'Get personalized advice and motivation from our AI.' },
    { icon: Trophy, title: 'Gamification', desc: 'Level up your life with XP and achievements.' },
    { icon: Sparkles, title: 'Analytics', desc: 'Visualize your progress with beautiful charts.' },
    { icon: Moon, title: 'Ramazon Mode', desc: 'Special features for the holy month.' },
  ];

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 selection:bg-violet-500/30">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-violet-900/40 via-zinc-950 to-zinc-950 -z-10" />
      
      <nav className="container mx-auto px-6 py-6 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-violet-500/20">
            FL
          </div>
          <span className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-violet-400 to-fuchsia-400">
            FlowLife
          </span>
        </div>
        <div className="flex gap-4">
          <Link to="/login" className="px-5 py-2.5 text-sm font-medium text-zinc-300 hover:text-white transition-colors">
            Log in
          </Link>
          <Link to="/register" className="px-5 py-2.5 text-sm font-medium bg-white text-zinc-900 rounded-full hover:bg-zinc-200 transition-colors shadow-lg shadow-white/10">
            Get Started
          </Link>
        </div>
      </nav>

      <main className="container mx-auto px-6 pt-20 pb-32">
        <div className="max-w-4xl mx-auto text-center">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-5xl md:text-7xl font-bold tracking-tight mb-8"
          >
            Master your life with <br className="hidden md:block" />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-violet-400 via-fuchsia-400 to-amber-400">
              intelligent routines
            </span>
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-lg md:text-xl text-zinc-400 mb-12 max-w-2xl mx-auto"
          >
            FlowLife combines the best of habit tracking, routine planning, and AI coaching into one beautiful, gamified platform.
          </motion.p>
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="flex flex-col sm:flex-row gap-4 justify-center"
          >
            <Link to="/register" className="px-8 py-4 text-lg font-medium bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white rounded-full hover:from-violet-500 hover:to-fuchsia-500 transition-all shadow-xl shadow-violet-500/25 hover:scale-105 active:scale-95">
              Start Your Journey
            </Link>
          </motion.div>
        </div>

        <div className="mt-32 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="p-6 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xl hover:bg-white/10 transition-colors group"
            >
              <div className="w-12 h-12 rounded-2xl bg-violet-500/20 flex items-center justify-center text-violet-400 mb-6 group-hover:scale-110 transition-transform">
                <feature.icon size={24} />
              </div>
              <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
              <p className="text-zinc-400 leading-relaxed">{feature.desc}</p>
            </motion.div>
          ))}
        </div>
      </main>
    </div>
  );
}
