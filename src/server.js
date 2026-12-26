import express from "express";
import helmet from "helmet";
import crypto from "node:crypto";
import { askGemini } from "./gemini.js";
import { initializeMemory, getHistory, saveConversation } from "./conversation.js";
import { createSpeech } from "./text-to-speech.js";
import { uploadAudio } from "./yemot.js";

const app = express();
const PORT = Number(process.env.PORT || 3000);
app.disable("x-powered-by");
app.use(helmet());
app.use(express.urlencoded({ extended: true, limit: "1mb" }));
app.use(express.json({ limit: "1mb" }));

app.get("/", (_req, res) => res.type("text/plain").send("Gemini Yemot IVR Server is running"));
app.get("/health", (_req, res) => res.status(200).json({ status: "ok" }));

app.all("/ivr", async (req, res) => {
  try {
    const data = { ...req.query, ...req.body };
    if (String(data.hangup || "").toLowerCase() === "yes") {
      return res.type("text/plain").send("go_to_folder=/2");
    }

    const question = String(data.QUESTION ?? data.question ?? "").trim();
    if (!question) {
      return res.type("text/plain").send("read=t-שלום, אנא שאלו את שאלתכם=QUESTION,,voice");
    }
    if (question.length > 4000) {
      return res.type("text/plain").send("read=t-השאלה ארוכה מדי. אנא נסחו שאלה קצרה יותר=QUESTION,,voice");
    }

    const sessionId = String(data.ApiCallId || data.ApiPhone || data.ApiDID || crypto.randomUUID()).slice(0, 200);
    const history = await getHistory(sessionId);
    const answer = await askGemini(history, question);
    await saveConversation(sessionId, history, question, answer);

    const audio = await createSpeech(answer);
    const fileName = `answer-${crypto.randomUUID()}.wav`;
    const audioPath = await uploadAudio(audio, fileName);
    const response = [
      `id_list_message=f-${audioPath}`,
      "read=t-אפשר לשאול שאלה נוספת=QUESTION,,voice"
    ].join("&");
    return res.type("text/plain").send(response);
  } catch (error) {
    console.error("IVR request failed:", error?.stack || error);
    return res.type("text/plain").send("read=t-אירעה תקלה זמנית, אנא נסו שוב בעוד רגע=QUESTION,,voice");
  }
});

async function start() {
  if (!process.env.GEMINI_API_KEY) throw new Error("Missing required environment variable: GEMINI_API_KEY");
  await initializeMemory();
  app.listen(PORT, "0.0.0.0", () => console.log(`IVR server listening on port ${PORT}`));
}

start().catch(error => {
  console.error("Server startup failed:", error?.stack || error);
  process.exit(1);
});