'use client';

import { useState } from 'react';
import Chat from './components/Chat';
import DocumentUploader from './components/DocumentUploader';
import SystemPromptEditor from './components/SystemPromptEditor';

type Tab = 'chat' | 'documents' | 'settings';

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>('chat');
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [systemPrompt, setSystemPrompt] = useState('You are a helpful customer service AI.');

  const handleNewConversation = (id: string) => {
    setConversationId(id);
  };

  const handleStartNewChat = () => {
    setConversationId(null);
  };

  const handleSavePrompt = (prompt: string) => {
    setSystemPrompt(prompt);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b bg-white">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold">Teman AI</h1>
          <nav className="flex gap-2">
            <button
              onClick={() => setActiveTab('chat')}
              className={`px-4 py-2 rounded-lg transition-colors ${
                activeTab === 'chat'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              Chat
            </button>
            <button
              onClick={() => setActiveTab('documents')}
              className={`px-4 py-2 rounded-lg transition-colors ${
                activeTab === 'documents'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              Documents
            </button>
            <button
              onClick={() => setActiveTab('settings')}
              className={`px-4 py-2 rounded-lg transition-colors ${
                activeTab === 'settings'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              Settings
            </button>
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full p-4">
        {activeTab === 'chat' && (
          <div className="h-[calc(100vh-140px)] flex flex-col">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold">Customer Service Chat</h2>
              <button
                onClick={handleStartNewChat}
                className="px-4 py-2 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
              >
                New Chat
              </button>
            </div>
            <div className="flex-1 bg-white rounded-lg border overflow-hidden">
              <Chat
                conversationId={conversationId}
                systemPrompt={systemPrompt}
                onNewConversation={handleNewConversation}
              />
            </div>
          </div>
        )}

        {activeTab === 'documents' && (
          <div className="max-w-2xl mx-auto">
            <h2 className="text-lg font-semibold mb-4">Knowledge Base</h2>
            <div className="bg-white rounded-lg border p-6">
              <DocumentUploader />
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="max-w-2xl mx-auto">
            <h2 className="text-lg font-semibold mb-4">System Settings</h2>
            <div className="bg-white rounded-lg border p-6">
              <SystemPromptEditor
                defaultPrompt={systemPrompt}
                onSave={handleSavePrompt}
              />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}