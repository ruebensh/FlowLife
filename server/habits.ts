import { Router } from 'express';
import { prisma } from './prisma';
import { requireAuth } from './auth';

export const habitsRouter = Router();

habitsRouter.use(requireAuth);

habitsRouter.get('/', async (req: any, res) => {
  try {
    const habits = await prisma.habit.findMany({
      where: { userId: req.userId },
      include: { completions: true }
    });
    res.json(habits);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch habits' });
  }
});

habitsRouter.post('/', async (req: any, res) => {
  try {
    const { name, category, icon, color } = req.body;
    const habit = await prisma.habit.create({
      data: {
        userId: req.userId,
        name,
        category,
        icon,
        color,
      }
    });
    res.json(habit);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create habit' });
  }
});

habitsRouter.put('/:id', async (req: any, res) => {
  try {
    const { id } = req.params;
    const { name, category, icon, color } = req.body;
    
    const habit = await prisma.habit.updateMany({
      where: { id, userId: req.userId },
      data: { name, category, icon, color }
    });
    
    if (habit.count === 0) return res.status(404).json({ error: 'Habit not found' });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update habit' });
  }
});

habitsRouter.delete('/:id', async (req: any, res) => {
  try {
    const { id } = req.params;
    
    await prisma.habitCompletion.deleteMany({ where: { habitId: id } });
    const habit = await prisma.habit.deleteMany({
      where: { id, userId: req.userId }
    });
    
    if (habit.count === 0) return res.status(404).json({ error: 'Habit not found' });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete habit' });
  }
});

habitsRouter.post('/:id/complete', async (req: any, res) => {
  try {
    const { id } = req.params;
    const { date } = req.body; // ISO string
    
    const habit = await prisma.habit.findFirst({ where: { id, userId: req.userId } });
    if (!habit) return res.status(404).json({ error: 'Habit not found' });

    const completionDate = new Date(date);
    completionDate.setHours(0, 0, 0, 0);

    const existing = await prisma.habitCompletion.findFirst({
      where: {
        habitId: id,
        date: completionDate
      }
    });

    if (existing) {
      await prisma.habitCompletion.delete({ where: { id: existing.id } });
      res.json({ completed: false });
    } else {
      await prisma.habitCompletion.create({
        data: {
          habitId: id,
          date: completionDate
        }
      });
      
      // Update streak (simplified logic)
      await prisma.habit.update({
        where: { id },
        data: {
          streak: habit.streak + 1,
          bestStreak: Math.max(habit.bestStreak, habit.streak + 1)
        }
      });
      
      // Award XP
      const xpProfile = await prisma.xPProfile.findUnique({ where: { userId: req.userId } });
      if (xpProfile) {
        const newXp = xpProfile.xp + 10;
        const newLevel = Math.floor(newXp / 100) + 1;
        await prisma.xPProfile.update({
          where: { userId: req.userId },
          data: { xp: newXp, level: newLevel }
        });
      }

      res.json({ completed: true });
    }
  } catch (error) {
    res.status(500).json({ error: 'Failed to toggle completion' });
  }
});
