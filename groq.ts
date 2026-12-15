import Groq from "groq-sdk";
import dotenv from "dotenv";

dotenv.config();

const apiKey = process.env.GROQ_API_KEY;

if (!apiKey) {
  throw new Error("GROQ_API_KEY is missing from .env file");
}

const groq = new Groq({ apiKey });

export async function analyzeWithGroq(issueText: string) {
  const response = await groq.chat.completions.create({
    model: "openai/gpt-oss-20b",
    messages: [
      {
        role: "system",
        content: "You are an experienced software engineer who analyzes GitHub issues."
      },
      {
        role: "user",
        content: `Analyze this GitHub issue:

${issueText}

Explain:
1. What is the issue?
2. Possible root cause.
3. Debugging steps.
4. Suggested solution.`
      }
    ],
    temperature: 0.3,
  });

  return response.choices[0]?.message?.content ?? "No analysis generated.";
}