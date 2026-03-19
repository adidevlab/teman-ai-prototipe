import { pgTable, text, timestamp, varchar } from 'drizzle-orm/pg-core';

export const documents = pgTable('documents', {
  id: varchar('id', { length: 191 }).primaryKey(),
  content: text('content').notNull(),
  title: varchar('title', { length: 500 }).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  status: varchar('status', { length: 50 }).default('active').notNull(),
});

export const conversations = pgTable('conversations', {
  id: varchar('id', { length: 191 }).primaryKey(),
  title: varchar('title', { length: 500 }).default('New Conversation').notNull(),
  systemPrompt: text('system_prompt').default('You are a helpful customer service AI.').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const messages = pgTable('messages', {
  id: varchar('id', { length: 191 }).primaryKey(),
  conversationId: varchar('conversation_id', { length: 191 }).notNull().references(() => conversations.id, { onDelete: 'cascade' }),
  role: varchar('role', { length: 20 }).notNull(),
  content: text('content').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});