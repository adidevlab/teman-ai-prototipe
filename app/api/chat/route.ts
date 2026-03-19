import { NextRequest } from 'next/server';
import { generateResponseWithRAG, generateResponseStream } from '@/lib/rag';
import { getDb } from '@/lib/db';
import { conversations, messages } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { v4 as uuidv4 } from 'uuid';

export async function POST(request: NextRequest) {
  try {
    const db = getDb();
    const body = await request.json();
    const { message, conversationId, systemPrompt } = body;

    if (!message) {
      return Response.json({ error: 'Message is required' }, { status: 400 });
    }

    let convId = conversationId;

    // Create conversation if it doesn't exist
    if (!convId) {
      convId = uuidv4();
      await db.insert(conversations).values({
        id: convId,
        title: message.slice(0, 50) + (message.length > 50 ? '...' : ''),
        systemPrompt: systemPrompt || 'You are a helpful customer service AI.',
      });
    }

    // Get conversation to check system prompt
    const conversation = await db.query.conversations.findFirst({
      where: eq(conversations.id, convId),
    });

    const effectiveSystemPrompt = systemPrompt || conversation?.systemPrompt || 'You are a helpful customer service AI.';

    // Save user message
    const userMessageId = uuidv4();
    await db.insert(messages).values({
      id: userMessageId,
      conversationId: convId,
      role: 'user',
      content: message,
    });

    // Get previous messages for context
    const previousMessages = await db.query.messages.findMany({
      where: eq(messages.conversationId, convId),
      orderBy: (messages, { asc }) => [asc(messages.createdAt)],
    });

    const chatMessages = previousMessages.map((m) => ({
      role: m.role,
      content: m.content,
    }));

    // Use streaming for better UX
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        try {
          let fullResponse = '';
          let context = '';

          for await (const { context: ctx, chunk, done } of generateResponseStream(chatMessages, effectiveSystemPrompt)) {
            if (!done) {
              fullResponse += chunk;
              controller.enqueue(encoder.encode(chunk));
            }
            context = ctx;
          }

          // Save assistant message
          const assistantMessageId = uuidv4();
          await db.insert(messages).values({
            id: assistantMessageId,
            conversationId: convId,
            role: 'assistant',
            content: fullResponse,
          });

          controller.close();
        } catch (error) {
          controller.error(error);
        }
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'X-Conversation-Id': convId,
      },
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    const errorStack = error instanceof Error ? error.stack : '';
    console.error('Chat error:', errorMessage, errorStack);
    return Response.json({ error: `Failed to process chat: ${errorMessage}` }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const db = getDb();
    const { searchParams } = new URL(request.url);
    const conversationId = searchParams.get('conversationId');

    if (!conversationId) {
      return Response.json({ error: 'Conversation ID is required' }, { status: 400 });
    }

    const conversation = await db.query.conversations.findFirst({
      where: eq(conversations.id, conversationId),
    });

    const conversationMessages = await db.query.messages.findMany({
      where: eq(messages.conversationId, conversationId),
      orderBy: (messages, { asc }) => [asc(messages.createdAt)],
    });

    return Response.json({
      conversation,
      messages: conversationMessages,
    });
  } catch (error) {
    console.error('Get conversation error:', error);
    return Response.json({ error: 'Failed to get conversation' }, { status: 500 });
  }
}