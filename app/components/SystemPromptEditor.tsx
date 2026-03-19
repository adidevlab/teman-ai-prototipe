'use client';

import { useState, useEffect } from 'react';

interface SystemPromptEditorProps {
  defaultPrompt?: string;
  onSave?: (prompt: string) => void;
}

export default function SystemPromptEditor({ defaultPrompt, onSave }: SystemPromptEditorProps) {
  const [prompt, setPrompt] = useState(defaultPrompt || 'You are a helpful customer service AI.');
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (defaultPrompt) {
      setPrompt(defaultPrompt);
    }
  }, [defaultPrompt]);

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      setSaved(true);
      onSave?.(prompt);
      setTimeout(() => setSaved(false), 2000);
    }, 500);
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium mb-1">System Prompt</label>
        <p className="text-sm text-gray-500 mb-2">
          Define how the AI assistant should behave and respond to users.
        </p>
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          className="w-full p-3 border rounded-lg h-32 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="You are a helpful customer service AI..."
        />
      </div>

      {saved && (
        <div className="p-2 bg-green-50 text-green-700 rounded-lg text-sm text-center">
          System prompt saved!
        </div>
      )}

      <button
        onClick={handleSave}
        disabled={isSaving || !prompt.trim()}
        className="w-full py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
      >
        {isSaving ? 'Saving...' : 'Save System Prompt'}
      </button>
    </div>
  );
}