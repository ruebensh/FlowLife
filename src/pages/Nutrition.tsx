import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Salad, ChefHat, Calendar, MessageSquare,
  Flame, Beef, Wheat, Droplets, Clock,
  ChevronDown, ChevronUp, Sparkles, Send,
  RefreshCw, Loader2, Apple
} from 'lucide-react';
import api from '../lib/api';
import { useAuthStore } from '../store/useAuthStore';

type Tab = 'recipes' | 'mealplan' | 'ask';

interface Recipe {
  name: string; emoji: string; time: string; difficulty: string;
  calories: number; protein: number; carbs: number; fat: number;
  ingredients: string[]; steps: string[]; benefits: string; tags: string[];
}

interface MealItem { name: string; calories: number; time: string; emoji: string; }
interface MealPlan {
  totalCalories: number; water: string; tips: string[];
  meals: { breakfast: MealItem; morningSnack: MealItem; lunch: MealItem; afternoonSnack: MealItem; dinner: MealItem; };
}

const GOALS = [
  { id: 'lose', label: 'Vazn yo\'qotish', emoji: '⚡' },
  { id: 'gain', label: 'Vazn olish', emoji: '💪' },
  { id: 'health', label: 'Sog\'lom yashash', emoji: '🌱' },
  { id: 'muscle', label: 'Mushak qurish', emoji: '🏋️' },
];

const DIETS = [
  { id: 'regular', label: 'Oddiy' },
  { id: 'vegetarian', label: 'Vegetarian' },
  { id: 'vegan', label: 'Vegan' },
  { id: 'keto', label: 'Keto' },
  { id: 'lowcarb', label: 'Low-Carb' },
];

const MEAL_TYPES = [
  { id: 'breakfast', label: 'Nonushta', emoji: '🍳' },
  { id: 'lunch', label: 'Tushlik', emoji: '🍱' },
  { id: 'dinner', label: 'Kechki ovqat', emoji: '🥗' },
  { id: 'snack', label: 'Snack', emoji: '🍎' },
  { id: 'any', label: 'Barchasi', emoji: '🍽️' },
];

