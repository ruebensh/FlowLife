import { Router } from 'express';
import { prisma } from './prisma';
import { requireAuth } from './auth';
import Groq from 'groq-sdk';

export const analyticsRouter = Router();
export const gamificationRouter = Router();

analyticsRouter.use(requireAuth);
gamificationRouter.use(requireAuth);

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

analyticsRouter.get('/weekly', async (req: any, res) => {
  try {
    const today = new Date();
    const lastWeek = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
    const completions = await prisma.habitCompletion.findMany({
      where: { habit: { userId: req.userId }, date: { gte: lastWeek } },
      include: { habit: true }
    });
    res.json(completions);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch analytics' });
  }
});

analyticsRouter.get('/ai-insights', async (req: any, res) => {
  try {
    const today = new Date();
    const last30 = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);
    const last7  = new Date(today.getTime() - 7  * 24 * 60 * 60 * 1000);

    const [habits, routines, journal, xpProfile, habitCompletions, routineCompletions] = await Promise.all([
      prisma.habit.findMany({ where: { userId: req.userId } }),
      prisma.routine.findMany({ where: { userId: req.userId }, include: { tasks: true } }),
      prisma.journalEntry.findMany({ where: { userId: req.userId, date: { gte: last30 } }, orderBy: { date: 'desc' } }),
      prisma.xPProfile.findUnique({ where: { userId: req.userId } }),
      prisma.habitCompletion.findMany({
        where: { habit: { userId: req.userId }, date: { gte: last30 } },
        include: { habit: true }
      }),
      prisma.routineCompletion.findMany({
        where: { routine: { userId: req.userId }, date: { gte: last30 } },
        include: { routine: true }
      }),
    ]);

    // Haftalik completion hisoblash
    const weeklyHabitCount = habitCompletions.filter(c => new Date(c.date) >= last7).length;
    const totalPossibleWeekly = habits.length * 7;
    const weeklyRate = totalPossibleWeekly > 0 ? Math.round((weeklyHabitCount / totalPossibleWeekly) * 100) : 0;

    // Kun bo'yicha breakdown
    const dayNames = ['Yakshanba','Dushanba','Seshanba','Chorshanba','Payshanba','Juma','Shanba'];
    const byDay: Record<string, number> = {};
    habitCompletions.filter(c => new Date(c.date) >= last7).forEach(c => {
      const day = dayNames[new Date(c.date).getDay()];
      byDay[day] = (byDay[day] || 0) + 1;
    });

    // Mood average
    const avgMood = journal.length > 0
      ? (journal.reduce((s, j) => s + j.mood, 0) / journal.length).toFixed(1)
      : null;

    // Kategoriya breakdown
    const byCategory: Record<string, number> = {};
    habitCompletions.forEach(c => {
      const cat = c.habit.category;
      byCategory[cat] = (byCategory[cat] || 0) + 1;
    });

    const userData = {
      habits: habits.map(h => ({ name: h.name, category: h.category, streak: h.streak, bestStreak: h.bestStreak })),
      routines: routines.map(r => ({ name: r.name, type: r.type, taskCount: r.tasks.length })),
      stats: {
        totalHabits: habits.length,
        totalRoutines: routines.length,
        weeklyCompletionRate: weeklyRate + '%',
        habitCompletionsLast30Days: habitCompletions.length,
        routineCompletionsLast30Days: routineCompletions.length,
        currentLevel: xpProfile?.level || 1,
        totalXP: xpProfile?.xp || 0,
        avgMood: avgMood ? avgMood + '/5' : 'N/A',
        journalEntriesLast30Days: journal.length,
        completionsByDay: byDay,
        completionsByCategory: byCategory,
        topStreaks: habits.sort((a,b) => b.streak - a.streak).slice(0,3).map(h => `${h.name}: ${h.streak} kun`),
      },
      recentJournalMoods: journal.slice(0,7).map(j => ({ mood: j.mood, date: j.date })),
    };

    const prompt = `You are FlowLife AI Analytics Engine. Analyze this user's life data and provide smart insights.

USER DATA:
${JSON.stringify(userData, null, 2)}

Respond ONLY with valid JSON (no markdown, no explanation outside JSON):
{
  "overallScore": <number 0-100, overall life balance score>,
  "weeklyRate": <number, weekly habit completion percentage>,
  "summary": "<2-3 sentence overall assessment in Uzbek>",
  "insights": [
    {
      "type": "success|warning|tip",
      "title": "<short title in Uzbek>",
      "description": "<1-2 sentences in Uzbek>",
      "metric": "<optional key metric like '8 kun streak'>"
    }
  ],
  "lifeBalance": {
    "Salomatlik": <0-100>,
    "Ta'lim": <0-100>,
    "Sport": <0-100>,
    "Mindfulness": <0-100>,
    "Odatlar": <0-100>,
    "Rutinlar": <0-100>
  },
  "bestDay": "<best performing day of week in Uzbek>",
  "weakestHabit": "<habit that needs most attention>",
  "topRecommendation": "<single most important action to take this week, in Uzbek>"
}`;

    const completion = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 1500,
    });

    const raw = completion.choices[0]?.message?.content?.trim() || '{}';
    const clean = raw.replace(/```json|```/g, '').trim();
    const insights = JSON.parse(clean);

    res.json({ ...insights, rawStats: userData.stats });
  } catch (error) {
    console.error('AI Insights Error:', error);
    res.status(500).json({ error: 'Failed to generate insights' });
  }
});

gamificationRouter.get('/profile', async (req: any, res) => {
  try {
    const profile = await prisma.xPProfile.findUnique({ where: { userId: req.userId } });
    res.json(profile);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});