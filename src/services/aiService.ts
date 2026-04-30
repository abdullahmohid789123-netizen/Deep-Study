import { GoogleGenAI } from "@google/genai";

// @ts-ignore
const genAI: any = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function getAIStudyAdvice(
  tasks: any[],
  sessions: any[],
  stats: any
) {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `
      As a student productivity coach, analyze this study data and provide 3 short, actionable tips.
      
      Current Tasks: ${JSON.stringify(tasks.filter(t => !t.completed))}
      Recent Study Sessions: ${JSON.stringify(sessions)}
      Overall Stats: ${JSON.stringify(stats)}

      Format your response as a JSON object with:
      {
        "tips": ["tip 1", "tip 2", "tip 3"],
        "observation": "A one-sentence observation about their habits."
      }
      Be encouraging and concise.
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    // Clean up potential markdown formatting
    const jsonStr = text.replace(/```json|```/g, "").trim();
    return JSON.parse(jsonStr);
  } catch (error) {
    console.error("AI Service Error:", error);
    return {
      tips: [
        "Divide big tasks into smaller chunks.",
        "Take a 5-minute walk between sessions.",
        "Review your most difficult subjects first while your mind is fresh."
      ],
      observation: "I'm currently resting, but you're doing great! Keep it up."
    };
  }
}
