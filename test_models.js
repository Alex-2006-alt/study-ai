import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
dotenv.config();

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

async function listModels() {
  try {
    const models = await ai.models.list(); // Or however the new SDK does it, wait, it might be ai.models.list()
    // Wait, the new SDK might not have ai.models.list(). But it does have REST API.
    // Let me just try gemini-2.5-flash-latest or gemini-2.0-flash
  } catch (e) {
    console.error(e);
  }
}
listModels();
