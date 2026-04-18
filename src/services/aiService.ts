import { GoogleGenAI } from "@google/genai";
import { Language } from "../i18n";

const ai = new GoogleGenAI({ 
  apiKey: process.env.GEMINI_API_KEY || '' 
});

export async function askAITutor(question: string, context: string, lang: Language) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `You are an AI Tutor in an educational app called Bilim Path. 
      You are helping a student in Kyrgyzstan.
      The student speaks ${lang === 'kg' ? 'Kyrgyz' : 'Russian'}. 
      Answer their question concisely and helpfully in ${lang === 'kg' ? 'Kyrgyz' : 'Russian'}.
      
      Student Context:
      ${context}
      
      Question:
      ${question}`,
    });

    return response.text;
  } catch (err) {
    console.error('AI Error:', err);
    return lang === 'kg' ? 'Кечиресиз, ката кетти.' : 'Извините, произошла ошибка.';
  }
}

export async function moderateComment(comment: string) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analyze the following school review for toxicity (insults, profanity). 
      If toxic, return a object with "isToxic": true and "moderatedText": "[Комментарий удален за нарушение правил]".
      If safe, return "isToxic": false and the original text.
      Return ONLY valid JSON.
      
      Review: "${comment}"`,
    });

    const result = JSON.parse(response.text.replace(/```json|```/g, '').trim());
    return result;
  } catch (err) {
    console.error('Moderation Error:', err);
    return { isToxic: false, moderatedText: comment };
  }
}

export async function getAiAdvice(context: string) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `You are an educational consultant. Give one sentence of short, encouraging advice based on this context: ${context}`,
    });
    return response.text;
  } catch (err) {
    console.error('Advice Error:', err);
    return "Продолжай учиться, у тебя все получится!";
  }
}
