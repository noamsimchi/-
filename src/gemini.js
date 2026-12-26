import { GoogleGenAI } from "@google/genai";

function getClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY is missing");
  return new GoogleGenAI({ apiKey });
}

export async function askGemini(history = [], question) {
  const ai = getClient();
  const safeHistory = Array.isArray(history) ? history.slice(-20) : [];
  const contents = safeHistory
    .filter(item => item && ["user", "model"].includes(item.role) && typeof item.content === "string")
    .map(item => ({ role: item.role, parts: [{ text: item.content }] }));
  contents.push({ role: "user", parts: [{ text: String(question) }] });

  const response = await ai.models.generateContent({
    model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
    contents,
    config: {
      systemInstruction: "אתה עוזר קולי חכם בעברית במערכת טלפונית. ענה בעברית ברורה, טבעית, קצרה ונוחה להאזנה. אל תשתמש בטבלאות, Markdown או קישורים. אם אינך יודע תשובה, אמור זאת בכנות."
    }
  });
  const answer = response.text?.trim();
  if (!answer) throw new Error("Gemini returned an empty answer");
  return answer;
}