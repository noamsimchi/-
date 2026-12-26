import textToSpeech from "@google-cloud/text-to-speech";

function loadCredentials() {
  const value = process.env.GOOGLE_CREDENTIALS_JSON;
  if (!value) return undefined;
  try {
    const json = value.trim().startsWith("{")
      ? value
      : Buffer.from(value, "base64").toString("utf8");
    return JSON.parse(json);
  } catch (error) {
    throw new Error(`GOOGLE_CREDENTIALS_JSON is not valid JSON or base64 JSON: ${error.message}`);
  }
}

const credentials = loadCredentials();
const client = new textToSpeech.TextToSpeechClient(credentials ? { credentials } : {});

export async function createSpeech(text) {
  const [response] = await client.synthesizeSpeech({
    input: { text: String(text) },
    voice: {
      languageCode: "he-IL",
      name: process.env.GOOGLE_VOICE || "he-IL-Chirp3-HD-Orus"
    },
    audioConfig: {
      audioEncoding: "LINEAR16",
      sampleRateHertz: 24000,
      speakingRate: 0.95
    }
  });
  if (!response.audioContent) throw new Error("Google Text-to-Speech returned no audio");
  return Buffer.from(response.audioContent);
}