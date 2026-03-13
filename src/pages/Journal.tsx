import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, Calendar, Smile, Frown, Meh, Heart, Zap, X } from 'lucide-react';
import api from '../lib/api';
import { format } from 'date-fns';

export function Journal() {
  const [entries, setEntries] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [newEntry, setNewEntry] = useState({ content: '', mood: 3 });
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchEntries();
  }, []);

  const fetchEntries = async () => {
    try {
      const res = await api.get('/journal');
      setEntries(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/journal', newEntry);
      setShowModal(false);
      setNewEntry({ content: '', mood: 3 });
      fetchEntries();
    } catch (error) {
      console.error(error);
    }
  };

  const moods = [
    { value: 1, icon: Frown, color: 'text-red-400', bg: 'bg-red-500/20' },
    { value: 2, icon: Meh, color: 'text-orange-400', bg: 'bg-orange-500/20' },
    { value: 3, icon: Smile, color: 'text-yellow-400', bg: 'bg-yellow-500/20' },
    { value: 4, icon: Zap, color: 'text-teal-400', bg: 'bg-teal-500/20' },
    { value: 5, icon: Heart, color: 'text-pink-400', bg: 'bg-pink-500/20' },
  ];

  const filteredEntries = entries.filter(e => e.content.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Journal</h1>
          <p className="text-zinc-400">Reflect on your day</p>
        </div>
        <div className="flex items-center gap-4 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
            <input 
              type="text" 
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search entries..."
              className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all backdrop-blur-xl"
            />
          </div>
          <button 
            onClick={() => setShowModal(true)}
            className="w-12 h-12 rounded-2xl bg-pink-600 hover:bg-pink-500 text-white flex items-center justify-center shadow-lg shadow-pink-500/25 transition-all hover:scale-105 active:scale-95 flex-shrink-0"
          >
            <Plus size={24} />
          </button>
        </div>
      </header>

      <div className="space-y-6">
        {filteredEntries.map((entry, i) => {
          const mood = moods.find(m => m.value === entry.mood) || moods[2];
          return (
            <motion.div 
              key={entry.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="p-6 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xl hover:bg-white/10 transition-colors"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3 text-zinc-400 font-medium">
                  <Calendar size={18} />
                  {format(new Date(entry.date), 'MMMM d, yyyy - h:mm a')}
                </div>
                <div className={`w-10 h-10 rounded-xl ${mood.bg} ${mood.color} flex items-center justify-center`}>
                  <mood.icon size={20} />
                </div>
              </div>
              <p className="text-zinc-200 leading-relaxed whitespace-pre-wrap">{entry.content}</p>
            </motion.div>
          );
        })}
        {filteredEntries.length === 0 && (
          <div className="text-center py-20 text-zinc-500">
            <Book size={48} className="mx-auto mb-4 opacity-20" />
            <p className="text-lg">No journal entries found.</p>
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-2xl bg-zinc-900 border border-white/10 rounded-3xl p-6 shadow-2xl"
          >
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-white">New Entry</h2>
              <button onClick={() => setShowModal(false)} className="p-2 rounded-full hover:bg-white/10 text-zinc-400 transition-colors">
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleCreate} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-zinc-400 mb-3">How are you feeling?</label>
                <div className="flex justify-between gap-2">
                  {moods.map(m => (
                    <button
                      key={m.value}
                      type="button"
                      onClick={() => setNewEntry({...newEntry, mood: m.value})}
                      className={`flex-1 py-4 rounded-2xl flex flex-col items-center gap-2 transition-all ${
                        newEntry.mood === m.value 
                          ? `${m.bg} ${m.color} ring-2 ring-${m.color.split('-')[1]}-500/50` 
                          : 'bg-white/5 text-zinc-500 hover:bg-white/10 hover:text-zinc-300'
                      }`}
                    >
                      <m.icon size={28} />
                    </button>
                  ))}
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-zinc-400 mb-2">What's on your mind?</label>
                <textarea 
                  required
                  value={newEntry.content}
                  onChange={e => setNewEntry({...newEntry, content: e.target.value})}
                  className="w-full h-48 bg-black/20 border border-white/10 rounded-2xl py-4 px-5 text-white placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-pink-500 transition-all resize-none"
                  placeholder="Today I..."
                />
              </div>

              <button 
                type="submit" 
                className="w-full py-4 rounded-2xl bg-gradient-to-r from-pink-600 to-rose-600 text-white font-medium hover:from-pink-500 hover:to-rose-500 transition-all shadow-lg shadow-pink-500/25 active:scale-[0.98]"
              >
                Save Entry
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}

import { Book } from 'lucide-react';
