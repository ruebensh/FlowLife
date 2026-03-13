import { Router } from 'express';
import { prisma } from './prisma';
import { requireAuth } from './auth';

export const routinesRouter = Router();

routinesRouter.use(requireAuth);

routinesRouter.get('/', async (req: any, res) => {
  try {
    const routines = await prisma.routine.findMany({
      where: { userId: req.userId },
      include: { tasks: true, completions: true }
    });
    res.json(routines);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch routines' });
  }
});

routinesRouter.post('/', async (req: any, res) => {
  try {
    const { name, type, tasks } = req.body;
    
    const totalTime = tasks.reduce((acc: number, task: any) => acc + task.duration, 0);
    
    const routine = await prisma.routine.create({
      data: {
        userId: req.userId,
        name,
        type,
        totalTime,
        tasks: {
          create: tasks.map((task: any, index: number) => ({
            name: task.name,
            duration: task.duration,
            order: index
          }))
        }
      },
      include: { tasks: true }
    });
    res.json(routine);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create routine' });
  }
});

routinesRouter.put('/:id', async (req: any, res) => {
  try {
    const { id } = req.params;
    const { name, type, tasks } = req.body;
    
    const totalTime = tasks.reduce((acc: number, task: any) => acc + task.duration, 0);
    
    await prisma.routineTask.deleteMany({ where: { routineId: id } });
    
    const routine = await prisma.routine.update({
      where: { id, userId: req.userId },
      data: {
        name,
        type,
        totalTime,
        tasks: {
          create: tasks.map((task: any, index: number) => ({
            name: task.name,
            duration: task.duration,
            order: index
          }))
        }
      },
      include: { tasks: true }
    });
    
    res.json(routine);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update routine' });
  }
});

routinesRouter.delete('/:id', async (req: any, res) => {
  try {
    const { id } = req.params;
    
    await prisma.routineTask.deleteMany({ where: { routineId: id } });
    await prisma.routineCompletion.deleteMany({ where: { routineId: id } });
    const routine = await prisma.routine.deleteMany({
      where: { id, userId: req.userId }
    });
    
    if (routine.count === 0) return res.status(404).json({ error: 'Routine not found' });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete routine' });
  }
});

routinesRouter.post('/:id/complete', async (req: any, res) => {
  try {
    const { id } = req.params;
    const { date } = req.body; // ISO string
    
    const routine = await prisma.routine.findFirst({ where: { id, userId: req.userId } });
    if (!routine) return res.status(404).json({ error: 'Routine not found' });

    const completionDate = new Date(date);
    completionDate.setHours(0, 0, 0, 0);

    const existing = await prisma.routineCompletion.findFirst({
      where: {
        routineId: id,
        date: completionDate
      }
    });

    if (existing) {
      await prisma.routineCompletion.delete({ where: { id: existing.id } });
      res.json({ completed: false });
    } else {
      await prisma.routineCompletion.create({
        data: {
          routineId: id,
          date: completionDate
        }
      });
      
      // Award XP
      const xpProfile = await prisma.xPProfile.findUnique({ where: { userId: req.userId } });
      if (xpProfile) {
        const newXp = xpProfile.xp + 50;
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
