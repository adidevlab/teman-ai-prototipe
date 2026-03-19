import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.CLOUDFLARE_API_TOKEN,
  baseURL:
    "https://gateway.ai.cloudflare.com/v1/d7d113f11e0e1ee098e82a1174a007c6/default/compat",
});

export const AI_MODEL = process.env.AI_MODEL || "gpt-4o-mini";
export const EMBEDDING_MODEL =
  process.env.EMBEDDING_MODEL || "text-embedding-3-small";

export async function generateEmbedding(text: string): Promise<number[]> {
  const response = await openai.embeddings.create({
    model: EMBEDDING_MODEL,
    input: text,
  });
  return response.data[0].embedding;
}

export async function generateChatCompletion(
  messages: { role: string; content: string }[],
  systemPrompt: string,
): Promise<string> {
  const response = await openai.chat.completions.create({
    model: AI_MODEL,
    messages: [
      { role: "system", content: systemPrompt },
      ...messages,
    ] as OpenAI.Chat.ChatCompletionMessageParam[],
  });
  return response.choices[0]?.message?.content || "";
}

export async function* generateChatStream(
  messages: { role: string; content: string }[],
  systemPrompt: string,
): AsyncGenerator<string> {
  const response = await openai.chat.completions.create({
    model: AI_MODEL,
    messages: [
      { role: "system", content: systemPrompt },
      ...messages,
    ] as OpenAI.Chat.ChatCompletionMessageParam[],
    stream: true,
  });

  for await (const chunk of response) {
    const content = chunk.choices[0]?.delta?.content;
    if (content) {
      yield content;
    }
  }
}
