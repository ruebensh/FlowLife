import { Router } from 'express';
import { prisma } from './prisma';
import { requireAuth } from './auth';
import axios from 'axios';

export const journalRouter = Router();
export const ramazonRouter = Router();

journalRouter.use(requireAuth);

journalRouter.get('/', async (req: any, res) => {
  try {
    const entries = await prisma.journalEntry.findMany({
      where: { userId: req.userId },
      orderBy: { date: 'desc' }
    });
    res.json(entries);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch journal entries' });
  }
});

journalRouter.post('/', async (req: any, res) => {
  try {
    const { content, mood } = req.body;
    const entry = await prisma.journalEntry.create({
      data: {
        userId: req.userId,
        content,
        mood
      }
    });
    res.json(entry);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create entry' });
  }
});

ramazonRouter.get('/times', async (req: any, res) => {
  try {
    const { city = 'Tashkent' } = req.query;
    const today = new Date();
    const date = `${String(today.getDate()).padStart(2,'0')}-${String(today.getMonth()+1).padStart(2,'0')}-${today.getFullYear()}`;

    const response = await axios.get(
      `https://api.aladhan.com/v1/timingsByCity/${date}?city=${city}&country=UZ&method=3`
    );

    const t = response.data.data.timings;
    const hijri = response.data.data.date.hijri;

    res.json({
      tong_saharlik: t.Fajr,
      quyosh:        t.Sunrise,
      peshin:        t.Dhuhr,
      asr:           t.Asr,
      shom_iftor:    t.Maghrib,
      xufton:        t.Isha,
      isRamazon:     hijri.month.number === 9,
      hijriDate:     hijri.date,
      hijriMonth:    hijri.month.en,
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch prayer times' });
  }
});