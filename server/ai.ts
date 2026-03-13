import { Router } from 'express';
import { requireAuth } from './auth';
import Groq from 'groq-sdk';

export const aiRouter = Router();
aiRouter.use(requireAuth);

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

const SYSTEM_PROMPT = `You are FlowLife AI Coach — a personal life and habit coach built into the FlowLife app. 
Help users build better habits, routines and life balance. 
Be motivating, practical and concise. 
Respond in the same language the user writes in (Uzbek or English).
Keep responses short and actionable.`;

aiRouter.post('/chat', async (req: any, res) => {
  try {
    const { message, history = [] } = req.body;

    const cleanHistory = history
      .filter((m: any) => m.text && m.role)
      .slice(-10)
      .map((m: any) => ({
        role: m.role === 'ai' ? 'assistant' : 'user',
        content: String(m.text),
      }));

    const messages = [
      { role: 'system', content: SYSTEM_PROMPT },
      ...cleanHistory,
      { role: 'user', content: message },
    ];

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    const stream = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages,
      stream: true,
      max_tokens: 1024,
    });

    for await (const chunk of stream) {
      const text = chunk.choices[0]?.delta?.content || '';
      if (text) {
        res.write(`data: ${JSON.stringify({ text })}\n\n`);
      }
    }

    res.write('data: [DONE]\n\n');
    res.end();
  } catch (error) {
    console.error('AI Chat Error:', error);
    res.status(500).json({ error: 'Failed to generate response' });
  }
});

aiRouter.get('/quote', async (req: any, res) => {
  try {
    const completion = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [
        { role: 'system', content: 'You are a motivational coach.' },
        { role: 'user', content: 'Give me a short, powerful, one-sentence motivational quote about building habits or discipline. Just the quote, no quote marks or author name.' },
      ],
      max_tokens: 100,
    });

    const quote = completion.choices[0]?.message?.content?.trim() || 'Every day is a new opportunity to grow.';
    res.json({ quote });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch quote' });
  }
});