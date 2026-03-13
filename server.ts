import express from 'express';
import cors from 'cors';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { authRouter } from './server/auth';
import { habitsRouter } from './server/habits';
import { routinesRouter } from './server/routines';
import { aiRouter } from './server/ai';
import { analyticsRouter, gamificationRouter } from './server/analytics';
import { journalRouter, ramazonRouter } from './server/journal';
import { nutritionRouter } from './server/nutrition';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());

  // API Routes
  app.use('/api/auth', authRouter);
  app.use('/api/habits', habitsRouter);
  app.use('/api/routines', routinesRouter);
  app.use('/api/ai', aiRouter);
  app.use('/api/analytics', analyticsRouter);
  app.use('/api/gamification', gamificationRouter);
  app.use('/api/journal', journalRouter);
  app.use('/api/ramazon', ramazonRouter);
  app.use('/api/nutrition', nutritionRouter);

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
