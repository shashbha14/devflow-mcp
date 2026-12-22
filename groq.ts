
import Groq from "groq-sdk";
import dotenv from "dotenv";

dotenv.config({ debug: false });

function getGroqClient() {
  const apiKey = process.env.GROQ_API_KEY;

  if (!apiKey) {
    throw new Error(
      "GROQ_API_KEY is missing. Add it to your .env file to use AI features."
    );
  }

  return new Groq({ apiKey });
}

export async function analyzeWithGroq(issueText: string) {
  const groq = getGroqClient();

  const response = await groq.chat.completions.create({
    model: "openai/gpt-oss-20b",
    messages: [
      {
        role: "system",
        content:
          "You are an experienced software engineer who analyzes GitHub issues.",
      },
      {
        role: "user",
        content: `Analyze this GitHub issue:

${issueText.slice(0, 12000)}

Explain:
1. What is the issue?
2. Possible root cause.
3. Debugging steps.
4. Suggested solution.`,
      },
    ],
    temperature: 0.3,
  });

  return response.choices[0]?.message?.content ?? "No analysis generated.";
}

export async function generatePatchProposal(
  issueText: string,
  codeContext: string,
  repoFullName = ""
) {
  const groq = getGroqClient();

  const repoContext = repoFullName
    ? `contributing to the ${repoFullName} repository`
    : "analyzing an open-source repository";

  const response = await groq.chat.completions.create({
    model: "openai/gpt-oss-20b",
    messages: [
      {
        role: "system",
        content: `You are a senior software engineer ${repoContext}.
Analyze the issue and supplied source code.
Never invent files, functions, or APIs.
If the context is insufficient, clearly say so.
Do not claim that a proposed patch has been tested.
Suggest a minimal, safe code change.`,
      },
      {
        role: "user",
        content: `GitHub Issue:
${issueText.slice(0, 12000)}

Relevant source code:
${codeContext.slice(0, 30000)}

Provide:
1. Likely affected files and functions.
2. Root cause based on the supplied code.
3. Proposed solution.
4. A unified diff patch proposal.
5. Tests that should be added or updated.`,
      },
    ],
    temperature: 0.2,
  });

  return (
    response.choices[0]?.message?.content ??
    "No patch proposal generated."
  );
}
