import { Router } from 'express';
import { requireAuth } from './auth';
import Groq from 'groq-sdk';

export const nutritionRouter = Router();
nutritionRouter.use(requireAuth);

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

// AI retsept tavsiya qilish
nutritionRouter.post('/recipes', async (req: any, res) => {
  try {
    const { goal, diet, ingredients, mealType, language = 'uz' } = req.body;

    const prompt = language === 'uz'
      ? `Sen professional dietolog va oshpazsan. Foydalanuvchi ma'lumotlari:
- Maqsad: ${goal || 'sog\'lom ovqatlanish'}
- Ovqat turi: ${mealType || 'har qanday'}
- Parhez: ${diet || 'oddiy'}
- Mavjud mahsulotlar: ${ingredients || 'ixtiyoriy'}

3 ta retsept tavsiya qil. Faqat JSON qaytargin:
{
  "recipes": [
    {
      "name": "retsept nomi o'zbek tilida",
      "emoji": "bitta emoji",
      "time": "tayyorlash vaqti",
      "difficulty": "Oson|O'rta|Qiyin",
      "calories": kalorialar_soni,
      "protein": oqsil_grammda,
      "carbs": uglevod_grammda,
      "fat": yog_grammda,
      "ingredients": ["mahsulot 1", "mahsulot 2"],
      "steps": ["bosqich 1", "bosqich 2"],
      "benefits": "foydasi 1-2 gapda",
      "tags": ["tag1", "tag2"]
    }
  ]
}`
      : `You are a professional dietitian and chef. User info:
- Goal: ${goal || 'healthy eating'}
- Meal type: ${mealType || 'any'}
- Diet: ${diet || 'regular'}
- Available ingredients: ${ingredients || 'flexible'}

Suggest 3 recipes. Return ONLY JSON:
{
  "recipes": [
    {
      "name": "recipe name",
      "emoji": "one emoji",
      "time": "prep time",
      "difficulty": "Easy|Medium|Hard",
      "calories": number,
      "protein": grams,
      "carbs": grams,
      "fat": grams,
      "ingredients": ["item1", "item2"],
      "steps": ["step1", "step2"],
      "benefits": "health benefits in 1-2 sentences",
      "tags": ["tag1", "tag2"]
    }
  ]
}`;

    const completion = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 2000,
    });

    const raw = completion.choices[0]?.message?.content?.trim() || '{}';
    const clean = raw.replace(/```json|```/g, '').trim();
    const data = JSON.parse(clean);
    res.json(data);
  } catch (error) {
    console.error('Recipe error:', error);
    res.status(500).json({ error: 'Failed to generate recipes' });
  }
});

// Kunlik ovqat rejasi
nutritionRouter.post('/meal-plan', async (req: any, res) => {
  try {
    const { calories, goal, diet } = req.body;

    const prompt = `Professional dietolog sifatida ${calories || 2000} kaloriyalik kunlik ovqat rejasini tuz.
Maqsad: ${goal || 'sog\'lom yashash'}
Parhez: ${diet || 'oddiy'}

Faqat JSON:
{
  "totalCalories": ${calories || 2000},
  "meals": {
    "breakfast": { "name": "nom", "calories": son, "time": "08:00", "emoji": "🍳" },
    "morningSnack": { "name": "nom", "calories": son, "time": "10:30", "emoji": "🍎" },
    "lunch": { "name": "nom", "calories": son, "time": "13:00", "emoji": "🍱" },
    "afternoonSnack": { "name": "nom", "calories": son, "time": "16:00", "emoji": "🥜" },
    "dinner": { "name": "nom", "calories": son, "time": "19:00", "emoji": "🥗" }
  },
  "tips": ["maslahat 1", "maslahat 2", "maslahat 3"],
  "water": "kunlik suv miqdori"
}`;

    const completion = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 1000,
    });

    const raw = completion.choices[0]?.message?.content?.trim() || '{}';
    const clean = raw.replace(/```json|```/g, '').trim();
    res.json(JSON.parse(clean));
  } catch (error) {
    res.status(500).json({ error: 'Failed to generate meal plan' });
  }
});

// AI ovqat savoli
nutritionRouter.post('/ask', async (req: any, res) => {
  try {
    const { question } = req.body;

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    const stream = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [
        { role: 'system', content: 'Sen professional dietolog va sog\'lom turmush tarz mutaxassisisan. Ovqatlanish, kaloriya, vitaminlar, parhez haqida aniq, amaliy maslahatlar ber. O\'zbek yoki ingliz tilida javob ber (savol qaysi tilda bo\'lsa).' },
        { role: 'user', content: question }
      ],
      stream: true,
      max_tokens: 800,
    });

    for await (const chunk of stream) {
      const text = chunk.choices[0]?.delta?.content || '';
      if (text) res.write(`data: ${JSON.stringify({ text })}\n\n`);
    }
    res.write('data: [DONE]\n\n');
    res.end();
  } catch (error) {
    res.status(500).json({ error: 'Failed' });
  }
});
