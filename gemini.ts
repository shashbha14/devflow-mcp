import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  throw new Error("GEMINI_API_KEY is missing from .env file");
}

const ai = new GoogleGenAI({ apiKey });

export async function analyzeWithGemini(issueText: string) {
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: `Analyze this GitHub issue:

${issueText}

Explain:
1. What is the issue?
2. What could be the root cause?
3. What debugging steps should a developer follow?
4. Suggest a possible solution.`,
  });

  return response.text;
}