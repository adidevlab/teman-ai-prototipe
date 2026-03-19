const { neon } = require('@neondatabase/serverless');

async function main() {
  const sql = neon(process.env.DATABASE_URL);
  console.log('Creating tables...');

  // Create conversations table
  await sql`CREATE TABLE IF NOT EXISTS "conversations" (
    "id" varchar(191) PRIMARY KEY NOT NULL,
    "title" varchar(500) DEFAULT 'New Conversation' NOT NULL,
    "system_prompt" text DEFAULT 'You are a helpful customer service AI.' NOT NULL,
    "created_at" timestamp DEFAULT now() NOT NULL
  )`;
  console.log('Created conversations table');

  // Create documents table
  await sql`CREATE TABLE IF NOT EXISTS "documents" (
    "id" varchar(191) PRIMARY KEY NOT NULL,
    "content" text NOT NULL,
    "title" varchar(500) NOT NULL,
    "created_at" timestamp DEFAULT now() NOT NULL,
    "status" varchar(50) DEFAULT 'active' NOT NULL
  )`;
  console.log('Created documents table');

  // Create messages table
  await sql`CREATE TABLE IF NOT EXISTS "messages" (
    "id" varchar(191) PRIMARY KEY NOT NULL,
    "conversation_id" varchar(191) NOT NULL,
    "role" varchar(20) NOT NULL,
    "content" text NOT NULL,
    "created_at" timestamp DEFAULT now() NOT NULL
  )`;
  console.log('Created messages table');

  // Add foreign key constraint
  await sql`ALTER TABLE "messages" ADD CONSTRAINT IF NOT EXISTS "messages_conversation_id_conversations_id_fk"
    FOREIGN KEY ("conversation_id") REFERENCES "public"."conversations"("id") ON DELETE cascade`;
  console.log('Added foreign key constraint');

  console.log('Done!');
}

main().catch(console.error);