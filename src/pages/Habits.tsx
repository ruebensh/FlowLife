import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Check, X, Flame, Search } from 'lucide-react';
import api from '../lib/api';
import { format } from 'date-fns';

export function Habits() {
  const [habits, setHabits] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [newHabit, setNewHabit] = useState({ name: '', category: 'Health', color: '#8b5cf6' });

  useEffect(() => {
    fetchHabits();
  }, []);

  const fetchHabits = async () => {
    try {
      const res = await api.get('/habits');
      setHabits(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/habits', newHabit);
      setShowModal(false);
      setNewHabit({ name: '', category: 'Health', color: '#8b5cf6' });
      fetchHabits();
    } catch (error) {
      console.error(error);
    }
  };

  const toggleCompletion = async (id: string, date: Date) => {
    try {
      await api.post(`/habits/${id}/complete`, { date: date.toISOString() });
      fetchHabits();
    } catch (error) {
      console.error(error);
    }
  };

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return (
    <div className="space-y-8">
      <header className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Habits</h1>
          <p className="text-zinc-400">Track your daily progress</p>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          className="w-12 h-12 rounded-2xl bg-violet-600 hover:bg-violet-500 text-white flex items-center justify-center shadow-lg shadow-violet-500/25 transition-all hover:scale-105 active:scale-95"
        >
          <Plus size={24} />
        </button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {habits.map((habit) => {
          const isDoneToday = habit.completions.some((c: any) => new Date(c.date).getTime() === today.getTime());
          
          return (
            <motion.div 
              key={habit.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="p-5 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xl hover:bg-white/10 transition-colors group relative overflow-hidden"
            >
              <div 
                className="absolute top-0 left-0 w-1 h-full" 
                style={{ backgroundColor: habit.color || '#8b5cf6' }} 
              />
              
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-white mb-1">{habit.name}</h3>
                  <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-white/10 text-zinc-300">
                    {habit.category}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 bg-orange-500/10 text-orange-400 px-2.5 py-1 rounded-full text-sm font-medium">
                  <Flame size={14} />
                  {habit.streak}
                </div>
              </div>

              <div className="flex justify-between items-center mt-6">
                <div className="flex gap-2">
                  {[...Array(5)].map((_, i) => {
                    const d = new Date(today);
                    d.setDate(d.getDate() - (4 - i));
                    const isDone = habit.completions.some((c: any) => new Date(c.date).getTime() === d.getTime());
                    return (
                      <div 
                        key={i} 
                        className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] ${
                          isDone ? 'bg-teal-500/20 text-teal-400 border border-teal-500/50' : 'bg-black/20 text-zinc-600 border border-white/5'
                        }`}
                      >
                        {format(d, 'd')}
                      </div>
                    );
                  })}
                </div>
                
                <button
                  onClick={() => toggleCompletion(habit.id, today)}
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${
                    isDoneToday 
                      ? 'bg-teal-500 text-white shadow-lg shadow-teal-500/25' 
                      : 'bg-white/10 text-zinc-400 hover:bg-white/20 hover:text-white'
                  }`}
                >
                  <Check size={24} />
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md bg-zinc-900 border border-white/10 rounded-3xl p-6 shadow-2xl"
          >
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-white">New Habit</h2>
              <button onClick={() => setShowModal(false)} className="p-2 rounded-full hover:bg-white/10 text-zinc-400 transition-colors">
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleCreate} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-zinc-400 mb-2">Name</label>
                <input 
                  type="text" 
                  required
                  value={newHabit.name}
                  onChange={e => setNewHabit({...newHabit, name: e.target.value})}
                  className="w-full bg-black/20 border border-white/10 rounded-xl py-3 px-4 text-white placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all"
                  placeholder="Read 10 pages"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-zinc-400 mb-2">Category</label>
                <select 
                  value={newHabit.category}
                  onChange={e => setNewHabit({...newHabit, category: e.target.value})}
                  className="w-full bg-black/20 border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all appearance-none"
                >
                  <option value="Health">Health</option>
                  <option value="Study">Study</option>
                  <option value="Finance">Finance</option>
                  <option value="Mindfulness">Mindfulness</option>
                  <option value="Sport">Sport</option>
                  <option value="Custom">Custom</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-zinc-400 mb-2">Color</label>
                <div className="flex gap-3">
                  {['#8b5cf6', '#14b8a6', '#f59e0b', '#ef4444', '#3b82f6', '#ec4899'].map(color => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setNewHabit({...newHabit, color})}
                      className={`w-8 h-8 rounded-full transition-transform ${newHabit.color === color ? 'scale-125 ring-2 ring-white/50 ring-offset-2 ring-offset-zinc-900' : 'hover:scale-110'}`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>

              <button 
                type="submit" 
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white font-medium hover:from-violet-500 hover:to-fuchsia-500 transition-all shadow-lg shadow-violet-500/25 active:scale-[0.98] mt-8"
              >
                Create Habit
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
