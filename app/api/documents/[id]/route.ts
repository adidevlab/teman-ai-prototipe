import { NextRequest } from 'next/server';
import { getDb } from '@/lib/db';
import { documents } from '@/lib/db/schema';
import { deleteDocumentFromVectorStore } from '@/lib/rag';
import { eq } from 'drizzle-orm';

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const db = getDb();
    const { id } = await params;

    // Delete from vector store first
    await deleteDocumentFromVectorStore(id);

    // Delete from database
    await db.delete(documents).where(eq(documents.id, id));

    return Response.json({ success: true });
  } catch (error) {
    console.error('Delete document error:', error);
    return Response.json({ error: 'Failed to delete document' }, { status: 500 });
  }
}