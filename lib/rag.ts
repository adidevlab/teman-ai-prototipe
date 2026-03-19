import { getIndex } from './pinecone';
import { generateEmbedding, generateChatStream } from './ai';
import { getDb } from './db';
import { documents } from './db/schema';
import { eq, desc } from 'drizzle-orm';

const TOP_K = 5;

export async function addDocumentToVectorStore(id: string, content: string, title: string) {
  const embedding = await generateEmbedding(content);
  const index = await getIndex();

  await index.upsert({
    records: [
      {
        id,
        values: embedding,
        metadata: {
          documentId: id,
          title,
          content: content.slice(0, 5000), // Store first 5000 chars in metadata for retrieval
        },
      },
    ],
  });
}

export async function queryVectorStore(query: string): Promise<string[]> {
  const embedding = await generateEmbedding(query);
  const index = await getIndex();

  const results = await index.query({
    vector: embedding,
    topK: TOP_K,
    includeMetadata: true,
  });

  const contexts: string[] = [];
  if (results.matches) {
    for (const match of results.matches) {
      if (match.metadata?.content) {
        contexts.push(match.metadata.content as string);
      }
    }
  }

  return contexts;
}

export async function generateResponseWithRAG(
  messages: { role: string; content: string }[],
  systemPrompt: string
): Promise<{ context: string; response: string }> {
  const lastUserMessage = messages[messages.length - 1]?.content || '';
  const contexts = await queryVectorStore(lastUserMessage);
  const context = contexts.join('\n\n---\n\n');

  const ragSystemPrompt = `${systemPrompt}

You have access to a knowledge base. Use the following context to answer questions when relevant:

${context}

If the context doesn't contain enough information to answer the question, please say so based on the available information.`;

  // Convert messages for RAG (exclude the last message as it will be added via stream)
  const ragMessages = messages.slice(0, -1).map((m) => ({
    role: m.role,
    content: m.content,
  }));
  ragMessages.push({ role: 'user', content: lastUserMessage });

  let fullResponse = '';
  for await (const chunk of generateChatStream(ragMessages, ragSystemPrompt)) {
    fullResponse += chunk;
  }

  return { context, response: fullResponse };
}

export async function* generateResponseStream(
  messages: { role: string; content: string }[],
  systemPrompt: string
): AsyncGenerator<{ context: string; chunk: string; done: boolean }> {
  const lastUserMessage = messages[messages.length - 1]?.content || '';
  const contexts = await queryVectorStore(lastUserMessage);
  const context = contexts.join('\n\n---\n\n');

  const ragSystemPrompt = `${systemPrompt}

You have access to a knowledge base. Use the following context to answer questions when relevant:

${context}

If the context doesn't contain enough information to answer the question, please say so based on the available information.`;

  const ragMessages = messages.slice(0, -1).map((m) => ({
    role: m.role,
    content: m.content,
  }));
  ragMessages.push({ role: 'user', content: lastUserMessage });

  let fullResponse = '';
  for await (const chunk of generateChatStream(ragMessages, ragSystemPrompt)) {
    fullResponse += chunk;
    yield { context, chunk, done: false };
  }

  yield { context, chunk: '', done: true };
}

export async function getAllDocuments() {
  return getDb().select().from(documents).orderBy(desc(documents.createdAt));
}

export async function deleteDocument(id: string) {
  const index = await getIndex();
  await index.deleteOne({ id });
  await getDb().delete(documents).where(eq(documents.id, id));
}

export async function deleteDocumentFromVectorStore(id: string) {
  const index = await getIndex();
  await index.deleteOne({ id });
}