function MacroBadge({ icon, label, value, color }: any) {
  return (
    <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl ${color} text-sm font-medium`}>
      {icon}
      <span>{value}g {label}</span>
    </div>
  );
}

function RecipeCard({ recipe }: { recipe: Recipe }) {
  const [open, setOpen] = useState(false);
  const diffColor = recipe.difficulty === 'Oson' || recipe.difficulty === 'Easy'
    ? 'text-emerald-400' : recipe.difficulty === 'Qiyin' || recipe.difficulty === 'Hard'
    ? 'text-red-400' : 'text-amber-400';

  return (
    <motion.div
      layout
      className="rounded-3xl bg-white/5 border border-white/10 overflow-hidden hover:border-green-500/30 transition-colors"
    >
      <div className="p-5">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <span className="text-4xl">{recipe.emoji}</span>
            <div>
              <h3 className="text-white font-bold text-lg leading-tight">{recipe.name}</h3>
              <div className="flex items-center gap-3 mt-1">
                <span className="flex items-center gap-1 text-zinc-500 text-xs">
                  <Clock size={12} /> {recipe.time}
                </span>
                <span className={`text-xs font-medium ${diffColor}`}>{recipe.difficulty}</span>
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="flex items-center gap-1 text-orange-400 font-bold">
              <Flame size={16} />
              <span>{recipe.calories}</span>
            </div>
            <span className="text-zinc-500 text-xs">kcal</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-3">
          <MacroBadge icon={<Beef size={12} />} label="protein" value={recipe.protein} color="bg-red-500/10 text-red-400" />
          <MacroBadge icon={<Wheat size={12} />} label="carbs" value={recipe.carbs} color="bg-amber-500/10 text-amber-400" />
          <MacroBadge icon={<Droplets size={12} />} label="yog'" value={recipe.fat} color="bg-blue-500/10 text-blue-400" />
        </div>

        {recipe.tags?.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {recipe.tags.map((t, i) => (
              <span key={i} className="px-2 py-0.5 rounded-full bg-green-500/10 text-green-400 text-xs">{t}</span>
            ))}
          </div>
        )}

        <p className="text-zinc-400 text-sm leading-relaxed">{recipe.benefits}</p>

        <button
          onClick={() => setOpen(!open)}
          className="mt-3 flex items-center gap-2 text-green-400 text-sm font-medium hover:text-green-300 transition-colors"
        >
          {open ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          {open ? 'Yopish' : 'Tayyorlash usuli'}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-white/10"
          >
            <div className="p-5 grid md:grid-cols-2 gap-5">
              <div>
                <h4 className="text-zinc-300 font-semibold text-sm mb-2 flex items-center gap-2">
                  <Apple size={14} className="text-green-400" /> Mahsulotlar
                </h4>
                <ul className="space-y-1">
                  {recipe.ingredients.map((ing, i) => (
                    <li key={i} className="text-zinc-400 text-sm flex items-start gap-2">
                      <span className="text-green-500 mt-1">•</span> {ing}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="text-zinc-300 font-semibold text-sm mb-2 flex items-center gap-2">
                  <ChefHat size={14} className="text-amber-400" /> Tayyorlash
                </h4>
                <ol className="space-y-2">
                  {recipe.steps.map((step, i) => (
                    <li key={i} className="text-zinc-400 text-sm flex gap-2">
                      <span className="text-amber-400 font-bold shrink-0">{i + 1}.</span> {step}
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export function Nutrition() {
  const [tab, setTab] = useState<Tab>('recipes');
  const token = useAuthStore(s => s.token);

  // Recipes state
  const [goal, setGoal] = useState('health');
  const [diet, setDiet] = useState('regular');
  const [mealType, setMealType] = useState('any');
  const [ingredients, setIngredients] = useState('');
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [recipeLoading, setRecipeLoading] = useState(false);

  // Meal plan state
  const [calories, setCalories] = useState(2000);
  const [planGoal, setPlanGoal] = useState('health');
  const [planDiet, setPlanDiet] = useState('regular');
  const [mealPlan, setMealPlan] = useState<MealPlan | null>(null);
  const [planLoading, setPlanLoading] = useState(false);

  // Ask state
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [askLoading, setAskLoading] = useState(false);

  const fetchRecipes = async () => {
    setRecipeLoading(true);
    setRecipes([]);
    try {
      const res = await api.post('/nutrition/recipes', { goal, diet, mealType, ingredients, language: 'uz' });
      setRecipes(res.data.recipes || []);
    } catch (e) {
      console.error(e);
    } finally {
      setRecipeLoading(false);
    }
  };

  const fetchMealPlan = async () => {
    setPlanLoading(true);
    setMealPlan(null);
    try {
      const res = await api.post('/nutrition/meal-plan', { calories, goal: planGoal, diet: planDiet });
      setMealPlan(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setPlanLoading(false);
    }
  };

  const askNutritionist = async () => {
    if (!question.trim()) return;
    setAskLoading(true);
    setAnswer('');
    try {
      const response = await fetch('/api/nutrition/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ question }),
      });
      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      while (reader) {
        const { done, value } = await reader.read();
        if (done) break;
        const lines = decoder.decode(value).split('\n');
        for (const line of lines) {
          if (line.startsWith('data: ') && line !== 'data: [DONE]') {
            try {
              const d = JSON.parse(line.slice(6));
              setAnswer(prev => prev + d.text);
            } catch {}
          }
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setAskLoading(false);
    }
  };

  const mealLabels: Record<string, string> = {
    breakfast: '🍳 Nonushta', morningSnack: '🍎 Ertalabki snack',
    lunch: '🍱 Tushlik', afternoonSnack: '🥜 Tushdan keyingi snack', dinner: '🥗 Kechki ovqat'
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-lg shadow-green-500/20">
          <Salad size={24} className="text-white" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-white">Ovqatlanish</h1>
          <p className="text-zinc-400 text-sm">AI dietolog • Retseptlar • Kun rejasi</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 p-1 bg-white/5 rounded-2xl border border-white/10 w-fit">
        {([
          { id: 'recipes', label: 'Retseptlar', icon: <ChefHat size={16} /> },
          { id: 'mealplan', label: 'Kun rejasi', icon: <Calendar size={16} /> },
          { id: 'ask', label: 'AI Dietolog', icon: <MessageSquare size={16} /> },
        ] as { id: Tab; label: string; icon: React.ReactNode }[]).map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              tab === t.id
                ? 'bg-green-500 text-white shadow-lg shadow-green-500/30'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {/* RECIPES TAB */}
      {tab === 'recipes' && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
          <div className="p-5 rounded-3xl bg-white/5 border border-white/10 space-y-4">
            <h2 className="text-white font-semibold flex items-center gap-2"><Sparkles size={16} className="text-green-400" /> Parametrlar</h2>

            <div>
              <p className="text-zinc-400 text-xs mb-2">Maqsad</p>
              <div className="flex flex-wrap gap-2">
                {GOALS.map(g => (
                  <button key={g.id} onClick={() => setGoal(g.id)}
                    className={`px-3 py-1.5 rounded-xl text-sm transition-all ${goal === g.id ? 'bg-green-500 text-white' : 'bg-white/5 text-zinc-400 hover:bg-white/10'}`}>
                    {g.emoji} {g.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-zinc-400 text-xs mb-2">Parhez</p>
              <div className="flex flex-wrap gap-2">
                {DIETS.map(d => (
                  <button key={d.id} onClick={() => setDiet(d.id)}
                    className={`px-3 py-1.5 rounded-xl text-sm transition-all ${diet === d.id ? 'bg-green-500 text-white' : 'bg-white/5 text-zinc-400 hover:bg-white/10'}`}>
                    {d.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-zinc-400 text-xs mb-2">Ovqat turi</p>
              <div className="flex flex-wrap gap-2">
                {MEAL_TYPES.map(m => (
                  <button key={m.id} onClick={() => setMealType(m.id)}
                    className={`px-3 py-1.5 rounded-xl text-sm transition-all ${mealType === m.id ? 'bg-green-500 text-white' : 'bg-white/5 text-zinc-400 hover:bg-white/10'}`}>
                    {m.emoji} {m.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-zinc-400 text-xs mb-2">Uyda nima bor? (ixtiyoriy)</p>
              <input
                value={ingredients}
                onChange={e => setIngredients(e.target.value)}
                placeholder="masalan: tuxum, pomidor, guruch..."
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm placeholder-zinc-500 focus:outline-none focus:border-green-500/50"
              />
            </div>

            <button
              onClick={fetchRecipes}
              disabled={recipeLoading}
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-green-500 to-emerald-600 text-white font-semibold flex items-center justify-center gap-2 hover:opacity-90 transition-opacity disabled:opacity-60"
            >
              {recipeLoading ? <><Loader2 size={18} className="animate-spin" /> AI tahlil qilmoqda...</>
                : <><Sparkles size={18} /> Retsept tavsiya qil</>}
            </button>
          </div>

          {recipes.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-white font-semibold">AI tavsiya qilgan retseptlar</h2>
              {recipes.map((r, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
                  <RecipeCard recipe={r} />
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      )}

      {/* MEAL PLAN TAB */}
      {tab === 'mealplan' && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
          <div className="p-5 rounded-3xl bg-white/5 border border-white/10 space-y-4">
            <h2 className="text-white font-semibold flex items-center gap-2"><Calendar size={16} className="text-green-400" /> Kunlik ovqat rejasi</h2>

            <div>
              <p className="text-zinc-400 text-xs mb-2">Kunlik kaloriya maqsadi: <span className="text-green-400 font-bold">{calories} kcal</span></p>
              <input
                type="range" min={1200} max={4000} step={100}
                value={calories} onChange={e => setCalories(Number(e.target.value))}
                className="w-full accent-green-500"
              />
              <div className="flex justify-between text-zinc-600 text-xs mt-1">
                <span>1200</span><span>2000</span><span>3000</span><span>4000</span>
              </div>
            </div>

            <div>
              <p className="text-zinc-400 text-xs mb-2">Maqsad</p>
              <div className="flex flex-wrap gap-2">
                {GOALS.map(g => (
                  <button key={g.id} onClick={() => setPlanGoal(g.id)}
                    className={`px-3 py-1.5 rounded-xl text-sm transition-all ${planGoal === g.id ? 'bg-green-500 text-white' : 'bg-white/5 text-zinc-400 hover:bg-white/10'}`}>
                    {g.emoji} {g.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-zinc-400 text-xs mb-2">Parhez</p>
              <div className="flex flex-wrap gap-2">
                {DIETS.map(d => (
                  <button key={d.id} onClick={() => setPlanDiet(d.id)}
                    className={`px-3 py-1.5 rounded-xl text-sm transition-all ${planDiet === d.id ? 'bg-green-500 text-white' : 'bg-white/5 text-zinc-400 hover:bg-white/10'}`}>
                    {d.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={fetchMealPlan}
              disabled={planLoading}
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-green-500 to-emerald-600 text-white font-semibold flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-60"
            >
              {planLoading ? <><Loader2 size={18} className="animate-spin" /> Reja tuzilmoqda...</>
                : <><Calendar size={18} /> Kun rejasini tuz</>}
            </button>
          </div>

          {mealPlan && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-white font-semibold">Bugungi ovqat rejasi</h2>
                <div className="flex items-center gap-2 px-3 py-1.5 bg-orange-500/10 rounded-xl border border-orange-500/20">
                  <Flame size={14} className="text-orange-400" />
                  <span className="text-orange-400 text-sm font-bold">{mealPlan.totalCalories} kcal</span>
                </div>
              </div>

              <div className="grid gap-3">
                {Object.entries(mealPlan.meals || {}).map(([key, meal]) => (
                  <motion.div key={key} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
                    className="flex items-center gap-4 p-4 rounded-2xl bg-white/5 border border-white/10 hover:border-green-500/20 transition-colors">
                    <span className="text-3xl">{meal.emoji}</span>
                    <div className="flex-1">
                      <p className="text-zinc-400 text-xs">{mealLabels[key] || key} • {meal.time}</p>
                      <p className="text-white font-medium">{meal.name}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-orange-400 font-bold text-sm">{meal.calories}</p>
                      <p className="text-zinc-600 text-xs">kcal</p>
                    </div>
                  </motion.div>
                ))}
              </div>

              {mealPlan.water && (
                <div className="flex items-center gap-3 p-4 rounded-2xl bg-blue-500/10 border border-blue-500/20">
                  <Droplets size={20} className="text-blue-400" />
                  <div>
                    <p className="text-blue-300 font-medium text-sm">Suv</p>
                    <p className="text-zinc-400 text-sm">{mealPlan.water}</p>
                  </div>
                </div>
              )}

              {mealPlan.tips?.length > 0 && (
                <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
                  <p className="text-zinc-300 font-medium text-sm mb-2 flex items-center gap-2"><Sparkles size={14} className="text-green-400" /> AI maslahatlari</p>
                  <ul className="space-y-1">
                    {mealPlan.tips.map((tip, i) => (
                      <li key={i} className="text-zinc-400 text-sm flex items-start gap-2">
                        <span className="text-green-400 mt-1">•</span> {tip}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </motion.div>
          )}
        </motion.div>
      )}

      {/* ASK DIETOLOGIST TAB */}
      {tab === 'ask' && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
          <div className="p-5 rounded-3xl bg-white/5 border border-white/10">
            <h2 className="text-white font-semibold flex items-center gap-2 mb-4">
              <MessageSquare size={16} className="text-green-400" /> AI Dietologga savol bering
            </h2>

            <div className="flex flex-wrap gap-2 mb-4">
              {[
                'Nonushtaga nima yeyish kerak?',
                'Protein ko\'paytirish uchun nima yeyish kerak?',
                'Keto parhez nima?',
                'Sog\'lom snack tavsiyalar?',
              ].map((q, i) => (
                <button key={i} onClick={() => setQuestion(q)}
                  className="px-3 py-1.5 rounded-xl bg-green-500/10 text-green-400 text-xs border border-green-500/20 hover:bg-green-500/20 transition-colors">
                  {q}
                </button>
              ))}
            </div>

            <div className="flex gap-3">
              <input
                value={question}
                onChange={e => setQuestion(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && askNutritionist()}
                placeholder="Ovqatlanish haqida savol bering..."
                className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm placeholder-zinc-500 focus:outline-none focus:border-green-500/50"
              />
              <button
                onClick={askNutritionist}
                disabled={askLoading || !question.trim()}
                className="px-4 py-2.5 rounded-xl bg-green-500 text-white flex items-center gap-2 hover:bg-green-400 transition-colors disabled:opacity-50"
              >
                {askLoading ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
              </button>
            </div>
          </div>

          {(answer || askLoading) && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="p-5 rounded-3xl bg-green-500/5 border border-green-500/20">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 rounded-xl bg-green-500/20 flex items-center justify-center">
                  <Salad size={16} className="text-green-400" />
                </div>
                <span className="text-green-400 font-medium text-sm">AI Dietolog</span>
              </div>
              {askLoading && !answer
                ? <div className="flex items-center gap-2 text-zinc-400 text-sm"><Loader2 size={14} className="animate-spin" /> Tahlil qilmoqda...</div>
                : <p className="text-zinc-300 text-sm leading-relaxed whitespace-pre-wrap">{answer}</p>}
            </motion.div>
          )}
        </motion.div>
      )}
    </div>
  );
}
