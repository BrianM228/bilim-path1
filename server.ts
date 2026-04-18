import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenerativeAI } from "@google/generative-ai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Initialize Gemini AI
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

  // AI Moderation API
  app.post('/api/moderate', async (req, res) => {
    const { comment } = req.body;
    if (!comment) return res.status(400).json({ error: 'Comment is required' });

    try {
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
      const prompt = `Вы — модератор школьных отзывов. 
      Если в тексте есть мат, оскорбления учителей или учеников, или другой неприемлемый контент, выставите isToxic: true.
      Если есть мат, замените его на звездочки. 
      Верните ответ STRICTLY в формате JSON: { "isToxic": boolean, "moderatedText": string }.
      Текст отзыва: "${comment}"`;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      // Clean up potential markdown formatting in AI response
      const jsonStr = text.replace(/```json|```/g, '').trim();
      const moderation = JSON.parse(jsonStr);
      
      res.json(moderation);
    } catch (err) {
      console.error("AI Moderation failed:", err);
      res.json({ isToxic: false, moderatedText: comment });
    }
  });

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
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

startServer();
