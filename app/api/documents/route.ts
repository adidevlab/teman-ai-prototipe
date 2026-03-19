import { NextRequest } from 'next/server';
import { getDb } from '@/lib/db';
import { documents } from '@/lib/db/schema';
import { addDocumentToVectorStore, getAllDocuments, deleteDocumentFromVectorStore } from '@/lib/rag';
import { eq, desc } from 'drizzle-orm';
import { v4 as uuidv4 } from 'uuid';

export async function GET() {
  try {
    const db = getDb();
    const docs = await db.select().from(documents).orderBy(desc(documents.createdAt));
    return Response.json(docs);
  } catch (error) {
    console.error('Get documents error:', error);
    return Response.json({ error: 'Failed to get documents' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const db = getDb();
    const body = await request.json();
    const { content, title } = body;

    if (!content || !title) {
      return Response.json({ error: 'Content and title are required' }, { status: 400 });
    }

    const id = uuidv4();

    // Save to database
    await db.insert(documents).values({
      id,
      content,
      title,
      status: 'active',
    });

    // Add to vector store
    await addDocumentToVectorStore(id, content, title);

    return Response.json({ id, content, title, status: 'active' });
  } catch (error) {
    console.error('Add document error:', error);
    return Response.json({ error: 'Failed to add document' }, { status: 500 });
  }
}