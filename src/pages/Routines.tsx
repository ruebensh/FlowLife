import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Play, CheckCircle, Clock, X } from 'lucide-react';
import api from '../lib/api';

export function Routines() {
  const [routines, setRoutines] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [newRoutine, setNewRoutine] = useState({ name: '', type: 'morning', tasks: [{ name: '', duration: 5 }] });

  useEffect(() => {
    fetchRoutines();
  }, []);

  const fetchRoutines = async () => {
    try {
      const res = await api.get('/routines');
      setRoutines(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/routines', newRoutine);
      setShowModal(false);
      setNewRoutine({ name: '', type: 'morning', tasks: [{ name: '', duration: 5 }] });
      fetchRoutines();
    } catch (error) {
      console.error(error);
    }
  };

  const addTask = () => {
    setNewRoutine({ ...newRoutine, tasks: [...newRoutine.tasks, { name: '', duration: 5 }] });
  };

  const updateTask = (index: number, field: string, value: any) => {
    const updatedTasks = [...newRoutine.tasks];
    updatedTasks[index] = { ...updatedTasks[index], [field]: value };
    setNewRoutine({ ...newRoutine, tasks: updatedTasks });
  };

  const removeTask = (index: number) => {
    const updatedTasks = newRoutine.tasks.filter((_, i) => i !== index);
    setNewRoutine({ ...newRoutine, tasks: updatedTasks });
  };

  const completeRoutine = async (id: string) => {
    try {
      await api.post(`/routines/${id}/complete`, { date: new Date().toISOString() });
      fetchRoutines();
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="space-y-8">
      <header className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Routines</h1>
          <p className="text-zinc-400">Structure your day</p>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          className="w-12 h-12 rounded-2xl bg-fuchsia-600 hover:bg-fuchsia-500 text-white flex items-center justify-center shadow-lg shadow-fuchsia-500/25 transition-all hover:scale-105 active:scale-95"
        >
          <Plus size={24} />
        </button>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {routines.map((routine) => {
          const isDoneToday = routine.completions.some((c: any) => {
            const d = new Date(c.date);
            const today = new Date();
            return d.getDate() === today.getDate() && d.getMonth() === today.getMonth() && d.getFullYear() === today.getFullYear();
          });

          return (
            <motion.div 
              key={routine.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-6 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xl hover:bg-white/10 transition-colors"
            >
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h3 className="text-xl font-bold text-white mb-2">{routine.name}</h3>
                  <div className="flex items-center gap-3 text-sm font-medium">
                    <span className="px-3 py-1 rounded-full bg-white/10 text-zinc-300 capitalize">
                      {routine.type}
                    </span>
                    <span className="flex items-center gap-1.5 text-zinc-400">
                      <Clock size={16} />
                      {routine.totalTime} min
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => completeRoutine(routine.id)}
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${
                    isDoneToday 
                      ? 'bg-teal-500 text-white shadow-lg shadow-teal-500/25' 
                      : 'bg-white/10 text-zinc-400 hover:bg-white/20 hover:text-white'
                  }`}
                >
                  {isDoneToday ? <CheckCircle size={24} /> : <Play size={24} className="ml-1" />}
                </button>
              </div>

              <div className="space-y-3 mt-6 border-t border-white/10 pt-6">
                {routine.tasks.map((task: any, idx: number) => (
                  <div key={task.id} className="flex items-center justify-between p-3 rounded-xl bg-black/20 border border-white/5">
                    <div className="flex items-center gap-3">
                      <div className="w-6 h-6 rounded-full bg-zinc-800 text-zinc-400 flex items-center justify-center text-xs font-bold">
                        {idx + 1}
                      </div>
                      <span className="text-zinc-200">{task.name}</span>
                    </div>
                    <span className="text-zinc-500 text-sm font-medium">{task.duration}m</span>
                  </div>
                ))}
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
            className="w-full max-w-lg bg-zinc-900 border border-white/10 rounded-3xl p-6 shadow-2xl max-h-[90vh] overflow-y-auto"
          >
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-white">New Routine</h2>
              <button onClick={() => setShowModal(false)} className="p-2 rounded-full hover:bg-white/10 text-zinc-400 transition-colors">
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleCreate} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-zinc-400 mb-2">Name</label>
                <input 
                  type="text" 
                  required
                  value={newRoutine.name}
                  onChange={e => setNewRoutine({...newRoutine, name: e.target.value})}
                  className="w-full bg-black/20 border border-white/10 rounded-xl py-3 px-4 text-white placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-fuchsia-500 transition-all"
                  placeholder="Morning Miracle"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-zinc-400 mb-2">Type</label>
                <select 
                  value={newRoutine.type}
                  onChange={e => setNewRoutine({...newRoutine, type: e.target.value})}
                  className="w-full bg-black/20 border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:ring-2 focus:ring-fuchsia-500 transition-all appearance-none"
                >
                  <option value="morning">Morning</option>
                  <option value="afternoon">Afternoon</option>
                  <option value="evening">Evening</option>
                </select>
              </div>

              <div>
                <div className="flex justify-between items-center mb-4">
                  <label className="block text-sm font-medium text-zinc-400">Tasks</label>
                  <button type="button" onClick={addTask} className="text-sm text-fuchsia-400 hover:text-fuchsia-300 font-medium">
                    + Add Task
                  </button>
                </div>
                
                <div className="space-y-3">
                  {newRoutine.tasks.map((task, index) => (
                    <div key={index} className="flex gap-3 items-center">
                      <input 
                        type="text" 
                        required
                        value={task.name}
                        onChange={e => updateTask(index, 'name', e.target.value)}
                        className="flex-1 bg-black/20 border border-white/10 rounded-xl py-2.5 px-4 text-white placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-fuchsia-500 transition-all"
                        placeholder="Task name"
                      />
                      <input 
                        type="number" 
                        required
                        min="1"
                        value={task.duration}
                        onChange={e => updateTask(index, 'duration', parseInt(e.target.value))}
                        className="w-20 bg-black/20 border border-white/10 rounded-xl py-2.5 px-4 text-white placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-fuchsia-500 transition-all"
                        placeholder="Min"
                      />
                      {newRoutine.tasks.length > 1 && (
                        <button type="button" onClick={() => removeTask(index)} className="p-2 text-red-400 hover:bg-red-500/10 rounded-xl transition-colors">
                          <X size={20} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <button 
                type="submit" 
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-fuchsia-600 to-pink-600 text-white font-medium hover:from-fuchsia-500 hover:to-pink-500 transition-all shadow-lg shadow-fuchsia-500/25 active:scale-[0.98] mt-8"
              >
                Create Routine
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
